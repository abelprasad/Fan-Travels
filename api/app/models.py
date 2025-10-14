from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import String, Integer, ForeignKey, DateTime, Text, func, UniqueConstraint, Float, Boolean
from sqlalchemy.orm import relationship
from app.db import Base

class Fandom(Base):
    __tablename__ = "fandoms"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True)

class UnescoSite(Base):
    __tablename__ = "unesco_sites"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(200), index=True)
    country: Mapped[str] = mapped_column(String(80), index=True)
    summary: Mapped[str | None] = mapped_column(Text)
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)

class SiteFandom(Base):
    __tablename__ = "site_fandoms"
    site_id: Mapped[int] = mapped_column(ForeignKey("unesco_sites.id"), primary_key=True)
    fandom_id: Mapped[int] = mapped_column(ForeignKey("fandoms.id"), primary_key=True)

class Post(Base):
    __tablename__ = "posts"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(index=True)
    site_id: Mapped[int] = mapped_column(ForeignKey("unesco_sites.id"), index=True)
    caption: Mapped[str | None] = mapped_column(String(500))
    created_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now())

class PostPhoto(Base):
    __tablename__ = "post_photos"
    id: Mapped[int] = mapped_column(primary_key=True)
    post_id: Mapped[int] = mapped_column(ForeignKey("posts.id"), index=True)
    file_key: Mapped[str] = mapped_column(String(255))

class CheckIn(Base):
    __tablename__ = "check_ins"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(index=True)
    site_id: Mapped[int] = mapped_column(ForeignKey("unesco_sites.id"), index=True)
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)
    created_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now())
    __table_args__ = (UniqueConstraint("user_id", "site_id", name="uq_user_site_once_per_site"),)

class Comment(Base):
    __tablename__ = "comments"
    id: Mapped[int] = mapped_column(primary_key=True)
    post_id: Mapped[int] = mapped_column(ForeignKey("posts.id"), index=True)
    user_id: Mapped[int] = mapped_column(index=True)
    body: Mapped[str] = mapped_column(String(400))
    is_hidden: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now())
