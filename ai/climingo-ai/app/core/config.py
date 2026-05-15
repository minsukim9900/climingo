from functools import lru_cache
from typing import Literal

from pydantic import AliasChoices, Field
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
    database_url: str = Field(
        default="",
        validation_alias=AliasChoices("DATABASE_URL", "PGVECTOR_URL"),
    )
    embedding_backend: Literal["dinov2"] = Field(
        default="dinov2", validation_alias="EMBEDDING_BACKEND"
    )
    embedding_dimensions: int = Field(
        default=768, validation_alias="EMBEDDING_DIMENSIONS"
    )
    image_embedding_max_bytes: int = Field(
        default=20_971_520, validation_alias="IMAGE_EMBEDDING_MAX_BYTES"
    )
    wall_search_min_score: float = Field(
        default=0.7, validation_alias="WALL_SEARCH_MIN_SCORE"
    )
    wall_sift_top_k: int = Field(
        default=5, validation_alias="WALL_SIFT_TOP_K"
    )
    wall_sift_min_inliers: int = Field(
        default=30, validation_alias="WALL_SIFT_MIN_INLIERS"
    )
    wall_id_sample_count: int = Field(
        default=8, validation_alias="WALL_ID_SAMPLE_COUNT"
    )
    wall_id_margin_threshold: float = Field(
        default=0.10, validation_alias="WALL_ID_MARGIN_THRESHOLD"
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

    postgres_host: str = Field(default="localhost", validation_alias="POSTGRES_HOST")
    postgres_port: int = Field(default=5432, validation_alias="POSTGRES_PORT")
    postgres_db: str = Field(default="climingo", validation_alias="POSTGRES_DB")
    postgres_user: str = Field(default="climingo", validation_alias="POSTGRES_USER")
    postgres_password: str = Field(default="", validation_alias="POSTGRES_PASSWORD")

    nlf_backend: Literal["remote", "local"] = Field(
        default="remote", validation_alias="NLF_BACKEND"
    )
    nlf_remote_input: Literal["url", "bytes"] = Field(
        default="url", validation_alias="NLF_REMOTE_INPUT"
    )
    nlf_remote_url: str = Field(default="", validation_alias="NLF_REMOTE_URL")
    nlf_model_path: str = Field(
        default="/models/nlf_l_multi.torchscript",
        validation_alias="NLF_MODEL_PATH",
    )
    nlf_device: Literal["cuda", "cpu"] = Field(
        default="cuda", validation_alias="NLF_DEVICE"
    )
    presigned_url_expire_seconds: int = Field(
        default=300, validation_alias="PRESIGNED_URL_EXPIRE_SECONDS"
    )

    pipeline_warmup_on_startup: bool = Field(
        default=False, validation_alias="PIPELINE_WARMUP_ON_STARTUP"
    )
    pipeline_sample_fps: float = Field(default=2.0, validation_alias="PIPELINE_SAMPLE_FPS")
    pipeline_min_video_sec: float = Field(default=5.0, validation_alias="PIPELINE_MIN_VIDEO_SEC")

    @property
    def psycopg_database_url(self) -> str:
        return (
            self.database_url
            .replace("postgresql+psycopg://", "postgresql://", 1)
            .replace("postgresql+psycopg2://", "postgresql://", 1)
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
