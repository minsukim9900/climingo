import { queryOptions } from "@tanstack/react-query";

import { getMe } from "./get-me";
import { getMeStatistics } from "./get-me-statistics";
import { userQueryKeys } from "./query-keys";

export const userQueries = {
  me: () =>
    queryOptions({
      queryKey: userQueryKeys.me(),
      queryFn: getMe,
    }),
  statistics: () =>
    queryOptions({
      queryKey: userQueryKeys.statistics(),
      queryFn: getMeStatistics,
    }),
};
