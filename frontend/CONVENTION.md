# 📘 Frontend Team Convention

---

## 1. 기본 원칙

* 본 프로젝트는 **Feature-Sliced Design (FSD)** 기반으로 설계한다. 
* Next.js 16의 **App Router + Server Component 중심 구조**를 따른다.

### 아키텍처 핵심 원칙

1. **레이어 기반 책임 분리**
2. **단방향 의존성**
3. **Server-first 데이터 흐름**
4. **명확한 Client 경계**

---

## 2. 기술 스택

* TypeScript 6.0
* Next.js 16 (App Router)
* pnpm
* Jotai (Client State)
* TanStack Query (Server State)
* Axios
* Tailwind CSS v4
* ESLint + Prettier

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
app (server composition)
  ↓
widgets (UI blocks)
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

* 라우팅 (route segment)
* layout 구성
* 서버 데이터 fetch
* metadata 생성
* provider 연결

**규칙**

* 기본 Server Component
* 비즈니스 로직 금지
* 재사용 코드 금지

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

* 페이지를 구성하는 큰 UI 블록
* feature + entity 조합

**규칙**

* 데이터 fetch ❌ (가능하면)
* props 기반 데이터 전달

---

### ✅ features — 사용자 행동 단위

**역할**

* 사용자 액션 (로그인, 좋아요, 필터 등)

**포함**

* UI
* 이벤트 처리
* 서버 액션
* 상태 관리

**특징**

* 대부분 Client Component

---

### ✅ entities — 도메인 레이어

**역할**

* 도메인 모델 표현

**포함**

* 타입
* DTO 변환
* 표시 로직

---

### ✅ shared — 기반 레이어

**역할**

* 비즈니스 의미 없는 재사용 코드

**포함**

* UI Kit
* API client
* util
* config

---

## 4.3 🔥 레이어 ↔ Segment 매핑 (중요)

> segment는 “구현 방식”, 레이어는 “책임”이다.

---

### 🔹 app (예외 레이어)

* **segment 구조 사용하지 않음**

| 역할       | 위치                  |
| -------- | ------------------- |
| 라우팅      | `page.tsx`          |
| layout   | `layout.tsx`        |
| fetch    | Server Component 내부 |
| provider | `app/providers`     |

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

| 요소    | segment |
| ----- | ------- |
| UI    | ui      |
| 조합 상태 | model   |
| 보조 함수 | lib     |
| API   | ❌ 지양    |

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

| 요소         | segment |
| ---------- | ------- |
| UI         | ui      |
| 상태 / 훅     | model   |
| 서버 액션 / 요청 | api     |
| 유틸         | lib     |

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

| 요소      | segment |
| ------- | ------- |
| UI      | ui      |
| 타입 / 상태 | model   |
| DTO 변환  | api     |
| 포맷      | lib     |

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

| 요소         | segment |
| ---------- | ------- |
| UI Kit     | ui      |
| API client | api     |
| util       | lib     |
| config     | config  |
| 전역 상태      | model   |

---

## 4.4 데이터 흐름 (핵심 규칙)

### ✅ 기본 패턴 (Server-first)

```tsx
// app/page.tsx
export default async function Page() {
  const data = await fetchData()

  return <Widget data={data} />
}
```

---

### 흐름

```text
Server (app)
  ↓
widgets
  ↓
entities
  ↓
features (client interaction)
```

---

### ❌ 금지 패턴

* feature에서 초기 fetch
* widget에서 API 호출
* client에서 불필요한 fetch

---

## 4.5 Server / Client 경계

### 기본

* 전부 Server Component

### Client 필요 조건

* 이벤트 핸들러
* Jotai
* 브라우저 API

```tsx
"use client"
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

* app에 action 정의

---

## 4.7 의존성 규칙

* 하위 → 상위 import 금지
* 같은 레이어 직접 참조 지양
* 반드시 public API 사용

### ✅

```ts
import { LoginForm } from '@/features/auth'
```

### ❌

```ts
import { LoginForm } from '@/features/auth/ui/LoginForm'
```

---

## 5. 파일/네이밍

* 디렉터리: kebab-case
* 컴포넌트: PascalCase
* 유틸: kebab-case

---

## 6. TypeScript

* strict 모드 필수
* any 금지
* enum 금지
* namespace 금지

---

## 7. 상태 관리 (Jotai)

* 전역 상태 최소화
* slice 내부 model에 위치

---

## 8. 스타일링

* Tailwind CSS v4
* 공통 UI → shared/ui

---

## 9. ESLint / Prettier

```bash
pnpm add -D eslint prettier prettier-plugin-tailwindcss
```

---

## 10. 컴포넌트 설계

* 단일 책임
* UI / 로직 분리

---

## 11. API / 데이터

* API는 slice 내부
* DTO 변환 명시

---

## 12. 테스트

1. unit
2. component
3. e2e

---

## 13. 접근성

* semantic tag 사용
* aria 속성 제공
* keyboard 접근 가능

---

## 14. 핵심 요약

* app = 서버 조립 레이어
* widgets = UI 블록
* features = 사용자 행동
* entities = 도메인
* shared = 기반

---

## 🔥 이 문서의 핵심 강화 포인트

이 버전은 단순 컨벤션이 아니라:

* **FSD + App Router 충돌 해결**
* **레이어 ↔ segment 완전 매핑**
* **데이터 흐름 강제**
* **Server/Client 경계 명확화**
