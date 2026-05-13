"""PostgreSQL pgvector UPDATE for body_embedding.

명세 ai body-embedding 'line 8' — Spring 은 호출만, FastAPI 가
users.body_embedding + users.body_object_key 를 직접 적재.
"""

from __future__ import annotations

from typing import Sequence

import psycopg
from pgvector.psycopg import register_vector

from app.core.config import get_settings
from app.core.exceptions import NlfErrorCode, nlf_error


def update_user_body_embedding(
    user_id: int,
    vector: Sequence[float],
    object_key: str,
) -> None:
    """users.body_embedding + body_object_key 를 단일 transaction 으로 UPDATE.

    rowcount != 1 → USER_NOT_FOUND (404) raise + 자동 rollback.
    psycopg / SQL 레벨 실패 → DB_UPDATE_FAILED (500).
    """
    settings = get_settings()

    try:
        with psycopg.connect(settings.psycopg_database_url) as conn:
            register_vector(conn)
            with conn.cursor() as cur:
                cur.execute(
                    """
                    UPDATE users
                       SET body_embedding = %s,
                           body_object_key = %s,
                           updated_at = NOW()
                     WHERE user_id = %s
                    """,
                    (list(vector), object_key, user_id),
                )
                if cur.rowcount != 1:
                    conn.rollback()
                    raise nlf_error(
                        NlfErrorCode.USER_NOT_FOUND,
                        f"user_id={user_id} not found",
                    )
                conn.commit()
    except psycopg.Error as exc:
        raise nlf_error(
            NlfErrorCode.DB_UPDATE_FAILED,
            f"DB update failed: {exc}",
        ) from exc
