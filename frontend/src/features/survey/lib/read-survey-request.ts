import type { SurveyRequest } from "../api/types";

export function readSurveyRequest(formData: FormData): SurveyRequest {
  return {
    gender: formData.get("gender") as SurveyRequest["gender"],
    height: String(formData.get("height") ?? ""),
    weight: String(formData.get("weight") ?? ""),
    reach: String(formData.get("reach") ?? ""),
  };
}
