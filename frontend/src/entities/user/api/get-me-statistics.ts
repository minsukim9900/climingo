import { http } from "@/shared/api";
import { backendEndpoints } from "@/shared/api";

import type { UserStatisticsResponse } from "./types";

export async function getMeStatistics(): Promise<UserStatisticsResponse> {
  return http.get<UserStatisticsResponse>(backendEndpoints.usersMe.statistics);
}
