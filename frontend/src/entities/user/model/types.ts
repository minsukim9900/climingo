export const userGenders = ["M", "F"] as const;

export type UserGender = (typeof userGenders)[number];

export type UserRole = "GUEST" | "USER" | "ADMIN";

export type User = {
  nickname: string | null;
  email: string;
  profileImageUrl: string;
  gender: UserGender | null;
  height: number | null;
  weight: number | null;
  reach: number | null;
};
