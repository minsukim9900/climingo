from contextlib import asynccontextmanager
from datetime import UTC, datetime

from fastapi import FastAPI

from app.api.routes.health import router as health_router
from app.api.routes.problems import router as problems_router
from app.api.routes.user_problems import router as user_problems_router
from app.api.routes.users import router as users_router
from app.api.routes.walls import router as walls_router
from app.core.config import get_settings
from app.core.exceptions import AiServiceException, ai_service_exception_handler
from app.core.pipeline_runtime import warmup_pipeline_models


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.started_at = datetime.now(UTC)
    # main thread 에서 eager load → background task 의 thread-unsafe lazy init race 차단.
    warmup_pipeline_models()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        summary="Climingo AI orchestration service",
        description=(
            "Receives objectKey-based AI jobs from the Spring backend. "
            "Spring owns client-upload (PUT) presigned URLs and upload completion. "
            "FastAPI reads media by objectKey, runs AI processing, and "
            "(for outbound inference delegation — e.g. NLF body embedding via Colab GPU) "
            "issues short-lived GET presigned URLs so S3 credentials never leave the AI service."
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
    return app


app = create_app()
