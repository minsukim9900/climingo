import { backendEndpoints, http } from "@/shared/api";

import type {
  IssueWallImagePresignedUrlsRequestDto,
  IssueWallImagePresignedUrlsResponseDto,
} from "./types";

export function issueWallImagePresignedUrls(
  payload: IssueWallImagePresignedUrlsRequestDto,
) {
  return http.post<
    IssueWallImagePresignedUrlsResponseDto,
    IssueWallImagePresignedUrlsRequestDto
  >(backendEndpoints.walls.presignedUrl, payload);
}
