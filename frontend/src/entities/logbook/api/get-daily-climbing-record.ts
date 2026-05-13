import { backendEndpoints, http } from "@/shared/api";

import type { DailyLogbookRecords } from "../model/types";
import type {
  FetchDailyClimbingRecordResponseDto,
  ProblemResponseDto,
} from "./types";

export interface GetDailyClimbingRecordParams {
  day: number;
  month: number;
  year: number;
}

function findProblem(problems: ProblemResponseDto[], problemId: number) {
  return problems.find((problem) => problem.problemId === problemId);
}

function toDailyLogbookRecords(
  response: FetchDailyClimbingRecordResponseDto,
): DailyLogbookRecords {
  return {
    records: response.videos.map((video, index) => {
      const problem = findProblem(response.problems, video.problemId);

      return {
        id: `${video.problemId}-${index}`,
        level: problem?.level ?? null,
        problemId: video.problemId,
        types: problem?.types ?? [],
        videoUrl: video.videoUrl,
      };
    }),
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
