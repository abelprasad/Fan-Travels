from __future__ import annotations
from datetime import datetime
from typing import Optional

from sqlalchemy import String, Integer, DateTime, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db import Base  # uses your shared Declarative Base
# ^ Base is defined & created via init_db on startup. :contentReference[oaicite:0]{index=0}

class UserStats(Base):
    __tablename__ = "user_stats"
    user_id: Mapped[int] = mapped_column(primary_key=True)  # maps to your auth user id (int already used in posts)
    points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    level:  Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    posts_count:    Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    likes_received: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    distinct_sites: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    current_streak: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    longest_streak: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_activity:  Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

class GamificationEvent(Base):
    __tablename__ = "gamification_events"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    type:    Mapped[str] = mapped_column(String(64), nullable=False)        # e.g. POST_CREATED, LIKE_RECEIVED
    site_slug: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

class Badge(Base):
    __tablename__ = "badges"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    description: Mapped[str] = mapped_column(String(256), nullable=False)

class UserBadge(Base):
    __tablename__ = "user_badges"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    badge_code: Mapped[str] = mapped_column(String(64), nullable=False)
    earned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    __table_args__ = (UniqueConstraint("user_id", "badge_code", name="uq_user_badge"),)
