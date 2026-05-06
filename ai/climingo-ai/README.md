# climingo-ai

FastAPI based AI service for Climingo. Spring owns auth, presigned upload URLs,
upload completion, and client-facing response enrichment. FastAPI receives
storage `objectKey` values, loads uploaded media, runs AI pipelines, and writes
AI results to the shared database when the API contract requires it.

## API Surface

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/ai/body-embedding` | Extract NLF body proportion embedding and update `users.body_embedding` |
| `POST` | `/ai/walls/embeddings` | Create wall image embeddings and persist them in pgvector |
| `POST` | `/ai/walls/search` | Embed a search image and return the nearest wall candidate |
| `POST` | `/ai/problems/embeddings` | Stub for problem top-hold image embeddings |
| `POST` | `/ai/user-problems/classify` | Stub for uploaded climbing video classification |
| `GET` | `/health`, `/api/v1/health` | Health check |

Swagger is available at `http://localhost:8000/docs`.

## Local Run

```bash
cp .env.example .env
docker compose --profile local up --build
```

Local compose starts FastAPI, Postgres with pgvector, MinIO, and a MinIO bucket
bootstrap job.

Useful URLs:

| Service | URL |
| --- | --- |
| FastAPI | `http://localhost:8000` |
| Swagger | `http://localhost:8000/docs` |
| MinIO API | `http://localhost:9000` |
| MinIO Console | `http://localhost:9001` |
| Postgres | `localhost:5432` |

## Production Run

```bash
cp .env.prod.example .env.prod
docker compose --env-file .env.prod -f compose-prod.yml up -d
```

Production should use the same image and switch only environment values.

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

## Body Embedding

`/ai/body-embedding` uses NLF to estimate 3D body joints, then converts those
joints into a 7-dimensional body proportion vector.

The stored vector must not encode pose. Current features use only Euclidean body
segment lengths:

- `shoulder_w_norm`
- `hip_w_norm`
- `torso_norm`
- `upper_arm_norm`
- `forearm_norm`
- `thigh_norm`
- `shin_norm`

Execution modes:

- `NLF_BACKEND=remote`, `NLF_REMOTE_INPUT=url`: Colab/GPU server downloads a short-lived presigned GET URL.
- `NLF_BACKEND=remote`, `NLF_REMOTE_INPUT=bytes`: FastAPI posts image bytes to a laptop-local NLF server.
- `NLF_BACKEND=local`: FastAPI loads a mounted TorchScript model from `NLF_MODEL_PATH`.

Body search should not use the NLF vector alone. Use height/reach/weight as a
first-pass filter, then rerank by body proportion vector similarity. See
`docs/body-embedding-flow.md`.

Colab/GPU reference server:

- `nlf_server/server.py`
- `nlf_server/README.md`
- `docs/nlf-colab-server.md`
- `docs/nlf-local-docker.md`

On an NVIDIA laptop, run the NLF server with Docker:

```bash
docker compose -f compose.yml -f compose-nlf.yml --profile local up --build
```

Then warm up the model:

```bash
curl -X POST http://localhost:7860/warmup
```

## Wall Embedding

The wall pipeline is implemented end-to-end.

1. Client uploads wall/search images through Spring-issued presigned URLs.
2. Spring records upload completion and calls FastAPI with storage `objectKey`.
3. FastAPI loads the image from MinIO/S3/local storage.
4. `ImageEmbeddingProvider` creates a 768-dimensional embedding.
5. `WallEmbeddingRepository` stores the vector in Postgres pgvector.
6. Search embeds the query image and orders candidates by cosine similarity.

Current wall image provider is `GridImageEmbeddingProvider`, a local pixel-grid
feature extractor for pipeline validation. It does not call Codex, OpenAI, or
any external inference API. See `docs/wall-embedding-flow.md`.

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

NLF settings:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=url
NLF_REMOTE_URL=
NLF_MODEL_PATH=/models/nlf_l_multi.torchscript
NLF_DEVICE=cuda
PRESIGNED_URL_EXPIRE_SECONDS=300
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
- `OBJECT_KEY_INVALID`: The API received a URL or absolute path. Send storage keys like `images/body/1/body.jpg`.
- `INFERENCE_UNAVAILABLE`: `NLF_REMOTE_URL` is empty, the remote server is unreachable, or local torch/model setup is missing.
- `BODY_NOT_DETECTED`: NLF did not detect a person in the image.
- `DATABASE_NOT_CONFIGURED`: Set `DATABASE_URL`.
- `NO_WALL_EMBEDDINGS`: Wall search was called before wall embeddings were created.
- `NO_MATCH`: The nearest wall candidate score is below `WALL_SEARCH_MIN_SCORE`.

## Development Checks

```bash
python -m compileall app
docker compose -f compose.yml --profile local config
docker compose --env-file .env.prod.example -f compose-prod.yml config
docker compose -p climingo-ai-ci -f compose-ci.yml up --build --abort-on-container-exit --exit-code-from smoke
```
