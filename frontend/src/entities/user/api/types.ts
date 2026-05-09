import type { UserGender, UserRole } from "../model/types";

export type UserProfileResponse = {
  nickname: string;
  gender: UserGender | null;
  height: number | null;
  weight: number | null;
  reach: number | null;
  role: UserRole;
};

export type UpdateNicknameRequest = {
  nickname: string;
};

export type UpdateHeightRequest = {
  height: string;
};

export type UpdateWeightRequest = {
  weight: string;
};

export type UpdateReachRequest = {
  reach: string;
};
