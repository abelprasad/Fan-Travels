# app/schemas.py
from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field
from pydantic.config import ConfigDict


# ---------------------------
# Base config: allow ORM -> DTO via from_attributes (Pydantic v2)
# ---------------------------
class ORMMixin(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ===========================
# Categories
# ===========================
class CategoryCreate(BaseModel):
    slug: str = Field(..., max_length=64)
    name: str = Field(..., max_length=128)


class CategoryRead(ORMMixin):
    id: int
    slug: str
    name: str


# ===========================
# Fandoms
# ===========================
class FandomCreate(BaseModel):
    slug: str = Field(..., max_length=80)
    name: str = Field(..., max_length=128)
    description: Optional[str] = None
    cover_image_url: Optional[str] = None
    category_id: Optional[int] = None
    # Allow creating a new category on the fly
    new_category: Optional[CategoryCreate] = None


class FandomRead(ORMMixin):
    id: int
    slug: str
    name: str
    description: Optional[str] = None
    cover_image_url: Optional[str] = None
    category_id: Optional[int] = None
    # include embedded category for convenience
    category: Optional[CategoryRead] = None


# ===========================
# UNESCO Sites (aka locations)
# ===========================
class SiteCreate(BaseModel):
    name: str
    country: str
    lat: float
    lng: float
    summary: Optional[str] = None
    image_url: Optional[str] = None


class SiteUpdate(BaseModel):
    name: Optional[str] = None
    country: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    summary: Optional[str] = None
    image_url: Optional[str] = None


class SiteOut(ORMMixin):
    id: int
    name: str
    country: str
    lat: float
    lng: float
    summary: Optional[str] = None
    image_url: Optional[str] = None


# ===========================
# Posts + Photos (posts attached to sites)
# ===========================
class PostCreate(BaseModel):
    site_id: int
    caption: Optional[str] = Field(None, max_length=500)
    # how many presigned URLs to create for upload
    photos: int = Field(1, ge=0, le=3)


class UploadURL(BaseModel):
    key: str       # object storage key (e.g., s3 key)
    put_url: str   # presigned PUT URL


class PostCreated(BaseModel):
    post_id: int
    upload_urls: List[UploadURL]  # [{key, put_url}]


class PostPhotoOut(ORMMixin):
    id: int
    post_id: int
    file_key: str


class PostUser(ORMMixin):
    id: int
    username: str


class PostOut(ORMMixin):
    id: int
    site_id: int
    user_id: int
    caption: Optional[str] = None
    created_at: datetime
    site: SiteOut
    user: PostUser
    photos: List[PostPhotoOut] = []


# ===========================
# Check-ins
# ===========================
class CheckInCreate(BaseModel):
    site_id: int
    lat: float
    lng: float


class CheckInOut(ORMMixin):
    id: int
    site_id: int
    lat: float
    lng: float
    created_at: datetime


# ===========================
# Comments (by post_id)
# ===========================
class CommentCreate(BaseModel):
    post_id: int
    body: str = Field(..., min_length=1, max_length=400)


class CommentUser(ORMMixin):
    id: int
    username: str


class CommentOut(ORMMixin):
    id: int
    post_id: int
    user_id: int
    body: str
    is_hidden: bool
    created_at: datetime
    user: CommentUser


# ===========================
# Simple paginated list wrapper (example)
# ===========================
class PageMeta(BaseModel):
    total: int
    page: int
    size: int


class PageSites(BaseModel):
    items: List[SiteOut]
    meta: PageMeta
