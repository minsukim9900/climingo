import { backendEndpoints, http } from "@/shared/api";

import type { CompleteBodyImageUploadRequestDto } from "./types";

export function completeBodyImageUpload(
  payload: CompleteBodyImageUploadRequestDto,
) {
  return http.post<null, CompleteBodyImageUploadRequestDto>(
    backendEndpoints.usersMe.bodyImageComplete,
    payload,
  );
}
