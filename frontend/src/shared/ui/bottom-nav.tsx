"use client";

import Link from "next/link";

import { BookOpen, Compass, House, UserRound } from "lucide-react";
import * as React from "react";

import { cn } from "@/shared/lib/cn";

export interface BottomNavItem {
  href?: string;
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
  { key: "home", label: "홈", href: "/", icon: <House className="size-5" /> },
  {
    key: "logbook",
    label: "일지",
    href: "/logbook",
    icon: <BookOpen className="size-5" />,
  },
  {
    key: "discover",
    label: "탐색",
    href: "/route-finding",
    icon: <Compass className="size-5" />,
  },
  {
    key: "profile",
    label: "내 정보",
    href: "/profile",
    icon: <UserRound className="size-5" />,
  },
];

const itemClassName =
  "relative flex h-full flex-col items-center justify-center gap-1";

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
        "grid h-(--spacing-component-bottom-nav-height) w-full grid-cols-[repeat(var(--item-count),minmax(0,1fr))] border-t border-(--color-component-app-bar-border) bg-(--color-component-bottom-nav-background)",
        className,
      )}
      style={{ ["--item-count" as string]: items.length }}
      {...props}
    >
      {items.map((item) => {
        const isActive = item.key === activeKey;

        const content = (
          <>
            <span
              className={cn(
                "absolute top-0 h-1 w-10 rounded-b-(--radius-component-bottom-nav-indicator)",
                isActive
                  ? "bg-(--color-component-bottom-nav-indicator)"
                  : "bg-transparent",
              )}
            />
            <span
              className={cn(
                "text-sm",
                isActive
                  ? "text-(--color-component-bottom-nav-icon-active)"
                  : "text-(--color-component-bottom-nav-icon-inactive)",
              )}
            >
              {item.icon}
            </span>
            <span
              className={cn(
                "text-xs font-medium",
                isActive
                  ? "text-(--color-component-bottom-nav-text-active)"
                  : "text-(--color-component-bottom-nav-text-inactive)",
              )}
            >
              {item.label}
            </span>
          </>
        );

        if (item.href) {
          return (
            <Link
              key={item.key}
              aria-current={isActive ? "page" : undefined}
              className={itemClassName}
              href={item.href}
              onClick={() => onValueChange?.(item.key)}
            >
              {content}
            </Link>
          );
        }

        return (
          <button
            key={item.key}
            className={itemClassName}
            onClick={() => onValueChange?.(item.key)}
            type="button"
          >
            {content}
          </button>
        );
      })}
    </nav>
  );
}
