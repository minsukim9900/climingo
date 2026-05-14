import { backendEndpoints, http } from "@/shared/api";

import type {
  SearchImagePresignedUrlRequest,
  SearchImagePresignedUrlResponse,
} from "./types";

export async function getSearchImagePresignedUrl(
  request: SearchImagePresignedUrlRequest,
): Promise<SearchImagePresignedUrlResponse> {
  return http.post<SearchImagePresignedUrlResponse, SearchImagePresignedUrlRequest>(
    backendEndpoints.walls.searchImagePresignedUrl,
    request,
  );
}
