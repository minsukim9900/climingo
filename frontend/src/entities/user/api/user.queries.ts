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
