# climingo-ai

FastAPI 기반 ClimbingGo 내부 AI 서버입니다.

현재 구현은 실제 AI 모델, S3, DB 연동 전 단계의 endpoint/schema/service 골격입니다. 서비스 레이어의 TODO 위치에 추후 모델 추론, S3 다운로드, DB 저장 로직을 연결하면 됩니다.

## Requirements

- Python 3.11

## Install

```bash
pip install -r requirements.txt
```

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

## Docs

- Swagger UI: http://localhost:8000/docs
- Health check: http://localhost:8000/health
- Existing versioned health check: http://localhost:8000/api/v1/health

## Endpoints

- `POST /ai/walls/{wallId}/embeddings`
- `POST /ai/problems/{problemId}/embeddings`
- `POST /ai/walls/search`
- `POST /ai/{userId}/body-embedding`
- `POST /ai/user-problems/{userProblemId}/classify`
