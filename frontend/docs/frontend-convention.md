# 📘 Frontend Team Convention

---

## 1. 기본 원칙

- 본 프로젝트는 **Feature-Sliced Design (FSD)** 기반으로 설계한다.
- Next.js 16의 **App Router + Server Component 중심 구조**를 따른다.

### 아키텍처 핵심 원칙

1. **레이어 기반 책임 분리**
2. **단방향 의존성**
3. **Server-first 데이터 흐름**
4. **명확한 Client 경계**

---

## 2. 기술 스택

- TypeScript 6.0
- Next.js 16 (App Router)
- pnpm
- Jotai (Client State)
- TanStack Query (Server State)
- Axios
- Tailwind CSS v4
- ESLint + Prettier

---

## 3. 프로젝트 생성

```bash
pnpm create next-app@latest frontend --ts --eslint --tailwind --app --use-pnpm
```

---

## 4. 아키텍처: Feature-Sliced Design

---

## 4.1 레이어 구조

```text
app (server composition, route entry)
  ↓
widgets (page UI, UI blocks)
  ↓
features (user actions)
  ↓
entities (domain)
  ↓
shared (foundation)
```

---

## 4.2 레이어 정의

---

### ✅ app — Server Composition Layer

**역할**

- 라우팅 (route segment)
- layout 구성
- 서버 데이터 fetch
- metadata 생성
- provider 연결

**규칙**

- 기본 Server Component
- 비즈니스 로직 금지
- 재사용 코드 금지
- 복잡한 page UI 조립 금지
- 실제 page UI는 widgets에 위임

```text
src/app/
  providers/
  styles/
  (routes)/
    dashboard/
      page.tsx
      layout.tsx
```

---

### ✅ widgets — UI 조립 레이어

**역할**

- 페이지를 구성하는 큰 UI 블록
- feature + entity 조합

**규칙**

- 데이터 fetch ❌ (가능하면)
- props 기반 데이터 전달

---

### ✅ features — 사용자 행동 단위

**역할**

- 사용자 액션 (로그인, 좋아요, 필터 등)

**포함**

- UI
- 이벤트 처리
- 서버 액션
- 상태 관리

**특징**

- 대부분 Client Component

---

### ✅ entities — 도메인 레이어

**역할**

- 도메인 모델 표현

**포함**

- 타입
- DTO 변환
- 표시 로직

---

### ✅ shared — 기반 레이어

**역할**

- 비즈니스 의미 없는 재사용 코드

**포함**

- UI Kit
- API client
- util
- config

---

## 4.3 🔥 레이어 ↔ Segment 매핑 (중요)

> segment는 “구현 방식”, 레이어는 “책임”이다.

---

### 🔹 segment 공통 의미

같은 segment 이름이라도 레이어에 따라 책임 범위가 다르다. 아래 표는 모든 레이어에 공통으로 적용되는 기본 의미다.

| segment    | 의미                          | 포함 가능                                      | 금지                                           |
| ---------- | ----------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| `ui`       | 화면에 렌더링되는 컴포넌트    | JSX/TSX, 스타일 조합, 하위 컴포넌트 조립       | 직접 API 호출, DTO 변환, 복잡한 상태 계산      |
| `model`    | 해당 slice의 상태/타입/데이터 | 타입, 상수, mock/fixture, atom, hook, selector | JSX/TSX, HTTP 요청, 다른 레이어 전용 상태 침범 |
| `api`      | 외부 데이터 경계              | HTTP 요청, Server Action, DTO 타입/변환        | UI 렌더링, 화면 상태 관리                      |
| `lib`      | slice 내부 보조 로직          | 순수 함수, formatter, parser, 계산 함수        | JSX/TSX, HTTP 요청, 전역 상태                  |
| `config`   | 설정값                        | env key, 옵션, 정적 설정                       | 비즈니스 로직, UI                              |
| `index.ts` | public API                    | 외부에 공개할 export만                         | 내부 구현 파일 전체 재노출                     |

판단 기준은 “이 코드가 무엇을 책임지는가”이다. 렌더링이면 `ui`, 상태나 타입이면 `model`, 외부 통신이면 `api`, 순수 보조 계산이면 `lib`에 둔다.

---

### 🔹 app (예외 레이어)

- **segment 구조 사용하지 않음**

| 역할     | 위치            | 설명                                                    |
| -------- | --------------- | ------------------------------------------------------- |
| 라우팅   | `page.tsx`      | route entry. 서버 데이터 fetch 후 widget에 props로 전달 |
| layout   | `layout.tsx`    | route layout, metadata, 공통 shell 구성                 |
| provider | `app/providers` | QueryClient, Jotai Provider 등 앱 전역 provider 연결    |
| styles   | `app/styles`    | 전역 CSS, theme token import                            |

`app`은 조립 시작점이다. 재사용 컴포넌트나 비즈니스 로직을 만들지 않는다.

Next.js App Router의 `src/app/**/page.tsx`는 라우팅 엔트리다. FSD의 `pages` 레이어를 별도로 만들지 않고, 실제 화면 조립은 `widgets/*/ui/*-page.tsx`에서 담당한다.

`app/page.tsx`에 둘 수 있다:

- route params/searchParams 파싱
- metadata 생성
- 서버 데이터 fetch 또는 prefetch
- layout 선택
- widget에 props 전달

`app/page.tsx`에 두지 않는다:

- 복잡한 JSX 조립
- 재사용 UI 컴포넌트 정의
- 비즈니스 로직
- feature/entity 내부 구현 직접 조립

```tsx
// src/app/(tabs)/logbook/page.tsx
import { LogbookPage } from "@/widgets/logbook";

export default function Page() {
  return <LogbookPage />;
}
```

---

### 🔹 widgets

```text
widgets/
  header/
    ui/
    model/ (optional)
    lib/ (optional)
    index.ts
```

| segment | 책임                           | 예시                                                  | 기준                                       |
| ------- | ------------------------------ | ----------------------------------------------------- | ------------------------------------------ |
| `ui`    | 페이지를 구성하는 큰 UI 블록   | `RouteFindingPage`, `RecentAnalysisSection`           | feature/entity/shared를 조합해서 화면 구성 |
| `model` | 위젯 조립에 필요한 상태/데이터 | 탭 상태, 섹션 정렬값, 화면용 mock 목록, derived props | 해당 widget 밖에서 의미가 없으면 여기에 둠 |
| `lib`   | 위젯 내부 보조 함수            | 섹션별 정렬 함수, 레이아웃 계산 함수                  | 재사용 범위가 해당 widget이면 여기에 둠    |
| `api`   | 사용하지 않음                  | 없음                                                  | widget은 API 호출을 직접 하지 않음         |

`widgets/model`은 도메인 모델이 아니다. 특정 페이지 블록을 조립하기 위한 상태와 임시 데이터만 둔다. API 연결 후 사라질 mock 데이터나 widget 내부에서만 쓰는 derived data가 대표적이다.

widget에서 데이터가 필요하면 `app`에서 fetch 후 props로 받거나, 하위 `entities/api`, `features/api`의 결과를 전달받는다.

Next.js App Router에서 widgets는 FSD의 page UI 역할도 담당한다.

```text
widgets/logbook/
  index.ts
  ui/
    logbook-page.tsx
    logbook-create-page.tsx

widgets/admin-walls/
  index.ts
  ui/
    create/
      admin-wall-create-page.tsx
    detail/
      admin-wall-detail-page.tsx
```

`*-page.tsx`는 route entry가 아니라 화면 조립 컴포넌트다. 외부에서는 `@/widgets/<slice>` public API로만 import한다.

---

### 🔹 features

```text
features/
  auth/
    ui/
    model/
    api/
    lib/
    index.ts
```

| segment | 책임                         | 예시                                         | 기준                                   |
| ------- | ---------------------------- | -------------------------------------------- | -------------------------------------- |
| `ui`    | 사용자가 조작하는 UI         | 업로드 버튼, 로그인 폼, 필터 토글            | 클릭/입력/제출 같은 사용자 행동이 중심 |
| `model` | 행동을 수행하기 위한 상태/훅 | form state, mutation state, Jotai atom, hook | 특정 사용자 행동에 종속된 상태         |
| `api`   | 행동 실행을 위한 요청/액션   | upload action, login request, toggle request | 사용자 행동으로 발생하는 외부 통신     |
| `lib`   | 행동 내부 보조 로직          | 입력값 검증, 파일 크기 계산, payload 생성    | 해당 feature 안에서만 쓰는 순수 로직   |

`features`는 대부분 Client Component가 될 수 있다. 단, `use client`는 이벤트가 필요한 가장 작은 `ui` 파일에만 둔다.

---

### 🔹 entities

```text
entities/
  user/
    ui/
    model/
    api/
    lib/
    index.ts
```

| segment | 책임                        | 예시                                      | 기준                                    |
| ------- | --------------------------- | ----------------------------------------- | --------------------------------------- |
| `ui`    | 도메인을 표시하는 UI        | `UserAvatar`, `RouteAnalysisCard`         | 특정 도메인 하나를 표현                 |
| `model` | 도메인 타입/상태/상수       | `User`, `RouteAnalysis`, status union     | 화면과 무관하게 도메인 자체를 설명      |
| `api`   | 도메인 데이터 요청/DTO 변환 | `getUser`, `getRouteAnalyses`, DTO mapper | 백엔드 응답을 도메인 모델로 바꾸는 경계 |
| `lib`   | 도메인 표시/계산 보조 함수  | 날짜 포맷, 등급 라벨 변환, 표시명 생성    | 도메인 규칙이 들어간 순수 로직          |

`entities/model`은 여러 화면에서 공유 가능한 도메인 정의다. 특정 widget에서만 필요한 mock 목록이나 UI 조립 상태는 `widgets/model`에 둔다.

---

### 🔹 shared

```text
shared/
  ui/
  api/
  lib/
  config/
  model/
```

| segment  | 책임                      | 예시                                 | 기준                                       |
| -------- | ------------------------- | ------------------------------------ | ------------------------------------------ |
| `ui`     | 비즈니스 의미 없는 UI Kit | `Button`, `Input`, `BottomNav`       | 어떤 도메인에도 직접 의존하지 않음         |
| `api`    | 공통 API 기반 코드        | axios instance, 공통 response type   | 특정 도메인 endpoint가 아닌 공통 통신 기반 |
| `lib`    | 범용 유틸                 | `cn`, date helper, string helper     | 프로젝트 어디서든 의미가 동일한 순수 함수  |
| `config` | 공통 설정                 | route path, env config, theme config | 전역 설정값                                |
| `model`  | 전역 기반 상태            | theme atom, toast store, modal store | 도메인과 무관한 앱 공통 상태               |

`shared`는 상위 레이어를 import하지 않는다. 도메인 이름이 들어가면 대부분 `entities`, 사용자 행동이면 `features`로 올린다.

---

## 4.4 데이터 흐름 (핵심 규칙)

### ✅ 기본 패턴 (Server-first)

```tsx
// app/page.tsx
export default async function Page() {
  const data = await fetchData();

  return <Widget data={data} />;
}
```

---

### 흐름

```text
Server (app/page.tsx)
  ↓
widgets (*-page.tsx)
  ↓
features (client interaction)
  ↓
entities
  ↓
shared
```

---

### ❌ 금지 패턴

- feature에서 초기 fetch
- widget에서 API 호출
- client에서 불필요한 fetch

---

## 4.5 Server / Client 경계

### 기본

- 전부 Server Component

### Client 필요 조건

- 이벤트 핸들러
- Jotai
- 브라우저 API

```tsx
"use client";
```

👉 최소 범위로 제한

---

## 4.6 Server Action 규칙

위치:

```text
features/*/api/
```

예:

```text
features/
  like/
    api/
      toggle-like.action.ts
```

❌ 금지:

- app에 action 정의

---

## 4.7 의존성 규칙

- 하위 → 상위 import 금지
- 같은 레이어 직접 참조 지양
- 반드시 public API 사용
- slice 밖에서는 `<Slice>/index.ts`만 import
- `<Slice>/<Segment>/index.ts`는 만들지 않음

### ✅

```ts
import { LoginForm } from "@/features/auth";
```

### ❌

```ts
import { LoginForm } from "@/features/auth/ui/LoginForm";
```

### Public API 규칙

slice의 public API는 `<Slice>/index.ts` 하나로 관리한다. segment별 barrel file은 만들지 않는다.

```text
entities/user/
  index.ts
  api/
    get-me.ts
    query-keys.ts
    types.ts
    user.queries.ts
  model/
    types.ts
    validation.ts
```

외부 slice에서는 root public API만 사용한다.

```ts
import { userQueries, userQueryKeys, userValidation } from "@/entities/user";
import type { User, UserGender } from "@/entities/user";
```

내부 파일 직접 import는 금지한다.

```ts
import { userQueries } from "@/entities/user/api/user.queries";
import type { User } from "@/entities/user/model/types";
```

slice 내부 파일끼리는 public API를 거치지 않고 relative path로 import한다. 자기 slice의 `index.ts`를 import하면 순환 참조가 생기기 쉽다.

```ts
import { getMe } from "./get-me";
import type { User } from "../model/types";
```

Public으로 공개한다:

- 외부 slice에서 조합해야 하는 UI 컴포넌트
- 외부에서 사용하는 도메인 타입과 상수
- TanStack Query `queryOptions`, query key factory
- feature의 사용자 행동 hook

Private으로 둔다:

- 실제 HTTP 요청 함수
- DTO 타입과 mapper
- 내부 helper, 내부 상수
- slice 내부에서만 쓰는 하위 UI 컴포넌트
- mock/fixture 데이터

예시:

```ts
// entities/user/index.ts
export { userQueries } from "./api/user.queries";
export { userQueryKeys } from "./api/query-keys";
export type { User, UserGender, UserRole } from "./model/types";
export { userValidation } from "./model/validation";
```

```ts
// features/onboarding/index.ts
export { OnboardingSurveyForm } from "./ui/onboarding-survey-form";
export { useSubmitSurvey } from "./model/use-submit-survey";
```

---

## 5. 파일/네이밍

- 디렉터리: kebab-case
- 컴포넌트: PascalCase
- 유틸: kebab-case

### Segment 내부 폴더

`ui`, `api`, `model`, `lib`, `config` segment 내부에는 필요할 때 하위 폴더를 만들 수 있다. 하위 폴더는 기술 형태가 아니라 목적/응집 단위로 나눈다.

허용:

```text
ui/list/
ui/detail/
ui/create/
ui/edit/
ui/shared/
ui/admin-wall-card/
ui/route-list-section/
```

지양:

```text
ui/components/
model/hooks/
lib/utils/
api/services/
helpers/
common/
```

규칙:

- 화면 흐름 기준이면 `list`, `detail`, `create`, `edit`을 사용
- 사용자 행동 기준이면 `upload`, `registration`, `selection`, `filter`처럼 행동 목적 사용
- 특정 UI 단위가 커지면 `admin-wall-card`, `global-progress-bar`처럼 의미 있는 컴포넌트 단위 폴더 사용
- 같은 slice 내부의 여러 목적 폴더가 공유하는 UI만 `ui/shared`에 배치
- `ui/shared`는 FSD `shared` 레이어가 아니며 slice 밖에서 import 금지
- segment 내부에 다시 `ui`, `api`, `model`, `lib`, `config` 폴더 생성 금지
- `<Segment>/index.ts`와 `<Segment>/<folder>/index.ts` 생성 금지
- 외부 slice에서는 항상 `<Slice>/index.ts` public API만 import

좋은 예시:

```text
widgets/admin-walls/
  index.ts
  ui/
    create/
      admin-wall-create-page.tsx
    detail/
      admin-wall-detail-page.tsx
      route-list-section.tsx
      wall-overview-section.tsx
    shared/
      admin-back-app-bar.tsx
      admin-page-heading.tsx
      admin-page-shell.tsx
```

```text
features/admin-wall-management/
  index.ts
  ui/
    wall-registration/
      wall-upload-form.tsx
      upload-success-dialog.tsx
    route-registration/
      route-registration-fields.tsx
    shared/
      image-upload-field.tsx
      upload-dropzone.tsx
```

---

## 6. TypeScript

- strict 모드 필수
- any 금지
- enum 금지
- namespace 금지

---

## 7. 상태 관리 (Jotai)

- 전역 상태 최소화
- slice 내부 model에 위치

---

## 8. 스타일링

- Tailwind CSS v4
- 공통 UI → shared/ui

---

## 9. ESLint / Prettier

```bash
pnpm add -D eslint prettier prettier-plugin-tailwindcss
```

---

## 10. 컴포넌트 설계

- 단일 책임
- UI / 로직 분리

---

## 11. API / 데이터

- API는 slice 내부
- DTO 변환 명시

### TanStack Query

TanStack Query는 Server State 전용으로 사용한다. Client State는 Jotai 또는 컴포넌트 상태를 사용한다.

#### 공통 설정

공통 QueryClient 설정은 `shared/api/query-client.ts`에 둔다. Provider 연결만 `app/providers`에서 수행한다.

```text
shared/api/
  axios-instance.ts
  backend-contract.ts
  http.ts
  query-client.ts
```

`shared/api`에는 공통 통신 기반만 둔다. 특정 도메인의 endpoint 요청 함수는 `shared/api`에 두지 않는다.

#### HTTP helper

`shared/api/http.ts`는 `axiosInstance`와 백엔드 공통 응답(`BackendResponse<T>`)을 처리하는 얇은 helper다. API 함수마다 `response.data.data`를 반복하지 않도록 한다.

#### 조회 Query

도메인 조회 API는 `entities/*/api`에 둔다. 실제 요청 함수는 private이며, 외부에는 query key와 query options만 공개한다.

```text
entities/user/
  api/
    get-me.ts          # private
    query-keys.ts      # public via entities/user/index.ts
    user.queries.ts    # public via entities/user/index.ts
    types.ts           # private by default
  model/
    types.ts           # public if needed
```

```ts
// entities/user/api/query-keys.ts
export const userQueryKeys = {
  all: ["user"] as const,
  me: () => [...userQueryKeys.all, "me"] as const,
};
```

```ts
// entities/user/api/user.queries.ts
import { queryOptions } from "@tanstack/react-query";

import { getMe } from "./get-me";
import { userQueryKeys } from "./query-keys";

export const userQueries = {
  me: () =>
    queryOptions({
      queryKey: userQueryKeys.me(),
      queryFn: getMe,
    }),
};
```

외부에서는 public API를 사용한다.

```ts
import { userQueries } from "@/entities/user";
```

#### 변경 Mutation

사용자 행동으로 발생하는 변경 요청은 `features/*/api`에 둔다. mutation 후처리, invalidate, optimistic update가 필요하면 `features/*/model`에 hook을 둔다.

```text
features/onboarding/
  api/
    submit-survey.ts          # private
    onboarding.mutations.ts   # private or public via feature index if needed
    types.ts                  # private by default
  model/
    use-submit-survey.ts      # public via features/onboarding/index.ts
```

```ts
// features/onboarding/model/use-submit-survey.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userQueryKeys } from "@/entities/user";

import { onboardingMutations } from "../api/onboarding.mutations";

export function useSubmitSurvey() {
  const queryClient = useQueryClient();

  return useMutation({
    ...onboardingMutations.submitSurvey(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userQueryKeys.me() });
    },
  });
}
```

#### 타입 위치

`api/types.ts`는 백엔드 DTO 타입이다. 서버 스펙을 그대로 표현한다.

`model/types.ts`는 프론트 도메인 타입이다. `UserGender`, `UserRole` 같은 union 타입은 여기에 둔다.

DTO를 도메인 모델로 바꾸는 mapper는 `api` 내부에 두고 private으로 유지한다.

#### widgets와 app

widgets는 직접 API 호출을 하지 않는다. 기본 흐름은 `app`에서 서버 fetch 또는 prefetch 후 widgets에 props로 전달하는 것이다. Client interaction 중심 화면에서는 하위 `features` 또는 `entities`의 공개 hook/query를 사용한다.

`features`, `entities`, `shared`는 `app`을 import하지 않는다.

---

## 12. 테스트

1. unit
2. component
3. e2e

---

## 13. 접근성

- semantic tag 사용
- aria 속성 제공
- keyboard 접근 가능

---

## 14. 핵심 요약

- app = 서버 조립 레이어
- widgets = UI 블록
- features = 사용자 행동
- entities = 도메인
- shared = 기반

---

## 🔥 이 문서의 핵심 강화 포인트

이 버전은 단순 컨벤션이 아니라:

- **FSD + App Router 충돌 해결**
- **레이어 ↔ segment 완전 매핑**
- **데이터 흐름 강제**
- **Server/Client 경계 명확화**
