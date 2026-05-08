# 03. Code Style

## 파일과 네이밍

- 디렉터리: kebab-case
- 컴포넌트: PascalCase
- 유틸 파일: kebab-case
- 이벤트 핸들러: `handle*` 또는 의미 있는 `on*`
- Boolean 변수: `is*`, `has*`, `should*`

## TypeScript

- strict 모드 필수
- `any` 금지
- `enum` 금지
- `namespace` 금지
- 같은 종류의 함수는 반환 타입을 통일한다.

## 컴포넌트 설계

- 단일 책임을 지킨다.
- UI와 로직의 추상화 수준을 섞지 않는다.
- 같이 실행되지 않는 분기는 별도 컴포넌트나 함수로 분리한다.
- 복잡한 조건식에는 이름을 붙인다.
- 중첩 삼항 연산자는 사용하지 않는다.

## 이벤트 핸들러

JSX prop에는 이벤트 처리의 구현 상세를 길게 넣지 않는다. JSX는 화면 구조와 의도를 읽는 곳이고, 상태 변경 순서나 event parsing은 이름 있는 함수에 둔다.

이 규칙은 Toss Frontend Fundamentals의 아래 기준을 따른다.

- 구현 상세 추상화하기
- 시점 이동 줄이기
- 숨은 로직 드러내기
- 이름 겹치지 않게 관리하기

이름 있는 함수로 분리한다:

- handler body가 여러 줄인 경우
- `event.preventDefault()` 같은 DOM event 제어가 있는 경우
- `event.target`, `event.currentTarget`에서 값을 꺼내는 경우
- 여러 state setter나 외부 callback을 함께 호출하는 경우
- 조건 분기, validation, payload 생성이 포함되는 경우

허용할 수 있다:

- 단순히 현재 item 값을 넘기는 짧은 바인딩
- 의미가 JSX에서 충분히 명확한 한 줄 handler

좋은 예:

```tsx
function ClimbingGymSelectInput() {
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchText(event.target.value);
    onGymSelect(null);
    setActiveGymIndex(0);
    setIsOpen(true);
  };

  return <Input onChange={handleSearchChange} />;
}
```

나쁜 예:

```tsx
<Input
  onChange={(event) => {
    setSearchText(event.target.value);
    onGymSelect(null);
    setActiveGymIndex(0);
    setIsOpen(true);
  }}
/>
```

예외:

```tsx
{items.map((item) => (
  <button key={item.id} onClick={() => selectItem(item)}>
    {item.label}
  </button>
))}
```

이 예외는 item별 바인딩 자체가 JSX 구조의 일부라서, 별도 함수로 빼면 오히려 인자를 추적해야 한다. 단, body가 여러 줄이 되면 이름 있는 함수로 분리한다.

## Segment 내부 폴더

`ui`, `api`, `model`, `lib`, `config` segment 내부에는 필요할 때 하위 폴더를 만들 수 있다. 하위 폴더는 기술 형태가 아니라 목적이나 응집 단위로 나눈다.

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

- 화면 흐름 기준이면 `list`, `detail`, `create`, `edit`을 사용한다.
- 사용자 행동 기준이면 `upload`, `registration`, `selection`, `filter`처럼 행동 목적을 사용한다.
- 특정 UI 단위가 커지면 의미 있는 컴포넌트 단위 폴더를 사용한다.
- 같은 slice 내부의 여러 목적 폴더가 공유하는 UI만 `ui/shared`에 둔다.
- `ui/shared`는 FSD `shared` 레이어가 아니며 slice 밖에서 import하지 않는다.
- segment 내부에 다시 `ui`, `api`, `model`, `lib`, `config` 폴더를 만들지 않는다.
- `<Segment>/index.ts`와 `<Segment>/<folder>/index.ts`를 만들지 않는다.
