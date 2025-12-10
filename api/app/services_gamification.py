from __future__ import annotations
from datetime import datetime, timezone, date
from typing import Iterable, Optional

from sqlalchemy import text, select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models_gamification import (
    UserStats,
    GamificationEvent,
    Badge,
    UserBadge,
)

# How many points each event type is worth
POINTS = {
    "POST_CREATED": 20,
    "LIKE_RECEIVED": 2,
    "COMMENT_CREATED": 5,
    "SITE_REPORT_ADDED": 30,
}

# Simple level thresholds based on total points
# level 1: 0+, level 2: 100+, etc.
LEVELS = [0, 100, 300, 600, 1000, 1500, 2100, 2800]

# Static badge definitions
BADGE_DEFS = [
    ("FIRST_POST", "First Post!", "Create your first post."),
    ("TEN_POSTS", "Storyteller", "Create 10 posts."),
    ("EXPLORER_3", "Explorer", "Check in at 3 different sites."),
    ("WEEK_STREAK", "On a Roll", "Check in 7 days in a row."),
]


async def seed_badges(db: AsyncSession) -> None:
    """
    Make sure the Badge table has all the badge definitions.
    Safe to call multiple times.
    """
    existing = set(
        (await db.execute(select(Badge.code))).scalars().all()
    )
    for code, name, desc in BADGE_DEFS:
        if code not in existing:
            db.add(Badge(code=code, name=name, description=desc))
    await db.commit()


def _recompute_level(points: int) -> int:
    """
    Given total points, compute the level according to LEVELS.
    """
    lvl = 1
    for i, threshold in enumerate(LEVELS, start=1):
        if points >= threshold:
            lvl = i
        else:
            break
    return lvl


def _today_utc() -> date:
    return datetime.now(timezone.utc).date()


async def _update_streak_and_distinct_sites(
    db: AsyncSession,
    stats: UserStats,
    user_id: int,
    event_type: str,
    site_slug: Optional[str],
) -> None:
    """
    Update `distinct_sites`, `current_streak`, `longest_streak`, and `last_checkin_at`
    for SITE_REPORT_ADDED events.
    """
    if event_type != "SITE_REPORT_ADDED":
        return

    # Update distinct_sites based on all distinct site_slug values in the log
    if site_slug:
        result = await db.execute(
            select(func.count(func.distinct(GamificationEvent.site_slug))).where(
                GamificationEvent.user_id == user_id,
                GamificationEvent.type == "SITE_REPORT_ADDED",
            )
        )
        stats.distinct_sites = result.scalar_one() or 0

    # Simple daily streak logic using last_checkin_at
    today = _today_utc()

    if stats.last_checkin_at is None:
        # First ever check-in
        stats.current_streak = 1
        stats.longest_streak = max(stats.longest_streak, 1)
    else:
        last_day = stats.last_checkin_at.date()
        if last_day == today:
            # Already checked in today; don't change streak
            pass
        elif (today - last_day).days == 1:
            # Consecutive day
            stats.current_streak += 1
            if stats.current_streak > stats.longest_streak:
                stats.longest_streak = stats.current_streak
        else:
            # Break in the streak
            stats.current_streak = 1
            if stats.longest_streak < 1:
                stats.longest_streak = 1

    stats.last_checkin_at = datetime.now(timezone.utc)


async def record_event(
    db: AsyncSession,
    user_id: int,
    event_type: str,
    site_slug: Optional[str] = None,
) -> None:
    """
    Central place to handle gamification events.

    Called from:
      - posts.create_post  -> POST_CREATED
      - comments.create_comment -> COMMENT_CREATED
      - (likes endpoint) -> LIKE_RECEIVED
      - checkins.create_checkin -> SITE_REPORT_ADDED
    """
    # Ignore completely unknown event types
    if event_type not in POINTS:
        return

    # Ensure badges table is initialized
    await seed_badges(db)

    # Get or create the user's stats row
    stats = await db.get(UserStats, user_id)
    if stats is None:
        stats = UserStats(user_id=user_id)
        db.add(stats)
        await db.flush()  # get defaults

    # Update points
    stats.points += POINTS[event_type]

    # Update counters based on event type
    if event_type == "POST_CREATED":
        stats.posts_count += 1
    elif event_type == "LIKE_RECEIVED":
        stats.likes_received += 1
    # COMMENT_CREATED doesn't have its own counter here, but still gives points
    # SITE_REPORT_ADDED is handled below for streaks / distinct sites

    # Recompute level
    stats.level = _recompute_level(stats.points)

    # Update streak / distinct_sites for site reports
    await _update_streak_and_distinct_sites(db, stats, user_id, event_type, site_slug)

    # Log the event itself
    db.add(
        GamificationEvent(
            user_id=user_id,
            type=event_type,
            site_slug=site_slug,
        )
    )

    # -------------------------
    # Award badges (snippet you already had at bottom)
    # -------------------------
    existing_badges = set(
        (await db.execute(
            select(UserBadge.badge_code).where(UserBadge.user_id == user_id)
        )).scalars().all()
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
