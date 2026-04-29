# climingo-ai 실행 가이드

`climingo-ai`는 FastAPI 기반 서비스입니다. 로컬에서는 MinIO를 같이 띄우고, 배포에서는 AWS S3를 사용합니다.

## 1. 로컬 실행

```bash
cd ai/climingo-ai
docker compose --profile local up --build
```

이 명령은 다음을 함께 올립니다.

- `climingo-ai`
- `minio`
- `minio-init`

## 2. 배포 실행

```bash
cd ai/climingo-ai
docker compose up --build
```

이 모드에서는 MinIO가 실행되지 않습니다. `S3_ENDPOINT_URL`이 비어 있으면 AWS S3를 사용합니다.

## 3. 환경변수 예시

로컬 MinIO:

```env
S3_ENDPOINT_URL=http://minio:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_REGION=us-east-1
S3_BUCKET=climingo
S3_ADDRESSING_STYLE=path
```

AWS S3:

```env
S3_ENDPOINT_URL=
S3_ACCESS_KEY=<AWS_ACCESS_KEY_ID>
S3_SECRET_KEY=<AWS_SECRET_ACCESS_KEY>
S3_REGION=ap-northeast-2
S3_BUCKET=climingo-prod
S3_ADDRESSING_STYLE=virtual
```

## 4. 확인할 URL

- Swagger: `http://localhost:8000/docs`
- Health: `http://localhost:8000/api/v1/health`
- MinIO Console: `http://localhost:9001` only with `--profile local`

