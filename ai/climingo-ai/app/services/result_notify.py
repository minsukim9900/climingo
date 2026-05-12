"""영상 분류 결과 Spring 알림."""
from __future__ import annotations

import logging

import httpx

from app.core.config import get_settings

log = logging.getLogger(__name__)


def notify_classify_result(user_id: int, problem_id: int, state: str) -> None:
    """POST {backend}/ai/user-problem/result. 실패는 swallow."""
    settings = get_settings()
    url = settings.backend_base_url.rstrip("/") + "/ai/user-problem/result"
    payload = {"userId": int(user_id), "problemId": int(problem_id), "state": state}
    try:
        resp = httpx.post(url, json=payload, timeout=settings.request_timeout_seconds)
        if resp.status_code >= 400:
            log.warning(
                f"result notify non-2xx url={url} status={resp.status_code} body={resp.text[:200]}"
            )
        else:
            log.info(f"result notify OK url={url} payload={payload}")
    except Exception as exc:
        log.warning(f"result notify failed url={url} payload={payload}: {exc}")
