import * as React from "react";

import { cn } from "@/shared/lib/cn";

const toneStyles = {
  default:
    "bg-[var(--color-component-tag-default-background)] text-[var(--color-component-tag-default-text)]",
  success:
    "bg-[var(--color-component-tag-success-background)] text-[var(--color-component-tag-success-text)]",
  warning:
    "bg-[var(--color-component-tag-warning-background)] text-[var(--color-component-tag-warning-text)]",
  error:
    "bg-[var(--color-component-tag-error-background)] text-[var(--color-component-tag-error-text)]",
  routeOrange:
    "bg-[var(--color-component-tag-route-orange-background)] text-[var(--color-component-tag-route-orange-text)]",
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
        "inline-flex min-h-7 items-center gap-1.5 rounded-(--radius-component-badge) px-3 py-1",
        toneStyles[tone],
        className,
      )}
      style={{
        fontFamily: "var(--font-input-label)",
        fontSize: "var(--text-input-label)",
        fontWeight: "var(--font-weight-input-label)",
        lineHeight: "var(--leading-input-label)",
      }}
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
