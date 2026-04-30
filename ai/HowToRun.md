# climingo-ai 실행 가이드

## 1. 로컬 통합 실행(MinIO)

```bash
cd ai/climingo-ai
cp .env.example .env
docker compose --profile local up --build
```

- FastAPI: `http://localhost:8000`
- Swagger: `http://localhost:8000/docs`
- Health: `http://localhost:8000/api/v1/health`
- MinIO Console: `http://localhost:9001`

이 모드는 `STORAGE_BACKEND=s3`, `S3_ENDPOINT_URL=http://minio:9000`을 사용합니다. Spring이 같은 MinIO bucket에 업로드한 뒤 FastAPI에 `objectKey`를 넘기는 흐름을 검증할 때 사용합니다.

## 2. Swagger 단독 테스트(local file)

S3/MinIO 없이 Swagger에서 API 형태만 확인할 때 사용합니다.

```env
STORAGE_BACKEND=local
MEDIA_LOCAL_ROOT=/tmp/climingo-ai
MEDIA_ALLOW_MISSING_OBJECTS=true
```

이 설정을 `.env`에 넣고 실행하면 예시 `objectKey`로도 stub 응답을 받을 수 있습니다. 실제 파일 존재까지 확인하고 싶으면 `MEDIA_ALLOW_MISSING_OBJECTS=false`로 두고 `storage/images/...` 아래에 테스트 파일을 놓습니다.

## 3. AWS S3 배포

배포 환경의 `.env` 또는 secret에 아래 값을 설정합니다.

```env
STORAGE_BACKEND=s3
S3_ENDPOINT_URL=
S3_REGION=ap-northeast-2
S3_BUCKET=climingo-prod
S3_ADDRESSING_STYLE=virtual
```

IAM role을 쓰는 환경이면 `S3_ACCESS_KEY`, `S3_SECRET_KEY`를 비울 수 있습니다. Access key 기반이면 두 값을 모두 설정해야 합니다.

## 4. CI smoke test

```bash
cd ai/climingo-ai
docker compose -f compose-ci.yml up --build --abort-on-container-exit
```

`compose-ci.yml`은 외부 S3에 접근하지 않도록 local storage와 synthetic media mode를 사용합니다.
