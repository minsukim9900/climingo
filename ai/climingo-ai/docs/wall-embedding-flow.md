# Wall Embedding Flow

This document describes the current wall embedding/search pipeline for
developers. It is intentionally more technical than the README.

## Boundary

Spring remains the source of truth for:

- User authentication and authorization
- Presigned upload URL issuance
- Upload completion state
- Wall, climbing center, and problem business records
- Final response enrichment for client-facing APIs

FastAPI owns:

- Loading media by `objectKey`
- Creating image embeddings
- Persisting wall vectors
- Finding nearest wall candidates
- Returning candidate IDs and scores to Spring

FastAPI should not receive presigned URLs for the current AI-internal APIs. It
receives storage keys such as `images/walls/78/sector78_wall_00.jpg`.

## Create Embeddings

Endpoint:

```http
POST /ai/walls/embeddings
Content-Type: application/json
```

Request:

```json
{
  "climbingWallImages": [
    {
      "climbingCenterWallId": 78,
      "climbingCenterWallImageId": 7800,
      "objectKey": "images/walls/78/sector78_wall_00.jpg"
    }
  ]
}
```

Flow:

1. Spring calls FastAPI after uploaded wall images are confirmed.
2. `StorageService.load_object_bytes()` validates the object key.
3. The object is loaded from local storage, MinIO, or S3.
4. `GridImageEmbeddingProvider` creates a 768-dimensional vector.
5. `WallEmbeddingRepository.upsert_wall_embedding()` stores the vector.
6. FastAPI returns `{ "statusCode": 200, "message": "OK" }`.

Current fallback:

- If `climbingCenterWallId` is present, it is stored as `wall_embedding.wall_id`.
- If `climbingCenterWallId` is absent, the service falls back to
  `climbingCenterWallImageId` for backward compatibility during integration.

## Search

Endpoint:

```http
POST /ai/walls/search
Content-Type: application/json
```

Request:

```json
{
  "objectKey": "images/walls/search/query.jpg"
}
```

Flow:

1. Spring calls FastAPI with a search image `objectKey`.
2. FastAPI loads and embeds the image with the same provider.
3. Postgres pgvector orders `wall_embedding` rows by cosine distance.
4. FastAPI converts distance to `matchScore = 1 - cosine_distance`.
5. If `matchScore < WALL_SEARCH_MIN_SCORE`, FastAPI returns `422 NO_MATCH`.
6. Otherwise FastAPI returns the nearest wall candidate.

Response:

```json
{
  "statusCode": 200,
  "message": "OK",
  "data": {
    "climbingCenterWallId": 78,
    "wallImageObjectKey": "images/walls/78/sector78_wall_00.jpg",
    "matchScore": 1.0
  }
}
```

Spring should use `climbingCenterWallId` to query wall, climbing center, problem,
level, and image details from the main RDB.

## Current Embedding Provider

File:

```text
app/services/image_embedding_provider.py
```

Provider:

```text
GridImageEmbeddingProvider
```

Execution location:

```text
climingo-ai Docker container
```

Implementation:

1. Open image bytes with Pillow.
2. Apply EXIF orientation.
3. Convert to RGB.
4. Resize to `16x16`.
5. Flatten RGB pixel values into `16 * 16 * 3 = 768` floats.
6. L2 normalize the vector.

This is not a pretrained ML model. It is a local feature extractor for proving
the storage, DB, API, and vector-search path. It does not call Codex, OpenAI, or
any external inference service.

Production-quality search should replace this provider with a real image
embedding model such as CLIP, SigLIP, or DINOv2. The rest of the pipeline can
stay mostly unchanged if the provider keeps returning a fixed-size list of
floats.

## Storage

`StorageService` rejects unsafe keys:

- Empty strings
- Absolute paths
- URLs
- Windows drive paths
- `.` or `..` path segments

Supported backends:

- `STORAGE_BACKEND=local`: read from `MEDIA_LOCAL_ROOT`
- `STORAGE_BACKEND=s3`: read from MinIO or AWS S3

For local Docker, `S3_ENDPOINT_URL=http://minio:9000` points at MinIO. For AWS
S3, leave `S3_ENDPOINT_URL` empty and set region/bucket/addressing style.

## Database

Current table initialized by FastAPI when `DATABASE_AUTO_INIT=true`:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS wall_embedding (
  wall_embedding_id BIGSERIAL PRIMARY KEY,
  wall_id BIGINT NOT NULL,
  embedding VECTOR(768) NOT NULL,
  wall_image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Indexes:

```sql
CREATE INDEX IF NOT EXISTS wall_embedding_wall_image_idx
ON wall_embedding (wall_id, wall_image_url);

CREATE INDEX IF NOT EXISTS wall_embedding_embedding_hnsw_idx
ON wall_embedding
USING hnsw (embedding vector_cosine_ops);
```

Production note:

- Prefer managing schema through Spring/Flyway/Liquibase or a shared migration
  path.
- Set `DATABASE_AUTO_INIT=false` in production after migrations are in place.

## Sequence

```mermaid
sequenceDiagram
    participant Browser
    participant Spring
    participant Storage as S3/MinIO
    participant AI as FastAPI
    participant VectorDB as Postgres+pgvector

    Browser->>Spring: Request presigned upload URL
    Spring-->>Browser: Presigned URL + objectKey
    Browser->>Storage: PUT image
    Browser->>Spring: Upload complete(objectKey)
    Spring->>AI: POST /ai/walls/embeddings(objectKey list)
    AI->>Storage: Load image bytes by objectKey
    AI->>AI: Build 768-dim embedding
    AI->>VectorDB: Upsert wall_embedding
    AI-->>Spring: 200 OK

    Browser->>Spring: Search wall by image upload complete
    Spring->>AI: POST /ai/walls/search(objectKey)
    AI->>Storage: Load search image bytes
    AI->>AI: Build query embedding
    AI->>VectorDB: ORDER BY embedding <=> query
    VectorDB-->>AI: Nearest wall candidate
    AI-->>Spring: wallId + image objectKey + matchScore
    Spring-->>Browser: Enriched wall search result
```

## Local Smoke Test

After uploading objects to MinIO, call:

```bash
curl -X POST http://localhost:8000/ai/walls/embeddings \
  -H "Content-Type: application/json" \
  -d '{
    "climbingWallImages": [
      {
        "climbingCenterWallId": 78,
        "climbingCenterWallImageId": 7800,
        "objectKey": "images/walls/78/sector78_wall_00.jpg"
      }
    ]
  }'
```

Then search:

```bash
curl -X POST http://localhost:8000/ai/walls/search \
  -H "Content-Type: application/json" \
  -d '{ "objectKey": "images/walls/78/sector78_wall_00.jpg" }'
```
