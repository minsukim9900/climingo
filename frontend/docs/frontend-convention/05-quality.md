# 05. Quality

## ESLint / Prettier

```bash
pnpm add -D eslint prettier prettier-plugin-tailwindcss
```

FSD 의존성 규칙은 ESLint로 검증한다.

- 상위 레이어 import 금지
- slice 내부 경로 import 금지
- segment index file 금지

## 스타일링

- Tailwind CSS v4를 사용한다.
- 공통 UI는 `shared/ui`에 둔다.
- 디자인 토큰을 우선 사용한다.

## 테스트

우선순위:

1. unit
2. component
3. e2e

## 접근성

- semantic tag를 사용한다.
- 필요한 aria 속성을 제공한다.
- keyboard 접근이 가능해야 한다.

## 코드 품질 기준

Toss Frontend Fundamentals 기준을 따른다.

- 가독성: 코드를 빠르게 이해할 수 있는가
- 예측 가능성: 함수와 컴포넌트가 예상대로 동작하는가
- 응집도: 함께 수정될 코드가 함께 있는가
- 결합도: 코드 수정 시 영향 범위가 적절한가

일반적인 우선순위:

```text
가독성 > 예측 가능성 > 응집도 > 결합도
```

## 변경 전 체크리스트

- JSX에 구현 상세가 과하게 드러나지 않는가?
- 조건식과 매직 넘버에 적절한 이름이 있는가?
- 같은 종류의 함수 반환 타입이 일관적인가?
- 함께 수정되는 코드가 가까운 위치에 있는가?
- 잘못된 공통화로 결합도를 높이지 않았는가?
