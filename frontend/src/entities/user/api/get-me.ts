import { http } from "@/shared/api";
import { backendEndpoints } from "@/shared/api";

import type { UserProfileResponse } from "./types";

export async function getMe(): Promise<UserProfileResponse> {
  return http.get<UserProfileResponse>(backendEndpoints.usersMe.profile);
}
