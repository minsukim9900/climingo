import * as React from "react";

import { cn } from "@/shared/lib/cn";

function InfoFilledIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 18.333c4.602 0 8.333-3.731 8.333-8.333S14.602 1.667 10 1.667 1.667 5.398 1.667 10 5.398 18.333 10 18.333ZM9.167 8.333v6.25h1.666v-6.25H9.167ZM10 6.667a.833.833 0 1 0 0-1.667.833.833 0 0 0 0 1.667Z"
      />
    </svg>
  );
}

export interface InfoBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title?: string;
}

export function InfoBox({
  children,
  className,
  icon,
  title,
  ...props
}: InfoBoxProps) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-(--radius-component-info-box-radius) bg-(--color-component-info-box-background) px-(--spacing-component-info-box-horizontal) py-(--spacing-component-info-box-vertical)",
        className,
      )}
      {...props}
    >
      <span className="shrink-0 text-(--color-component-info-box-icon)">
        {icon ?? <InfoFilledIcon className="size-5" />}
      </span>
      <div className="min-w-0 space-y-1 text-(--color-component-info-box-text)">
        {title ? <p className="font-medium">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
