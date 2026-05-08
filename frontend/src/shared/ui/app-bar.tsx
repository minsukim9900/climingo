import * as React from "react";

import { cn } from "@/shared/lib/cn";

export interface AppBarProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  leading?: React.ReactNode;
  title: React.ReactNode;
  titleAlign?: "start" | "center";
  trailing?: React.ReactNode;
}

const appBarBase =
  "h-(--spacing-component-app-bar-height) w-full border-b border-(--color-component-app-bar-border) bg-(--color-component-app-bar-background) px-4";
const appBarTitle =
  "truncate text-(--color-component-app-bar-text) [font-family:var(--font-app-bar-title)] [font-weight:var(--font-weight-app-bar-title)] text-(length:--text-app-bar-title) leading-(--leading-app-bar-title)";
const appBarSide =
  "flex min-w-0 items-center text-(--color-component-app-bar-icon)";

export function AppBar({
  className,
  leading,
  title,
  titleAlign = "start",
  trailing,
  ...props
}: AppBarProps) {
  if (titleAlign === "center") {
    return (
      <header
        className={cn(
          appBarBase,
          "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center",
          className,
        )}
        {...props}
      >
        <div className={cn(appBarSide, "justify-self-start")}>{leading}</div>
        <div className={appBarTitle}>{title}</div>
        <div className={cn(appBarSide, "justify-self-end")}>{trailing}</div>
      </header>
    );
  }

  return (
    <header
      className={cn(appBarBase, "flex items-center justify-between", className)}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-3">
        {leading ? (
          <span className="shrink-0 text-(--color-component-app-bar-icon)">
            {leading}
          </span>
        ) : null}
        <div className={appBarTitle}>{title}</div>
      </div>
      {trailing ? (
        <div className="flex shrink-0 items-center gap-2 text-(--color-component-app-bar-icon)">
          {trailing}
        </div>
      ) : null}
    </header>
  );
}
