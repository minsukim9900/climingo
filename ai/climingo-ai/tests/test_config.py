from app.core.config import Settings


def test_psycopg_database_url_strips_sqlalchemy_driver() -> None:
    settings = Settings(
        DATABASE_URL="postgresql+psycopg://postgres:postgres@postgres:5432/postgres"
    )

    assert settings.psycopg_database_url == (
        "postgresql://postgres:postgres@postgres:5432/postgres"
    )


def test_psycopg_database_url_keeps_plain_postgresql_url() -> None:
    settings = Settings(
        DATABASE_URL="postgresql://postgres:postgres@postgres:5432/postgres"
    )

    assert settings.psycopg_database_url == (
        "postgresql://postgres:postgres@postgres:5432/postgres"
    )
