from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.exceptions import ServiceUnavailableError
from app.db.session import get_db

router = APIRouter(tags=["System"])


@router.get("/health")
def health(settings: Settings = Depends(get_settings)) -> dict:
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "app_env": settings.APP_ENV,
        "demo_mode": settings.DEMO_MODE,
        "engine_mode": settings.INTELLIGENCE_ENGINE_MODE,
    }


@router.get("/health/ready")
def health_ready(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict:
    try:
        db.execute(text("SELECT 1"))
    except Exception as exc:
        raise ServiceUnavailableError("Database connectivity check failed.") from exc

    return {
        "status": "ready",
        "database": "connected",
        "app_env": settings.APP_ENV,
        "engine_mode": settings.INTELLIGENCE_ENGINE_MODE,
    }
