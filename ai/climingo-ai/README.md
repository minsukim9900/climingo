# climingo-ai

Climingo FastAPI 기반 AI 서버입니다. Spring 백엔드가 업로드와 인증을 담당하고, AI 서버는 전달받은 `objectKey`로 S3/MinIO 미디어를 읽어 임베딩과 분석 결과를 공용 DB에 저장합니다.

## API

| Method | Path | 설명 |
| --- | --- | --- |
| `POST` | `/ai/body-embedding` | NLF 체형 비율 벡터 생성 후 `users.body_embedding` 업데이트 |
| `POST` | `/ai/walls/embeddings` | 벽 이미지 임베딩 생성 후 pgvector 저장 |
| `POST` | `/ai/walls/search` | 검색 이미지와 유사한 벽 후보 반환 |
| `POST` | `/ai/problems/embeddings` | 문제 탑홀 이미지 임베딩 stub |
| `POST` | `/ai/user-problems/classify` | 등반 영상 분류 stub |
| `GET` | `/health`, `/api/v1/health` | 헬스 체크 |

Swagger: `http://localhost:8000/docs`

## 로컬 전체 실행

로컬은 현재 소스를 직접 빌드하고, Postgres/MinIO/NLF Docker를 함께 실행합니다.

```powershell
cd C:\Terry\01.project\00.자율a402\S14P31A402\ai\climingo-ai
Copy-Item .env.example .env
docker compose -f compose.yml -f compose-nlf.yml --profile local up -d --build
```

NLF 모델 미리 로드:

```powershell
curl -X POST http://localhost:7860/warmup
```

종료:

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local down
```

주요 URL:

| 서비스 | URL |
| --- | --- |
| FastAPI | `http://localhost:8000` |
| Swagger | `http://localhost:8000/docs` |
| NLF 서버 | `http://localhost:7860/health` |
| MinIO Console | `http://localhost:9001` |
| Postgres | `localhost:5432` |

## 배포 구조

배포는 코드를 EC2에서 직접 빌드하지 않고, CI/CD가 Docker Hub에 push한 이미지를 EC2에서 pull해서 실행합니다.

```text
GitLab release branch
  -> Jenkins AI CD
  -> docker build ai/climingo-ai
  -> Docker Hub push
  -> EC2 docker compose pull/up
```

EC2 구성:

```text
climingo-ai container
  -> EC2 internal Postgres on climingo-network
  -> AWS S3
  -> Colab/GPU NLF server through HTTPS
```

## EC2 Postgres

Postgres는 레포 루트의 `infra/docker-compose.db.yml`로 먼저 실행합니다.

```bash
cd /path/to/S14P31A402/infra
docker compose --env-file ../ai/climingo-ai/.env.prod -f docker-compose.db.yml up -d postgres
```

`.env.prod`에 함께 들어가야 하는 DB 컨테이너 값:

```env
POSTGRES_USER=your_db_user
POSTGRES_PASSWORD=your_db_password
POSTGRES_DB=your_db_name
```

DB compose는 `climingo-network`를 만들고 Postgres를 그 네트워크에 붙입니다. AI의 `DATABASE_URL`은 같은 네트워크의 `postgres` hostname을 사용합니다.

```env
DATABASE_URL=postgresql://DB_USER:DB_PASSWORD@postgres:5432/DB_NAME
```

## 운영 환경 파일

Jenkins credential `climingo-ai-prod-env`에 `.env.prod` 내용을 파일 credential로 등록합니다. 민감정보는 Git에 커밋하지 않습니다.

템플릿은 `.env.prod.example`을 사용하세요.

핵심 값:

```env
APP_ENV=prod
DATABASE_URL=postgresql://DB_USER:DB_PASSWORD@postgres:5432/DB_NAME

STORAGE_BACKEND=s3
S3_ENDPOINT_URL=
S3_REGION=ap-northeast-2
S3_BUCKET=your-prod-bucket
S3_ADDRESSING_STYLE=virtual
S3_ACCESS_KEY=YOUR_AWS_ACCESS_KEY_ID
S3_SECRET_KEY=YOUR_AWS_SECRET_ACCESS_KEY

NLF_BACKEND=remote
NLF_REMOTE_INPUT=url
NLF_REMOTE_URL=https://your-nlf-host.example.com
```

AWS S3는 `S3_ENDPOINT_URL`을 비워둡니다. boto3가 `S3_REGION`과 `S3_BUCKET`을 기준으로 AWS S3 엔드포인트를 사용합니다.

## 수동 배포 명령

CI/CD 없이 EC2에서 현재 레지스트리 이미지를 직접 재기동할 때:

```bash
cd /path/to/S14P31A402/ai/climingo-ai
docker network inspect climingo-network >/dev/null 2>&1 || docker network create climingo-network
AI_IMAGE=rafaelmindesu/climingo-ai:latest docker compose --env-file .env.prod -f compose-prod.yml pull climingo-ai
AI_IMAGE=rafaelmindesu/climingo-ai:latest docker compose --env-file .env.prod -f compose-prod.yml up -d --force-recreate climingo-ai
```

EC2에서 로컬 소스를 임시로 직접 빌드해 확인할 때만 build override를 사용합니다.

```bash
docker compose --env-file .env.prod -f compose-prod.yml -f compose-prod.build.yml up -d --build
```

## 로컬과 배포 전환

로컬 개발:

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local up -d --build
```

운영 이미지 실행:

```bash
AI_IMAGE=rafaelmindesu/climingo-ai:latest docker compose --env-file .env.prod -f compose-prod.yml up -d
```

운영 환경값으로 로컬 소스 빌드:

```bash
docker compose --env-file .env.prod -f compose-prod.yml -f compose-prod.build.yml up -d --build
```

## 정적 검증

```powershell
python -m compileall app nlf_server
docker compose -f compose.yml -f compose-nlf.yml --profile local config
docker compose --env-file .env.prod.example -f compose-prod.yml config
docker compose --env-file .env.prod.example -f compose-prod.yml -f compose-prod.build.yml config
```

## 에러 가이드

| 코드 | 의미 | 확인할 것 |
| --- | --- | --- |
| `MEDIA_OBJECT_NOT_FOUND` | objectKey에 해당하는 파일 없음 | S3 bucket과 key 확인 |
| `OBJECT_KEY_INVALID` | URL/절대경로/위험한 key 전달 | `images/body/1/test.jpg` 형태 사용 |
| `STORAGE_NOT_CONFIGURED` | S3 설정 또는 인증 누락 | S3 key, region, bucket 확인 |
| `INFERENCE_UNAVAILABLE` | NLF 서버 접근 실패 | `NLF_REMOTE_URL`, Colab/GPU 서버 상태 확인 |
| `BODY_NOT_DETECTED` | NLF가 사람을 찾지 못함 | 전신이 보이는 사진 사용 |
| `DATABASE_NOT_CONFIGURED` | DB URL 누락 | `DATABASE_URL` 확인 |
| `DB_UPDATE_FAILED` | DB 업데이트 실패 | Postgres hostname, schema, 권한 확인 |
| `NO_WALL_EMBEDDINGS` | 벽 임베딩 없음 | 먼저 `/ai/walls/embeddings` 호출 |
| `NO_MATCH` | 벽 검색 점수 부족 | `WALL_SEARCH_MIN_SCORE` 또는 이미지 확인 |
