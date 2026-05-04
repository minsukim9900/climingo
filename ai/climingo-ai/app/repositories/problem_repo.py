"""problem_top_embedding JOIN problem 로드 (multi-view) + INSERT 헬퍼."""
import numpy as np
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.pipeline.utils import ProblemDB, ProblemEntry


def load_problem_db_global(session: Session) -> ProblemDB:
    """전 problem 의 multi-view 임베딩 로드. row 마다 별도 ProblemEntry."""
    rows = session.execute(
        text(
            """
            SELECT p.problem_id                    AS problem_id,
                   p.climbing_center_wall_id       AS wall_id,
                   p.level                         AS level,
                   pte.problem_top_embedding_id    AS view_id,
                   pte.top_embedding               AS emb
            FROM problem p
            JOIN problem_top_embedding pte ON pte.problem_id = p.problem_id
            WHERE pte.top_embedding IS NOT NULL
            """
        ),
    ).all()

    db = ProblemDB()
    for row in rows:
        emb = np.asarray(row.emb, dtype=np.float32)
        norm = float(np.linalg.norm(emb))
        if norm > 0:
            emb = emb / norm

        entry_key = f"{row.problem_id}#v{row.view_id}"
        db.problems[entry_key] = ProblemEntry(
            problem_id=str(row.problem_id),
            wall_id=str(row.wall_id),
            name=f"problem_{row.problem_id}",
            color="unknown",
            number=0,
            top_hold_embedding=emb,
            top_hold_color_hint="green",
            level=int(row.level),
        )
    return db


def assert_problem_exists(session: Session, problem_id: int) -> bool:
    row = session.execute(
        text("SELECT 1 FROM problem WHERE problem_id = :pid"),
        {"pid": problem_id},
    ).first()
    return row is not None


def insert_problem_top_embedding(
    session: Session,
    problem_id: int,
    object_key: str,
    image_url: str,
    embedding: list[float] | np.ndarray,
) -> int:
    """problem_top_embedding INSERT, 새 PK 반환. top_embedding 은 pgvector 컬럼."""
    if isinstance(embedding, np.ndarray):
        emb_list = embedding.tolist()
    else:
        emb_list = list(embedding)

    row = session.execute(
        text(
            """
            INSERT INTO problem_top_embedding
                (problem_id, top_image_object_key, top_image_url, top_embedding,
                 created_at, updated_at)
            VALUES (:pid, :okey, :url, :emb, NOW(), NOW())
            RETURNING problem_top_embedding_id
            """
        ),
        {"pid": problem_id, "okey": object_key, "url": image_url, "emb": emb_list},
    ).first()
    return int(row.problem_top_embedding_id)
