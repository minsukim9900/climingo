import { backendEndpoints, http } from "@/shared/api";

import type { DailyLogbookRecords, LogbookRecordState } from "../model/types";
import type {
  FetchDailyClimbingRecordResponseDto,
  UserVideoStateDto,
} from "./types";

export interface GetDailyClimbingRecordParams {
  day: number;
  month: number;
  year: number;
}

const logbookRecordStateByDto: Record<UserVideoStateDto, LogbookRecordState> = {
  FAIL: "FAIL",
  IN_PROGRESS: "IN_PROGRESS",
  PENDING_UPLOAD: "PENDING_UPLOAD",
  SUCCESS: "SUCCESS",
};

function toDailyLogbookRecords(
  response: FetchDailyClimbingRecordResponseDto,
): DailyLogbookRecords {
  return {
    monthlyTotalCount: response.monthlyTotalCount,
    records: response.videos.map((video) => ({
      id: video.userProblemId,
      level: video.level ?? null,
      problemId: video.problemId ?? null,
      reviewStatus: video.reviewStatus,
      state: logbookRecordStateByDto[video.state],
      types: video.types ?? [],
      videoUrl: video.videoUrl,
    })),
  };
}

export async function getDailyClimbingRecord({
  day,
  month,
  year,
}: GetDailyClimbingRecordParams): Promise<DailyLogbookRecords> {
  const response = await http.get<FetchDailyClimbingRecordResponseDto>(
    backendEndpoints.usersMe.recordsDaily,
    {
      params: { day, month, year },
    },
  );

  return toDailyLogbookRecords(response);
}
