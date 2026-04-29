import * as React from "react";

import { cn } from "@/shared/lib/cn";

const iconButtonBase =
  "inline-flex cursor-pointer shrink-0 items-center justify-center outline-none transition-colors";
const iconButtonShape =
  "size-(--spacing-component-icon-button-size) rounded-(--radius-component-icon-button)";
const iconButtonState =
  "bg-(--color-component-icon-button-default-background) text-(--color-component-icon-button-default-foreground) active:bg-component-icon-button-pressed-background active:text-(--color-component-icon-button-pressed-foreground) disabled:bg-(--color-component-icon-button-disabled-background) disabled:text-(--color-component-icon-button-disabled-foreground)";
const iconButtonIcon =
  "[&_svg]:size-(--spacing-component-icon-button-icon-size) [&_svg]:shrink-0";

export interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-label"
> {
  "aria-label": string;
  icon: React.ReactNode;
}

export function IconButton({
  className,
  icon,
  style,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      className={cn(
        iconButtonBase,
        iconButtonShape,
        iconButtonState,
        iconButtonIcon,
        className,
      )}
      style={style}
      type={type}
      {...props}
    >
      {icon}
    </button>
  );
}
