# AI

`ai/climingo-ai`는 Climingo의 FastAPI AI 서버입니다.

핵심 원칙은 간단합니다.

- Client와 S3 업로드 흐름은 Spring backend가 관리합니다.
- FastAPI는 Spring이 전달한 `objectKey`를 받아 저장소에서 미디어를 읽고 AI 작업만 수행합니다.
- 로컬은 MinIO 또는 local file mode, 배포는 AWS S3로 환경 변수만 바꿔 전환합니다.

자세한 실행 방법, Swagger 테스트, 운영 runbook은 [climingo-ai README](./climingo-ai/README.md)를 참고하세요.

## 주요 API

| Method | Path | 설명 |
| --- | --- | --- |
| POST | `/ai/body-embedding` | 사용자 체형 이미지 임베딩 |
| POST | `/ai/walls/embeddings` | 벽 이미지 임베딩 |
| POST | `/ai/walls/search` | 검색용 벽 이미지 매칭 |
| POST | `/ai/problems/embeddings` | 문제 TOP 이미지 임베딩 |
| POST | `/ai/user-problems/classify` | 풀이 영상 자동 분류 |

## 빠른 실행

```bash
cd ai/climingo-ai
cp .env.example .env
docker compose --profile local up --build
```

Swagger: `http://localhost:8000/docs`
