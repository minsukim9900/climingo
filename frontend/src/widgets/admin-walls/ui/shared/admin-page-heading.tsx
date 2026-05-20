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
        <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
          {eyebrow}
        </p>
        <h1 className="leading-screen-title-tight text-semantic-text-neutral-primary text-screen-title font-screen-title-strong mt-1">
          {title}
        </h1>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-2">
          {description}
        </p>
      </div>
      {action}
    </header>
  );
}
