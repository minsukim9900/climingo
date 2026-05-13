import { backendEndpoints, http } from "@/shared/api";

import type {
  IssueBodyImagePresignedUrlRequestDto,
  IssueBodyImagePresignedUrlResponseDto,
} from "./types";

export function issueBodyImagePresignedUrl(
  payload: IssueBodyImagePresignedUrlRequestDto,
) {
  return http.post<
    IssueBodyImagePresignedUrlResponseDto,
    IssueBodyImagePresignedUrlRequestDto
  >(backendEndpoints.usersMe.bodyImagePresignedUrl, payload);
}
