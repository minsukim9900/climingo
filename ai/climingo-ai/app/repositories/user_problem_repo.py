"""user_problem 테이블 SELECT/UPDATE."""
from dataclasses import dataclass
from datetime import date

from sqlalchemy import text
from sqlalchemy.orm import Session


@dataclass(frozen=True)
class UserProblemRow:
    user_problem_id: int
    user_id: int
    problem_id: int | None
    status: str
    video_object_key: str


def fetch_user_problem_for_classify(
    session: Session, user_problem_id: int
) -> UserProblemRow | None:
    row = session.execute(
        text(
            """
            SELECT user_problem_id, user_id, problem_id, status, video_object_key
            FROM user_problem
            WHERE user_problem_id = :id
            """
        ),
        {"id": user_problem_id},
    ).first()
    if row is None:
        return None
    return UserProblemRow(
        user_problem_id=int(row.user_problem_id),
        user_id=int(row.user_id),
        problem_id=int(row.problem_id) if row.problem_id is not None else None,
        status=str(row.status),
        video_object_key=str(row.video_object_key),
    )


def update_success_with_ai_inference(
    session: Session,
    user_problem_id: int,
    ai_problem_id: int,
    completed_on: date,
) -> None:
    session.execute(
        text(
            """
            UPDATE user_problem
            SET status = 'SUCCESS',
                problem_id = :pid,
                completed_date = :d,
                updated_at = NOW()
            WHERE user_problem_id = :id
            """
        ),
        {"id": user_problem_id, "pid": ai_problem_id, "d": completed_on},
    )


def mark_fail(
    session: Session, user_problem_id: int, completed_on: date
) -> None:
    session.execute(
        text(
            """
            UPDATE user_problem
            SET status = 'FAIL',
                completed_date = :d,
                updated_at = NOW()
            WHERE user_problem_id = :id
            """
        ),
        {"id": user_problem_id, "d": completed_on},
    )
