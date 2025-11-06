# app/models.py
from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from sqlalchemy import (
    String,
    Integer,
    ForeignKey,
    DateTime,
    Text,
    func,
    UniqueConstraint,
    Float,
    Boolean,
    Index,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base


# --------------------------------------------------------------------------------------
# Optional: define a minimal User table now OR keep user_id as plain int for v1.
# Uncomment this class AND the ForeignKey(...) lines below when you’re ready.
#
# class User(Base):
#     __tablename__ = "users"
#     id: Mapped[int] = mapped_column(primary_key=True)
#     email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
#     password_hash: Mapped[str] = mapped_column(String(255))
#     created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
#
#     posts: Mapped[List["Post"]] = relationship(back_populates="user", cascade="all, delete-orphan", lazy="selectin")
#     comments: Mapped[List["Comment"]] = relationship(back_populates="user", cascade="all, delete-orphan", lazy="selectin")
#     checkins: Mapped[List["Checkin"]] = relationship(back_populates="user", cascade="all, delete-orphan", lazy="selectin")
# --------------------------------------------------------------------------------------


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(128), unique=True)

    fandoms: Mapped[List["Fandom"]] = relationship(
        back_populates="category",
        lazy="selectin",
    )


class Fandom(Base):
    __tablename__ = "fandoms"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, default=None)
    cover_image_url: Mapped[Optional[str]] = mapped_column(Text, default=None)

    # optional category
    category_id: Mapped[Optional[int]] = mapped_column(ForeignKey("categories.id"), nullable=True)
    category: Mapped[Optional["Category"]] = relationship(back_populates="fandoms", lazy="selectin")

    # many-to-many with sites
    sites: Mapped[List["UnescoSite"]] = relationship(
        secondary="site_fandoms",
        back_populates="fandoms",
        lazy="selectin",
    )


class UnescoSite(Base):
    __tablename__ = "unesco_sites"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(200), index=True)
    country: Mapped[str] = mapped_column(String(80), index=True)
    summary: Mapped[Optional[str]] = mapped_column(Text, default=None)
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)

    # relationships
    fandoms: Mapped[List[Fandom]] = relationship(
        secondary="site_fandoms",
        back_populates="sites",
        lazy="selectin",
    )
    posts: Mapped[List["Post"]] = relationship(
        back_populates="site",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    checkins: Mapped[List["Checkin"]] = relationship(
        back_populates="site",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    __table_args__ = (
        Index("ix_unesco_sites_country_name", "country", "name"),
    )


class SiteFandom(Base):
    __tablename__ = "site_fandoms"

    site_id: Mapped[int] = mapped_column(
        ForeignKey("unesco_sites.id", ondelete="CASCADE"),
        primary_key=True,
    )
    fandom_id: Mapped[int] = mapped_column(
        ForeignKey("fandoms.id", ondelete="CASCADE"),
        primary_key=True,
    )


class Post(Base):
    __tablename__ = "posts"

    id: Mapped[int] = mapped_column(primary_key=True)

    # If you have a users table, switch to the ForeignKey line:
    # user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[int] = mapped_column(Integer, index=True)

    site_id: Mapped[int] = mapped_column(
        ForeignKey("unesco_sites.id", ondelete="CASCADE"),
        index=True,
    )
    caption: Mapped[Optional[str]] = mapped_column(String(500), default=None)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    # relationships
    site: Mapped["UnescoSite"] = relationship(back_populates="posts", lazy="selectin")
    # user: Mapped["User"] = relationship(back_populates="posts", lazy="selectin")  # enable if User present
    photos: Mapped[List["PostPhoto"]] = relationship(
        back_populates="post",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    comments: Mapped[List["Comment"]] = relationship(
        back_populates="post",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    __table_args__ = (
        Index("ix_posts_site_id_user_id", "site_id", "user_id"),
    )


class PostPhoto(Base):
    __tablename__ = "post_photos"

    id: Mapped[int] = mapped_column(primary_key=True)
    post_id: Mapped[int] = mapped_column(
        ForeignKey("posts.id", ondelete="CASCADE"),
        index=True,
    )
    file_key: Mapped[str] = mapped_column(String(255))

    # relationships
    post: Mapped["Post"] = relationship(back_populates="photos", lazy="selectin")


class Checkin(Base):
    __tablename__ = "check_ins"

    id: Mapped[int] = mapped_column(primary_key=True)

    # If you have a users table, switch to the ForeignKey line:
    # user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[int] = mapped_column(Integer, index=True)

    site_id: Mapped[int] = mapped_column(
        ForeignKey("unesco_sites.id", ondelete="CASCADE"),
        index=True,
    )
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    # one check-in per site per user
    __table_args__ = (UniqueConstraint("user_id", "site_id", name="uq_user_site_once_per_site"),)

    # relationships
    site: Mapped["UnescoSite"] = relationship(back_populates="checkins", lazy="selectin")
    # user: Mapped["User"] = relationship(back_populates="checkins", lazy="selectin")  # enable if User present


class Comment(Base):
    __tablename__ = "comments"

    id: Mapped[int] = mapped_column(primary_key=True)
    post_id: Mapped[int] = mapped_column(
        ForeignKey("posts.id", ondelete="CASCADE"),
        index=True,
    )

    # If you have a users table, switch to the ForeignKey line:
    # user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[int] = mapped_column(Integer, index=True)

    body: Mapped[str] = mapped_column(String(400))
    is_hidden: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    # relationships
    post: Mapped["Post"] = relationship(back_populates="comments", lazy="selectin")
    # user: Mapped["User"] = relationship(back_populates="comments", lazy="selectin")  # enable if User present


__all__ = [
    # "User",  # enable when you add User
    "Category",
    "Fandom",
    "UnescoSite",
    "SiteFandom",
    "Post",
    "PostPhoto",
    "Checkin",
    "Comment",
]
