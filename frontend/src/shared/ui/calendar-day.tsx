import * as React from "react";

import { cn } from "@/shared/lib/cn";

const activityStyles = {
  0: "bg-(--color-component-calendar-day-activity0-background) text-(--color-component-calendar-day-activity0-text)",
  1: "bg-(--color-component-calendar-day-activity1-background) text-(--color-component-calendar-day-activity1-text)",
  2: "bg-(--color-component-calendar-day-activity2-background) text-(--color-semantic-text-on-brand-primary)",
  3: "bg-(--color-component-calendar-day-activity3-background) text-(--color-semantic-text-on-brand-primary)",
  4: "bg-(--color-component-calendar-day-activity4-background) text-(--color-semantic-text-on-brand-primary)",
  5: "bg-(--color-component-calendar-day-activity5-background) text-(--color-semantic-text-on-brand-primary)",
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
  today = false,
  type = "button",
  ...props
}: CalendarDayProps) {
  const todayDotColor =
    activityLevel >= 2
      ? "bg-(--color-semantic-text-on-brand-primary)"
      : "bg-(--color-semantic-text-neutral-primary)";

  return (
    <button
      className={cn(
        "relative inline-flex size-(--spacing-component-calendar-day-diameter) items-center justify-center rounded-(--radius-component-calendar-day) border-0 transition-colors",
        "[font-family:var(--font-calendar-day)] text-(length:--text-calendar-day) leading-(--leading-calendar-day) [font-weight:var(--font-weight-calendar-day)]",
        activityStyles[activityLevel],
        "disabled:cursor-not-allowed disabled:bg-(--color-component-calendar-day-disabled-background) disabled:text-(--color-semantic-text-neutral-disabled)",
        className,
      )}
      type={type}
      {...props}
    >
      {day}
      {today ? (
        <span
          className={cn(
            "absolute bottom-(--spacing-component-calendar-day-today-dot-bottom) size-(--spacing-component-calendar-day-today-dot-size) rounded-full",
            todayDotColor,
          )}
        />
      ) : null}
    </button>
  );
}
