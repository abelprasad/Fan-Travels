# app/routes/fandoms.py
from __future__ import annotations

import os
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Header, Query, status, UploadFile, File
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_session
from app import models, schemas
from app.config import settings

router = APIRouter(tags=["fandoms"])

# -----------------------------
# Helpers
# -----------------------------
async def require_admin(x_admin_token: Optional[str] = Header(default=None, alias="X-Admin-Token")):
    if not x_admin_token or x_admin_token != settings.ADMIN_TOKEN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin token required")


# -----------------------------
# Categories
# -----------------------------
@router.get("/categories", response_model=List[schemas.CategoryRead])
async def list_categories(db: AsyncSession = Depends(get_session)):
    rows = (await db.execute(select(models.Category).order_by(models.Category.name))).scalars().all()
    return rows

# Optional: seed a category (admin)
@router.post("/categories", response_model=schemas.CategoryRead, dependencies=[Depends(require_admin)])
async def create_category(payload: schemas.CategoryCreate, db: AsyncSession = Depends(get_session)):
    exists = (await db.execute(select(models.Category).where(
        (models.Category.slug == payload.slug) | (models.Category.name == payload.name)
    ))).scalar_one_or_none()
    if exists:
        raise HTTPException(status_code=400, detail="Category with same slug or name exists")
    c = models.Category(slug=payload.slug, name=payload.name)
    db.add(c)
    await db.commit()
    await db.refresh(c)
    return c


# -----------------------------
# Fandoms (public read, admin write)
# -----------------------------
@router.get("/fandoms", response_model=List[schemas.FandomRead])
async def list_fandoms(
    q: Optional[str] = Query(None),
    category: Optional[str] = Query(None),  # slug or id
    db: AsyncSession = Depends(get_session),
):
    stmt = select(models.Fandom)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(
            (models.Fandom.name.ilike(like)) | (models.Fandom.description.ilike(like))
        )
    if category:
        cat = (await db.execute(
            select(models.Category).where(models.Category.slug == category)
        )).scalar_one_or_none()
        if not cat and category.isdigit():
            cat = await db.get(models.Category, int(category))
        if cat:
            stmt = stmt.where(models.Fandom.category_id == cat.id)
        else:
            return []
    rows = (await db.execute(stmt.order_by(models.Fandom.name))).scalars().all()
    return rows


@router.get("/fandoms/{slug}", response_model=schemas.FandomRead)
async def get_fandom(slug: str, db: AsyncSession = Depends(get_session)):
    # Try to find by slug first
    f = (await db.execute(select(models.Fandom).where(models.Fandom.slug == slug))).scalar_one_or_none()

    # If not found and slug is numeric, try to find by ID
    if not f and slug.isdigit():
        f = (await db.execute(select(models.Fandom).where(models.Fandom.id == int(slug)))).scalar_one_or_none()

    if not f:
        raise HTTPException(status_code=404, detail="Fandom not found")
    return f


@router.post("/fandoms", response_model=schemas.FandomRead, dependencies=[Depends(require_admin)])
async def create_fandom(payload: schemas.FandomCreate, db: AsyncSession = Depends(get_session)):
    dup = (await db.execute(select(models.Fandom).where(
        (models.Fandom.slug == payload.slug) | (models.Fandom.name == payload.name)
    ))).scalar_one_or_none()
    if dup:
        raise HTTPException(status_code=400, detail="Fandom with same slug or name exists")

    # Handle category creation
    category_id = payload.category_id

    # If new_category is provided, create it
    if payload.new_category:
        # Check if category already exists
        existing_cat = (await db.execute(select(models.Category).where(
            (models.Category.slug == payload.new_category.slug) |
            (models.Category.name == payload.new_category.name)
        ))).scalar_one_or_none()

        if existing_cat:
            # Use existing category instead of creating duplicate
            category_id = existing_cat.id
        else:
            # Create new category
            new_cat = models.Category(
                slug=payload.new_category.slug,
                name=payload.new_category.name
            )
            db.add(new_cat)
            await db.flush()  # Get the new category ID
            category_id = new_cat.id

    f = models.Fandom(
        slug=payload.slug,
        name=payload.name,
        description=payload.description,
        cover_image_url=payload.cover_image_url,
        category_id=category_id,
    )
    db.add(f)
    await db.commit()
    await db.refresh(f)
    return f


@router.put("/fandoms/{fandom_id}", response_model=schemas.FandomRead, dependencies=[Depends(require_admin)])
async def update_fandom(
    fandom_id: int,
    payload: schemas.FandomCreate,
    db: AsyncSession = Depends(get_session)
):
    """Update an existing fandom (admin only)"""
    fandom = await db.get(models.Fandom, fandom_id)
    if not fandom:
        raise HTTPException(status_code=404, detail="Fandom not found")

    # Check for duplicate slug/name (excluding current fandom)
    dup = (await db.execute(select(models.Fandom).where(
        ((models.Fandom.slug == payload.slug) | (models.Fandom.name == payload.name)) &
        (models.Fandom.id != fandom_id)
    ))).scalar_one_or_none()
    if dup:
        raise HTTPException(status_code=400, detail="Another fandom with same slug or name exists")

    # Handle category creation if provided
    category_id = payload.category_id
    if payload.new_category:
        existing_cat = (await db.execute(select(models.Category).where(
            (models.Category.slug == payload.new_category.slug) |
            (models.Category.name == payload.new_category.name)
        ))).scalar_one_or_none()

        if existing_cat:
            category_id = existing_cat.id
        else:
            new_cat = models.Category(
                slug=payload.new_category.slug,
                name=payload.new_category.name
            )
            db.add(new_cat)
            await db.flush()
            category_id = new_cat.id

    # Update fandom fields
    fandom.slug = payload.slug
    fandom.name = payload.name
    fandom.description = payload.description
    fandom.cover_image_url = payload.cover_image_url
    fandom.category_id = category_id

    await db.commit()
    await db.refresh(fandom)
    return fandom


# Image upload for fandoms
UPLOAD_DIR = "app/static/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/fandoms/{fandom_id}/image-upload", dependencies=[Depends(require_admin)])
async def upload_fandom_image(
    fandom_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_session),
):
    """Upload a cover image for a fandom (admin only)"""
    # Verify fandom exists
    fandom = await db.get(models.Fandom, fandom_id)
    if not fandom:
        raise HTTPException(status_code=404, detail="Fandom not found")

    # Check file is an image
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    # Generate unique filename
    ext = file.filename.split(".")[-1] if file.filename else "jpg"
    unique_name = f"{uuid.uuid4()}.{ext}"
    save_path = os.path.join(UPLOAD_DIR, unique_name)
    file_key = f"/static/uploads/{unique_name}"

    # Save to disk
    with open(save_path, "wb") as f:
        f.write(await file.read())

    # Update fandom cover_image_url
    fandom.cover_image_url = file_key
    await db.commit()
    await db.refresh(fandom)

    return {
        "file_key": file_key,
        "fandom": fandom
    }


# -----------------------------
# Locations under a fandom
# -----------------------------
@router.get("/fandoms/{fandom_id}/locations", response_model=List[schemas.SiteOut])
async def list_locations_for_fandom(
    fandom_id: int,
    q: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_session),
):
    # join through site_fandoms
    sf = models.SiteFandom
    s = models.UnescoSite
    stmt = select(s).join(sf, sf.site_id == s.id).where(sf.fandom_id == fandom_id)
    if q:
        like = f"%{q}%"
        stmt = stmt.where((s.name.ilike(like)) | (s.country.ilike(like)) | (s.summary.ilike(like)))
    rows = (await db.execute(stmt.order_by(s.name))).scalars().all()
    return rows


class AttachSitePayload(schemas.ORMMixin):
    site_id: int


@router.post("/fandoms/{fandom_id}/locations/attach", response_model=List[schemas.SiteOut])
async def attach_existing_site_to_fandom(
    fandom_id: int,
    payload: AttachSitePayload,
    db: AsyncSession = Depends(get_session),
):
    fandom = await db.get(models.Fandom, fandom_id)
    if not fandom:
        raise HTTPException(status_code=404, detail="Fandom not found")

    site = await db.get(models.UnescoSite, payload.site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")

    # prevent duplicate
    existing = (await db.execute(
        select(models.SiteFandom).where(
            and_(models.SiteFandom.fandom_id == fandom_id, models.SiteFandom.site_id == site.id)
        )
    )).scalar_one_or_none()
    if not existing:
        db.add(models.SiteFandom(fandom_id=fandom_id, site_id=site.id))
        await db.commit()

    # return fresh list
    return await list_locations_for_fandom(fandom_id=fandom_id, q=None, db=db)


@router.post("/fandoms/{fandom_id}/locations:new", response_model=schemas.SiteOut)
async def create_site_and_attach(
    fandom_id: int,
    payload: schemas.SiteCreate,
    db: AsyncSession = Depends(get_session),
):
    """User-facing endpoint: create a location AND attach it to a fandom in one step."""
    fandom = await db.get(models.Fandom, fandom_id)
    if not fandom:
        raise HTTPException(status_code=404, detail="Fandom not found")

    site = models.UnescoSite(
        name=payload.name,
        country=payload.country,
        lat=payload.lat,
        lng=payload.lng,
        summary=payload.summary,
    )
    db.add(site)
    await db.flush()  # get site.id

    db.add(models.SiteFandom(fandom_id=fandom_id, site_id=site.id))
    await db.commit()
    await db.refresh(site)
    return site
