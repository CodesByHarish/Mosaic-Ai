from functools import lru_cache
from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    APP_NAME: str = "Mosaic AI"
    APP_VERSION: str = "0.1.0"
    API_V1_PREFIX: str = "/api/v1"

    APP_ENV: Literal["development", "staging", "production"] = "development"
    DEMO_MODE: bool = True
    DEV_AUTH_ENABLED: bool = True

    DATABASE_URL: str = (
        "postgresql+psycopg://mosaic:mosaic_dev_password@localhost:5432/mosaic_ai"
    )
    TEST_DATABASE_URL: str | None = None

    FRONTEND_URL: str = "http://localhost:3000"
    BACKEND_URL: str = "http://localhost:8000"
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_PUBLISHABLE_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    SUPABASE_JWT_SECRET: str = ""

    # Intelligence Engine
    INTELLIGENCE_ENGINE_MODE: Literal["mock", "unavailable", "production"] = "mock"

    # Optional Integrations (Backend-only)
    GROQ_API_KEY: str = ""
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "http://localhost:8000/api/v1/mail/oauth/callback"
    STORAGE_BUCKET: str = "mosaic-documents"

    # Security & Logging
    LOG_LEVEL: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"
    MAX_REQUEST_SIZE_BYTES: int = 10 * 1024 * 1024  # 10 MB
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = 120

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def normalize_cors(cls, v: str | list[str]) -> str:
        if isinstance(v, list):
            return ",".join(v)
        return v

    @property
    def cors_origins_list(self) -> list[str]:
        origins = [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]
        if self.FRONTEND_URL and self.FRONTEND_URL not in origins:
            origins.append(self.FRONTEND_URL)
        return origins

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"

    @property
    def is_development(self) -> bool:
        return self.APP_ENV == "development"

    @property
    def is_dev_auth_active(self) -> bool:
        return self.is_development and self.DEV_AUTH_ENABLED

    @model_validator(mode="after")
    def validate_production_safety(self) -> "Settings":
        if self.APP_ENV == "production":
            if self.DEV_AUTH_ENABLED:
                raise ValueError(
                    "SECURITY ERROR: DEV_AUTH_ENABLED must be false when APP_ENV=production."
                )
            if self.DEMO_MODE:
                raise ValueError(
                    "SECURITY ERROR: DEMO_MODE must be false when APP_ENV=production."
                )
            if self.INTELLIGENCE_ENGINE_MODE == "mock":
                raise ValueError(
                    "SECURITY ERROR: INTELLIGENCE_ENGINE_MODE cannot be 'mock' in production."
                )
            if not self.SUPABASE_URL or not (
                self.SUPABASE_JWT_SECRET or self.SUPABASE_SERVICE_ROLE_KEY
            ):
                raise ValueError(
                    "CONFIGURATION ERROR: Production requires SUPABASE_URL and JWT/Service Role credentials."
                )
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
