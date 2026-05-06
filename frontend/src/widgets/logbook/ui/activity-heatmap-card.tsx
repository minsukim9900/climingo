"use client";

import { useRouter } from "next/navigation";

import { startTransition, useState } from "react";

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

const activityLegendColors = [
  "bg-(--color-component-calendar-day-activity0-background)",
  "bg-(--color-component-calendar-day-activity1-background)",
  "bg-(--color-component-calendar-day-activity2-background)",
  "bg-(--color-component-calendar-day-activity3-background)",
  "bg-(--color-component-calendar-day-activity4-background)",
  "bg-(--color-component-calendar-day-activity5-background)",
];

function getDateParam(month: Date, day: number) {
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function ActivityHeatmapCard() {
  const router = useRouter();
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

  const openDate = (day: number, hasRecordedVideo: boolean) => {
    const dateParam = getDateParam(visibleMonth, day);

    router.push(
      hasRecordedVideo
        ? `/logbook/day/${dateParam}`
        : `/logbook/new?date=${dateParam}`,
    );
  };

  return (
    <section className="rounded-3xl bg-white p-4 shadow-[0_12px_32px_rgba(0,0,0,0.06)] min-[380px]:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl leading-7 font-normal text-(--color-semantic-text-neutral-primary)">
            {visibleMonth.getFullYear()}년 {visibleMonth.getMonth() + 1}월 활동
          </h2>
          <p className="mt-1 text-sm leading-5 font-medium text-(--color-semantic-brand-primary)">
            총 {monthlyActivity.totalDays}일 등반
          </p>
        </div>
        <div className="flex gap-1">
          <IconButton
            aria-label="이전 달로 이동"
            icon={<ChevronLeft />}
            onClick={() => moveMonth(-1)}
          />
          <IconButton
            aria-label="다음 달로 이동"
            icon={<ChevronRight />}
            onClick={() => moveMonth(1)}
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-(--spacing-component-calendar-day-spacing)">
        {weekdays.map((weekday) => (
          <div
            key={weekday}
            className="flex h-4 items-center justify-center text-[10px] font-medium text-(--color-primitive-gray-600)"
          >
            {weekday}
          </div>
        ))}
        {calendarCells.map((day, index) => {
          if (day === null) {
            return <span key={`empty-${index}`} aria-hidden="true" />;
          }

          const activityLevel = monthlyActivity.byDay[day] ?? 0;
          const hasRecordedVideo = activityLevel > 0;

          return (
            <div key={day} className="flex justify-center">
              <CalendarDay
                activityLevel={activityLevel}
                aria-label={`${visibleMonth.getFullYear()}년 ${visibleMonth.getMonth() + 1}월 ${day}일 ${hasRecordedVideo ? "일지 보기" : "일지 등록하기"}`}
                day={day}
                onClick={() => openDate(day, hasRecordedVideo)}
                today={
                  isSameMonth(visibleMonth, today) && day === today.getDate()
                }
              />
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-end gap-2">
        <span className="text-[10px] leading-3.75 font-medium text-(--color-semantic-text-neutral-secondary)">
          적음
        </span>
        <div className="flex gap-1">
          {activityLegendColors.map((color) => (
            <span key={color} className={cn("size-3 rounded-sm", color)} />
          ))}
        </div>
        <span className="text-[10px] leading-3.75 font-medium text-(--color-semantic-text-neutral-secondary)">
          많음
        </span>
      </div>
    </section>
  );
}
