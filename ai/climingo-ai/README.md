# climingo-ai

Climingo Spring backend에서 호출하는 FastAPI AI 서버입니다. 클라이언트 업로드 흐름 (PUT presigned URL 발급 + 업로드 완료 통지) 은 Spring 이 소유합니다. FastAPI 는 Spring 이 전달한 `objectKey` 로 이미 업로드된 미디어를 읽어 AI 작업을 수행하며, 외부 GPU 로 inference 를 위임할 때 (예: NLF body embedding 의 Colab cloudflared tunnel) 만 단기 GET presigned URL 을 자체 발급해 S3 자격증명을 외부에 노출하지 않습니다.

## Current API Surface

1. Client -> Spring: request a presigned upload URL
2. Spring -> S3/MinIO: create the presigned URL
3. Client -> S3/MinIO: upload the file with PUT
4. Client -> Spring: report upload completion
5. Spring -> FastAPI: call `/ai/...` with `objectKey`
6. FastAPI -> Storage: read media by `objectKey`
7. FastAPI: run embedding/search/classification and respond

`/ai/body-embedding` 은 NLF (Sárándi & Pons-Moll, NeurIPS 2024) TorchScript 모델로 7-dim body shape vector 를 추출해 PostgreSQL pgvector 컬럼에 직접 적재합니다. 다른 endpoint 는 모델 파이프라인이 확정되기 전까지는 결정적 stub 결과를 반환합니다.

## 공개 API

| Method | Path | Body |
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
