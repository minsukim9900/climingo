# climingo-ai

`climingo-ai`는 Climingo 백엔드(Spring)에서 보내는 요청을 받아 이미지, 영상, 임베딩, 체형 분석 관련 작업을 중계하고 서빙하는 FastAPI 기반 AI 오케스트레이션 서버입니다.

무거운 추론 자체는 Google Colab Pro, Cloudflare 같은 외부 실행 환경으로 넘기고, 이 서버는 다음 역할을 담당합니다.

- 이미지/영상 전처리
- 비동기 추론 요청 중계 및 결과 수신
- S3, Postgres, pgvector 같은 인프라 연동
- 추론 결과 후처리 및 백엔드 응답 포맷 정리

## 왜 Python 3.11 인가

이 프로젝트의 기본 런타임은 `Python 3.11`로 잡았습니다.

- FastAPI와 일반 API 스택에 안정적
- MediaPipe, Ultralytics YOLO, boto3, pgvector, Roboflow 계열과 현재 시점 기준으로 무난하게 호환
- Python 3.12/3.13보다 바이너리 휠 호환성 리스크가 상대적으로 적고, Python 3.10보다 수명과 성능 측면에서 여유
- 실제 GPU 추론은 Colab/Cloudflare 쪽에서 돌리므로, 이 서버는 "폭넓은 라이브러리 호환성 + 운영 안정성"

## 디렉토리 구조

```text
climingo-ai
├─ app
│  ├─ api
│  │  └─ routes
│  │     └─ health.py
│  ├─ core
│  │  └─ config.py
│  ├─ __init__.py
│  └─ main.py
├─ .dockerignore
├─ .env.example
├─ compose.yml
├─ Dockerfile
└─ requirements.txt
```

### 구조 설명

- `app/main.py`
  - FastAPI 앱 생성과 라우터 등록을 담당합니다.
- `app/api/routes/health.py`
  - `GET /api/v1/health` 헬스체크 API를 제공합니다.
- `app/core/config.py`
  - 환경 변수 기반 설정 로딩을 담당합니다.
- `Dockerfile`
  - `python:3.11-slim-bookworm` 기반 이미지입니다.
  - 향후 OpenCV/MediaPipe/영상 처리 확장을 고려해 `ffmpeg`, `libgl1`, `libglib2.0-0` 등 공통 런타임 패키지를 포함했습니다.
- `compose.yml`
  - 로컬/서버에서 `climingo-ai` 컨테이너를 띄우기 위한 기본 실행 구성입니다.
- `.env.example`
  - 환경 변수 템플릿입니다.

## 현재 제공 API

### `GET /api/v1/health`

서버 상태를 확인합니다.

예시 응답:

```json
{
  "status": "ok",
  "service": "climingo-ai",
  "environment": "local",
  "version": "0.1.0",
  "timestamp": "2026-04-24T00:00:00+00:00",
  "uptimeSeconds": 12
}
```

## 실행 방법

### 1. 로컬 실행

PowerShell 기준:

```powershell
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 --env-file .env
```

확인:

```text
http://localhost:8000/api/v1/health
```

### 2. Docker Compose 실행

```powershell
Copy-Item .env.example .env
docker compose -f compose.yml up --build -d
```

확인:

```text
http://localhost:8000/api/v1/health
```

종료:

```powershell
docker compose -f compose.yml down
```

## 주요 환경 변수

- `APP_NAME`
  - 서비스 이름
- `APP_ENV`
  - 실행 환경 (`local`, `dev`, `prod` 등)
- `HOST_PORT`
  - 호스트에 노출할 포트
- `BACKEND_BASE_URL`
  - Spring Boot 백엔드 주소
- `INFERENCE_COLAB_BASE_URL`
  - Google Colab Pro 추론 중계 엔드포인트
- `INFERENCE_CLOUDFLARE_BASE_URL`
  - Cloudflare 추론/워커 엔드포인트
- `PGVECTOR_URL`
  - 벡터 저장/검색에 사용할 Postgres 연결 문자열
- `AWS_S3_BUCKET`
  - 원본/전처리 파일 저장용 S3 버킷

## 향후 계획

- `app/api/routes`
  - 업로드, 추론 요청, 결과 조회 API 추가
- `app/services`
  - 전처리, 추론 오케스트레이션, 후처리 로직 분리
- `app/clients`
  - Colab, Cloudflare, S3, Roboflow, Label Studio 연동 코드 분리
- `app/models` 또는 `app/schemas`
  - 요청/응답 DTO 정리

현재는 최소 골격만 넣어두었고, 추후 체형 분석, YOLO, SAM, MediaPipe, FFmpeg 파이프라인을 기능 단위로 붙여가기 좋게 시작점을 맞춘 상태
