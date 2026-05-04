# climingo-ai

FastAPI based AI service for Climingo. The Spring backend owns auth, upload
completion, and business data. This service receives storage `objectKey` values,
loads uploaded media from local storage, MinIO, or S3, then runs AI pipelines.

## Current API Surface

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/ai/walls/embeddings` | Create wall image embeddings and persist them in pgvector |
| `POST` | `/ai/walls/search` | Embed a search image and return the nearest wall candidate |
| `POST` | `/ai/problems/embeddings` | Stub for problem top-hold image embeddings |
| `POST` | `/ai/body-embedding` | Stub for user body embedding extraction |
| `POST` | `/ai/user-problems/classify` | Stub for uploaded climbing video classification |
| `GET` | `/health`, `/api/v1/health` | Health check |

Swagger is available at `http://localhost:8000/docs`.

## Local Run

Local compose starts:

- `climingo-ai`: FastAPI app
- `climingo-postgres`: Postgres 16 with pgvector
- `climingo-minio`: local S3-compatible storage
- `climingo-minio-init`: bucket bootstrap job

```bash
cp .env.example .env
docker compose --profile local up --build
```

Useful local URLs:

| Service | URL |
| --- | --- |
| FastAPI | `http://localhost:8000` |
| Swagger | `http://localhost:8000/docs` |
| MinIO API | `http://localhost:9000` |
| MinIO Console | `http://localhost:9001` |
| Postgres | `localhost:5432` |

## Production Run

Production should use the same image and switch only environment values.

```bash
cp .env.prod.example .env.prod
docker compose --env-file .env.prod -f compose-prod.yml up -d
```

Required production values:

```env
APP_ENV=prod
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB_NAME
DATABASE_AUTO_INIT=false
STORAGE_BACKEND=s3
S3_ENDPOINT_URL=
S3_REGION=ap-northeast-2
S3_BUCKET=climingo-prod
S3_ADDRESSING_STYLE=virtual
```

When AWS IAM role based auth is used, leave `S3_ACCESS_KEY` and
`S3_SECRET_KEY` empty.

## Wall Embedding Flow

The wall pipeline is implemented end-to-end.

1. Client uploads wall/search images through Spring-issued presigned URLs.
2. Spring records upload completion and calls FastAPI with storage `objectKey`.
3. FastAPI loads the image from MinIO/S3/local storage.
4. `ImageEmbeddingProvider` creates a 768-dimensional embedding.
5. `WallEmbeddingRepository` stores the vector in Postgres pgvector.
6. Search embeds the query image and orders candidates by cosine similarity.

Current embedding provider:

- File: `app/services/image_embedding_provider.py`
- Name: `GridImageEmbeddingProvider`
- Runs inside the `climingo-ai` container
- Uses Pillow to resize the image to `16x16` RGB and flatten pixels into 768 dimensions
- Does not call Codex, OpenAI, or any external inference API

This provider is for pipeline validation. It should be replaced by a real image
embedding model such as CLIP, SigLIP, or DINOv2 before production-quality visual
search.

More technical details live in `docs/wall-embedding-flow.md`.

## Environment

Core app settings:

```env
APP_NAME=climingo-ai
APP_ENV=local
APP_VERSION=0.1.0
APP_HOST=0.0.0.0
APP_PORT=8000
HOST_PORT=8000
API_PREFIX=/api/v1
```

Storage settings:

```env
STORAGE_BACKEND=s3
MEDIA_LOCAL_ROOT=/tmp/climingo-ai
MEDIA_SAMPLE_BYTES=1048576
MEDIA_ALLOW_MISSING_OBJECTS=false
S3_ENDPOINT_URL=http://minio:9000
S3_REGION=us-east-1
S3_BUCKET=climingo
S3_ADDRESSING_STYLE=path
```

Vector DB and embedding settings:

```env
DATABASE_URL=postgresql://climingo:change-me@postgres:5432/climingo
DATABASE_AUTO_INIT=true
EMBEDDING_BACKEND=grid
EMBEDDING_DIMENSIONS=768
IMAGE_EMBEDDING_MAX_BYTES=20971520
WALL_SEARCH_MIN_SCORE=0.7
```

## Runbook

- `MEDIA_OBJECT_NOT_FOUND`: Spring called AI before the media object existed, or the bucket/key does not match.
- `OBJECT_KEY_INVALID`: The API received a URL or absolute path. Send storage keys like `images/walls/78/front.jpg`.
- `DATABASE_NOT_CONFIGURED`: Set `DATABASE_URL` for wall embedding persistence/search.
- `DATABASE_SCHEMA_INIT_FAILED`: Check that the target database supports the `vector` extension.
- `NO_WALL_EMBEDDINGS`: Search was called before wall embeddings were created.
- `NO_MATCH`: The nearest candidate score is below `WALL_SEARCH_MIN_SCORE`.

## Development Checks

```bash
python -m compileall app
docker compose -f compose.yml --profile local config
docker compose --env-file .env.prod.example -f compose-prod.yml config
docker compose -p climingo-ai-ci -f compose-ci.yml up --build --abort-on-container-exit --exit-code-from smoke
```
