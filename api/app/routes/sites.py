from fastapi import APIRouter, Query, HTTPException
from sqlalchemy import select
from app.db import async_session
from app.models import UnescoSite
from app.schemas import SiteOut, SiteCreate

router = APIRouter()

@router.get("", response_model=list[SiteOut])
async def list_sites(
    country: str | None = Query(None),
    q: str | None = Query(None),
    limit: int = Query(100, ge=1, le=500),
):
    async with async_session() as s:
        stmt = select(UnescoSite)
        if country:
            stmt = stmt.where(UnescoSite.country.ilike(f"%{country}%"))
        if q:
            stmt = stmt.where(UnescoSite.name.ilike(f"%{q}%"))
        rows = (await s.execute(stmt.limit(limit))).scalars().all()
        return [SiteOut(id=r.id, name=r.name, country=r.country, lat=r.lat, lng=r.lng) for r in rows]

@router.get("/{site_id}", response_model=SiteOut)
async def get_site(site_id: int):
    async with async_session() as s:
        row = await s.get(UnescoSite, site_id)
        if not row:
            raise HTTPException(404, "Site not found")
        return SiteOut(id=row.id, name=row.name, country=row.country, lat=row.lat, lng=row.lng)

# Optional: simple create for seeding/dev
@router.post("", response_model=SiteOut)
async def create_site(payload: SiteCreate):
    async with async_session() as s:
        site = UnescoSite(
            name=payload.name, country=payload.country,
            lat=payload.lat, lng=payload.lng, summary=payload.summary
        )
        s.add(site)
        await s.commit()
        await s.refresh(site)
        return SiteOut(id=site.id, name=site.name, country=site.country, lat=site.lat, lng=site.lng)
