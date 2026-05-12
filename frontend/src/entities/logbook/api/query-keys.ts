import type { GetDailyClimbingRecordParams } from "./get-daily-climbing-record";
import type { GetMonthlyClimbingRecordParams } from "./get-monthly-climbing-record";

export const logbookQueryKeys = {
  all: ["logbook"] as const,
  daily: ({ day, month, year }: GetDailyClimbingRecordParams) =>
    [...logbookQueryKeys.all, "daily", year, month, day] as const,
  monthly: ({ month, year }: GetMonthlyClimbingRecordParams) =>
    [...logbookQueryKeys.all, "monthly", year, month] as const,
};
