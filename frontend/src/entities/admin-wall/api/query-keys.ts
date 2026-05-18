export const adminWallQueryKeys = {
  all: ["admin-wall"] as const,
  listByCenter: (climbingCenterId: number) =>
    [...adminWallQueryKeys.all, "list", climbingCenterId] as const,
};
