"""SQLAlchemy + pgvector engine + session helpers."""
from contextlib import contextmanager
from functools import lru_cache
from typing import Iterator

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings


def _require_url() -> str:
    url = get_settings().database_url
    if not url:
        raise RuntimeError(
            "DATABASE_URL is empty. Set the environment variable to "
            "postgresql+psycopg://user:password@host:5432/database"
        )
    return url


@lru_cache
def _engine() -> Engine:
    eng = create_engine(
        _require_url(),
        pool_pre_ping=True,
        pool_size=4,
        max_overflow=4,
        pool_recycle=300,
        future=True,
    )

    # pgvector 의 raw SELECT 결과를 numpy array 로 받기 위해 connection 마다 register_vector.
    @event.listens_for(eng, "connect")
    def _register_pgvector(dbapi_conn, _conn_record):
        try:
            from pgvector.psycopg import register_vector
            register_vector(dbapi_conn)
        except Exception:
            # pgvector extension 미설치 환경 (CI healthcheck 등) — 무시
            pass

    return eng


@lru_cache
def _session_factory() -> sessionmaker[Session]:
    return sessionmaker(_engine(), expire_on_commit=False, future=True)


@contextmanager
def session_scope() -> Iterator[Session]:
    session = _session_factory()()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        try:
            session.close()
        except Exception:
            pass
