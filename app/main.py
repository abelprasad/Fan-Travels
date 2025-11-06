# app/main.py
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import init_db
<<<<<<< HEAD
from app.routes import sites, posts, checkins, comments, exports, gamification

=======
from app.routes import sites, posts, checkins, comments, exports, fandoms
>>>>>>> 1fe3d21 (Front and backend tweaks)

app = FastAPI(
    title="FanTravels API",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# --- CORS ---
origins = (
    settings.CORS_ORIGINS
    if isinstance(settings.CORS_ORIGINS, (list, tuple))
    else [settings.CORS_ORIGINS]
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Health / Root ---
@app.get("/")
async def root():
    return {"status": "ok", "message": "FanTravels API running. See /docs."}

@app.get("/healthz")
async def healthz():
    return {"ok": True}

# --- Routers ---
API = settings.API_PREFIX.rstrip("/")
app.include_router(sites.router,    prefix=f"{API}/sites",     tags=["sites"])
app.include_router(posts.router,    prefix=f"{API}/posts",     tags=["posts"])
app.include_router(checkins.router, prefix=f"{API}/checkins",  tags=["checkins"])
app.include_router(comments.router, prefix=f"{API}/comments",  tags=["comments"])
app.include_router(exports.router,  prefix=f"{API}/exports",   tags=["exports"])
<<<<<<< HEAD
app.include_router(gamification.router, prefix=f"{API}/gamification", tags=["gamification"])


=======
app.include_router(fandoms.router,  prefix=f"{API}",           tags=["fandoms"])
>>>>>>> 1fe3d21 (Front and backend tweaks)

# --- Startup ---
@app.on_event("startup")
async def _startup() -> None:
    await init_db()
