from functools import lru_cache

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


@lru_cache
def get_settings() -> Settings:
    return Settings()
