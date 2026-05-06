from __future__ import annotations

from dataclasses import dataclass

import psycopg
from psycopg.rows import dict_row

from app.core.config import Settings, get_settings
from app.core.exceptions import AiServiceException


@dataclass(frozen=True)
class WallEmbeddingMatch:
    wall_id: int
    wall_image_object_key: str
    match_score: float


class WallEmbeddingRepository:
    def __init__(self, *, settings: Settings) -> None:
        self._settings = settings

    def upsert_wall_embedding(
        self,
        *,
        wall_id: int,
        wall_image_object_key: str,
        embedding: list[float],
    ) -> None:
        self._validate_embedding(embedding)
        vector = self._vector_literal(embedding)

        with self._connect() as connection:
            with connection.transaction():
                connection.execute(
                    """
                    DELETE FROM wall_embedding
                    WHERE wall_id = %s AND wall_image_url = %s
                    """,
                    (wall_id, wall_image_object_key),
                )
                connection.execute(
                    """
                    INSERT INTO wall_embedding
                        (wall_id, embedding, wall_image_url, created_at, updated_at)
                    VALUES
                        (%s, %s::vector, %s, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                    """,
                    (wall_id, vector, wall_image_object_key),
                )

    def find_nearest_wall(self, embedding: list[float]) -> WallEmbeddingMatch | None:
        self._validate_embedding(embedding)
        vector = self._vector_literal(embedding)

        with self._connect() as connection:
            row = connection.execute(
                """
                SELECT
                    wall_id,
                    wall_image_url,
                    1 - (embedding <=> %s::vector) AS match_score
                FROM wall_embedding
                ORDER BY embedding <=> %s::vector
                LIMIT 1
                """,
                (vector, vector),
            ).fetchone()

        if row is None:
            return None

        return WallEmbeddingMatch(
            wall_id=int(row["wall_id"]),
            wall_image_object_key=str(row["wall_image_url"]),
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

        if self._settings.database_auto_init:
            self._initialize_schema(connection)

        return connection

    def _initialize_schema(self, connection: psycopg.Connection) -> None:
        try:
            connection.execute("CREATE EXTENSION IF NOT EXISTS vector")
            connection.execute(
                f"""
                CREATE TABLE IF NOT EXISTS wall_embedding (
                    wall_embedding_id BIGSERIAL PRIMARY KEY,
                    wall_id BIGINT NOT NULL,
                    embedding VECTOR({self._settings.embedding_dimensions}) NOT NULL,
                    wall_image_url TEXT NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            connection.execute(
                """
                CREATE INDEX IF NOT EXISTS wall_embedding_wall_image_idx
                ON wall_embedding (wall_id, wall_image_url)
                """
            )
            connection.execute(
                """
                CREATE INDEX IF NOT EXISTS wall_embedding_embedding_hnsw_idx
                ON wall_embedding
                USING hnsw (embedding vector_cosine_ops)
                """
            )
            connection.commit()
        except psycopg.Error as exc:
            connection.rollback()
            raise AiServiceException(
                status_code=500,
                code="DATABASE_SCHEMA_INIT_FAILED",
                message=f"Failed to initialize wall embedding schema: {exc}",
            ) from exc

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
        return (
            self._settings.database_url
            .replace("postgresql+psycopg://", "postgresql://", 1)
            .replace("postgresql+psycopg2://", "postgresql://", 1)
        )


def get_wall_embedding_repository() -> WallEmbeddingRepository:
    return WallEmbeddingRepository(settings=get_settings())
