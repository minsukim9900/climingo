from datetime import UTC, datetime

from fastapi import APIRouter, Request

from app.core.config import get_settings

router = APIRouter(tags=["Health"])


@router.get("/health", summary="AI server health check")
async def read_health(request: Request) -> dict[str, object]:
    settings = get_settings()
    now = datetime.now(UTC)
    started_at = getattr(request.app.state, "started_at", None)
    uptime_seconds = int((now - started_at).total_seconds()) if started_at else None

    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.app_env,
        "version": settings.app_version,
        "timestamp": now.isoformat(),
        "uptimeSeconds": uptime_seconds,
        "storageBackend": settings.storage_backend,
        "s3EndpointUrl": settings.s3_endpoint_url,
    }
