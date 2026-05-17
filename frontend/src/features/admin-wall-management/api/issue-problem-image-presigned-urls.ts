import { backendEndpoints, http } from "@/shared/api";

import type {
  IssueProblemImagePresignedUrlsRequestDto,
  IssueProblemImagePresignedUrlsResponseDto,
} from "./types";

export function issueProblemImagePresignedUrls(
  payload: IssueProblemImagePresignedUrlsRequestDto,
) {
  return http.post<
    IssueProblemImagePresignedUrlsResponseDto,
    IssueProblemImagePresignedUrlsRequestDto
  >(backendEndpoints.wallProblems.presignedUrl, payload);
}
