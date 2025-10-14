from pydantic import BaseModel, Field
from typing import Optional

# ---- Sites
class SiteOut(BaseModel):
    id: int
    name: str
    country: str
    lat: float
    lng: float

class SiteCreate(BaseModel):
    name: str
    country: str
    lat: float
    lng: float
    summary: Optional[str] = None

# ---- Posts
class PostCreate(BaseModel):
    site_id: int
    caption: Optional[str] = Field(None, max_length=500)
    photos: int = Field(1, ge=0, le=3)

class PostCreated(BaseModel):
    post_id: int
    upload_urls: list[dict]  # [{key, put_url}]

# ---- Check-ins
class CheckInCreate(BaseModel):
    site_id: int
    lat: float
    lng: float

# ---- Comments
class CommentCreate(BaseModel):
    post_id: int
    body: str = Field(..., min_length=1, max_length=400)
