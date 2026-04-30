"use client";

import { BookOpen, Compass, House, UserRound } from "lucide-react";
import * as React from "react";

import { cn } from "@/shared/lib/cn";

export interface BottomNavItem {
  icon: React.ReactNode;
  key: string;
  label: string;
}

export interface BottomNavProps extends React.HTMLAttributes<HTMLElement> {
  activeKey: string;
  items?: BottomNavItem[];
  onValueChange?: (key: string) => void;
}

const defaultItems: BottomNavItem[] = [
  { key: "home", label: "홈", icon: <House className="size-5" /> },
  { key: "logbook", label: "로그북", icon: <BookOpen className="size-5" /> },
  { key: "discover", label: "발견", icon: <Compass className="size-5" /> },
  { key: "profile", label: "내 정보", icon: <UserRound className="size-5" /> },
];

export function BottomNav({
  activeKey,
  className,
  items = defaultItems,
  onValueChange,
  ...props
}: BottomNavProps) {
  return (
    <nav
      className={cn(
        "grid h-[var(--spacing-component-bottom-nav-height)] w-full grid-cols-[repeat(var(--item-count),minmax(0,1fr))] border-t border-[var(--color-component-app-bar-border)] bg-[var(--color-component-bottom-nav-background)]",
        className,
      )}
      style={{ ["--item-count" as string]: items.length }}
      {...props}
    >
      {items.map((item) => {
        const isActive = item.key === activeKey;

        return (
          <button
            key={item.key}
            className="relative flex h-full flex-col items-center justify-center gap-1"
            onClick={() => onValueChange?.(item.key)}
            type="button"
          >
            <span
              className={cn(
                "absolute top-0 h-1 w-10 rounded-b-[var(--radius-component-bottom-nav-indicator)]",
                isActive
                  ? "bg-[var(--color-component-bottom-nav-indicator)]"
                  : "bg-transparent",
              )}
            />
            <span
              className={cn(
                "text-sm",
                isActive
                  ? "text-[var(--color-component-bottom-nav-icon-active)]"
                  : "text-[var(--color-component-bottom-nav-icon-inactive)]",
              )}
            >
              {item.icon}
            </span>
            <span
              className={cn(
                "text-xs font-medium",
                isActive
                  ? "text-[var(--color-component-bottom-nav-text-active)]"
                  : "text-[var(--color-component-bottom-nav-text-inactive)]",
              )}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
