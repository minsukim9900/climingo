"""Remote NLF inference client.

Production/Colab should use the URL mode: FastAPI generates a short-lived
presigned GET URL and the GPU server downloads the image itself.

Laptop-local experiments can use bytes mode: FastAPI reads the image and posts
the file bytes to the local NLF server. This avoids Docker/MinIO hostname issues.
"""

from __future__ import annotations

import math
from typing import List

import httpx

from app.core.config import get_settings
from app.core.exceptions import NlfErrorCode, nlf_error


def _endpoint(path: str) -> str:
    settings = get_settings()
    if not settings.nlf_remote_url:
        raise nlf_error(
            NlfErrorCode.INFERENCE_UNAVAILABLE,
            "NLF_REMOTE_URL is not configured.",
        )
    return settings.nlf_remote_url.rstrip("/") + path


def _parse_vector(data: dict) -> List[float]:
    if not data.get("ok", False):
        raise nlf_error(
            NlfErrorCode.BODY_NOT_DETECTED,
            str(data.get("error", "no person detected in image")),
        )

    vector = data.get("vector")
    if not isinstance(vector, list) or len(vector) != 7:
        raise nlf_error(
            NlfErrorCode.INFERENCE_BAD_RESPONSE,
            f"NLF response vector is not a list of length 7: {vector!r}",
        )

    try:
        normalized = [float(v) for v in vector]
    except (TypeError, ValueError) as exc:
        raise nlf_error(
            NlfErrorCode.INFERENCE_BAD_RESPONSE,
            f"NLF response vector contains non-numeric values: {vector!r}",
        ) from exc

    if not all(math.isfinite(v) for v in normalized):
        raise nlf_error(
            NlfErrorCode.INFERENCE_BAD_RESPONSE,
            f"NLF response vector contains non-finite values: {normalized}",
        )

    return normalized


async def _post_json(endpoint: str, payload: dict) -> List[float]:
    settings = get_settings()
    timeout = httpx.Timeout(settings.request_timeout_seconds)

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(endpoint, json=payload)
    except httpx.TimeoutException as exc:
        raise nlf_error(
            NlfErrorCode.INFERENCE_TIMEOUT,
            f"NLF inference timed out after {settings.request_timeout_seconds}s",
        ) from exc
    except httpx.HTTPError as exc:
        raise nlf_error(
            NlfErrorCode.INFERENCE_UNAVAILABLE,
            f"NLF inference unreachable: {exc}",
        ) from exc

    return _parse_response(response)


async def _post_file(endpoint: str, image_bytes: bytes) -> List[float]:
    settings = get_settings()
    timeout = httpx.Timeout(settings.request_timeout_seconds)
    files = {"image": ("body.jpg", image_bytes, "application/octet-stream")}

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(endpoint, files=files)
    except httpx.TimeoutException as exc:
        raise nlf_error(
            NlfErrorCode.INFERENCE_TIMEOUT,
            f"NLF inference timed out after {settings.request_timeout_seconds}s",
        ) from exc
    except httpx.HTTPError as exc:
        raise nlf_error(
            NlfErrorCode.INFERENCE_UNAVAILABLE,
            f"NLF inference unreachable: {exc}",
        ) from exc

    return _parse_response(response)


def _parse_response(response: httpx.Response) -> List[float]:
    if response.status_code >= 400:
        raise nlf_error(
            NlfErrorCode.INFERENCE_UNAVAILABLE,
            f"NLF inference HTTP {response.status_code}: {response.text[:200]}",
        )

    try:
        data = response.json()
    except ValueError as exc:
        raise nlf_error(
            NlfErrorCode.INFERENCE_BAD_RESPONSE,
            "NLF inference response was not valid JSON.",
        ) from exc

    return _parse_vector(data)


async def call_remote_url(presigned_url: str) -> List[float]:
    return await _post_json(_endpoint("/embed-url"), {"image_url": presigned_url})


async def call_remote_bytes(image_bytes: bytes) -> List[float]:
    return await _post_file(_endpoint("/embed-bytes"), image_bytes)


async def call_remote(presigned_url: str) -> List[float]:
    """Backward-compatible URL mode wrapper."""
    return await call_remote_url(presigned_url)
