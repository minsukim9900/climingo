# 벽 임베딩/검색 흐름

이 문서는 현재 벽 이미지 임베딩과 검색 파이프라인을 설명합니다.

## 역할 경계

Spring 담당:

- 사용자 인증/인가
- presigned upload URL 발급
- 업로드 완료 상태 관리
- 클라이밍장, 벽, 문제 등 비즈니스 데이터 관리
- 클라이언트 응답 조립

FastAPI 담당:

- Spring이 넘긴 `objectKey`로 미디어 읽기
- 이미지 임베딩 생성
- 벽 vector 저장
- 검색 이미지와 가장 유사한 벽 후보 찾기
- Spring에 후보 ID와 점수 반환

FastAPI는 현재 내부 AI API에서 presigned URL을 받지 않습니다. `images/walls/78/front.jpg` 같은 storage key만 받습니다.

## 벽 임베딩 생성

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

흐름:

1. 클라이언트가 Spring presigned URL로 벽 이미지를 업로드합니다.
2. Spring이 업로드 완료를 확인합니다.
3. Spring이 FastAPI에 `objectKey` 목록을 전달합니다.
4. `StorageService.load_object_bytes()`가 object key를 검증합니다.
5. FastAPI가 MinIO/S3/local storage에서 이미지를 읽습니다.
6. `GridImageEmbeddingProvider`가 768차원 vector를 만듭니다.
7. `WallEmbeddingRepository.upsert_wall_embedding()`이 pgvector에 저장합니다.
8. FastAPI가 `{ "statusCode": 200, "message": "OK" }`를 반환합니다.

현재 호환 처리:

- `climbingCenterWallId`가 있으면 `wall_embedding.wall_id`에 저장합니다.
- 없으면 통합 중 호환성을 위해 `climbingCenterWallImageId`를 fallback으로 사용합니다.

## 벽 검색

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

흐름:

1. Spring이 검색 이미지 `objectKey`를 FastAPI에 전달합니다.
2. FastAPI가 검색 이미지를 읽습니다.
3. 같은 provider로 query embedding을 만듭니다.
4. Postgres pgvector가 cosine distance 기준으로 정렬합니다.
5. FastAPI가 `matchScore = 1 - cosine_distance`로 변환합니다.
6. `matchScore < WALL_SEARCH_MIN_SCORE`면 `422 NO_MATCH`를 반환합니다.
7. 충분히 유사하면 가장 가까운 벽 후보를 반환합니다.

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

Spring은 `climbingCenterWallId`로 벽, 클라이밍장, 문제, 난이도, 이미지 상세 정보를 다시 조회해 클라이언트 응답을 조립합니다.

## 현재 벽 임베딩 provider

파일:

```text
app/services/image_embedding_provider.py
```

Provider:

```text
GridImageEmbeddingProvider
```

실행 위치:

```text
climingo-ai Docker container
```

구현:

1. Pillow로 이미지 bytes 열기
2. EXIF orientation 보정
3. RGB 변환
4. `16x16`으로 resize
5. RGB 픽셀을 `16 * 16 * 3 = 768`개 float로 펼치기
6. L2 normalize

이 provider는 pretrained AI 모델이 아닙니다. 스토리지, DB, API, vector search 경로를 검증하기 위한 로컬 feature extractor입니다.

운영 품질의 벽 검색을 원하면 CLIP, SigLIP, DINOv2 같은 이미지 임베딩 모델로 교체해야 합니다. provider가 고정 길이 float list를 반환한다는 계약만 유지하면 나머지 파이프라인은 대부분 그대로 사용할 수 있습니다.

## 스토리지

`StorageService`는 위험한 object key를 거부합니다.

거부 대상:

- 빈 문자열
- 절대 경로
- URL
- Windows drive path
- `.` 또는 `..` path segment

지원 backend:

- `STORAGE_BACKEND=local`: `MEDIA_LOCAL_ROOT`에서 읽기
- `STORAGE_BACKEND=s3`: MinIO 또는 AWS S3에서 읽기

로컬 Docker에서는:

```env
S3_ENDPOINT_URL=http://minio:9000
S3_ADDRESSING_STYLE=path
```

AWS S3에서는:

```env
S3_ENDPOINT_URL=
S3_ADDRESSING_STYLE=virtual
```

## DB

`DATABASE_AUTO_INIT=true`일 때 FastAPI가 현재 사용하는 테이블을 초기화합니다.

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

운영에서는 Spring/Flyway/Liquibase 또는 공용 migration 경로에서 schema를 관리하는 것을 권장합니다. 운영 환경에서는 migration이 준비된 뒤 `DATABASE_AUTO_INIT=false`로 둡니다.

## 시퀀스

```mermaid
sequenceDiagram
    participant Browser as "Browser"
    participant Spring as "Spring backend"
    participant Storage as "S3/MinIO"
    participant AI as "FastAPI"
    participant VectorDB as "Postgres + pgvector"

    Browser->>Spring: "업로드 URL 요청"
    Spring-->>Browser: "Presigned URL + objectKey"
    Browser->>Storage: "PUT image"
    Browser->>Spring: "업로드 완료 objectKey 전달"
    Spring->>AI: "POST /ai/walls/embeddings"
    AI->>Storage: "objectKey로 이미지 읽기"
    AI->>AI: "768차원 embedding 생성"
    AI->>VectorDB: "wall_embedding upsert"
    AI-->>Spring: "200 OK"

    Browser->>Spring: "검색 이미지 업로드 완료"
    Spring->>AI: "POST /ai/walls/search"
    AI->>Storage: "검색 이미지 읽기"
    AI->>AI: "query embedding 생성"
    AI->>VectorDB: "embedding <=> query 정렬"
    VectorDB-->>AI: "가장 가까운 벽 후보"
    AI-->>Spring: "wallId + image objectKey + matchScore"
    Spring-->>Browser: "상세 정보 조립 후 반환"
```

## 로컬 테스트

MinIO에 이미지를 업로드한 뒤:

```powershell
curl -X POST http://localhost:8000/ai/walls/embeddings `
  -H "Content-Type: application/json" `
  -d "{\"climbingWallImages\":[{\"climbingCenterWallId\":78,\"climbingCenterWallImageId\":7800,\"objectKey\":\"images/walls/78/sector78_wall_00.jpg\"}]}"
```

검색:

```powershell
curl -X POST http://localhost:8000/ai/walls/search `
  -H "Content-Type: application/json" `
  -d "{\"objectKey\":\"images/walls/78/sector78_wall_00.jpg\"}"
```
