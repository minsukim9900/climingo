# climingo-ai

Climingo 서비스의 FastAPI 기반 AI 서버입니다.

Spring 백엔드는 인증, presigned upload URL 발급, 업로드 완료 처리, 클라이언트 응답 조립을 담당합니다. FastAPI는 Spring이 넘긴 `objectKey`로 MinIO/S3의 미디어를 읽고, AI 작업을 수행한 뒤 필요한 결과를 공용 DB에 저장합니다.

## 현재 API

| Method | Path | 설명 |
| --- | --- | --- |
| `POST` | `/ai/body-embedding` | NLF로 사용자 체형 임베딩을 생성하고 `users.body_embedding` 업데이트 |
| `POST` | `/ai/walls/embeddings` | 벽 이미지 임베딩 생성 후 pgvector에 저장 |
| `POST` | `/ai/walls/search` | 검색 이미지와 가장 유사한 벽 후보 반환 |
| `POST` | `/ai/problems/embeddings` | 문제 탑홀 이미지 임베딩 stub |
| `POST` | `/ai/user-problems/classify` | 등반 영상 분류 stub |
| `GET` | `/health`, `/api/v1/health` | 헬스체크 |

Swagger:

```text
http://localhost:8000/docs
```

## 가장 추천하는 로컬 실행

RTX 4070 노트북에서는 NLF 서버까지 Docker로 같이 띄우는 방식을 추천합니다.

```powershell
cd C:\Terry\01.project\00.자율a402\S14P31A402\ai\climingo-ai
Copy-Item .env.example .env
docker compose -f compose.yml -f compose-nlf.yml --profile local up --build
```

처음 실행 후 NLF 모델을 미리 로드합니다.

```powershell
curl -X POST http://localhost:7860/warmup
```

정상 응답 예시:

```json
{
  "ok": true,
  "device": "cuda",
  "model_path": "/models/nlf_l_multi.torchscript"
}
```

주요 URL:

| 서비스 | URL |
| --- | --- |
| FastAPI | `http://localhost:8000` |
| Swagger | `http://localhost:8000/docs` |
| NLF 서버 | `http://localhost:7860/health` |
| MinIO Console | `http://localhost:9001` |
| Postgres | `localhost:5432` |

MinIO 로그인:

```text
ID: minioadmin
PW: minioadmin
bucket: climingo
```

## 체형 임베딩 테스트

1. MinIO Console에서 `climingo` 버킷에 체형 사진을 업로드합니다.
2. 예시 object key:

```text
images/body/1/test.jpg
```

3. API 호출:

```powershell
curl -X POST http://localhost:8000/ai/body-embedding `
  -H "Content-Type: application/json" `
  -d "{\"userId\":1,\"height\":170,\"reach\":172,\"weight\":68,\"objectKey\":\"images/body/1/test.jpg\"}"
```

성공 응답:

```json
{
  "statusCode": 200,
  "message": "OK"
}
```

응답에 vector는 내려주지 않습니다. FastAPI가 DB의 `users.body_embedding`에 직접 저장합니다.

## NLF 체형 임베딩이 하는 일

`/ai/body-embedding`은 NLF 모델로 이미지 속 사람의 3D 관절을 추정한 뒤, 그 결과에서 체형 비율만 추출합니다.

중요한 규칙:

- NLF AI 모델은 실제로 사용합니다.
- 하지만 NLF raw output 전체를 저장하지 않습니다.
- `joints3d`에서 포즈를 제외한 7개 체형 비율만 저장합니다.
- 관절 각도, 손/발 위치, 화면 내 좌표, 몸 방향, 등반 동작은 `body_embedding`에 넣지 않습니다.

현재 저장하는 7차원:

| 필드 | 의미 |
| --- | --- |
| `shoulder_w_norm` | 어깨 너비 비율 |
| `hip_w_norm` | 골반 너비 비율 |
| `torso_norm` | 몸통 길이 비율 |
| `upper_arm_norm` | 상완 길이 비율 |
| `forearm_norm` | 전완 길이 비율 |
| `thigh_norm` | 허벅지 길이 비율 |
| `shin_norm` | 정강이 길이 비율 |

자세한 내용:

- [docs/body-embedding-flow.md](docs/body-embedding-flow.md)
- [docs/nlf-local-docker.md](docs/nlf-local-docker.md)
- [docs/nlf-colab-server.md](docs/nlf-colab-server.md)

## NLF 실행 방식

현재 구조는 NLF를 별도 서버로 두고, `climingo-ai`가 HTTP로 호출합니다.

로컬 Docker:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=http://nlf-server:7860
```

Colab:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=https://your-colab-tunnel.trycloudflare.com
```

배포 GPU 서버:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=url
NLF_REMOTE_URL=https://your-gpu-server.example.com
```

운영에서 GPU 서버가 S3 presigned GET URL에 접근 가능하면 `url` 모드를 추천합니다. 접근이 까다롭거나 네트워크 구성이 불안정하면 `bytes` 모드로도 동작합니다.

## 배포 전환 가능 여부

가능합니다. 현재 구조는 로컬과 배포를 코드 변경이 아니라 환경변수로 갈아끼우는 형태입니다.

로컬:

```text
FastAPI Docker + MinIO + Postgres + NLF Docker
```

배포:

```text
FastAPI Docker + 운영 S3 + 운영 Postgres + GPU NLF 서버
```

FastAPI 컨테이너는 같은 이미지를 쓰고, 아래 값만 바꿉니다.

```env
APP_ENV=prod
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB_NAME
STORAGE_BACKEND=s3
S3_ENDPOINT_URL=
S3_REGION=ap-northeast-2
S3_BUCKET=climingo-prod
S3_ADDRESSING_STYLE=virtual
NLF_BACKEND=remote
NLF_REMOTE_INPUT=url
NLF_REMOTE_URL=https://your-gpu-server.example.com
```

AWS IAM Role 기반 인증을 쓰면 `S3_ACCESS_KEY`, `S3_SECRET_KEY`는 비워둘 수 있습니다.

운영 실행 예시:

```powershell
Copy-Item .env.prod.example .env.prod
docker compose --env-file .env.prod -f compose-prod.yml up -d
```

주의:

- `compose-nlf.yml`은 로컬 GPU 실험용입니다.
- 운영에서는 NLF 서버를 GPU 머신에 별도로 띄우고 `NLF_REMOTE_URL`만 연결하는 구성이 더 자연스럽습니다.
- NLF 모델 라이선스는 상용 배포 전에 반드시 확인해야 합니다.

## 벽 임베딩

벽 임베딩 파이프라인은 동작합니다.

흐름:

1. 클라이언트가 Spring이 발급한 presigned URL로 이미지를 업로드합니다.
2. Spring이 업로드 완료 후 FastAPI에 `objectKey`를 넘깁니다.
3. FastAPI가 MinIO/S3에서 이미지를 읽습니다.
4. `GridImageEmbeddingProvider`가 768차원 벡터를 만듭니다.
5. `climbing_center_wall_image.image_embedding` 컬럼에 저장합니다.
6. 검색 시 query 이미지를 같은 방식으로 임베딩하고 cosine similarity로 정렬합니다.

현재 벽 임베딩은 실제 AI 모델이 아니라 로컬 픽셀-grid feature extractor입니다. Codex, OpenAI, 외부 API를 호출하지 않습니다. 운영 품질 검색으로 가려면 CLIP, SigLIP, DINOv2 같은 이미지 임베딩 모델로 교체해야 합니다.

FastAPI는 DB 테이블을 생성하지 않습니다. 테이블, pgvector extension, index는 Spring/Flyway/Liquibase 또는 공용 DB migration에서 준비해야 합니다.

자세한 내용:

- [docs/wall-embedding-flow.md](docs/wall-embedding-flow.md)

## 자주 쓰는 명령

로컬 전체 실행:

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local up --build
```

백그라운드 실행:

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local up -d --build
```

상태 확인:

```powershell
docker compose -f compose.yml -f compose-nlf.yml ps
```

NLF 상태 확인:

```powershell
curl http://localhost:7860/health
```

NLF warmup:

```powershell
curl -X POST http://localhost:7860/warmup
```

종료:

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local down
```

정적 검증:

```powershell
python -m compileall app nlf_server
docker compose -f compose.yml -f compose-nlf.yml --profile local config
docker compose --env-file .env.prod.example -f compose-prod.yml config
```

## 에러 가이드

| 코드 | 의미 | 확인할 것 |
| --- | --- | --- |
| `MEDIA_OBJECT_NOT_FOUND` | objectKey에 해당하는 파일 없음 | MinIO/S3 버킷과 key 확인 |
| `OBJECT_KEY_INVALID` | URL/절대경로/위험한 key 전달 | `images/body/1/test.jpg` 형태로 전달 |
| `INFERENCE_UNAVAILABLE` | NLF 서버 접근 실패 | `NLF_REMOTE_URL`, NLF container 상태 확인 |
| `BODY_NOT_DETECTED` | NLF가 사람을 찾지 못함 | 전신이 잘 보이는 사진 사용 |
| `DATABASE_NOT_CONFIGURED` | DB URL 누락 | `DATABASE_URL` 확인 |
| `DATABASE_QUERY_FAILED` | DB 쿼리 실패 | schema, pgvector extension, index, 권한 확인 |
| `WALL_IMAGE_NOT_FOUND` | 벽 이미지 row 없음 | `climbingCenterWallImageId`, `objectKey`, seed row 확인 |
| `NO_WALL_EMBEDDINGS` | 벽 임베딩 없음 | 먼저 `/ai/walls/embeddings` 호출 |
| `NO_MATCH` | 벽 검색 점수 부족 | `WALL_SEARCH_MIN_SCORE` 또는 이미지 확인 |
