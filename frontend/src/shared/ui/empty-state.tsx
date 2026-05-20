import * as React from "react";

import { cn } from "@/shared/lib/cn";

export interface EmptyStateProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "title"
> {
  action?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  title: React.ReactNode;
}

export function EmptyState({
  action,
  className,
  description,
  icon,
  title,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border-semantic-border-neutral-subtle bg-component-empty-state-background text-semantic-text-neutral-secondary shadow-semantic-card-low rounded-3xl border p-5 text-center",
        className,
      )}
      {...props}
    >
      {icon ? (
        <div className="text-semantic-icon-neutral-secondary bg-semantic-surface-container-default mx-auto mb-3 flex size-10 items-center justify-center rounded-full">
          {icon}
        </div>
      ) : null}
      <h2 className="text-semantic-text-neutral-primary text-body leading-body font-body-strong">
        {title}
      </h2>
      {description ? (
        <p className="text-body-sm leading-body-sm mt-2">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
