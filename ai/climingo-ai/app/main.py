from contextlib import asynccontextmanager
from datetime import UTC, datetime

from fastapi import FastAPI

from app.api.routes.health import router as health_router
from app.core.config import get_settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.started_at = datetime.now(UTC)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        summary="Climingo AI orchestration service",
        description=(
            "Receives requests from the Spring backend, runs media preprocessing, "
            "delegates heavy AI inference to remote runtimes, and serves results."
        ),
        lifespan=lifespan,
    )
    app.include_router(health_router, prefix=settings.api_prefix)
    return app


app = create_app()
