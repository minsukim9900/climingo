"""problem 좌표 SELECT + problem_top_embedding UPDATE 헬퍼.

본 ticket 알고리즘 = problem.top_x/top_y (wall 사진 좌표) 만 사용.
148 endpoint = Spring 이 사전 INSERT 한 row 의 top_embedding 컬럼만 UPDATE.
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


def update_problem_top_embedding(
    session: Session,
    problem_top_embedding_id: int,
    embedding: list[float] | np.ndarray,
) -> bool:
    """problem_top_embedding 의 top_embedding 컬럼 UPDATE. False = row not found."""
    if isinstance(embedding, np.ndarray):
        emb_list = embedding.tolist()
    else:
        emb_list = list(embedding)

    result = session.execute(
        text(
            """
            UPDATE problem_top_embedding
            SET top_embedding = :emb,
                updated_at = NOW()
            WHERE problem_top_embedding_id = :id
            """
        ),
        {"id": problem_top_embedding_id, "emb": emb_list},
    )
    return result.rowcount > 0
