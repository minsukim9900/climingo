export type UserProfileResponse = {
  nickname: string;
  gender: "M" | "F" | null;
  height: number | null;
  weight: number | null;
  reach: number | null;
  role: "GUEST" | "USER" | "ADMIN";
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
