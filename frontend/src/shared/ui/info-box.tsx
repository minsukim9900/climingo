import * as React from "react";
import { Info } from "lucide-react";

import { cn } from "@/shared/lib/cn";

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
      <span className="mt-0.5 shrink-0 text-(--color-component-info-box-icon)">
        {icon ?? <Info className="size-5" />}
      </span>
      <div className="min-w-0 space-y-1 text-(--color-component-info-box-text)">
        {title ? <p className="font-medium">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
