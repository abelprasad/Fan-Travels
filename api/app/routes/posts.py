from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from app.db import async_session
from app.models import Post, PostPhoto, UnescoSite
from app.schemas import PostCreate, PostCreated
from app.routes.util_storage import create_presigned_put

router = APIRouter()

# NOTE: using a fake user_id=1 until you wire real auth
@router.post("", response_model=PostCreated)
async def create_post(payload: PostCreate, user_id: int = 1):
    async with async_session() as s:
        # validate site exists
        site = await s.get(UnescoSite, payload.site_id)
        if not site:
            raise HTTPException(400, "Invalid site_id")

        post = Post(user_id=user_id, site_id=payload.site_id, caption=payload.caption)
        s.add(post)
        await s.flush()  # to get post.id

        urls = []
        for i in range(payload.photos):
            key = f"posts/{post.id}/{i}.jpg"
            put_url = create_presigned_put(key)
            s.add(PostPhoto(post_id=post.id, file_key=key))
            urls.append({"key": key, "put_url": put_url})

        await s.commit()
        return PostCreated(post_id=post.id, upload_urls=urls)
