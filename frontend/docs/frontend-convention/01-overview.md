# 01. Overview

## 기본 원칙

- 본 프로젝트는 Feature-Sliced Design 기반으로 설계한다.
- Next.js 16의 App Router와 Server Component 중심 구조를 따른다.
- Toss Frontend Fundamentals의 우선순위를 따른다.

```text
가독성 > 예측 가능성 > 응집도 > 결합도
```

## 아키텍처 핵심 원칙

1. 레이어 기반 책임 분리
2. 단방향 의존성
3. Server-first 데이터 흐름
4. 명확한 Client 경계

## 기술 스택

- TypeScript 6.0
- Next.js 16 App Router
- pnpm
- Jotai for Client State
- TanStack Query for Server State
- Axios
- Tailwind CSS v4
- ESLint + Prettier

## 프로젝트 생성 기준

```bash
pnpm create next-app@latest frontend --ts --eslint --tailwind --app --use-pnpm
```
