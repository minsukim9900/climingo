import * as React from "react";

import { cn } from "@/shared/lib/cn";

const activityStyles = {
  0: "bg-[var(--color-component-calendar-day-background)] text-[var(--color-semantic-text-neutral-primary)]",
  1: "bg-[var(--color-component-calendar-day-activity1)] text-[var(--color-semantic-text-neutral-primary)]",
  2: "bg-[var(--color-component-calendar-day-activity2)] text-[var(--color-semantic-text-neutral-primary)]",
  3: "bg-[var(--color-component-calendar-day-activity3)] text-[var(--color-semantic-text-neutral-primary)]",
  4: "bg-[var(--color-component-calendar-day-activity4)] text-[var(--color-semantic-text-neutral-primary)]",
  5: "bg-[var(--color-component-calendar-day-activity5)] text-[var(--color-semantic-text-on-brand-primary)]",
} as const;

export interface CalendarDayProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  activityLevel?: keyof typeof activityStyles;
  day: string | number;
  selected?: boolean;
}

export function CalendarDay({
  activityLevel = 0,
  className,
  day,
  selected = false,
  type = "button",
  ...props
}: CalendarDayProps) {
  return (
    <button
      className={cn(
        "inline-flex size-(--spacing-component-calendar-day-diameter) items-center justify-center rounded-(--radius-component-calendar-day) border text-sm font-medium transition-colors",
        activityStyles[activityLevel],
        selected
          ? "border-(--color-component-calendar-day-selected-border) text-(--color-component-calendar-day-selected-text)"
          : "border-transparent",
        className,
      )}
      type={type}
      {...props}
    >
      {day}
    </button>
  );
}
