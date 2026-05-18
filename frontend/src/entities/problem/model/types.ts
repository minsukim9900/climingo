export const problemTypes = [
  "PINCH",
  "POCKET",
  "CRIMP",
  "SLOPER",
  "BALANCE",
  "DYNAMIC",
] as const;

export type ProblemType = (typeof problemTypes)[number];

export interface SimilarProblemVideo {
  nickname: string;
  userProblemId: number;
  videoUrl: string;
}

export interface ProblemRouteAnalysis {
  aiProblemUrl: string | null;
  videos: SimilarProblemVideo[];
}

export const problemTypeLabels: Record<ProblemType, string> = {
  PINCH: "핀치",
  POCKET: "포켓",
  CRIMP: "크림프",
  SLOPER: "슬로퍼",
  BALANCE: "밸런스",
  DYNAMIC: "다이나믹",
};

export function getProblemTypeLabel(key: string): string {
  return problemTypeLabels[key.toUpperCase() as ProblemType] ?? key;
}
