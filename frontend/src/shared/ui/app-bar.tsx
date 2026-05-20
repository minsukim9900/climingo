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
  "h-component-app-bar-height w-full border-b border-component-app-bar-border bg-component-app-bar-background/95 px-4 backdrop-blur-md";
const appBarTitle =
  "truncate text-component-app-bar-text [font-family:var(--font-app-bar-title)] [font-weight:var(--font-weight-app-bar-title)] text-app-bar-title leading-app-bar-title";
const appBarInteractiveChild =
  "[&>a]:inline-flex [&>a]:min-h-11 [&>a]:min-w-11 [&>a]:items-center [&>a]:justify-center [&>a]:rounded-full [&>a]:outline-hidden [&>a]:focus-visible:outline-2 [&>a]:focus-visible:outline-offset-2 [&>a]:focus-visible:outline-semantic-border-focus [&>button]:min-h-11 [&>button]:min-w-11";
const appBarSide = cn(
  "flex min-w-0 items-center text-component-app-bar-icon",
  appBarInteractiveChild,
);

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
          <span
            className={cn(
              "text-component-app-bar-icon shrink-0",
              appBarInteractiveChild,
            )}
          >
            {leading}
          </span>
        ) : null}
        <div className={appBarTitle}>{title}</div>
      </div>
      {trailing ? (
        <div
          className={cn(
            "text-component-app-bar-icon flex shrink-0 items-center gap-2",
            appBarInteractiveChild,
          )}
        >
          {trailing}
        </div>
      ) : null}
    </header>
  );
}
