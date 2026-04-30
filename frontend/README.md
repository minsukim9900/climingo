# Frontend

이 디렉터리는 Next.js 16 App Router 기반 프론트엔드 애플리케이션입니다.

## 요구 사항

- pnpm
- Node.js 20+

루트 저장소는 Husky/commitlint 때문에 npm을 사용하지만, 프론트엔드 앱 자체는 `frontend/` 내부에서 pnpm으로 관리합니다.

## 실행 방법

```bash
pnpm install
pnpm dev
```

## 주요 스크립트

```bash
pnpm lint
pnpm typecheck
pnpm checkpoint
pnpm checkpoint:full
pnpm build
pnpm format
pnpm format:write
```

## 구조

```text
src/
  app/
  widgets/
  features/
  entities/
  shared/
```

- `app`: 서버 조립 레이어
- `widgets`: 화면을 구성하는 UI 블록
- `features`: 사용자 행동 단위
- `entities`: 도메인 모델 표현
- `shared`: 재사용 기반 코드

상세 규칙은 `./docs/frontend-convention.md`를 기준으로 따릅니다.

백엔드 API 요청/응답 속성명은 `src/shared/api/backend-contract.ts`를 기준으로 맞춥니다.

에이전트 작업 체크포인트 규칙은 `./docs/agent-driven-engineering.md`를 기준으로 따릅니다.

Git 브랜치와 커밋 규칙은 `./docs/git-convention.md`를 기준으로 따릅니다.
