export const climbingCenterQueryKeys = {
  all: ["climbingCenter"] as const,
  list: () => [...climbingCenterQueryKeys.all, "list"] as const,
};
