from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from pydantic.config import ConfigDict

class ORMMixin(BaseModel):
    model_config = ConfigDict(from_attributes=True)

class EventIn(BaseModel):
    type: str
    site_slug: Optional[str] = None

class StatsOut(ORMMixin):
    user_id: int
    points: int
    level: int
    posts_count: int
    likes_received: int
    distinct_sites: int
    current_streak: int
    longest_streak: int

class BadgeOut(ORMMixin):
    code: str
    name: str
    description: str
    earned_at: datetime
