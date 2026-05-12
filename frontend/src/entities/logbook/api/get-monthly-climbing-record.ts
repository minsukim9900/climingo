import { backendEndpoints, http } from "@/shared/api";

import type { ActivityLevel, MonthlyLogbookActivity } from "../model/types";
import type { FetchMonthlyClimbingRecordResponseDto } from "./types";

const ACTIVITY_LEVELS = [0, 1, 2, 3, 4, 5] satisfies ActivityLevel[];
const MAX_ACTIVITY_LEVEL_INDEX = ACTIVITY_LEVELS.length - 1;

export interface GetMonthlyClimbingRecordParams {
  month: number;
  year: number;
}

function toActivityLevel(count: number): ActivityLevel {
  const normalizedCount = Number.isFinite(count) ? Math.floor(count) : 0;
  const activityLevelIndex = Math.min(
    Math.max(normalizedCount, 0),
    MAX_ACTIVITY_LEVEL_INDEX,
  );

  return ACTIVITY_LEVELS[activityLevelIndex];
}

function getDayFromDate(date: string) {
  const [, , day] = date.split("-");

  return Number(day);
}

function toMonthlyLogbookActivity(
  response: FetchMonthlyClimbingRecordResponseDto,
): MonthlyLogbookActivity {
  const byDay: MonthlyLogbookActivity["byDay"] = {};

  for (const dailyCount of response.dailyCounts) {
    const day = getDayFromDate(dailyCount.date);

    if (Number.isInteger(day)) {
      byDay[day] = toActivityLevel(dailyCount.count);
    }
  }

  return {
    byDay,
    totalDays: response.dailyCounts.length,
  };
}

export async function getMonthlyClimbingRecord({
  month,
  year,
}: GetMonthlyClimbingRecordParams): Promise<MonthlyLogbookActivity> {
  const response = await http.get<FetchMonthlyClimbingRecordResponseDto>(
    backendEndpoints.usersMe.recordsMonthly,
    {
      params: { month, year },
    },
  );

  return toMonthlyLogbookActivity(response);
}
