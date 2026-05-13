# 04. State And API

## 상태 관리

- Server State는 TanStack Query를 사용한다.
- Client State는 Jotai 또는 컴포넌트 상태를 사용한다.
- 전역 상태는 최소화한다.
- slice에 종속된 상태는 해당 slice의 `model`에 둔다.

## API 기본 규칙

- API는 slice 내부에 둔다.
- DTO 변환은 명시한다.
- 공통 통신 기반만 `shared/api`에 둔다.
- 특정 도메인의 endpoint 요청 함수는 `shared/api`에 두지 않는다.

## 공통 QueryClient

공통 QueryClient 설정은 `shared/api/query-client.ts`에 둔다. Provider 연결만 `app/providers`에서 수행한다.

```text
shared/api/
  axios-instance.ts
  backend-contract.ts
  http.ts
  query-client.ts
```

## HTTP helper

`shared/api/http.ts`는 `axiosInstance`와 백엔드 공통 응답 `BackendResponse<T>`를 처리하는 얇은 helper다. API 함수마다 `response.data.data`를 반복하지 않도록 한다.

```ts
const user = await http.get<UserDto>(backendEndpoints.users.me);
await http.post(backendEndpoints.onboarding.survey, payload);
await http.patch(backendEndpoints.usersMe.nickname, payload);
```

## 조회 Query

도메인 조회 API는 `entities/*/api`에 둔다. 실제 요청 함수는 private이며, 외부에는 query key와 query options만 공개한다.

```text
entities/user/
  api/
    get-me.ts
    query-keys.ts
    user.queries.ts
    types.ts
  model/
    types.ts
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

## 변경 Mutation

사용자 행동으로 발생하는 변경 요청은 `features/*/api`에 둔다. mutation 후처리, invalidate, optimistic update가 필요하면 `features/*/model`에 hook을 둔다.

`features/*/api/*.mutations.ts`는 `queryOptions`와 같은 이유로 `mutationOptions`를 사용해 mutation options factory만 공개한다. 요청 함수 자체는 slice 내부 `api`에 private으로 두고, 외부에서는 mutation options 또는 이를 감싼 hook을 사용한다.

```text
features/onboarding/
  api/
    submit-survey.ts
    onboarding.mutations.ts
    types.ts
  model/
    use-submit-survey.ts
```

```ts
// features/onboarding/api/onboarding.mutations.ts
import { mutationOptions } from "@tanstack/react-query";

import { submitSurvey } from "./submit-survey";

export const onboardingMutations = {
  submitSurvey: () =>
    mutationOptions({
      mutationFn: submitSurvey,
    }),
};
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

- `mutationFn`만 담는 단순 객체를 직접 반환하지 않는다.
- mutation 후 invalidate, optimistic update, 화면 이동 등 사용자 행동에 따른 후처리는 `features/*/model` hook에서 합성한다.

## 타입 위치

- `api/types.ts`는 백엔드 DTO 타입이다.
- `model/types.ts`는 프론트 도메인 타입이다.
- DTO를 도메인 모델로 바꾸는 mapper는 `api` 내부에 두고 private으로 유지한다.

## widgets와 app

widgets는 직접 API 호출을 하지 않는다. 기본 흐름은 `app`에서 서버 fetch 또는 prefetch 후 widgets에 props로 전달하는 것이다. Client interaction 중심 화면에서는 하위 `features` 또는 `entities`의 공개 hook/query를 사용한다.

`features`, `entities`, `shared`는 `app`을 import하지 않는다.
