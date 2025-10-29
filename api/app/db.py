# app/db.py
from __future__ import annotations

from collections.abc import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import text

from .config import settings


class Base(DeclarativeBase):
    """SQLAlchemy 2.0 declarative base."""
    pass


# --- Engine & Session factory (async) ---
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    future=True,
    pool_pre_ping=True,
)

# One session factory for the app
async_session_maker = async_sessionmaker(
    bind=engine,
    expire_on_commit=False,
    class_=AsyncSession,
)


# --- FastAPI dependency: yield an AsyncSession per request ---
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_maker() as session:
        yield session


# --- Dev/Test helpers ---
async def init_db() -> None:
    """Create tables if they don't exist (dev-friendly)."""
    async with engine.begin() as conn:
        # Enable FK constraints on SQLite (noop for other DBs)
        if settings.DATABASE_URL.startswith("sqlite"):
            await conn.execute(text("PRAGMA foreign_keys=ON;"))
        await conn.run_sync(Base.metadata.create_all)


async def reset_db() -> None:
    """Drop and recreate all tables (handy for tests)."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)


__all__ = ["Base", "engine", "async_session_maker", "get_db", "init_db", "reset_db"]
