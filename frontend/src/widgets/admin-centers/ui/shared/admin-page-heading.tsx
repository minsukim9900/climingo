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
      <p className="text-sm leading-5 font-semibold text-(--color-semantic-brand-primary)">
        {eyebrow}
      </p>
      <div className="flex w-full justify-between">
        <h1 className="mt-1 text-(length:--text-2xl) leading-(--leading-2xl) font-semibold text-(--color-semantic-text-neutral-primary)">
          {title}
        </h1>
        {action}
      </div>
      <p className="mt-2 text-base leading-6 text-(--color-semantic-text-neutral-secondary)">
        {description}
      </p>
    </header>
  );
}
