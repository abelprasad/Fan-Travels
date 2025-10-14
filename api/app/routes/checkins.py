from fastapi import APIRouter, HTTPException
from app.db import async_session
from app.models import CheckIn, UnescoSite
from app.schemas import CheckInCreate

router = APIRouter()

@router.post("")
async def create_checkin(payload: CheckInCreate, user_id: int = 1):
    async with async_session() as s:
        site = await s.get(UnescoSite, payload.site_id)
        if not site:
            raise HTTPException(400, "Invalid site_id")
        ci = CheckIn(user_id=user_id, site_id=payload.site_id, lat=payload.lat, lng=payload.lng)
        s.add(ci)
        await s.commit()
    return {"status": "ok"}
