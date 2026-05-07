# CLAUDE.md

이 디렉터리에서 에이전트는 `docs/agent-driven-engineering.md`의 frontend 체크포인트 기반 작업 규칙과 `docs/git-convention.md`의 Git 컨벤션을 따른다.

## 핵심 규칙

- frontend 코드 변경이 있는 사용자 요청 1개를 하나의 커밋 후보 단위로 본다.
- 커밋은 사용자가 명시적으로 요청했을 때만 실행한다.
- 커밋 전에는 `pnpm verify:changes`를 실행하고 root 기준 `git status`, `git diff -- frontend`를 확인한다.
- push와 PR 생성은 사용자가 명시적으로 요청했을 때만 실행한다.
- `.env`, credentials, 개인 컨텍스트, 임시 파일은 커밋하지 않는다.

## Git Convention

- 브랜치 이름은 `fe/feature/<JIRA issue>-<work-unit>` 형식을 따른다.
- 커밋 메시지는 root commitlint와 `docs/git-convention.md`의 Conventional Commits 규칙을 따른다.
- 커밋 description과 body는 한글로 작성한다.
- 검증 내역을 남길 때는 커밋 푸터에 `Tests: ...` 형식으로 작성한다.

## Architecture

- `docs/frontend-convention.md`의 Feature-Sliced Design 규칙을 따른다.
- 기본은 Server Component이며, 이벤트 핸들러/브라우저 API/클라이언트 상태가 필요할 때만 `use client`를 둔다.
- widgets는 페이지 UI 조립, features는 사용자 행동, entities는 도메인 모델, shared는 기반 코드로 유지한다.

## API Contract

- 공통 API 응답/에러/엔드포인트는 `src/shared/api/backend-contract.ts`를 기준으로 맞춘다.
- 도메인 타입, validation, API DTO는 해당 `entities` 또는 `features` slice에 둔다.
- 개인 API 분석 컨텍스트는 repo 밖 `~/.claude/projects/...`에 둔다.
