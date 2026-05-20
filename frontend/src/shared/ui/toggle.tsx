"use client";

import * as React from "react";

import { cn } from "@/shared/lib/cn";

const toggleBase =
  "inline-flex min-h-component-toggle-min-height min-w-component-toggle-min-width items-center gap-4 rounded-component-toggle border-2 py-component-toggle-padding-block pl-component-toggle-padding-inline-start pr-component-toggle-padding-inline-end text-toggle-label leading-toggle-label font-content outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-semantic-border-focus";
const togglePressed =
  "border-component-toggle-selected-border bg-component-toggle-selected-background text-component-toggle-selected-text shadow-component-toggle-selected";
const toggleDefault =
  "border-component-toggle-unselected-border bg-component-toggle-unselected-background text-component-toggle-unselected-text";
const toggleLeadingSlot =
  "flex size-10 shrink-0 items-center justify-center rounded-full transition-colors [&_svg]:size-4";
const toggleLeadingSlotPressed =
  "bg-component-toggle-selected-border text-semantic-text-on-brand-primary";
const toggleLeadingSlotDefault =
  "bg-component-toggle-unselected-border text-component-toggle-unselected-text";
const toggleTrailingSlot = "shrink-0";
const toggleLabel = "text-center whitespace-nowrap";

export interface ToggleProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> {
  icon?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

export function Toggle({
  children,
  className,
  icon,
  leading,
  onClick,
  onPressedChange,
  pressed = false,
  trailing,
  type = "button",
  ...props
}: ToggleProps) {
  const startContent = leading ?? icon;
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPressedChange?.(!pressed);
    onClick?.(event);
  };

  return (
    <button
      aria-pressed={pressed}
      className={cn(
        toggleBase,
        pressed ? togglePressed : toggleDefault,
        className,
      )}
      onClick={handleClick}
      type={type}
      {...props}
    >
      {startContent ? (
        <span
          className={cn(
            toggleLeadingSlot,
            pressed ? toggleLeadingSlotPressed : toggleLeadingSlotDefault,
          )}
        >
          {startContent}
        </span>
      ) : null}
      {children ? <span className={toggleLabel}>{children}</span> : null}
      {trailing ? <span className={toggleTrailingSlot}>{trailing}</span> : null}
    </button>
  );
}
