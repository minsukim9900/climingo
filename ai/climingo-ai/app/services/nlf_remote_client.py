"""Remote NLF inference 호출 (외부 GPU 서버 — tunnel 경유).

흐름:
    FastAPI → presigned GET URL 발급 (storage_service)
    → POST NLF_REMOTE_URL/embed-url json={"image_url": <presigned>}
    → 외부 서버: requests.get(url) → NLF inference → 7-dim 반환

이미지 bytes 자체는 tunnel 통과하지 않음 (bandwidth 한계 회피, S3 cred 노출 X).
"""

from __future__ import annotations

import math
from typing import List

import httpx

from app.core.config import get_settings
from app.core.exceptions import NlfErrorCode, nlf_error


async def call_remote(presigned_url: str) -> List[float]:
    """POST NLF_REMOTE_URL/embed-url → 7-dim float vector.

    예상 응답:
        {"ok": True, "vector": [v1,...,v7], ...}
        {"ok": False, "error": "no person detected", ...}

    실패 분기:
        timeout                  → 504 INFERENCE_TIMEOUT
        4xx/5xx/네트워크         → 503 INFERENCE_UNAVAILABLE
        non-JSON / vector 부적합 → 502 INFERENCE_BAD_RESPONSE
        ok=False (사람 미검출)   → 422 BODY_NOT_DETECTED
    """
    settings = get_settings()
    if not settings.nlf_remote_url:
        raise nlf_error(
            NlfErrorCode.INFERENCE_UNAVAILABLE,
            "NLF_REMOTE_URL is not configured.",
        )

    endpoint = settings.nlf_remote_url.rstrip("/") + "/embed-url"
    payload = {"image_url": presigned_url}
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
