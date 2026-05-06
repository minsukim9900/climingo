# NLF Colab 실행 가이드

Colab은 로컬 GPU 환경이 없거나, 팀원이 빠르게 GPU 추론을 확인하고 싶을 때 사용하는 대안입니다. 현재 RTX 4070 노트북에서는 로컬 Docker가 더 편하지만, Colab 경로도 같은 코드로 유지합니다.

## 왜 터널이 필요한가

Colab 런타임 안에서 서버를 띄우면 서버는 Colab 내부의 `localhost:7860`에서 실행됩니다. 내 노트북의 Docker 컨테이너는 그 주소로 직접 접근할 수 없습니다.

그래서 cloudflared 또는 ngrok 같은 터널이 필요합니다.

```text
climingo-ai local Docker
  -> https://...trycloudflare.com
  -> Colab localhost:7860
  -> NLF inference
```

## Colab 실행 순서

1. Colab 열기
2. `Runtime > Change runtime type > T4 GPU` 선택
3. repo clone
4. NLF 서버 의존성 설치
5. `colab_launcher.py` 실행
6. 출력된 tunnel URL을 로컬 `.env`에 설정
7. 로컬 `climingo-ai` 재시작
8. `/ai/body-embedding` 호출

## Colab 셀 예시

repo clone:

```python
!git clone <your-repo-url>
%cd S14P31A402/ai/climingo-ai
```

의존성 설치:

```python
!pip install -r nlf_server/requirements-colab.txt
```

서버와 터널 실행:

```python
!python nlf_server/colab_launcher.py
```

실행 후 아래와 비슷한 URL이 출력됩니다.

```text
https://something.trycloudflare.com
```

이 셀은 테스트하는 동안 계속 켜두어야 합니다. 셀이 중단되거나 Colab 런타임이 끊기면 NLF 서버도 같이 내려갑니다.

## 로컬 .env 설정

Colab URL을 로컬 `.env`에 넣습니다.

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=https://something.trycloudflare.com
```

그 다음 로컬 Docker를 다시 실행합니다.

```powershell
docker compose --profile local down
docker compose --profile local up --build
```

또는 NLF 로컬 Docker override를 쓰지 않고 기본 compose만 실행합니다. Colab을 쓸 때는 `compose-nlf.yml`을 같이 쓰지 않는 것이 단순합니다.

## API 테스트

MinIO에 체형 사진을 업로드한 뒤:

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

## Colab 서버 API

Colab에서 실행되는 NLF 서버는 다음 API를 제공합니다.

| Method | Path | 설명 |
| --- | --- | --- |
| `GET` | `/health` | CUDA, 모델 상태 확인 |
| `POST` | `/warmup` | 모델 다운로드 및 로드 |
| `POST` | `/embed-bytes` | multipart 이미지로 체형 vector 생성 |
| `POST` | `/embed-url` | 이미지 URL을 받아 체형 vector 생성 |

`climingo-ai`는 Colab 실험 시 `/embed-bytes`를 호출합니다.

## body vector 규칙

NLF 서버는 pose embedding을 반환하면 안 됩니다.

허용:

- 어깨 너비 비율
- 골반 너비 비율
- 몸통 길이 비율
- 상완 길이 비율
- 전완 길이 비율
- 허벅지 길이 비율
- 정강이 길이 비율

금지:

- 관절 각도
- 손/발의 화면 좌표
- 카메라 crop 위치
- 몸 방향
- 등반 동작

## Colab과 배포의 차이

Colab은 개발 검증용입니다.

- 장점: GPU를 빠르게 쓸 수 있음
- 단점: 세션이 끊김, URL이 바뀜, 운영 안정성이 낮음

운영에서는 같은 `nlf_server/server.py`를 GPU 서버나 GPU 컨테이너 환경에 올리고, `NLF_REMOTE_URL`만 운영 주소로 바꾸는 방식을 권장합니다.
