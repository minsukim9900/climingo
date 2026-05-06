export type RouteAnalysisStatus = "uploading" | "queued" | "done";

export interface RouteAnalysis {
  date?: string;
  imageClassName?: string;
  progress?: number;
  queue?: number;
  status: RouteAnalysisStatus;
  title: string;
  vGrade?: string;
  wallName?: string;
}
