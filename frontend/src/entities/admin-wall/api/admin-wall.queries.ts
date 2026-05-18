import { queryOptions } from "@tanstack/react-query";

import { getAdminWallsByCenter } from "./get-admin-walls-by-center";
import { adminWallQueryKeys } from "./query-keys";

export const adminWallQueries = {
  listByCenter: (climbingCenterId: number) =>
    queryOptions({
      queryKey: adminWallQueryKeys.listByCenter(climbingCenterId),
      queryFn: () => getAdminWallsByCenter(climbingCenterId),
    }),
};
