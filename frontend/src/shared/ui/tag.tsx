import * as React from "react";

import { cn } from "@/shared/lib/cn";

const toneStyles = {
  default:
    "bg-(--color-component-tag-default-background) text-(--color-component-tag-default-text)",
  success:
    "bg-(--color-component-tag-success-background) text-(--color-component-tag-success-text)",
  warning:
    "bg-(--color-component-tag-warning-background) text-(--color-component-tag-warning-text)",
  error:
    "bg-(--color-component-tag-error-background) text-(--color-component-tag-error-text)",
  routeOrange:
    "bg-(--color-component-tag-route-orange-background) text-(--color-component-tag-route-orange-text)",
} as const;

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof toneStyles;
  dot?: boolean;
}

export function Tag({
  children,
  className,
  dot = false,
  tone = "default",
  ...props
}: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center gap-1.5 rounded-(--radius-component-badge) px-3 py-1 [font-family:var(--font-input-label)] text-(length:--text-input-label) leading-(--leading-input-label) [font-weight:var(--font-weight-input-label)]",
        toneStyles[tone],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-(--color-component-tag-route-orange-dot)"
        />
      ) : null}
      {children}
    </span>
  );
}
