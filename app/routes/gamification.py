from __future__ import annotations
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text, select
from app.db import get_db
from app.schemas_gamification import EventIn, StatsOut, BadgeOut
from app.models_gamification import UserStats, UserBadge, Badge
from app.services_gamification import record_event

router = APIRouter()

# Replace this with your real auth dependency; for now assume user_id is 1.
async def get_current_user_id() -> int:
    return 1

@router.post("/events")
async def post_event(payload: EventIn, db: AsyncSession = Depends(get_db), user_id: int = Depends(get_current_user_id)):
    await record_event(db, user_id=user_id, event_type=payload.type, site_slug=payload.site_slug)
    return {"ok": True}

@router.get("/me/stats", response_model=StatsOut)
async def me_stats(db: AsyncSession = Depends(get_db), user_id: int = Depends(get_current_user_id)):
    stats = await db.get(UserStats, user_id)
    if not stats:
        return StatsOut(user_id=user_id, points=0, level=1, posts_count=0, likes_received=0,
                        distinct_sites=0, current_streak=0, longest_streak=0)
    return StatsOut.model_validate(stats)

@router.get("/me/badges", response_model=list[BadgeOut])
async def me_badges(db: AsyncSession = Depends(get_db), user_id: int = Depends(get_current_user_id)):
    rows = await db.execute(
        text("""
        SELECT ub.badge_code, b.name, b.description, ub.earned_at
        FROM user_badges ub
        JOIN badges b ON b.code = ub.badge_code
        WHERE ub.user_id = :uid
        ORDER BY ub.earned_at DESC
        """),
        {"uid": user_id},
    )
    return [
        BadgeOut(code=r.badge_code, name=r.name, description=r.description, earned_at=r.earned_at)
        for r in rows.mappings().all()
    ]

@router.get("/leaderboard")
async def leaderboard(db: AsyncSession = Depends(get_db)):
    rows = await db.execute(text("""
        SELECT user_id, points, level, posts_count
        FROM user_stats
        ORDER BY points DESC
        LIMIT 50
    """))
    return [dict(r) for r in rows.mappings().all()]
