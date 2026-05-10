export const userGenders = ["M", "F"] as const;

export type UserGender = (typeof userGenders)[number];

export type UserRole = "GUEST" | "USER" | "ADMIN";
