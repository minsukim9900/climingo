from contextlib import asynccontextmanager
from datetime import UTC, datetime

from fastapi import FastAPI

from app.api.routes.health import router as health_router
from app.api.routes.upload_url import router as upload_url_router
from app.api.routes.problems import router as problems_router
from app.api.routes.user_problems import router as user_problems_router
from app.api.routes.users import router as users_router
from app.api.routes.walls import router as walls_router
from app.core.config import get_settings
from app.core.exceptions import AiServiceException, ai_service_exception_handler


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
    app.add_exception_handler(AiServiceException, ai_service_exception_handler)
    app.include_router(health_router)
    app.include_router(
        health_router,
        prefix=settings.api_prefix,
        include_in_schema=False,
    )
    app.include_router(walls_router)
    app.include_router(problems_router)
    app.include_router(users_router)
    app.include_router(user_problems_router)
    app.include_router(upload_url_router)
    return app


app = create_app()
