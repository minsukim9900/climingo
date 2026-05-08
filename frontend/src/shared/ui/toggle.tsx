"use client";

import * as React from "react";

import { cn } from "@/shared/lib/cn";

const toggleBase =
  "inline-flex min-h-[88px] min-w-[163px] items-center gap-4 rounded-[24px] border-2 py-[22px] pl-[22px] pr-[49px] text-[18px] font-medium leading-[28px] transition-colors";
const togglePressed =
  "border-(--color-component-toggle-selected-border) bg-(--color-component-toggle-selected-background) text-(--color-component-toggle-selected-text) shadow-(--shadow-component-toggle-selected)";
const toggleDefault =
  "border-(--color-component-toggle-unselected-border) bg-(--color-component-toggle-unselected-background) text-(--color-component-toggle-unselected-text)";
const toggleLeadingSlot =
  "flex size-10 shrink-0 items-center justify-center rounded-full transition-colors [&_svg]:size-4";
const toggleLeadingSlotPressed =
  "bg-(--color-component-toggle-selected-border) text-(--color-semantic-text-on-brand-primary)";
const toggleLeadingSlotDefault =
  "bg-(--color-component-toggle-unselected-border) text-(--color-component-toggle-unselected-text)";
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
