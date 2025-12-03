from __future__ import annotations
from datetime import datetime
from typing import Iterable

from sqlalchemy import text, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models_gamification import UserStats, GamificationEvent, Badge, UserBadge

POINTS = {
    "POST_CREATED": 20,
    "LIKE_RECEIVED": 2,
    "COMMENT_CREATED": 5,
    "SITE_REPORT_ADDED": 30,
}
LEVELS = [0, 100, 300, 600, 1000, 1500, 2100, 2800]

BADGE_DEFS: list[tuple[str, str, str]] = [
    ("FIRST_POST", "First Steps", "Created your first post"),
    ("TEN_POSTS", "Prolific Poster", "Created 10 posts"),
    ("EXPLORER_3", "Explorer", "Posted about 3 distinct sites"),
    ("WEEK_STREAK", "On a Roll", "7-day contribution streak"),
]

def _level_for(points: int) -> int:
    lvl = 1
    for i, th in enumerate(LEVELS, start=1):
        if points >= th:
            lvl = i
    return lvl

async def _ensure_stats(db: AsyncSession, user_id: int) -> UserStats:
    stats = await db.get(UserStats, user_id)
    if not stats:
        stats = UserStats(user_id=user_id)
        db.add(stats)
        await db.flush()
    return stats

def _update_streak(stats: UserStats, now: datetime):
    if not stats.last_activity:
        stats.current_streak = 1
    else:
        d = (now.date() - stats.last_activity.date()).days
        if d == 1:
            stats.current_streak += 1
        elif d > 1:
            stats.current_streak = 1
    if stats.current_streak > stats.longest_streak:
        stats.longest_streak = stats.current_streak
    stats.last_activity = now

async def _seed_badges(db: AsyncSession):
    existing = set((await db.execute(select(Badge.code))).scalars().all())
    for code, name, desc in BADGE_DEFS:
        if code not in existing:
            db.add(Badge(code=code, name=name, description=desc))
    await db.flush()

async def record_event(db: AsyncSession, *, user_id: int, event_type: str, site_slug: str | None = None):
    now = datetime.utcnow()
    db.add(GamificationEvent(user_id=user_id, type=event_type, site_slug=site_slug))

    stats = await _ensure_stats(db, user_id)
    stats.points += POINTS.get(event_type, 0)
    if event_type == "POST_CREATED":
        stats.posts_count += 1
    if event_type == "LIKE_RECEIVED":
        stats.likes_received += 1

    # distinct sites via SQL (fast & correct)
    if site_slug:
        q = await db.execute(text("""
            SELECT COUNT(DISTINCT site_slug)
            FROM gamification_events
            WHERE user_id = :uid AND site_slug IS NOT NULL
        """), {"uid": user_id})
        stats.distinct_sites = int(q.scalar_one())

    _update_streak(stats, now)
    stats.level = _level_for(stats.points)

    await _seed_badges(db)

    # award badges (idempotent by unique constraint)
    existing_badges = set(
        (await db.execute(select(UserBadge.badge_code).where(UserBadge.user_id == user_id))).scalars().all()
    )
    predicates = {
        "FIRST_POST": lambda s: s.posts_count >= 1,
        "TEN_POSTS": lambda s: s.posts_count >= 10,
        "EXPLORER_3": lambda s: s.distinct_sites >= 3,
        "WEEK_STREAK": lambda s: s.longest_streak >= 7,
    }
    for code, _, _ in BADGE_DEFS:
        if code not in existing_badges and predicates[code](stats):
            db.add(UserBadge(user_id=user_id, badge_code=code))

    await db.commit()
