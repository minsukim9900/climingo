import { backendEndpoints, http } from "@/shared/api";

import type { SimilarProblemVideo } from "../model/types";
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
): Promise<SimilarProblemVideo[]> {
  const response = await http.get<FetchSimilarProblemVideosResponseDto>(
    backendEndpoints.problems.similarVideos(problemId),
  );

  return response.videos.map(toSimilarProblemVideo);
}
