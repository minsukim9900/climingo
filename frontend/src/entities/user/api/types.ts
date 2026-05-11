import type { UserGender, UserRole } from "../model/types";

export type ProblemTypeItem = {
  problemTypeId: number;
  name: string;
};

export type UserStatisticsResponse = {
  nickname: string;
  monthlyCount: number;
  totalCount: number;
  completedProblems: Record<string, number>;
  strength: ProblemTypeItem[];
  focus: ProblemTypeItem[];
  aiChat: string;
  aiChatStatus: string;
  shouldConnectSse: boolean;
};

export type UserProfileResponse = {
  nickname: string;
  email: string;
  profileImageUrl: string | null;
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
