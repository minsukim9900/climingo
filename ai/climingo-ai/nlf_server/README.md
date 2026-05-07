# Climingo NLF Server

NLF 모델을 실행하는 작은 FastAPI 서버입니다. 로컬 Docker, Colab, GPU 서버에서 같은 코드를 사용할 수 있도록 분리했습니다.

`climingo-ai`는 이 서버를 HTTP로 호출합니다.

## API 계약

| Method | Path | 설명 |
| --- | --- | --- |
| `GET` | `/health` | CUDA와 모델 상태 확인 |
| `POST` | `/warmup` | NLF 모델 다운로드 및 로드 |
| `POST` | `/embed-bytes` | multipart `image`를 받아 체형 vector 반환 |
| `POST` | `/embed-url` | `image_url`을 다운로드해서 체형 vector 반환 |

성공 응답:

```json
{
  "ok": true,
  "vector": [0.12, 0.10, 0.31, 0.18, 0.15, 0.36, 0.33],
  "feature_names": [
    "shoulder_w_norm",
    "hip_w_norm",
    "torso_norm",
    "upper_arm_norm",
    "forearm_norm",
    "thigh_norm",
    "shin_norm"
  ],
  "device": "cuda"
}
```

실패 응답:

```json
{
  "ok": false,
  "error": "no person detected",
  "device": "cuda"
}
```

## 중요한 규칙

이 서버는 NLF 모델을 사용하지만, pose embedding을 반환하지 않습니다.

NLF의 `joints3d`에서 아래 7개 체형 비율만 계산합니다.

- 어깨 너비 비율
- 골반 너비 비율
- 몸통 길이 비율
- 상완 길이 비율
- 전완 길이 비율
- 허벅지 길이 비율
- 정강이 길이 비율

아래 값은 `body_embedding`에 넣지 않습니다.

- 관절 각도
- 손/발 위치
- 화면 내 좌표
- 몸 방향
- 등반 동작

## 로컬 Docker 실행

RTX 4070 노트북에서는 이 방법을 추천합니다.

```powershell
docker compose -f compose.yml -f compose-nlf.yml --profile local up --build
```

모델 warmup:

```powershell
curl -X POST http://localhost:7860/warmup
```

상태 확인:

```powershell
curl http://localhost:7860/health
```

이 모드에서 `climingo-ai`는 자동으로 아래 설정을 사용합니다.

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=http://nlf-server:7860
```

자세한 설명:

- `docs/nlf-local-docker.md`

## Colab 실행

Colab에서는 터널이 필요합니다.

```python
!git clone <your-repo-url>
%cd S14P31A402/ai/climingo-ai
!pip install -r nlf_server/requirements-colab.txt
!python nlf_server/colab_launcher.py
```

출력된 URL을 로컬 `.env`에 넣습니다.

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=https://your-colab-tunnel.trycloudflare.com
```

자세한 설명:

- `docs/nlf-colab-server.md`

## 운영 GPU 서버

운영에서는 이 서버를 GPU 머신에 띄우고, `climingo-ai`의 환경변수만 바꿉니다.

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=url
NLF_REMOTE_URL=https://your-gpu-server.example.com
```

운영 GPU 서버가 S3 presigned GET URL에 접근 가능하면 `url` 모드를 추천합니다. 접근이 어렵다면 `bytes` 모드도 사용할 수 있습니다.

## 모델 파일

기본 모델 경로:

```text
/models/nlf_l_multi.torchscript
```

기본 다운로드 URL:

```text
https://bit.ly/nlf_l_pt
```

로컬 Docker에서는 모델이 `climingo-ai_nlf-models` Docker volume에 저장됩니다.

NLF 모델은 noncommercial research use 조건이 붙어 있으므로, 상용 배포 전 라이선스를 반드시 확인해야 합니다.
