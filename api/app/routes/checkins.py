# app/routes/checkins.py
from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.models import Checkin, UnescoSite  # NOTE: class name Checkin per revised models
from app.schemas import CheckInCreate, CheckInOut
from app.services_gamification import record_event
from app.auth import get_current_user


router = APIRouter()

@router.post("", response_model=CheckInOut, status_code=status.HTTP_201_CREATED)
async def create_checkin(
    payload: CheckInCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # validate site exists
    site = await db.get(UnescoSite, payload.site_id)
    if not site:
        raise HTTPException(status_code=400, detail="Invalid site_id")

    ci = Checkin(
        user_id=current_user.id,
        site_id=payload.site_id,
        lat=payload.lat,
        lng=payload.lng,
    )
    db.add(ci)
    try:
        await db.commit()
        await db.refresh(ci)

        # === GAMIFICATION HOOK ===
        await record_event(
            db,
            user_id=current_user.id,           # real logged-in user
            event_type="SITE_REPORT_ADDED",    # or "CHECKED_IN" if you add that type
            site_slug=str(payload.site_id),    # tie the event to the visited site
        )
        # === END GAMIFICATION ===

        return ci
    except IntegrityError:
        # UniqueConstraint(uq_user_site_once_per_site) violation
        await db.rollback()
        raise HTTPException(
            status_code=409,
            detail="You have already checked in to this site.",
        )


@router.get("", response_model=List[CheckInOut])
async def list_checkins(
    user_id: Optional[int] = Query(None, description="Filter by user"),
    site_id: Optional[int] = Query(None, description="Filter by site"),
    page: int = Query(1, ge=1),
    size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Checkin).order_by(Checkin.created_at.desc())
    if user_id is not None:
        stmt = stmt.where(Checkin.user_id == user_id)
    if site_id is not None:
        stmt = stmt.where(Checkin.site_id == site_id)

    offset = (page - 1) * size
    stmt = stmt.offset(offset).limit(size)

    rows = (await db.execute(stmt)).scalars().all()
    return rows


@router.get("/stats/by-site")
async def stats_by_site(
    limit: int = Query(20, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    """
    Simple aggregate: top sites by check-in count.
    Returns: [{site_id, name, country, count}]
    """
    stmt = (
        select(
            Checkin.site_id,
            UnescoSite.name,
            UnescoSite.country,
            func.count().label("count"),
        )
        .join(UnescoSite, UnescoSite.id == Checkin.site_id)
        .group_by(Checkin.site_id, UnescoSite.name, UnescoSite.country)
        .order_by(func.count().desc(), UnescoSite.name)
        .limit(limit)
    )
    rows = (await db.execute(stmt)).all()
    return [
        {"site_id": site_id, "name": name, "country": country, "count": count}
        for site_id, name, country, count in rows
    ]
