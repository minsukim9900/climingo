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
      <p className="text-semantic-brand-primary text-body-sm leading-body-sm font-body-sm-strong">
        {eyebrow}
      </p>
      <div className="flex w-full justify-between">
        <h1 className="leading-screen-title text-semantic-text-neutral-primary text-screen-title font-screen-title-strong mt-1">
          {title}
        </h1>
        {action}
      </div>
      <p className="text-semantic-text-neutral-secondary text-body leading-body mt-2">
        {description}
      </p>
    </header>
  );
}
