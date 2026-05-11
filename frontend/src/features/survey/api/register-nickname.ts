import { backendEndpoints, http } from "@/shared/api";

import type { RegisterNicknameRequest } from "./types";

// TODO: Backend currently leaves the previous onboarding:nickname:{nickname}
// key until TTL when the same user reserves another nickname.
export function registerNickname(payload: RegisterNicknameRequest) {
  return http.post<null, RegisterNicknameRequest>(
    backendEndpoints.onboarding.nickname,
    payload,
  );
}
