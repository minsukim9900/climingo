export const climbingCenterQueryKeys = {
  all: ["climbing-center"] as const,
  list: () => [...climbingCenterQueryKeys.all, "list"] as const,
};
