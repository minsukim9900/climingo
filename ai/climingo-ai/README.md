# climingo-ai

Climingo Spring backend에서 호출하는 FastAPI AI 서버입니다. 클라이언트 업로드 흐름 (PUT presigned URL 발급 + 업로드 완료 통지) 은 Spring 이 소유합니다. FastAPI 는 Spring 이 전달한 `objectKey` 로 이미 업로드된 미디어를 읽어 AI 작업을 수행하며, 외부 GPU 로 inference 를 위임할 때 (예: NLF body embedding 의 Colab cloudflared tunnel) 만 단기 GET presigned URL 을 자체 발급해 S3 자격증명을 외부에 노출하지 않습니다.

## 요청 흐름

1. Client -> Spring: request a presigned upload URL
2. Spring -> S3/MinIO: create the presigned URL
3. Client -> S3/MinIO: upload the file with PUT
4. Client -> Spring: report upload completion
5. Spring -> FastAPI: call `/ai/...` with `objectKey`
6. FastAPI -> Storage: read media by `objectKey`
7. FastAPI: run embedding/search/classification and respond

`/ai/body-embedding` 은 NLF (Sárándi & Pons-Moll, NeurIPS 2024) TorchScript 모델로 7-dim body shape vector 를 추출해 PostgreSQL pgvector 컬럼에 직접 적재합니다. 다른 endpoint 는 모델 파이프라인이 확정되기 전까지는 결정적 stub 결과를 반환합니다.

## 공개 API

| Method | Path | Body |
| --- | --- | --- |
| POST | `/ai/body-embedding` | `userId`, `height`, `reach`, `weight`, `objectKey` |
| POST | `/ai/walls/embeddings` | `climbingWallImages[].climbingCenterWallImageId`, `objectKey` |
| POST | `/ai/walls/search` | `objectKey` |
| POST | `/ai/problems/embeddings` | `problemTopImages[].problemTopEmbeddingId`, `objectKey` |
| POST | `/ai/user-problems/classify` | `userProblemId`, `objectKey` |
| GET | `/health`, `/api/v1/health` | health check |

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

MinIO와 함께 실행:

```bash
cp .env.example .env
docker compose --profile local up --build
```

FastAPI만 로컬 파일 모드로 실행:

```bash
cp .env.example .env
# .env에서 STORAGE_BACKEND=local 로 변경
docker compose up --build
```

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
