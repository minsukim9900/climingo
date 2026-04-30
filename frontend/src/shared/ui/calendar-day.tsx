import * as React from "react";

import { cn } from "@/shared/lib/cn";

const activityStyles = {
  0: "bg-[var(--color-component-calendar-day-activity0-background)] text-[var(--color-component-calendar-day-activity0-text)]",
  1: "bg-[var(--color-component-calendar-day-activity1-background)] text-[var(--color-component-calendar-day-activity1-text)]",
  2: "bg-[var(--color-component-calendar-day-activity2-background)] text-[var(--color-component-calendar-day-activity2-text)]",
  3: "bg-[var(--color-component-calendar-day-activity3-background)] text-[var(--color-component-calendar-day-activity3-text)]",
  4: "bg-[var(--color-component-calendar-day-activity4-background)] text-[var(--color-component-calendar-day-activity4-text)]",
  5: "bg-[var(--color-component-calendar-day-activity5-background)] text-[var(--color-component-calendar-day-activity5-text)]",
} as const;

export interface CalendarDayProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  activityLevel?: keyof typeof activityStyles;
  day: string | number;
  today?: boolean;
}

export function CalendarDay({
  activityLevel = 0,
  className,
  day,
  style,
  today = false,
  type = "button",
  ...props
}: CalendarDayProps) {
  return (
    <button
      className={cn(
        "relative inline-flex size-(--spacing-component-calendar-day-diameter) items-center justify-center rounded-(--radius-component-calendar-day) border-0 transition-colors",
        activityStyles[activityLevel],
        className,
      )}
      style={{
        fontFamily: "var(--font-calendar-day)",
        fontSize: "var(--text-calendar-day)",
        fontWeight: "var(--font-weight-calendar-day)",
        lineHeight: "var(--leading-calendar-day)",
        ...style,
      }}
      type={type}
      {...props}
    >
      {day}
      {today ? (
        <span className="absolute bottom-[var(--spacing-component-calendar-day-today-dot-bottom)] size-[var(--spacing-component-calendar-day-today-dot-size)] rounded-full bg-[var(--color-component-calendar-day-today-dot)]" />
      ) : null}
    </button>
  );
}
