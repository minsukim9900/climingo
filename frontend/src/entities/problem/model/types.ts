export const problemTypes = [
  "PINCH",
  "POCKET",
  "CRIMP",
  "SLOPER",
  "BALANCE",
  "DYNAMIC",
] as const;

export type ProblemType = (typeof problemTypes)[number];
