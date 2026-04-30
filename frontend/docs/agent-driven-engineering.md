# Frontend Agent Driven Engineering

frontend 작업은 검증된 체크포인트 커밋을 기준으로 한다.

## Commit Policy

- frontend 코드 변경이 있는 사용자 요청 1개를 하나의 커밋 후보 단위로 본다.
- 질문, 분석, 설계, 리뷰처럼 코드 변경이 없는 대화는 커밋하지 않는다.
- 커밋은 사용자가 명시적으로 요청했을 때만 실행한다.
- 커밋 요청을 받으면 체크포인트 검증 후 커밋한다.
- 커밋 전에는 항상 root 기준 `git status`, `git diff -- frontend`, 관련 검증 명령을 확인한다.
- push와 PR 생성은 사용자가 명시적으로 요청할 때만 한다.
- `.env`, credentials, 개인 컨텍스트, 임시 파일은 커밋하지 않는다.

## Branch Policy

- 기능 작업: `agent/frontend-<scope>` 또는 `feature/frontend-<scope>`
- 리팩터링: `agent/frontend-refactor-<scope>`
- 실험 작업: `agent/frontend-experiment-<scope>`
- backend와 동시에 작업하면 브랜치나 worktree를 분리한다.

## Checkpoint Commands

```bash
pnpm checkpoint
```

- `pnpm lint`와 `pnpm typecheck`를 실행한다.
- 변경된 frontend 파일만 대상으로 Prettier check를 실행한다.

```bash
pnpm checkpoint:full
```

- 기본 체크포인트에 `pnpm build`를 추가로 실행한다.

```bash
pnpm verify
```

- `pnpm lint`와 `pnpm typecheck`만 실행한다.

## Commit Message

root commitlint 규칙에 맞춰 Conventional Commits 형식을 사용한다.

```text
refactor(route-finding): split page into FSD slices
```

필요하면 푸터에 검증 내역을 남긴다.

```text
Tests: pnpm checkpoint
Agent: gpt-5.5
```

## Context Policy

- repo에 남겨야 하는 API 계약, 타입, 아키텍처 규칙은 코드나 문서로 커밋한다.
- 개인 에이전트 컨텍스트는 repo 밖 `~/.claude/projects/...`에 둔다.
- `/tmp`는 휘발성이므로 장기 컨텍스트 저장소로 사용하지 않는다.
