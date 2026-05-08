# Frontend Team Convention

프론트엔드 컨벤션의 진입점 문서다. 세부 규칙은 아래 문서로 나눈다.

## 문서 목록

- [01. Overview](./frontend-convention/01-overview.md)
- [02. FSD Architecture](./frontend-convention/02-fsd-architecture.md)
- [03. Code Style](./frontend-convention/03-code-style.md)
- [04. State And API](./frontend-convention/04-state-and-api.md)
- [05. Quality](./frontend-convention/05-quality.md)

## 핵심 요약

- `app`은 route entry와 서버 조립만 담당한다.
- 실제 page UI는 `widgets/*/ui/*-page.tsx`에 둔다.
- FSD 의존성 방향은 `app -> widgets -> features -> entities -> shared`다.
- slice 외부에서는 `<Slice>/index.ts` public API만 import한다.
- TanStack Query는 Server State 전용으로 사용한다.
- JSX prop 안에는 복잡한 이벤트 구현을 숨기지 않는다.

## 빠른 판단 기준

- 읽는 사람이 JSX만 보고 의도를 알 수 없으면 이름 있는 함수로 추출한다.
- 같은 slice 내부 파일끼리는 relative import를 사용한다.
- 다른 slice를 사용할 때는 root public API를 사용한다.
- API 요청 함수와 DTO mapper는 slice 내부 `api`에 private으로 둔다.
- 공통 HTTP 기반, QueryClient 설정만 `shared/api`에 둔다.
