import type * as React from "react";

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
    <header className={className}>
      <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
        {eyebrow}
      </p>
      <div className="mt-1 flex w-full items-start justify-between gap-3">
        <h1 className="leading-screen-title-tight text-semantic-text-neutral-primary text-screen-title font-screen-title-strong">
          {title}
        </h1>
        {action}
      </div>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-2">
        {description}
      </p>
    </header>
  );
}
