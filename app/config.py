# app/config.py
from __future__ import annotations

import os
from pydantic import BaseModel

def _as_bool(v: str | None, default: bool = False) -> bool:
    if v is None:
        return default
    return str(v).strip().lower() in {"1", "true", "yes", "on"}

class Settings(BaseModel):
    # API
    API_PREFIX: str = os.getenv("API_PREFIX", "/api")

    # CORS
    CORS_ORIGINS: list[str] | str = os.getenv("CORS_ORIGINS", "http://localhost:3000")

    # Database (async SQLAlchemy URL)
    # e.g., sqlite+aiosqlite:///./fantravels.db
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./fantravels.db")

    # Logging / debug
    DEBUG: bool = _as_bool(os.getenv("DEBUG"), False)

    # Admin guard for privileged endpoints
    # Send this value in header: X-Admin-Token
    ADMIN_TOKEN: str = os.getenv("ADMIN_TOKEN", "dev-admin-token")

    # JWT Secret Key for authentication
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production-please")

settings = Settings()
