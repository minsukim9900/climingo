"use client";

import { startTransition, useState, type CSSProperties } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/shared/lib/cn";
import { CalendarDay, IconButton } from "@/shared/ui";

import {
  emptyMonthlyActivity,
  initialVisibleMonth,
  monthlyActivities,
  weekdays,
} from "../model/activity-history";
import {
  getCalendarCells,
  getMonthKey,
  getShiftedMonth,
  isSameMonth,
} from "../lib/calendar";

const responsiveCalendarStyle = {
  "--spacing-component-calendar-day-diameter": "clamp(32px, 9.75vw, 38px)",
} as CSSProperties;

const activityLegendColors = [
  "bg-[#dbdddd]/30",
  "bg-[#ffc1a4]",
  "bg-[#ff9153]",
  "bg-[#eb6f28]",
  "bg-[#9b3f00]",
];

export function ActivityHeatmapCard() {
  const [visibleMonth, setVisibleMonth] = useState(initialVisibleMonth);
  const today = new Date();
  const monthlyActivity =
    monthlyActivities[getMonthKey(visibleMonth)] ?? emptyMonthlyActivity;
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
          <h2 className="text-xl leading-7 font-normal text-[#2d2f2f]">
            {visibleMonth.getFullYear()}년 {visibleMonth.getMonth() + 1}월 활동
          </h2>
          <p className="mt-1 text-sm leading-5 font-medium text-[#9b3f00]">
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
                today={
                  isSameMonth(visibleMonth, today) && day === today.getDate()
                }
              />
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-end gap-2">
        <span className="text-[10px] leading-3.75 font-medium text-[#5a5c5c]">
          적음
        </span>
        <div className="flex gap-1">
          {activityLegendColors.map((color) => (
            <span key={color} className={cn("size-3 rounded-sm", color)} />
          ))}
        </div>
        <span className="text-[10px] leading-3.75 font-medium text-[#5a5c5c]">
          많음
        </span>
      </div>
    </section>
  );
}
