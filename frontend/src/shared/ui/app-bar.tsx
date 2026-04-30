import * as React from "react";

import { cn } from "@/shared/lib/cn";

export interface AppBarProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  leading?: React.ReactNode;
  title: React.ReactNode;
  trailing?: React.ReactNode;
}

export function AppBar({
  className,
  leading,
  title,
  trailing,
  ...props
}: AppBarProps) {
  return (
    <header
      className={cn(
        "flex h-(--spacing-component-app-bar-height) w-full items-center justify-between border-b border-(--color-component-app-bar-border) bg-(--color-component-app-bar-background) px-4",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-3">
        {leading ? (
          <span className="shrink-0 text-(--color-component-app-bar-icon)">
            {leading}
          </span>
        ) : null}
        <div
          className="truncate text-(--color-component-app-bar-text)"
          style={{
            fontFamily: "var(--font-app-bar-title)",
            fontSize: "var(--text-app-bar-title)",
            fontWeight: "var(--font-weight-app-bar-title)",
            lineHeight: "var(--leading-app-bar-title)",
          }}
        >
          {title}
        </div>
      </div>
      {trailing ? (
        <div className="flex shrink-0 items-center gap-2 text-(--color-component-app-bar-icon)">
          {trailing}
        </div>
      ) : null}
    </header>
  );
}
