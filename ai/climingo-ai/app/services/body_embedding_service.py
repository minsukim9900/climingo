"""Body embedding extraction (NLF Y-span 정규화 7-dim).

명세 ai body-embedding:
- Spring → POST /ai/body-embedding {userId, height, reach, weight, objectKey}
- FastAPI 가 S3 fetch → NLF inference → users.body_embedding UPDATE
- 응답: {statusCode, message} (디버그 vector 미포함)
- 사진 처리 후 즉시 폐기 (메모리/tempfile)
"""

from __future__ import annotations

import math
from typing import List, Sequence

from app.core.config import get_settings
from app.core.exceptions import NlfErrorCode, nlf_error
from app.schemas.users import BodyEmbeddingRequest, BodyEmbeddingResponse
from app.services import db_service, nlf_inference, nlf_remote_client
from app.services.storage_service import StorageService


def _assert_vector(vec: Sequence[float]) -> None:
    if len(vec) != 7 or not all(math.isfinite(v) for v in vec):
        raise nlf_error(
            NlfErrorCode.INFERENCE_BAD_RESPONSE,
            f"NLF vector must be 7 finite floats, got: {list(vec)!r}",
        )


async def extract_body_embedding(
    request: BodyEmbeddingRequest,
    storage: StorageService,
) -> BodyEmbeddingResponse:
    """objectKey → NLF inference → DB UPDATE → 200 OK.

    NLF_BACKEND env 로 remote (외부 GPU tunnel) / local (컨테이너 GPU) 분기.
    height/reach/weight 는 NLF 7-dim inference 자체에는 미사용
    (DB 에 onboarding survey 시 이미 적재됨).
    """
    settings = get_settings()

    # objectKey 존재 + path 정상화 검증
    storage.load_object(request.objectKey)

    if settings.nlf_backend == "remote":
        presigned_url = storage.generate_presigned_get_url(
            request.objectKey,
            expires_seconds=settings.presigned_url_expire_seconds,
        )
        vector: List[float] = await nlf_remote_client.call_remote(presigned_url)
    else:
        tempfile_path = storage.download_to_tempfile(request.objectKey)
        try:
            vector = nlf_inference.run_local(tempfile_path)
        finally:
            # 사진은 처리 후 즉시 폐기 (메모리/tempfile).
            # S3 객체 자체는 body_object_key 로 영구 유지.
            tempfile_path.unlink(missing_ok=True)

    _assert_vector(vector)

    db_service.update_user_body_embedding(
        user_id=request.userId,
        vector=vector,
        object_key=request.objectKey,
    )

    # 응답에 vector 미포함 (privacy)
    return BodyEmbeddingResponse()
