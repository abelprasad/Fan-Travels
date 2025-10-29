# app/routes/exports.py
from __future__ import annotations

import csv
import io
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db

router = APIRouter()


@router.get("/checkins.csv", response_class=StreamingResponse)
async def export_checkins_csv(db: AsyncSession = Depends(get_db)):
    """
    Export recent check-ins with site info as CSV.
    TODO: add auth/role-check for 'researcher' or admin.
    """
    try:
        result = await db.execute(
            text(
                """
                SELECT c.created_at, c.user_id, c.site_id, s.country, c.lat, c.lng
                FROM check_ins c
                JOIN unesco_sites s ON s.id = c.site_id
                ORDER BY c.created_at DESC
                LIMIT 10000
                """
            )
        )
        rows = result.mappings().all()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {e}")

    # build CSV in memory
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["timestamp", "user_id", "site_id", "country", "lat", "lng"])
    for r in rows:
        writer.writerow(
            [
                r["created_at"],
                r["user_id"],
                r["site_id"],
                r["country"],
                round(r["lat"], 4),
                round(r["lng"], 4),
            ]
        )
    buffer.seek(0)

    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=checkins.csv"},
    )


@router.get("/sites.csv", response_class=StreamingResponse)
async def export_sites_csv(db: AsyncSession = Depends(get_db)):
    """
    Export all UNESCO sites as CSV for mapping or analysis.
    """
    try:
        result = await db.execute(
            text(
                """
                SELECT id, name, country, lat, lng, summary
                FROM unesco_sites
                ORDER BY country, name
                """
            )
        )
        rows = result.mappings().all()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {e}")

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["id", "name", "country", "lat", "lng", "summary"])
    for r in rows:
        writer.writerow(
            [
                r["id"],
                r["name"],
                r["country"],
                round(r["lat"], 4),
                round(r["lng"], 4),
                (r["summary"] or "").replace("\n", " ").strip(),
            ]
        )
    buffer.seek(0)

    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=sites.csv"},
    )
