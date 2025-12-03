import asyncio
import sys
import os

# Add the api directory to sys.path
sys.path.append(os.path.join(os.getcwd(), "api"))

from app.db import SessionLocal
from app.models import UnescoSite, Post

async def seed():
    async with SessionLocal() as db:
        # Check/Create Site
        site = await db.get(UnescoSite, 1)
        if not site:
            print("Creating test site...")
            site = UnescoSite(
                name="Test Site",
                country="Test Country",
                lat=0.0,
                lng=0.0,
                summary="A test site."
            )
            db.add(site)
            await db.commit()
            await db.refresh(site)
        
        # Check/Create Post
        # We need to find a post for this site
        from sqlalchemy import select
        stmt = select(Post).where(Post.site_id == site.id)
        result = await db.execute(stmt)
        post = result.scalars().first()
        
        if not post:
            print("Creating test post...")
            post = Post(
                user_id=1,
                site_id=site.id,
                caption="This is a test post for commenting."
            )
            db.add(post)
            await db.commit()
            print("Test post created.")
        else:
            print("Test post already exists.")

if __name__ == "__main__":
    asyncio.run(seed())
