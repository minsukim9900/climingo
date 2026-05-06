# 체형 임베딩 API 흐름

이 문서는 `/ai/body-embedding`이 어떤 흐름으로 동작하는지, 그리고 나와 비슷한 체형의 클라이머 영상을 찾을 때 이 값을 어떻게 써야 하는지 설명합니다.

## 목표

`body_embedding`은 사용자의 자세가 아니라 체형 비율을 표현해야 합니다.

예를 들어 같은 사람이 팔을 조금 굽히거나, 몸을 살짝 틀거나, 카메라 위치가 달라졌다고 해서 완전히 다른 체형으로 저장되면 안 됩니다.

그래서 현재 구현은 NLF 모델로 3D 관절을 추정한 뒤, 관절 각도나 화면 위치는 버리고 체형 길이 비율만 저장합니다.

## API

Endpoint:

```http
POST /ai/body-embedding
Content-Type: application/json
```

Request:

```json
{
  "userId": 1,
  "height": 170,
  "reach": 172,
  "weight": 68,
  "objectKey": "images/body/1/body.jpg"
}
```

Response:

```json
{
  "statusCode": 200,
  "message": "OK"
}
```

응답에 vector는 포함하지 않습니다. FastAPI가 DB의 `users.body_embedding`을 업데이트합니다.

## 전체 흐름

```mermaid
sequenceDiagram
    participant Spring as "Spring backend"
    participant AI as "climingo-ai FastAPI"
    participant Storage as "MinIO/S3"
    participant NLF as "NLF server"
    participant DB as "Postgres"

    Spring->>AI: "POST /ai/body-embedding"
    AI->>Storage: "objectKey로 이미지 읽기"
    AI->>NLF: "POST /embed-bytes 또는 /embed-url"
    NLF->>NLF: "NLF detect_smpl_batched 실행"
    NLF->>NLF: "joints3d를 체형 비율 7차원으로 변환"
    NLF-->>AI: "{ok: true, vector: [7 floats]}"
    AI->>DB: "UPDATE users.body_embedding"
    AI-->>Spring: "{statusCode: 200, message: OK}"
```

## NLF 실행 모드

기본 방향은 `NLF_BACKEND=remote`입니다. 여기서 remote는 외부 서비스라는 뜻이 아니라, `climingo-ai` 프로세스와 NLF 추론 프로세스를 분리한다는 뜻입니다.

로컬 Docker 모드:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=http://nlf-server:7860
```

Colab 모드:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=bytes
NLF_REMOTE_URL=https://your-colab-tunnel.trycloudflare.com
```

운영 GPU 서버 모드:

```env
NLF_BACKEND=remote
NLF_REMOTE_INPUT=url
NLF_REMOTE_URL=https://your-gpu-server.example.com
```

### `bytes` 모드

- FastAPI가 MinIO/S3에서 이미지를 직접 읽습니다.
- FastAPI가 NLF 서버의 `/embed-bytes`로 이미지 bytes를 전송합니다.
- 로컬 Docker, Colab 실험에 편합니다.
- MinIO hostname, presigned URL 접근 문제를 피할 수 있습니다.

### `url` 모드

- FastAPI가 짧은 수명의 presigned GET URL을 만듭니다.
- NLF 서버가 그 URL로 이미지를 다운로드합니다.
- 운영 GPU 서버가 S3에 접근 가능한 경우 추천합니다.
- 이미지 bytes가 FastAPI와 NLF 서버 사이를 직접 지나가지 않아도 됩니다.

## NLF 서버 계약

참고 구현:

- `nlf_server/server.py`
- `nlf_server/Dockerfile`
- `docs/nlf-local-docker.md`
- `docs/nlf-colab-server.md`

URL 모드:

```http
POST /embed-url
Content-Type: application/json
```

```json
{
  "image_url": "https://short-lived-presigned-get-url"
}
```

Bytes 모드:

```http
POST /embed-bytes
Content-Type: multipart/form-data
```

```text
image=<uploaded image file>
```

성공 응답:

```json
{
  "ok": true,
  "vector": [0.12, 0.10, 0.31, 0.18, 0.15, 0.36, 0.33]
}
```

실패 응답:

```json
{
  "ok": false,
  "error": "no person detected"
}
```

## 저장되는 벡터

현재 벡터 길이: `7`

NLF의 `joints3d`를 사용하지만, 자세를 표현하지 않습니다. Euclidean segment length만 사용합니다.

| Feature | 의미 |
| --- | --- |
| `shoulder_w_norm` | 어깨 너비 / body chain |
| `hip_w_norm` | 골반 너비 / body chain |
| `torso_norm` | 몸통 길이 / body chain |
| `upper_arm_norm` | 양쪽 상완 평균 길이 / body chain |
| `forearm_norm` | 양쪽 전완 평균 길이 / body chain |
| `thigh_norm` | 양쪽 허벅지 평균 길이 / body chain |
| `shin_norm` | 양쪽 정강이 평균 길이 / body chain |

정규화 기준:

```text
body_chain = torso + thigh + shin
```

절대 키는 이 벡터에 넣지 않습니다. 단일 이미지 기반 NLF 추정은 실제 키를 정확히 맞추기 어렵기 때문입니다. 실제 키, 팔길이, 몸무게는 사용자가 입력한 profile 값을 더 신뢰합니다.

## 유사 체형 검색 전략

성공 등반 영상을 찾을 때 `body_embedding`만으로 검색하지 않는 것을 권장합니다.

추천 흐름:

1. 사용자가 입력한 키, 팔길이, 몸무게로 1차 후보 필터링
2. 후보 안에서 NLF 체형 비율 vector similarity로 정렬
3. 난이도, 벽, 문제 유형, 등반 성공 여부 같은 climbing context로 재정렬

초기 필터 예시:

```sql
ABS(candidate.height - me.height) <= 5
ABS(candidate.reach - me.reach) <= 7
ABS(candidate.weight - me.weight) <= 8
```

후보가 너무 적으면 점진적으로 넓힙니다.

```text
height: +/-5 -> +/-8 -> +/-12
reach:  +/-7 -> +/-10 -> +/-15
weight: +/-8 -> +/-12 -> +/-16
```

점수 예시:

```text
final_score =
  0.45 * nlf_body_ratio_similarity
+ 0.25 * reach_height_ratio_similarity
+ 0.20 * weight_bmi_similarity
+ 0.10 * climbing_context_score
```

## body_embedding에 넣으면 안 되는 것

아래 값은 체형이 아니라 자세 또는 동작 정보입니다.

- 관절 각도
- 손/발의 화면 내 위치
- 카메라 crop 위치
- 몸이 향한 방향
- 현재 등반 동작

나중에 필요하면 `pose_embedding`, `movement_embedding`, `video_embedding`처럼 별도 컬럼이나 별도 테이블로 분리해야 합니다.
