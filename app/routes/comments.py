# app/routes/comments.py
from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.models import Comment, Post
from app.schemas import CommentCreate, CommentOut

router = APIRouter()

# TODO: replace with a better moderation list / service later
BANNED = {"badword1", "badword2"}


def is_clean(text: str) -> bool:
    t = text.lower()
    return not any(bad in t for bad in BANNED)


# NOTE: using a fake user_id=1 until auth is wired
FAKE_USER_ID = 1


@router.post("", response_model=CommentOut, status_code=status.HTTP_201_CREATED)
async def create_comment(payload: CommentCreate, db: AsyncSession = Depends(get_db)):
    if not is_clean(payload.body):
        raise HTTPException(status_code=400, detail="Your comment contains banned words.")

    post = await db.get(Post, payload.post_id)
    if not post:
        raise HTTPException(status_code=400, detail="Invalid post_id")

    c = Comment(post_id=payload.post_id, user_id=FAKE_USER_ID, body=payload.body)
    db.add(c)
    await db.commit()
    await db.refresh(c)

    # === GAMIFICATION HOOK ===
    from app.services_gamification import record_event
    await record_event(
        db,
        user_id=FAKE_USER_ID,               # later replace with current_user.id
        event_type="COMMENT_CREATED",       # this tells the system what happened
        site_slug=str(post.site_id)         # we use post.site_id to tie it to the UNESCO site
    )
    # === END GAMIFICATION ===
    return c  # Pydantic v2 from_attributes=True lets us return ORM objects directly


@router.get("", response_model=List[CommentOut])
async def list_comments(
    post_id: Optional[int] = Query(None, description="Filter by post"),
    page: int = Query(1, ge=1),
    size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Comment).order_by(Comment.created_at.desc())
    if post_id is not None:
        stmt = stmt.where(Comment.post_id == post_id)

    offset = (page - 1) * size
    stmt = stmt.offset(offset).limit(size)

    rows = (await db.execute(stmt)).scalars().all()
    return rows


@router.get("/{comment_id}", response_model=CommentOut)
async def get_comment(comment_id: int, db: AsyncSession = Depends(get_db)):
    c = await db.get(Comment, comment_id)
    if not c:
        raise HTTPException(status_code=404, detail="Comment not found")
    return c




@router.delete("/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(comment_id: int, db: AsyncSession = Depends(get_db)):
    c = await db.get(Comment, comment_id)
    if not c:
        raise HTTPException(status_code=404, detail="Comment not found")
    await db.delete(c)
    await db.commit()
    return None
