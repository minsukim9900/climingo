"""S3 client factory compatible with AWS S3 and S3-compatible providers."""

from __future__ import annotations

from functools import lru_cache

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError
from typing import Any

from app.core.config import Settings, get_settings


def _build_client_config(addressing_style: str) -> Config:
    return Config(
        signature_version="s3v4",
        s3={"addressing_style": addressing_style},
    )


def create_s3_client(settings: Settings) -> Any:
    """
    Build a boto3 S3 client using only environment-provided settings.

    This works for both AWS S3 and S3-compatible endpoints such as MinIO / LocalStack.
    """
    if bool(settings.s3_access_key) ^ bool(settings.s3_secret_key):
        raise ValueError(
            "S3_ACCESS_KEY and S3_SECRET_KEY must both be set or both be omitted."
        )

    if not settings.s3_bucket:
        raise ValueError("S3_BUCKET must be set.")

    client_kwargs: dict[str, object] = {
        "service_name": "s3",
        "config": _build_client_config(settings.s3_addressing_style),
    }

    if settings.s3_region:
        client_kwargs["region_name"] = settings.s3_region

    if settings.s3_endpoint_url:
        client_kwargs["endpoint_url"] = settings.s3_endpoint_url

    if settings.s3_access_key and settings.s3_secret_key:
        client_kwargs["aws_access_key_id"] = settings.s3_access_key
        client_kwargs["aws_secret_access_key"] = settings.s3_secret_key

    try:
        session = boto3.session.Session()
        return session.client(**client_kwargs)
    except ClientError as exc:
        raise RuntimeError(f"Failed to initialize S3 client: {exc}") from exc


@lru_cache
def get_s3_client() -> Any:
    settings = get_settings()
    return create_s3_client(settings)

