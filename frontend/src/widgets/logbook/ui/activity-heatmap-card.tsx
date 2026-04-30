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
  "bg-[var(--color-component-calendar-day-activity0-background)]",
  "bg-[var(--color-component-calendar-day-activity1-background)]",
  "bg-[var(--color-component-calendar-day-activity2-background)]",
  "bg-[var(--color-component-calendar-day-activity3-background)]",
  "bg-[var(--color-component-calendar-day-activity4-background)]",
  "bg-[var(--color-component-calendar-day-activity5-background)]",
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
          <h2 className="text-xl leading-7 font-normal text-[var(--color-semantic-text-neutral-primary)]">
            {visibleMonth.getFullYear()}년 {visibleMonth.getMonth() + 1}월 활동
          </h2>
          <p className="mt-1 text-sm leading-5 font-medium text-[var(--color-semantic-brand-primary)]">
            총 {monthlyActivity.totalDays}일 등반
          </p>
        </div>
        <div className="flex gap-1">
          <IconButton
            aria-label="이전 달로 이동"
            className="size-8 bg-[var(--color-semantic-surface-container-muted)] text-[var(--color-semantic-icon-neutral-secondary)] hover:bg-[var(--color-primitive-gray-200)]"
            icon={<ChevronLeft />}
            onClick={() => moveMonth(-1)}
          />
          <IconButton
            aria-label="다음 달로 이동"
            className="size-8 bg-[var(--color-semantic-surface-container-muted)] text-[var(--color-semantic-icon-neutral-secondary)] hover:bg-[var(--color-primitive-gray-200)]"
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
            className="flex h-4 items-center justify-center text-[10px] font-medium text-[var(--color-primitive-gray-600)]"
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
        <span className="text-[10px] leading-3.75 font-medium text-[var(--color-semantic-text-neutral-secondary)]">
          적음
        </span>
        <div className="flex gap-1">
          {activityLegendColors.map((color) => (
            <span key={color} className={cn("size-3 rounded-sm", color)} />
          ))}
        </div>
        <span className="text-[10px] leading-3.75 font-medium text-[var(--color-semantic-text-neutral-secondary)]">
          많음
        </span>
      </div>
    </section>
  );
}
