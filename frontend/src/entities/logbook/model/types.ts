export type ActivityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface MonthlyLogbookActivity {
  byDay: Partial<Record<number, ActivityLevel>>;
  totalDays: number;
}

export interface LogbookProblemType {
  id: number;
  name: string;
}

export type LogbookRecordState =
  | "SUCCESS"
  | "FAIL"
  | "PENDING_UPLOAD"
  | "IN_PROGRESS";

export type ReviewStatus = "NONE" | "PENDING" | "APPROVE" | "REJECT";

export interface LogbookRecord {
  id: number;
  level: number | null;
  problemId: number | null;
  reviewStatus: ReviewStatus;
  state: LogbookRecordState;
  types: LogbookProblemType[];
  videoUrl: string;
}

export interface DailyLogbookRecords {
  monthlyTotalCount: number;
  records: LogbookRecord[];
}
