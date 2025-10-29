# app/config.py
from functools import lru_cache
from typing import List, Optional

from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # --- Core ---
    DATABASE_URL: str = "sqlite+aiosqlite:///./dev.db"
    API_PREFIX: str = "/api"
    DEBUG: bool = True

    # --- CORS / Security ---
    # Accept a comma-separated string or a JSON-style list in .env
    CORS_ORIGINS: List[AnyHttpUrl] = ["http://localhost:3000"]  # e.g., http://127.0.0.1:3000
    SECRET_KEY: str = "change-this"
    ACCESS_TOKEN_EXPIRES_MIN: int = 60

    # --- S3 / Object storage (optional) ---
    S3_ENDPOINT: Optional[str] = None
    S3_BUCKET: Optional[str] = None
    S3_ACCESS_KEY: Optional[str] = None
    S3_SECRET_KEY: Optional[str] = None

    # pydantic-settings config
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def split_origins(cls, v):
        """
        Allow CORS_ORIGINS to be provided as:
        - a comma-separated string: "http://localhost:3000,http://127.0.0.1:3000"
        - or a JSON-like list in the .env
        """
        if isinstance(v, str):
            return [o.strip() for o in v.split(",") if o.strip()]
        return v


@lru_cache
def get_settings() -> Settings:
    return Settings()


# convenient singleton import
settings = get_settings()
