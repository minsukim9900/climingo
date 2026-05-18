import { backendEndpoints, http } from "@/shared/api";

import type { ProblemRouteAnalysis, SimilarProblemVideo } from "../model/types";
import type {
  FetchSimilarProblemVideosResponseDto,
  SimilarProblemVideoResponseDto,
} from "./types";

function toSimilarProblemVideo(
  response: SimilarProblemVideoResponseDto,
): SimilarProblemVideo {
  return {
    nickname: response.nickname,
    userProblemId: response.userProblemId,
    videoUrl: response.videoUrl,
  };
}

export async function getSimilarProblemVideos(
  problemId: number,
): Promise<ProblemRouteAnalysis> {
  const response = await http.get<FetchSimilarProblemVideosResponseDto>(
    backendEndpoints.problems.similarVideos(problemId),
  );

  return {
    aiProblemUrl: response.aiProblemUrl ?? null,
    videos: response.videos.map(toSimilarProblemVideo),
  };
}
