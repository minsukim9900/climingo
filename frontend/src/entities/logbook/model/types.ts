export type ActivityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface MonthlyLogbookActivity {
  byDay: Partial<Record<number, ActivityLevel>>;
  totalDays: number;
}

export interface LogbookProblemType {
  id: number;
  name: string;
}

export interface LogbookRecord {
  id: string;
  level: number | null;
  problemId: number;
  types: LogbookProblemType[];
  videoUrl: string;
}

export interface DailyLogbookRecords {
  records: LogbookRecord[];
}
