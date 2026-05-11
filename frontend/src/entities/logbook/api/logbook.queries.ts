import { queryOptions } from "@tanstack/react-query";

import {
  getDailyClimbingRecord,
  type GetDailyClimbingRecordParams,
} from "./get-daily-climbing-record";
import {
  getMonthlyClimbingRecord,
  type GetMonthlyClimbingRecordParams,
} from "./get-monthly-climbing-record";
import { logbookQueryKeys } from "./query-keys";

export const logbookQueries = {
  daily: (params: GetDailyClimbingRecordParams) =>
    queryOptions({
      queryKey: logbookQueryKeys.daily(params),
      queryFn: () => getDailyClimbingRecord(params),
    }),
  monthly: (params: GetMonthlyClimbingRecordParams) =>
    queryOptions({
      queryKey: logbookQueryKeys.monthly(params),
      queryFn: () => getMonthlyClimbingRecord(params),
    }),
};
