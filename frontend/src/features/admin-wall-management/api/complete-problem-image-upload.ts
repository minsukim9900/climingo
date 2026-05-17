import { backendEndpoints, http } from "@/shared/api";

import type { CompleteProblemImageUploadRequestDto } from "./types";

export function completeProblemImageUpload(
  payload: CompleteProblemImageUploadRequestDto,
) {
  return http.post<null, CompleteProblemImageUploadRequestDto>(
    backendEndpoints.wallProblems.complete,
    payload,
  );
}
