from __future__ import annotations

from dataclasses import dataclass, field
from typing import TYPE_CHECKING

import psycopg
from psycopg.rows import dict_row

from app.core.config import Settings, get_settings
from app.core.exceptions import AiServiceException

if TYPE_CHECKING:
    import numpy as np


@dataclass(frozen=True)
class WallEmbeddingMatch:
    wall_id: int
    wall_image_object_key: str
    match_score: float
    sift_inliers: int | None = None
    # 옵션 7: wall identification 단계의 best (sample, wall) SIFT homography 와 그 sample frame.
    # 값이 있으면 orchestrator 는 _select_best_frame_homography 를 재계산하지 않고 재사용.
    # numpy.ndarray 는 __eq__ ambiguity 회피용으로 비교에서 제외.
    best_homography: "np.ndarray | None" = field(default=None, compare=False)
    best_homography_frame_path: str | None = None


class WallEmbeddingRepository:
    def __init__(self, *, settings: Settings) -> None:
        self._settings = settings

    def update_wall_image_embedding(
        self,
        *,
        climbing_center_wall_image_id: int,
        climbing_center_wall_id: int | None,
        wall_image_object_key: str,
        embedding: list[float],
    ) -> None:
        self._validate_embedding(embedding)
        vector = self._vector_literal(embedding)

        try:
            with self._connect() as connection:
                with connection.transaction():
                    if climbing_center_wall_id is None:
                        result = connection.execute(
                            """
                            UPDATE climbing_center_wall_image
                               SET image_embedding = %s::vector,
                                   updated_at = CURRENT_TIMESTAMP
                             WHERE climbing_center_wall_image_id = %s
                               AND wall_image_object_key = %s
                            """,
                            (
                                vector,
                                climbing_center_wall_image_id,
                                wall_image_object_key,
                            ),
                        )
                    else:
                        result = connection.execute(
                            """
                            UPDATE climbing_center_wall_image
                               SET image_embedding = %s::vector,
                                   updated_at = CURRENT_TIMESTAMP
                             WHERE climbing_center_wall_image_id = %s
                               AND wall_image_object_key = %s
                               AND climbing_center_wall_id = %s
                            """,
                            (
                                vector,
                                climbing_center_wall_image_id,
                                wall_image_object_key,
                                climbing_center_wall_id,
                            ),
                        )
                    if result.rowcount != 1:
                        raise AiServiceException(
                            status_code=404,
                            code="WALL_IMAGE_NOT_FOUND",
                            message=(
                                "climbing_center_wall_image row was not found for "
                                "the given climbingCenterWallImageId/objectKey."
                            ),
                        )
        except AiServiceException:
            raise
        except psycopg.Error as exc:
            raise AiServiceException(
                status_code=500,
                code="DATABASE_QUERY_FAILED",
                message=f"Failed to update wall image embedding: {exc}",
            ) from exc

    def find_nearest_walls_topk(
        self, embedding: list[float], k: int
    ) -> list[WallEmbeddingMatch]:
        """Top-K matches deduplicated by wall_id (best image per wall)."""
        if k < 1:
            return []
        self._validate_embedding(embedding)
        vector = self._vector_literal(embedding)
        fetch = k * 4

        try:
            with self._connect() as connection:
                rows = connection.execute(
                    """
                    SELECT
                        climbing_center_wall_id,
                        wall_image_object_key,
                        1 - (image_embedding <=> %s::vector) AS match_score
                    FROM climbing_center_wall_image
                    WHERE image_embedding IS NOT NULL
                    ORDER BY image_embedding <=> %s::vector
                    LIMIT %s
                    """,
                    (vector, vector, fetch),
                ).fetchall()
        except psycopg.Error as exc:
            raise AiServiceException(
                status_code=500,
                code="DATABASE_QUERY_FAILED",
                message=f"Failed to search wall image embeddings: {exc}",
            ) from exc

        seen: set[int] = set()
        result: list[WallEmbeddingMatch] = []
        for row in rows:
            wid = int(row["climbing_center_wall_id"])
            if wid in seen:
                continue
            seen.add(wid)
            result.append(
                WallEmbeddingMatch(
                    wall_id=wid,
                    wall_image_object_key=str(row["wall_image_object_key"]),
                    match_score=float(row["match_score"]),
                )
            )
            if len(result) >= k:
                break
        return result

    def find_nearest_wall(self, embedding: list[float]) -> WallEmbeddingMatch | None:
        self._validate_embedding(embedding)
        vector = self._vector_literal(embedding)

        try:
            with self._connect() as connection:
                row = connection.execute(
                    """
                    SELECT
                        climbing_center_wall_id,
                        wall_image_object_key,
                        1 - (image_embedding <=> %s::vector) AS match_score
                    FROM climbing_center_wall_image
                    WHERE image_embedding IS NOT NULL
                    ORDER BY image_embedding <=> %s::vector
                    LIMIT 1
                    """,
                    (vector, vector),
                ).fetchone()
        except psycopg.Error as exc:
            raise AiServiceException(
                status_code=500,
                code="DATABASE_QUERY_FAILED",
                message=f"Failed to search wall image embeddings: {exc}",
            ) from exc

        if row is None:
            return None

        return WallEmbeddingMatch(
            wall_id=int(row["climbing_center_wall_id"]),
            wall_image_object_key=str(row["wall_image_object_key"]),
            match_score=float(row["match_score"]),
        )

    def _connect(self) -> psycopg.Connection:
        if not self._settings.database_url:
            raise AiServiceException(
                status_code=500,
                code="DATABASE_NOT_CONFIGURED",
                message="DATABASE_URL must be set to persist and search wall embeddings.",
            )

        try:
            connection = psycopg.connect(
                self._database_url(),
                row_factory=dict_row,
            )
        except psycopg.Error as exc:
            raise AiServiceException(
                status_code=500,
                code="DATABASE_CONNECTION_FAILED",
                message=f"Failed to connect to the vector database: {exc}",
            ) from exc

        return connection

    def _validate_embedding(self, embedding: list[float]) -> None:
        if len(embedding) != self._settings.embedding_dimensions:
            raise AiServiceException(
                status_code=500,
                code="EMBEDDING_DIMENSION_MISMATCH",
                message=(
                    "Embedding dimension does not match "
                    f"EMBEDDING_DIMENSIONS={self._settings.embedding_dimensions}."
                ),
            )

    @staticmethod
    def _vector_literal(embedding: list[float]) -> str:
        return "[" + ",".join(f"{value:.8f}" for value in embedding) + "]"

    def _database_url(self) -> str:
        return self._settings.psycopg_database_url


def get_wall_embedding_repository() -> WallEmbeddingRepository:
    return WallEmbeddingRepository(settings=get_settings())
