export const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

export type ActivityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface MonthlyActivity {
  byDay: Partial<Record<number, ActivityLevel>>;
  totalDays: number;
}

export const initialVisibleMonth = new Date(2026, 9, 1);

export const monthlyActivities: Record<string, MonthlyActivity> = {
  "2026-10": {
    totalDays: 12,
    byDay: {
      3: 3,
      5: 3,
      8: 3,
      11: 4,
      13: 3,
      16: 3,
      18: 4,
      19: 5,
      22: 3,
      30: 4,
    },
  },
};

export const emptyMonthlyActivity: MonthlyActivity = {
  byDay: {},
  totalDays: 0,
};
