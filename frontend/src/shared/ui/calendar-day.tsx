import * as React from "react";

import { cn } from "@/shared/lib/cn";

const activityStyles = {
  0: "bg-component-calendar-day-activity0-background text-component-calendar-day-activity0-text",
  1: "bg-component-calendar-day-activity1-background text-component-calendar-day-activity1-text",
  2: "bg-component-calendar-day-activity2-background text-semantic-text-on-brand-primary",
  3: "bg-component-calendar-day-activity3-background text-semantic-text-on-brand-primary",
  4: "bg-component-calendar-day-activity4-background text-semantic-text-on-brand-primary",
  5: "bg-component-calendar-day-activity5-background text-semantic-text-on-brand-primary",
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
      ? "bg-semantic-text-on-brand-primary"
      : "bg-semantic-text-neutral-primary";

  return (
    <button
      className={cn(
        "size-component-calendar-day-diameter rounded-component-calendar-day focus-visible:outline-semantic-border-focus relative inline-flex items-center justify-center border-0 outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
        "text-calendar-day leading-calendar-day [font-family:var(--font-calendar-day)] [font-weight:var(--font-weight-calendar-day)]",
        activityStyles[activityLevel],
        "disabled:bg-component-calendar-day-disabled-background disabled:text-semantic-text-neutral-disabled disabled:cursor-not-allowed",
        className,
      )}
      type={type}
      {...props}
    >
      {day}
      {today ? (
        <span
          className={cn(
            "bottom-component-calendar-day-today-dot-bottom size-component-calendar-day-today-dot-size absolute rounded-full",
            todayDotColor,
          )}
        />
      ) : null}
    </button>
  );
}
