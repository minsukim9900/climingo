import { backendEndpoints, http } from "@/shared/api";

import type {
  IssueVideoMultipartUploadRequestDto,
  IssueVideoMultipartUploadResponseDto,
} from "./types";

export function issueVideoMultipartUpload(
  payload: IssueVideoMultipartUploadRequestDto,
) {
  return http.post<
    IssueVideoMultipartUploadResponseDto,
    IssueVideoMultipartUploadRequestDto
  >(backendEndpoints.videos.presignedUrl, payload);
}
