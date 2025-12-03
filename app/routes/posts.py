# app/routes/posts.py
from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.models import Post, PostPhoto, UnescoSite
from app.schemas import PostCreate, PostCreated, PostOut, PostPhotoOut
from app.routes.util_storage import create_presigned_put

router = APIRouter()

# NOTE: using a fake user_id=1 until real auth is wired
FAKE_USER_ID = 1


@router.post("", response_model=PostCreated, status_code=status.HTTP_201_CREATED)
async def create_post(payload: PostCreate, db: AsyncSession = Depends(get_db)):
    # validate site exists
    site = await db.get(UnescoSite, payload.site_id)
    if not site:
        raise HTTPException(status_code=400, detail="Invalid site_id")

    try:
        # Begin an explicit transaction
        async with db.begin():
            post = Post(user_id=FAKE_USER_ID, site_id=payload.site_id, caption=payload.caption)
            db.add(post)
            await db.flush()  # get post.id

            urls: list[dict] = []
            for i in range(payload.photos):
                key = f"posts/{post.id}/{i}.jpg"
                put_url = create_presigned_put(key)
                db.add(PostPhoto(post_id=post.id, file_key=key))
                urls.append({"key": key, "put_url": put_url})

        # commit happens at context exit; refresh to return id & created_at
        await db.refresh(post)

        # === GAMIFICATION ===
        # Record that this user created a post (do this AFTER the transaction commits)
        from app.services_gamification import record_event
        await record_event(
            db,
            user_id=FAKE_USER_ID,                 # replace with real current_user.id when auth is wired
            event_type="POST_CREATED",
            site_slug=str(post.site_id),          # use site ID; (you can switch to a real site slug later)
        )
        # === /GAMIFICATION ===

        return PostCreated(post_id=post.id, upload_urls=urls)

    except Exception as e:
        await db.rollback()
        raise


@router.get("", response_model=List[PostOut])
async def list_posts(
    site_id: Optional[int] = Query(None, description="Filter by site"),
    page: int = Query(1, ge=1),
    size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Post).order_by(Post.created_at.desc())
    if site_id is not None:
        stmt = stmt.where(Post.site_id == site_id)

    offset = (page - 1) * size
    stmt = stmt.offset(offset).limit(size)

    rows = (await db.execute(stmt)).scalars().all()
    return rows  # Pydantic v2 from_attributes=True lets us return ORM objects


@router.get("/{post_id}", response_model=PostOut)
async def get_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    await db.delete(post)
    await db.commit()
    return None
