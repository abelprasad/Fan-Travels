from fastapi import APIRouter, Response
from sqlalchemy import text
from app.db import async_session

router = APIRouter()

@router.get("/checkins.csv")
async def export_checkins_csv():
    # NOTE: add auth/role-check for "researcher" later
    async with async_session() as s:
        rows = (await s.execute(text("""
            SELECT c.created_at, c.user_id, c.site_id, s.country, c.lat, c.lng
            FROM check_ins c
            JOIN unesco_sites s ON s.id = c.site_id
            ORDER BY c.created_at DESC
            LIMIT 10000
        """))).mappings().all()

    csv = "timestamp,user_id,site_id,country,lat,lng\n" + "\n".join(
        f"{r['created_at']},{r['user_id']},{r['site_id']},{r['country']},{round(r['lat'],4)},{round(r['lng'],4)}"
        for r in rows
    )
    return Response(content=csv, media_type="text/csv")
