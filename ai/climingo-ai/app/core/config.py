from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = Field(default="climingo-ai", validation_alias="APP_NAME")
    app_env: str = Field(default="local", validation_alias="APP_ENV")
    app_version: str = Field(default="0.1.0", validation_alias="APP_VERSION")
    app_host: str = Field(default="0.0.0.0", validation_alias="APP_HOST")
    app_port: int = Field(default=8000, validation_alias="APP_PORT")
    app_log_level: str = Field(default="INFO", validation_alias="APP_LOG_LEVEL")
    api_prefix: str = Field(default="/api/v1", validation_alias="API_PREFIX")
    backend_base_url: str = Field(
        default="http://backend:8080", validation_alias="BACKEND_BASE_URL"
    )
    inference_colab_base_url: str = Field(
        default="", validation_alias="INFERENCE_COLAB_BASE_URL"
    )
    inference_cloudflare_base_url: str = Field(
        default="", validation_alias="INFERENCE_CLOUDFLARE_BASE_URL"
    )
    media_temp_dir: str = Field(
        default="/tmp/climingo-ai", validation_alias="MEDIA_TEMP_DIR"
    )
    request_timeout_seconds: int = Field(
        default=60, validation_alias="REQUEST_TIMEOUT_SECONDS"
    )
    storage_backend: Literal["local", "s3"] = Field(
        default="s3", validation_alias="STORAGE_BACKEND"
    )
    media_local_root: str = Field(
        default="/tmp/climingo-ai", validation_alias="MEDIA_LOCAL_ROOT"
    )
    media_sample_bytes: int = Field(
        default=1_048_576, validation_alias="MEDIA_SAMPLE_BYTES"
    )
    media_allow_missing_objects: bool = Field(
        default=False, validation_alias="MEDIA_ALLOW_MISSING_OBJECTS"
    )
    s3_endpoint_url: str | None = Field(
        default=None, validation_alias="S3_ENDPOINT_URL"
    )
    s3_access_key: str = Field(default="", validation_alias="S3_ACCESS_KEY")
    s3_secret_key: str = Field(default="", validation_alias="S3_SECRET_KEY")
    s3_region: str = Field(default="us-east-1", validation_alias="S3_REGION")
    s3_bucket: str = Field(default="", validation_alias="S3_BUCKET")
    s3_addressing_style: Literal["path", "virtual"] = Field(
        default="path", validation_alias="S3_ADDRESSING_STYLE"
    )

    # CI 호환성: 빈 상태로 startup, DB 접근 시 RuntimeError.
    pgvector_url: str = Field(default="", validation_alias="PGVECTOR_URL")

    pipeline_warmup_on_startup: bool = Field(
        default=False, validation_alias="PIPELINE_WARMUP_ON_STARTUP"
    )
    pipeline_sample_fps: float = Field(default=2.0, validation_alias="PIPELINE_SAMPLE_FPS")
    pipeline_sticker_every_n: int = Field(default=1, validation_alias="PIPELINE_STICKER_EVERY_N")
    pipeline_top_hold_every_n: int = Field(default=1, validation_alias="PIPELINE_TOP_HOLD_EVERY_N")
    pipeline_hand_every_n: int = Field(default=1, validation_alias="PIPELINE_HAND_EVERY_N")
    pipeline_radius_px: float = Field(default=200.0, validation_alias="PIPELINE_RADIUS_PX")
    pipeline_top_k_per_sticker: int = Field(default=3, validation_alias="PIPELINE_TOP_K_PER_STICKER")
    pipeline_min_video_sec: float = Field(default=5.0, validation_alias="PIPELINE_MIN_VIDEO_SEC")


@lru_cache
def get_settings() -> Settings:
    return Settings()
