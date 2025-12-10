# app/db.py
from __future__ import annotations

from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import declarative_base

from app.config import settings


# Base for models to inherit
Base = declarative_base()

# Async engine & session factory
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,  # show SQL in logs if DEBUG=true
    future=True,
)

SessionLocal = async_sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False,
    class_=AsyncSession,
)

# FastAPI dependency (preferred)
async def get_session() -> AsyncGenerator[AsyncSession, None]:
    async with SessionLocal() as session:
        yield session

# Back-compat alias if some routers still import get_db
get_db = get_session

# Create tables on startup (dev)
async def init_db() -> None:
    # Import models so their tables are registered on Base.metadata
    from app import models  # noqa: F401
    from app import models_gamification  # noqa: F401

    async with engine.begin() as conn:
        # Create all tables that don't yet exist
        await conn.run_sync(Base.metadata.create_all)
