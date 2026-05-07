# NLF 로컬 Docker 실행 가이드

RTX 4070 노트북에서는 이 방법을 가장 먼저 추천합니다. Colab 터널 없이 로컬 Docker 안에서 NLF 서버를 띄우고, `climingo-ai`가 같은 Docker network 안에서 NLF 서버를 호출합니다.

## 구조

```text
climingo-ai FastAPI
  -> http://nlf-server:7860/embed-bytes
  -> NLF Docker container
  -> RTX 4070 CUDA 추론
```

`compose-nlf.yml`은 기존 `compose.yml`에 덧씌우는 로컬 GPU용 override 파일입니다.

## 필요 조건

- Docker Desktop
- WSL2 backend
- Windows NVIDIA driver
- Docker에서 GPU 사용 가능

GPU 확인:

```powershell
docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi
```

정상이라면 RTX 4070이 출력됩니다.

## 실행

```powershell
cd C:\Terry\01.project\00.자율a402\S14P31A402\ai\climingo-ai
Copy-Item .env.example .env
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

정상 상태 예시:

```text
climingo-ai           Up ... healthy
climingo-nlf-server   Up ... healthy
climingo-minio        Up ... healthy
climingo-postgres     Up ... healthy
```

## NLF warmup

첫 실행 시 NLF 모델을 다운로드하고 로드합니다. 처음 한 번은 시간이 걸릴 수 있습니다.

```powershell
curl -X POST http://localhost:7860/warmup
```

정상 응답:

```json
{
  "ok": true,
  "device": "cuda",
  "model_path": "/models/nlf_l_multi.torchscript"
}
```

모델 파일은 Docker volume `climingo-ai_nlf-models`에 저장됩니다. 컨테이너를 다시 만들어도 모델 파일은 유지됩니다.

## 상태 확인

```powershell
curl http://localhost:7860/health
```

정상 응답 예시:

```json
{
  "ok": true,
  "device": "cuda",
  "cuda_available": true,
  "model_loaded": true,
  "model_path": "/models/nlf_l_multi.torchscript",
  "model_exists": true
}
```

`device`가 `cuda`여야 GPU를 쓰는 것입니다.

## 체형 임베딩 테스트

1. MinIO Console 접속:

```text
http://localhost:9001
```

2. 로그인:

```text
ID: minioadmin
PW: minioadmin
```

3. `climingo` 버킷에 전신 사진 업로드

예시 object key:

```text
images/body/1/test.jpg
```

4. API 호출:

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

DB의 `users.body_embedding`에 vector가 저장됩니다.

## compose-nlf.yml이 하는 일

`compose-nlf.yml`은 다음을 추가합니다.

- `nlf-server` 서비스 추가
- `nlf_server/Dockerfile`로 CUDA PyTorch 기반 이미지 빌드
- NLF 모델을 `/models/nlf_l_multi.torchscript`에 저장
- `climingo-ai`가 `http://nlf-server:7860`을 호출하도록 환경변수 override
- `NLF_REMOTE_INPUT=bytes` 설정
- FastAPI의 NLF 요청 timeout을 300초로 증가

로컬 Docker에서 적용되는 값:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=http://nlf-server:7860
REQUEST_TIMEOUT_SECONDS=300
```

## 종료

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local down
```

모델 volume까지 지우려면:

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local down -v
```

주의: `-v`를 붙이면 Postgres, MinIO, NLF 모델 volume이 같이 삭제될 수 있습니다.

## Colab과의 관계

로컬 Docker와 Colab은 같은 서버 코드인 `nlf_server/server.py`를 사용합니다.

로컬 Docker:

```env
NLF_REMOTE_URL=http://nlf-server:7860
```

Colab:

```env
NLF_REMOTE_URL=https://your-colab-tunnel.trycloudflare.com
```

즉, 추론 서버 위치만 바꾸고 FastAPI API 계약은 유지합니다.

## 문제 해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| `device`가 `cpu` | Docker가 GPU를 못 봄 | `docker run --rm --gpus all ... nvidia-smi` 확인 |
| 첫 요청 timeout | 모델 다운로드/로드 중 | `/warmup` 먼저 호출 |
| `BODY_NOT_DETECTED` | 사람이 검출되지 않음 | 전신이 잘 보이는 사진 사용 |
| NLF health는 되는데 body API 실패 | objectKey 문제 | MinIO bucket/key 확인 |
| `network ... not found` | Docker network 꼬임 | `docker compose ... down` 후 재실행 |
