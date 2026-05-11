import { backendEndpoints, http } from "@/shared/api";

import type { SurveyRequest } from "./types";

export function submitSurvey(payload: SurveyRequest) {
  return http.post<null, SurveyRequest>(
    backendEndpoints.onboarding.survey,
    payload,
  );
}
