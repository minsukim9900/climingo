"""problem 좌표 + multi-view embedding 로드 + INSERT 헬퍼.

본 ticket 알고리즘 = problem.top_x/top_y (wall 사진 좌표) 만 사용.
multi-view embedding (top_hold_embedding) 은 148 endpoint 등록만 유지, 분류 알고리즘에서 사용 X.
"""
import numpy as np
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.pipeline.utils import ProblemDB, ProblemEntry


def load_problems_for_wall(session: Session, wall_id: int) -> ProblemDB:
    """주어진 wall 의 problem 좌표 (top_x, top_y, level) 로드. embedding 미사용."""
    rows = session.execute(
        text(
            """
            SELECT problem_id, climbing_center_wall_id AS wall_id,
                   top_x, top_y, level
            FROM problem
            WHERE climbing_center_wall_id = :wall_id
            """
        ),
        {"wall_id": int(wall_id)},
    ).all()

    db = ProblemDB()
    for row in rows:
        key = str(row.problem_id)
        db.problems[key] = ProblemEntry(
            problem_id=key,
            wall_id=str(row.wall_id),
            name=f"problem_{row.problem_id}",
            color="unknown",
            number=0,
            top_hold_embedding=np.zeros(0, dtype=np.float32),
            top_hold_color_hint="green",
            level=int(row.level),
            top_x=int(row.top_x),
            top_y=int(row.top_y),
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
