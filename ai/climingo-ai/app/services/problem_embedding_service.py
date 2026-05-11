"""problem top hold close-up 사진 → ResNet50 임베딩 → DB UPDATE."""
from __future__ import annotations

from pathlib import Path
from tempfile import TemporaryDirectory

from app.core.exceptions import AiServiceException
from app.infrastructure.db import session_scope
from app.pipeline.holds import embed_holds
from app.pipeline.utils import imread_unicode
from app.repositories.problem_repo import update_problem_top_embedding
from app.schemas.problems import ProblemTopImageInput
from app.services.storage_service import StorageService


def update_problem_embeddings(
    images: list[ProblemTopImageInput],
    storage: StorageService,
) -> None:
    with TemporaryDirectory(prefix="climingo-148-") as tmp_root:
        tmp = Path(tmp_root)
        for idx, image in enumerate(images):
            local_path = tmp / f"img_{idx}.bin"
            storage.download_to_path(image.objectKey, local_path)
            img = imread_unicode(local_path)
            h, w = img.shape[:2]
            emb = embed_holds(img, [{"bbox": [0, 0, w, h]}])
            if emb is None or len(emb) == 0:
                raise AiServiceException(
                    status_code=500,
                    code="EMBEDDING_FAILED",
                    message="ResNet50 embedding failed.",
                )
            with session_scope() as session:
                ok = update_problem_top_embedding(
                    session,
                    image.problemTopEmbeddingId,
                    emb[0],
                )
            if not ok:
                raise AiServiceException(
                    status_code=404,
                    code="EMBEDDING_NOT_FOUND",
                    message=f"problem_top_embedding {image.problemTopEmbeddingId} not found.",
                )
