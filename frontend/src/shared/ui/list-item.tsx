import * as React from "react";
import { ChevronRight } from "lucide-react";

import { cn } from "@/shared/lib/cn";

export interface ListItemProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  description?: string;
  leading?: React.ReactNode;
  title: string;
  trailing?: React.ReactNode;
  withChevron?: boolean;
}

export function ListItem({
  className,
  description,
  leading,
  title,
  trailing,
  type = "button",
  withChevron = true,
  ...props
}: ListItemProps) {
  return (
    <button
      className={cn(
        "flex w-full items-center gap-3 rounded-(--radius-component-list-item) border border-(--color-component-list-item-border) bg-(--color-component-list-item-background) px-(--spacing-component-list-item-horizontal) py-(--spacing-component-list-item-vertical) text-left",
        className,
      )}
      type={type}
      {...props}
    >
      {leading ? (
        <span className="shrink-0 text-(--color-component-list-item-icon)">
          {leading}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block text-(--color-component-list-item-text)">
          {title}
        </span>
        {description ? (
          <span className="mt-1 block text-sm text-(--color-semantic-text-neutral-secondary)">
            {description}
          </span>
        ) : null}
      </span>
      {trailing ? <span className="shrink-0">{trailing}</span> : null}
      {withChevron ? (
        <ChevronRight className="size-5 shrink-0 text-(--color-component-list-item-chevron)" />
      ) : null}
    </button>
  );
}
