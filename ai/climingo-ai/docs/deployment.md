# climingo-ai deployment

## 배포 원칙

- 로컬 개발은 `compose.yml`이 현재 소스를 빌드한다.
- 운영 배포는 `compose-prod.yml`이 레지스트리 이미지를 pull한다.
- 운영에서 임시로 소스 빌드가 필요할 때만 `compose-prod.build.yml`을 함께 사용한다.
- 운영 `.env.prod`와 Jenkins credential에는 민감정보를 넣고, Git에는 `.env.prod.example`만 커밋한다.

## EC2 최초 준비

```bash
docker network inspect climingo-network >/dev/null 2>&1 || docker network create climingo-network
```

Postgres:

```bash
cd /path/to/S14P31A402/infra
docker compose --env-file ../ai/climingo-ai/.env.prod -f docker-compose.db.yml up -d postgres
```

AI:

```bash
cd /path/to/S14P31A402/ai/climingo-ai
cp .env.prod.example .env.prod
vi .env.prod
AI_IMAGE=rafaelmindesu/climingo-ai:latest docker compose --env-file .env.prod -f compose-prod.yml up -d
```

## Jenkins credential

AI CD가 필요로 하는 credential:

| ID | 종류 | 내용 |
| --- | --- | --- |
| `dockerhub_rafaelmindesu` | username/password | Docker Hub 계정 |
| `climingo-ai-prod-env` | secret file | 운영 `.env.prod` 전체 |

## Health check

```bash
docker exec climingo-ai python -c "from urllib.request import urlopen; print(urlopen('http://127.0.0.1:8000/api/v1/health').read().decode())"
```

## 문제 해결

DB hostname 실패:

```bash
docker network inspect climingo-network
docker exec climingo-ai python -c "import socket; print(socket.gethostbyname('postgres'))"
```

S3 인증 실패:

```bash
docker exec climingo-ai python -c "import os; print(bool(os.getenv('S3_ACCESS_KEY')), bool(os.getenv('S3_SECRET_KEY')), os.getenv('S3_BUCKET'))"
```

NLF 연결 확인:

```bash
curl https://your-nlf-host.example.com/health
```
