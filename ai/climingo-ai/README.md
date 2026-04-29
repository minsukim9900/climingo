# climingo-ai

FastAPI backend for AI-related endpoints and S3 presigned upload URLs.

## What it supports

- Local development with MinIO
- Production with AWS S3
- Zero code changes between the two, switching only through environment variables

## S3 behavior

- `S3_ENDPOINT_URL` set: use S3-compatible storage such as MinIO or LocalStack
- `S3_ENDPOINT_URL` empty: use AWS S3
- Presigned URLs use `PUT`

## Run locally with MinIO

```bash
docker compose --profile local up --build
```

This starts:

- `climingo-ai`
- `minio`
- `minio-init` for bucket bootstrap

## Run for production / AWS S3

```bash
docker compose up --build
```

In this mode, MinIO does not run.

## Environment variables

Required:

- `S3_ACCESS_KEY`
- `S3_SECRET_KEY`
- `S3_REGION`
- `S3_BUCKET`

Optional:

- `S3_ENDPOINT_URL`
- `S3_ADDRESSING_STYLE` (`path` or `virtual`)
- `S3_PRESIGNED_URL_TTL_SECONDS`

## Upload URL endpoint

`GET /upload-url`

Query params:

- `user_id`
- `filename`
- `content_type`

Response:

- `object_key`
- `upload_url`
- `expires_in_seconds`

## Health checks

- `GET /health`
- `GET /api/v1/health`

