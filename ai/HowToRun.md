# climingo-ai Local Guide

`climingo-ai`는 FastAPI 기반 AI 중계 서버입니다.

- 로컬 전처리
- 외부 추론 서버(예: Google Colab Pro, Cloudflare) 연동
- 결과 후처리 및 백엔드 응답 서빙

현재 로컬 테스트용으로는 `GET /api/v1/health` 엔드포인트가 준비되어 있습니다.

## 1. 가장 빠른 로컬 실행

PowerShell 기준:

```powershell
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 --env-file .env
```

서버가 뜨면 아래 주소로 확인합니다.

- Swagger: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- Health: `http://localhost:8000/api/v1/health`

## 2. 로컬 테스트 행동강령

### 순서

1. `ai/climingo-ai` 디렉토리로 이동합니다.
2. `.env.example`을 복사해서 `.env`를 만듭니다.
3. 가상환경을 만들고 의존성을 설치합니다.
4. `uvicorn`으로 서버를 띄웁니다.
5. 브라우저에서 `/docs`로 접속합니다.
6. `GET /api/v1/health`를 실행해서 `200 OK`를 확인합니다.

### 체크포인트

- 서버가 안 뜨면:
  - 가상환경이 활성화됐는지 확인
  - `pip install -r requirements.txt`가 정상 종료됐는지 확인
- `/docs`가 안 열리면:
  - 포트 `8000`을 다른 프로세스가 사용 중인지 확인
- `/api/v1/health`가 안 열리면:
  - `API_PREFIX=/api/v1`인지 `.env`에서 확인

## 3. curl 테스트

PowerShell:

```powershell
curl http://localhost:8000/api/v1/health
```

예상 응답 예시:

```json
{
  "status": "ok",
  "service": "climingo-ai",
  "environment": "local",
  "version": "0.1.0",
  "timestamp": "2026-04-24T00:00:00+00:00",
  "uptimeSeconds": 3
}
```

## 4. Docker로 테스트

```powershell
Copy-Item .env.example .env
docker compose -f compose.yml up --build -d
```

확인:

```powershell
curl http://localhost:8000/api/v1/health
```
- Swagger: `http://localhost:8000/docs`

종료:

```powershell
docker compose -f compose.yml down
```

## 5. 현황

- 이 서버는 아직 최소 골격입니다.
- 현재 검증 포인트는 `health` API 하나입니다.
- Swagger는 기본 FastAPI 설정으로 열립니다.
- 이후 기능이 늘어나면 `/docs`에서 바로 API 테스트가 가능합니다.
