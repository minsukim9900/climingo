import type { UserGender } from "@/entities/user";

export type RegisterNicknameRequest = {
  nickname: string;
};

// Backend DTOs parse body metrics from strings, not numbers.
export type SurveyRequest = {
  gender: UserGender;
  height: string;
  weight: string;
  reach: string;
};
