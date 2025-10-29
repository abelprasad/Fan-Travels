# app/schemas.py
from __future__ import annotations

from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field
from pydantic.config import ConfigDict


# ---------------------------
# Base config so ORM -> DTO works
# ---------------------------
class ORMMixin(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------------------------
# Fandoms (optional, since models include them)
# ---------------------------
class FandomCreate(BaseModel):
    name: str = Field(..., max_length=80)
    slug: str = Field(..., max_length=80)


class FandomOut(ORMMixin):
    id: int
    name: str
    slug: str


# ---------------------------
# UNESCO Sites
# ---------------------------
class SiteCreate(BaseModel):
    name: str
    country: str
    lat: float
    lng: float
    summary: Optional[str] = None


class SiteUpdate(BaseModel):
    name: Optional[str] = None
    country: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    summary: Optional[str] = None


class SiteOut(ORMMixin):
    id: int
    name: str
    country: str
    lat: float
    lng: float
    summary: Optional[str] = None


# ---------------------------
# Posts + Photos
# ---------------------------
class PostCreate(BaseModel):
    site_id: int
    caption: Optional[str] = Field(None, max_length=500)
    # number of presigned URLs to create for upload
    photos: int = Field(1, ge=0, le=3)


class UploadURL(BaseModel):
    key: str          # object storage key (e.g., s3 key)
    put_url: str      # presigned PUT URL


class PostCreated(BaseModel):
    post_id: int
    upload_urls: List[UploadURL]  # [{key, put_url}]


class PostPhotoOut(ORMMixin):
    id: int
    post_id: int
    file_key: str


class PostOut(ORMMixin):
    id: int
    site_id: int
    caption: Optional[str] = None
    created_at: datetime
    photos: List[PostPhotoOut] = []


# ---------------------------
# Check-ins
# ---------------------------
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


# ---------------------------
# Comments
# ---------------------------
class CommentCreate(BaseModel):
    post_id: int
    body: str = Field(..., min_length=1, max_length=400)


class CommentOut(ORMMixin):
    id: int
    post_id: int
    user_id: int
    body: str
    is_hidden: bool
    created_at: datetime


# ---------------------------
# simple paginated list wrapper
# ---------------------------
class PageMeta(BaseModel):
    total: int
    page: int
    size: int


class PageSites(BaseModel):
    items: List[SiteOut]
    meta: PageMeta
