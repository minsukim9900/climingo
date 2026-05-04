# climingo-ai

Climingo Spring backend에서 호출하는 FastAPI AI 서버입니다. 이 서버는 Presigned URL을 발급하거나 업로드 완료를 직접 처리하지 않습니다. Spring이 업로드 흐름을 소유하고, FastAPI는 Spring이 전달한 `objectKey`로 이미 업로드된 미디어를 읽어 AI 작업을 수행합니다.

## 요청 흐름

1. Client -> Spring: request a presigned upload URL
2. Spring -> S3/MinIO: create the presigned URL
3. Client -> S3/MinIO: upload the file with PUT
4. Client -> Spring: report upload completion
5. Spring -> FastAPI: call `/ai/...` with `objectKey`
6. FastAPI -> Storage: read media by `objectKey`
7. FastAPI: run embedding/search/classification and respond

## 공개 API

| Method | Path | Body |
| --- | --- | --- |
| POST | `/ai/body-embedding` | `userId`, `height`, `reach`, `weight`, `objectKey` |
| POST | `/ai/walls/embeddings` | `climbingWallImages[].climbingCenterWallImageId`, `objectKey` |
| POST | `/ai/walls/search` | `objectKey` |
| POST | `/ai/problems/{problemId}/embeddings` | `images[].objectKey`, `images[].imageUrl` |
| POST | `/ai/user-problems/{userProblemId}/classify` | `videoS3Key` (path: `userProblemId`) |
| GET | `/health`, `/api/v1/health` | health check |

`/ai/user-problems/{userProblemId}/classify` 는 비동기 트리거 — 즉시 200 OK + ack envelope 반환, background 에서 영상 분석 후 `user_problem` 레코드를 직접 UPDATE 합니다 (`status` SUCCESS/FAIL + `problem_id`/`completed_date`). 클라이언트는 `GET /user-problems/{id}` polling 또는 새로고침으로 결과를 확인합니다.

Swagger: `http://localhost:8000/docs`

## 저장소 전환

`STORAGE_BACKEND=s3`

- 로컬 통합 테스트: `S3_ENDPOINT_URL=http://minio:9000`
- AWS 배포: `S3_ENDPOINT_URL=`로 비우고 `S3_REGION`, `S3_BUCKET`, 인증 정보를 배포 환경에 맞게 설정
- AWS IAM role을 쓰면 `S3_ACCESS_KEY`, `S3_SECRET_KEY`는 비워둘 수 있습니다.

`STORAGE_BACKEND=local`

- `MEDIA_LOCAL_ROOT` 아래에서 `objectKey`와 같은 상대 경로의 파일을 읽습니다.
- Swagger 단독 테스트나 CI smoke test에 적합합니다.
- `MEDIA_ALLOW_MISSING_OBJECTS=true`를 켜면 파일이 없어도 synthetic media로 stub 응답을 만들 수 있습니다. 운영에서는 `false`를 권장합니다.

## 로컬 실행

video classify endpoint 는 **공용 PostgreSQL + pgvector** (backend 와 동일) 를 사용합니다.
`infra/docker-compose.db.yml` 의 postgres 가 먼저 떠 있어야 합니다.

```bash
# 1) 공용 DB + Redis (한 번만)
cd infra && docker compose -f docker-compose.db.yml up -d

# 2) Spring backend (schema 생성 — ddl-auto: create 가 vector extension + table 생성)
cd backend/climingo && SPRING_PROFILES_ACTIVE=local ./gradlew bootRun

# 3) FastAPI + MinIO
cd ai/climingo-ai
cp .env.example .env
docker compose --profile local up -d --build
docker logs -f climingo-ai 2>&1 | grep "All pipeline models"   # 모델 warmup 60-90초
```

FastAPI 만 로컬 파일 모드로 실행 (DB 연결 없이 stub):

```bash
cp .env.example .env
# .env 에서 STORAGE_BACKEND=local, PIPELINE_WARMUP_ON_STARTUP=false 로 변경
docker compose up --build
```

## 영상 분류 알고리즘 (`/ai/user-problems/{userProblemId}/classify`)

`app/pipeline/` 의 7-stage 알고리즘은 다음 흐름으로 동작합니다.

1. per-frame sticker 검출 (HSV + Hough + PaddleOCR)
2. RTMPose Wholebody 양손 wrist + body apex
3. multi-candidate top hold (sticker → 후보 hold list)
4. per-frame contact state (CONTACT / PROBABLE_CONTACT / AMBIGUOUS / FALSE)
5. 양손이 한 후보에 ≥ 2초 머물면 matched
6. matched hold crop → ResNet50 → cosine retrieval (`problem_top_embedding.top_embedding`) → problemId (전 problem 후보 중 top-1)
7. status = SUCCESS_VERIFIED / FAIL_NO_TOP / AMBIGUOUS → API status (SUCCESS / FAIL)

`final.wallId` 는 추론된 problem 의 `problem.wall_id` JOIN 으로 자동 결정합니다. 별도 wall 임베딩 검색 단계는 본 endpoint scope X (벽 사진 검색은 `/ai/walls/search` 별도 endpoint).

`final.problemLevel` 은 추론된 `problem.level` 그대로 반환합니다.

`PIPELINE_*` 환경변수로 sample fps, frame skip, dwell 임계 등을 조정할 수 있습니다. CPU 인스턴스에서 1분 영상 처리에 5-8분이 걸리므로 운영 GPU 전환은 별도 ticket.

### 한계

- problem 당 multi-view (≥3 view) 등록 권장. 단일 view 시 cosine margin 약함.
- `Problem` 테이블에 sticker color/number 컬럼 부재 → sticker (color, number) 기반 fallback 경로는 비활성. primary ResNet50 cosine retrieval 에 의존.

## Problem 다각도 임베딩 등록 (`/ai/problems/{problemId}/embeddings`)

관리자 흐름:

1. Spring 이 client 에 presigned PUT URL 발급
2. Client 가 S3 / MinIO 에 close-up top hold 사진을 PUT (다각도 N장)
3. Spring 이 본 endpoint 호출 — body `{images: [{objectKey, imageUrl}]}`
4. FastAPI: 각 사진 → ResNet50 2048-d → `problem_top_embedding` row INSERT (FastAPI 가 직접 INSERT) → 새 PK 반환
5. Spring 이 받은 `problemTopEmbeddingId` 를 client 응답에 포함

`imageUrl` 은 Spring 이 발급한 CDN URL — FastAPI 는 받은 값 그대로 INSERT.

## 테스트

```bash
pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements-dev.txt
pytest tests/services -v
```

integration test 는 별도 marker 로 스킵 (`pytest -m "not integration"` default). 실제 모델 + DB + MinIO 띄운 후 `pytest -m integration` 으로 실행.

## CI/CD

`compose-ci.yml`은 S3에 의존하지 않도록 `STORAGE_BACKEND=local`, `MEDIA_ALLOW_MISSING_OBJECTS=true`로 실행합니다.

```bash
docker compose -f compose-ci.yml up --build --abort-on-container-exit
```

AWS 배포에서는 `.env` 또는 배포 시크릿에 다음 값을 둡니다.

```env
STORAGE_BACKEND=s3
S3_ENDPOINT_URL=
S3_REGION=ap-northeast-2
S3_BUCKET=climingo-prod
S3_ADDRESSING_STYLE=virtual
```

## Runbook

- `MEDIA_OBJECT_NOT_FOUND`: Spring이 넘긴 `objectKey`가 실제 저장소에 없습니다. 업로드 완료 전에 AI를 호출했는지, bucket/key가 일치하는지 확인합니다.
- `STORAGE_NOT_CONFIGURED`: `STORAGE_BACKEND=s3`인데 `S3_BUCKET` 또는 S3 client 설정이 빠졌습니다.
- `OBJECT_KEY_INVALID`: URL이나 절대 경로가 들어왔습니다. AI API에는 `https://...`가 아니라 `images/.../file.png` 형태의 object key를 전달해야 합니다.
- Swagger에서 빠르게 확인하려면 `STORAGE_BACKEND=local`, `MEDIA_ALLOW_MISSING_OBJECTS=true`를 켠 뒤 예시 body를 그대로 호출합니다.
