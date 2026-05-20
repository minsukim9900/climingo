import * as React from "react";

import { cn } from "@/shared/lib/cn";

const toneStyles = {
  default:
    "bg-component-tag-default-background text-component-tag-default-text",
  success:
    "bg-component-tag-success-background text-component-tag-success-text",
  warning:
    "bg-component-tag-warning-background text-component-tag-warning-text",
  error: "bg-component-tag-error-background text-component-tag-error-text",
  routeOrange:
    "bg-component-tag-route-orange-background text-component-tag-route-orange-text",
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
        "rounded-component-badge text-input-label leading-input-label inline-flex min-h-7 items-center gap-1.5 px-3 py-1 [font-family:var(--font-input-label)] [font-weight:var(--font-weight-input-label)]",
        toneStyles[tone],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className="bg-component-tag-route-orange-dot size-2 rounded-full"
        />
      ) : null}
      {children}
    </span>
  );
}
