export interface DailyClimbingCountDto {
  count: number;
  date: string;
}

export interface FetchMonthlyClimbingRecordResponseDto {
  dailyCounts: DailyClimbingCountDto[];
  monthlyTotalCount: number;
}

export type UserVideoStateDto =
  | "SUCCESS"
  | "FAIL"
  | "PENDING_UPLOAD"
  | "IN_PROGRESS";

export interface UserVideoResponseDto {
  level?: number;
  problemId?: number;
  state: UserVideoStateDto;
  types?: ProblemTypeResponseDto[];
  userProblemId: number;
  videoUrl: string;
}

export interface ProblemTypeResponseDto {
  id: number;
  name: string;
}

export interface FetchDailyClimbingRecordResponseDto {
  monthlyTotalCount: number;
  videos: UserVideoResponseDto[];
}
