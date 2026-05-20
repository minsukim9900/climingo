"use client";

import { useRouter } from "next/navigation";

import { useQuery } from "@tanstack/react-query";
import { startTransition, useState } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  logbookQueries,
  type MonthlyLogbookActivity,
} from "@/entities/logbook";
import { cn } from "@/shared/lib/cn";
import { CalendarDay, IconButton } from "@/shared/ui";

import {
  getCalendarCells,
  getShiftedMonth,
  isFutureCalendarDay,
  isSameMonth,
} from "../lib/calendar";
import { getDateParam } from "../lib/log-date";
import { initialVisibleMonth, weekdays } from "../model/activity-history";

const activityLegendColors = [
  "bg-component-calendar-day-activity0-background",
  "bg-component-calendar-day-activity1-background",
  "bg-component-calendar-day-activity2-background",
  "bg-component-calendar-day-activity3-background",
  "bg-component-calendar-day-activity4-background",
  "bg-component-calendar-day-activity5-background",
];

const emptyMonthlyActivity: MonthlyLogbookActivity = {
  byDay: {},
  totalDays: 0,
};

export function ActivityHeatmapCard() {
  const router = useRouter();
  const [visibleMonth, setVisibleMonth] = useState(initialVisibleMonth);
  const today = new Date();
  const monthQuery = {
    month: visibleMonth.getMonth() + 1,
    year: visibleMonth.getFullYear(),
  };
  const { data: monthlyActivity = emptyMonthlyActivity } = useQuery(
    logbookQueries.monthly(monthQuery),
  );
  const calendarCells = getCalendarCells(visibleMonth);

  const moveMonth = (offset: number) => {
    startTransition(() => {
      setVisibleMonth((previousMonth) =>
        getShiftedMonth(previousMonth, offset),
      );
    });
  };

  const openLogbookDatePage = (day: number, activityLevel: number) => {
    const dateParam = getDateParam(visibleMonth, day);

    if (activityLevel >= 1) {
      router.push(`/logbook/${dateParam}`);
      return;
    }

    router.push(`/logbook/new?date=${dateParam}`);
  };

  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-[2rem] border p-4 min-[380px]:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
            CLIMB RHYTHM
          </p>
          <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-1">
            {visibleMonth.getFullYear()}년 {visibleMonth.getMonth() + 1}월 활동
          </h2>
          <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm mt-1">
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

      <div className="gap-component-calendar-day-spacing mt-6 grid grid-cols-7">
        {weekdays.map((weekday) => (
          <div
            key={weekday}
            className="text-semantic-text-neutral-muted text-micro-label font-micro-label flex h-4 items-center justify-center"
          >
            {weekday}
          </div>
        ))}
        {calendarCells.map((day, index) => {
          if (day === null) {
            return <span key={`empty-${index}`} aria-hidden="true" />;
          }

          const activityLevel = monthlyActivity.byDay[day] ?? 0;
          const isFutureDate = isFutureCalendarDay(visibleMonth, day, today);
          let dateActionLabel =
            activityLevel >= 1 ? "일지 조회하기" : "일지 등록하기";

          if (isFutureDate) {
            dateActionLabel = "선택할 수 없음";
          }

          return (
            <div key={day} className="flex justify-center">
              <CalendarDay
                activityLevel={activityLevel}
                aria-label={`${visibleMonth.getFullYear()}년 ${visibleMonth.getMonth() + 1}월 ${day}일 ${dateActionLabel}`}
                day={day}
                disabled={isFutureDate}
                onClick={() => openLogbookDatePage(day, activityLevel)}
                today={
                  isSameMonth(visibleMonth, today) && day === today.getDate()
                }
              />
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-end gap-2">
        <span className="text-semantic-text-neutral-secondary text-micro-label leading-micro-label font-micro-label">
          적음
        </span>
        <div className="flex gap-1">
          {activityLegendColors.map((color) => (
            <span key={color} className={cn("size-3 rounded-sm", color)} />
          ))}
        </div>
        <span className="text-semantic-text-neutral-secondary text-micro-label leading-micro-label font-micro-label">
          많음
        </span>
      </div>
    </section>
  );
}
