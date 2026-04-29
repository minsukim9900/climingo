"use client";

import { startTransition, useState, type CSSProperties } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { BottomNav, CalendarDay, IconButton } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

type ActivityLevel = 0 | 1 | 2 | 3 | 4 | 5;

interface MonthlyActivity {
  byDay: Partial<Record<number, ActivityLevel>>;
  totalDays: number;
}

const initialMonth = new Date(2026, 9, 1);

const monthlyActivities: Record<string, MonthlyActivity> = {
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

const emptyActivity: MonthlyActivity = { byDay: {}, totalDays: 0 };

const responsiveCalendarStyle = {
  "--spacing-component-calendar-day-diameter":
    "clamp(32px, 9.75vw, 38px)",
} as CSSProperties;

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getCalendarCells(date: Date): Array<number | null> {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const lastDate = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

  return [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: lastDate }, (_, index) => index + 1),
  ];
}

function getShiftedMonth(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

function isSameMonth(first: Date, second: Date) {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth()
  );
}

function ActivityHeatmapCard() {
  const [visibleMonth, setVisibleMonth] = useState(initialMonth);
  const today = new Date();
  const monthlyActivity = monthlyActivities[getMonthKey(visibleMonth)] ?? emptyActivity;
  const calendarCells = getCalendarCells(visibleMonth);

  const moveMonth = (offset: number) => {
    startTransition(() => {
      setVisibleMonth((previousMonth) =>
        getShiftedMonth(previousMonth, offset),
      );
    });
  };

  return (
    <section className="rounded-3xl bg-white p-4 shadow-[0_12px_32px_rgba(0,0,0,0.06)] min-[380px]:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-normal leading-7 text-[#2d2f2f]">
            {visibleMonth.getFullYear()}년 {visibleMonth.getMonth() + 1}월 활동
          </h2>
          <p className="mt-1 text-sm font-medium leading-5 text-[#9b3f00]">
            총 {monthlyActivity.totalDays}일 등반
          </p>
        </div>
        <div className="flex gap-1">
          <IconButton
            aria-label="이전 달로 이동"
            className="size-8 bg-[#f0f1f1] text-[#5a5c5c] hover:bg-[#e8eaea]"
            icon={<ChevronLeft />}
            onClick={() => moveMonth(-1)}
          />
          <IconButton
            aria-label="다음 달로 이동"
            className="size-8 bg-[#f0f1f1] text-[#5a5c5c] hover:bg-[#e8eaea]"
            icon={<ChevronRight />}
            onClick={() => moveMonth(1)}
          />
        </div>
      </div>

      <div
        className="mt-6 grid grid-cols-7 gap-[clamp(4px,1.85vw,7.3px)]"
        style={responsiveCalendarStyle}
      >
        {weekdays.map((weekday) => (
          <div
            key={weekday}
            className="flex h-4 items-center justify-center text-[10px] font-medium text-[#9b9d9d]"
          >
            {weekday}
          </div>
        ))}
        {calendarCells.map((day, index) => {
          if (day === null) {
            return <span key={`empty-${index}`} aria-hidden="true" />;
          }

          const activityLevel = monthlyActivity.byDay[day] ?? 0;

          return (
            <div key={day} className="flex justify-center">
              <CalendarDay
                activityLevel={activityLevel}
                aria-label={`${visibleMonth.getFullYear()}년 ${visibleMonth.getMonth() + 1}월 ${day}일`}
                day={day}
                today={isSameMonth(visibleMonth, today) && day === today.getDate()}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-end gap-2">
        <span className="text-[10px] font-medium leading-3.75 text-[#5a5c5c]">
          적음
        </span>
        <div className="flex gap-1">
          {[
            "bg-[#dbdddd]/30",
            "bg-[#ffc1a4]",
            "bg-[#ff9153]",
            "bg-[#eb6f28]",
            "bg-[#9b3f00]",
          ].map((color) => (
            <span key={color} className={cn("size-3 rounded-sm", color)} />
          ))}
        </div>
        <span className="text-[10px] font-medium leading-3.75 text-[#5a5c5c]">
          많음
        </span>
      </div>
    </section>
  );
}

export function LogbookPage() {
  return (
    <main className="flex min-h-dvh justify-center bg-[#d9d9d9]">
      <div className="flex min-h-dvh w-full max-w-172.5 flex-col overflow-hidden bg-white">
        <div className="mx-auto flex w-full max-w-120 flex-1 flex-col px-3 pb-16 pt-[clamp(32px,10vw,42px)] min-[360px]:px-4">
          <h1 className="text-[clamp(32px,9.2vw,36px)] font-medium leading-[1.2] text-black">
            등반 일지
          </h1>
          <div className="mt-5">
            <ActivityHeatmapCard />
          </div>
        </div>
        <footer className="mx-auto w-full max-w-120 shrink-0 bg-white">
          <BottomNav activeKey="logbook" />
        </footer>
      </div>
    </main>
  );
}
