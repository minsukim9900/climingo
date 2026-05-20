import type * as React from "react";

import { cn } from "@/shared/lib/cn";

interface AdminPageHeadingProps {
  action?: React.ReactNode;
  className?: string;
  description: string;
  eyebrow: string;
  title: string;
}

export function AdminPageHeading({
  action,
  className,
  description,
  eyebrow,
  title,
}: AdminPageHeadingProps) {
  return (
    <header className={cn("flex items-start justify-between gap-4", className)}>
      <div>
        <p className="text-semantic-brand-primary text-body-sm leading-body-sm font-body-sm-strong">
          {eyebrow}
        </p>
        <h1 className="leading-screen-title text-semantic-text-neutral-primary text-screen-title font-screen-title-strong mt-1">
          {title}
        </h1>
        <p className="text-semantic-text-neutral-secondary text-body leading-body mt-2">
          {description}
        </p>
      </div>
      {action}
    </header>
  );
}
