import { queryOptions } from "@tanstack/react-query";

import { getClimbingCenters } from "./get-climbing-centers";
import { climbingCenterQueryKeys } from "./query-keys";

export const climbingCenterQueries = {
  list: () =>
    queryOptions({
      queryKey: climbingCenterQueryKeys.list(),
      queryFn: getClimbingCenters,
    }),
};
