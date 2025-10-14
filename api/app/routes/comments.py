from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from app.db import async_session
from app.models import Comment, Post
from app.schemas import CommentCreate

router = APIRouter()

BANNED = {"badword1", "badword2"}  # replace with a better list later

def is_clean(text: str) -> bool:
    t = text.lower()
    return not any(b in t for b in BANNED)

@router.post("")
async def create_comment(payload: CommentCreate, user_id: int = 1):
    if not is_clean(payload.body):
        raise HTTPException(400, "Your comment contains banned words.")
    async with async_session() as s:
        post = await s.get(Post, payload.post_id)
        if not post:
            raise HTTPException(400, "Invalid post_id")
        c = Comment(post_id=payload.post_id, user_id=user_id, body=payload.body)
        s.add(c)
        await s.commit()
    return {"status": "ok"}
