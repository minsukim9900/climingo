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
        "rounded-component-list-item border-component-list-item-border bg-component-list-item-background px-component-list-item-horizontal py-component-list-item-vertical focus-visible:outline-semantic-border-focus shadow-semantic-control-subtle active:bg-semantic-surface-container-pressed flex w-full items-center gap-3 border text-left outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed",
        className,
      )}
      type={type}
      {...props}
    >
      {leading ? (
        <span className="text-component-list-item-icon shrink-0">
          {leading}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="text-component-list-item-text block">{title}</span>
        {description ? (
          <span className="text-semantic-text-neutral-secondary text-body-sm mt-1 block">
            {description}
          </span>
        ) : null}
      </span>
      {trailing ? <span className="shrink-0">{trailing}</span> : null}
      {withChevron ? (
        <ChevronRight className="text-component-list-item-chevron size-5 shrink-0" />
      ) : null}
    </button>
  );
}
