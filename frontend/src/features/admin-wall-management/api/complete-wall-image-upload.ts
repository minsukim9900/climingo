import { backendEndpoints, http } from "@/shared/api";

import type { CompleteWallImageUploadRequestDto } from "./types";

export function completeWallImageUpload(
  payload: CompleteWallImageUploadRequestDto,
) {
  return http.post<null, CompleteWallImageUploadRequestDto>(
    backendEndpoints.walls.imagesComplete,
    payload,
  );
}
