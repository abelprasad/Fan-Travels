from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db import init_db
from app.routes import sites, posts, checkins, comments, exports

app = FastAPI(title="Fan Heritage API", version="0.1")

# 🔓 allow the web app to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # add your deployed domain later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"status": "ok", "message": "Fan Heritage API running. See /docs."}

app.include_router(sites.router, prefix="/sites", tags=["sites"])
app.include_router(posts.router, prefix="/posts", tags=["posts"])
app.include_router(checkins.router, prefix="/checkins", tags=["checkins"])
app.include_router(comments.router, prefix="/comments", tags=["comments"])
app.include_router(exports.router, prefix="/exports", tags=["exports"])

@app.on_event("startup")
async def _startup():
    await init_db()
