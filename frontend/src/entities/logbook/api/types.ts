export interface DailyClimbingCountDto {
  count: number;
  date: string;
}

export interface FetchMonthlyClimbingRecordResponseDto {
  dailyCounts: DailyClimbingCountDto[];
  monthlyTotalCount: number;
}

export interface UserVideoResponseDto {
  problemId: number;
  videoUrl: string;
}

export interface ProblemTypeResponseDto {
  id: number;
  name: string;
}

export interface ProblemResponseDto {
  level: number;
  problemId: number;
  types: ProblemTypeResponseDto[];
}

export interface FetchDailyClimbingRecordResponseDto {
  monthlyTotalCount: number;
  problems: ProblemResponseDto[];
  videos: UserVideoResponseDto[];
}
