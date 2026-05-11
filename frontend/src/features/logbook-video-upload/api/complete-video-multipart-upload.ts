import { backendEndpoints, http } from "@/shared/api";

import type { CompleteVideoMultipartUploadRequestDto } from "./types";

export function completeVideoMultipartUpload(
  payload: CompleteVideoMultipartUploadRequestDto,
) {
  return http.post<null, CompleteVideoMultipartUploadRequestDto>(
    backendEndpoints.videos.uploadsComplete,
    payload,
  );
}
