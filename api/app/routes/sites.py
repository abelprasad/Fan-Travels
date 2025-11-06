# app/routes/sites.py
from __future__ import annotations

from math import cos, radians
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.models import UnescoSite
from app.schemas import SiteOut, SiteCreate, SiteUpdate

router = APIRouter()


@router.get("", response_model=List[SiteOut])
async def list_sites(
    country: Optional[str] = Query(None),
    q: Optional[str] = Query(None, description="Name search"),
    page: int = Query(1, ge=1),
    size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(UnescoSite)
    if country:
        stmt = stmt.where(UnescoSite.country.ilike(f"%{country}%"))
    if q:
        stmt = stmt.where(UnescoSite.name.ilike(f"%{q}%"))

    # pagination
    offset = (page - 1) * size
    stmt = stmt.order_by(UnescoSite.name).offset(offset).limit(size)

    rows = (await db.execute(stmt)).scalars().all()
    # thanks to from_attributes=True we can return ORM rows directly
    return rows


@router.get("/{site_id}", response_model=SiteOut)
async def get_site(site_id: int, db: AsyncSession = Depends(get_db)):
    row = await db.get(UnescoSite, site_id)
    if not row:
        raise HTTPException(status_code=404, detail="Site not found")
    return row


@router.post("", response_model=SiteOut, status_code=status.HTTP_201_CREATED)
async def create_site(payload: SiteCreate, db: AsyncSession = Depends(get_db)):
    site = UnescoSite(
        name=payload.name,
        country=payload.country,
        lat=payload.lat,
        lng=payload.lng,
        summary=payload.summary,
    )
    db.add(site)
    await db.commit()
    await db.refresh(site)
    return site


@router.put("/{site_id}", response_model=SiteOut)
async def update_site(site_id: int, payload: SiteUpdate, db: AsyncSession = Depends(get_db)):
    site = await db.get(UnescoSite, site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")

    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(site, k, v)

    await db.commit()
    await db.refresh(site)
    return site


@router.delete("/{site_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_site(site_id: int, db: AsyncSession = Depends(get_db)):
    site = await db.get(UnescoSite, site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    await db.delete(site)
    await db.commit()
    return None


@router.get("/near", response_model=List[SiteOut])
async def sites_nearby(
    lat: float = Query(..., description="Latitude"),
    lng: float = Query(..., description="Longitude"),
    radius_km: float = Query(25.0, ge=0.5, le=500.0, description="Search radius in km"),
    db: AsyncSession = Depends(get_db),
):
    """
    Simple nearby search using a bounding box approximation (fast + good enough for lists).
    """
    # degrees per km (approx); longitude shrinks with latitude
    dlat = radius_km / 110.574
    dlng = radius_km / (111.320 * max(0.1, cos(radians(lat))))  # avoid div by ~0 near poles

    min_lat, max_lat = lat - dlat, lat + dlat
    min_lng, max_lng = lng - dlng, lng + dlng

    stmt = select(UnescoSite).where(
        and_(
            UnescoSite.lat >= min_lat,
            UnescoSite.lat <= max_lat,
            UnescoSite.lng >= min_lng,
            UnescoSite.lng <= max_lng,
        )
    ).order_by(UnescoSite.name).limit(200)

    rows = (await db.execute(stmt)).scalars().all()
    return rows
