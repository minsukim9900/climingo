import { backendEndpoints, http } from "@/shared/api";

import type {
  SearchImageCompleteRequest,
  SearchImageCompleteResponse
} from "./types";

export async function completeSearchImage(
  request: SearchImageCompleteRequest
): Promise<SearchImageCompleteResponse> {
  return http.post<SearchImageCompleteResponse, SearchImageCompleteRequest>(
    backendEndpoints.walls.searchImageComplete,
    request,
  );
}
