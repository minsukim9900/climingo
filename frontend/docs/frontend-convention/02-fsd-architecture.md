# 02. FSD Architecture

## 레이어 구조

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

## app

`app`은 route entry와 서버 조립 레이어다.

역할:

- 라우팅
- layout 구성
- 서버 데이터 fetch 또는 prefetch
- metadata 생성
- provider 연결
- widget에 props 전달

금지:

- 비즈니스 로직
- 재사용 코드 정의
- 복잡한 page UI 조립
- feature/entity 내부 구현 직접 조립

Next.js App Router의 `src/app/**/page.tsx`는 라우팅 엔트리다. FSD의 `pages` 레이어를 별도로 만들지 않고, 실제 화면 조립은 `widgets/*/ui/*-page.tsx`에서 담당한다.

```tsx
// src/app/(tabs)/logbook/page.tsx
import { LogbookPage } from "@/widgets/logbook";

export default function Page() {
  return <LogbookPage />;
}
```

## widgets

`widgets`는 페이지를 구성하는 큰 UI 블록과 page UI를 담당한다.

```text
widgets/logbook/
  index.ts
  ui/
    logbook-page.tsx
    logbook-create-page.tsx
```

규칙:

- `*-page.tsx`는 route entry가 아니라 화면 조립 컴포넌트다.
- 외부에서는 `@/widgets/<slice>` public API로만 import한다.
- widget은 API 호출을 직접 하지 않는다.
- 데이터가 필요하면 `app`에서 fetch 후 props로 받거나 하위 `features`, `entities`의 공개 hook/query를 사용한다.

## features

`features`는 사용자가 수행하는 행동 단위다.

예시:

- 로그인
- 업로드
- 필터 변경
- 등록 폼 제출

포함 가능:

- `ui`: 사용자가 조작하는 UI
- `model`: 행동 수행에 필요한 상태, hook, atom
- `api`: 행동으로 발생하는 요청
- `lib`: feature 내부 보조 로직

## entities

`entities`는 도메인 모델을 표현한다.

포함 가능:

- `ui`: 도메인을 표시하는 UI
- `model`: 도메인 타입, 상수, 상태
- `api`: 도메인 조회 요청, DTO, mapper
- `lib`: 도메인 표시/계산 보조 함수

## shared

`shared`는 비즈니스 의미 없는 기반 코드다.

포함 가능:

- `ui`: UI Kit
- `api`: axios instance, 공통 response type, QueryClient 설정
- `lib`: 범용 유틸
- `config`: 전역 설정값
- `model`: 앱 공통 상태

`shared`는 상위 레이어를 import하지 않는다. 도메인 이름이 들어가면 대부분 `entities`, 사용자 행동이면 `features`로 올린다.

## Segment 공통 의미

| segment | 의미 | 금지 |
| --- | --- | --- |
| `ui` | 화면에 렌더링되는 컴포넌트 | 직접 API 호출, DTO 변환 |
| `model` | 상태, 타입, 데이터 | JSX/TSX, HTTP 요청 |
| `api` | 외부 데이터 경계 | UI 렌더링, 화면 상태 관리 |
| `lib` | slice 내부 보조 로직 | JSX/TSX, HTTP 요청 |
| `config` | 설정값 | 비즈니스 로직, UI |
| `index.ts` | public API | 내부 구현 전체 재노출 |

## 데이터 흐름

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

금지:

- feature에서 초기 fetch
- widget에서 직접 API 호출
- client에서 불필요한 fetch

## Server / Client 경계

- 기본은 Server Component다.
- 이벤트 핸들러, Jotai, 브라우저 API가 필요할 때만 Client Component로 만든다.
- `use client`는 이벤트가 필요한 가장 작은 `ui` 파일에만 둔다.

## Server Action

Server Action은 사용자 행동으로 발생하므로 `features/*/api/`에 둔다.

```text
features/like/api/toggle-like.action.ts
```

`app`에는 action을 정의하지 않는다.

## 의존성 규칙

- 하위 레이어에서 상위 레이어 import 금지
- 같은 레이어 직접 참조 지양
- slice 밖에서는 `<Slice>/index.ts`만 import
- `<Slice>/<Segment>/index.ts`는 만들지 않음

좋은 예:

```ts
import { LoginForm } from "@/features/auth";
```

나쁜 예:

```ts
import { LoginForm } from "@/features/auth/ui/login-form";
```

## Public API

slice의 public API는 `<Slice>/index.ts` 하나로 관리한다. segment별 barrel file은 만들지 않는다.

```text
entities/user/
  index.ts
  api/
    get-me.ts
    query-keys.ts
    user.queries.ts
  model/
    types.ts
```

외부 slice에서는 root public API만 사용한다.

```ts
import { userQueries, userQueryKeys } from "@/entities/user";
import type { User } from "@/entities/user";
```

slice 내부 파일끼리는 public API를 거치지 않고 relative path로 import한다.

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
