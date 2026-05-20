import * as React from "react";

import { cn } from "@/shared/lib/cn";

const iconButtonBase =
  "inline-flex cursor-pointer shrink-0 items-center justify-center outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-semantic-border-focus disabled:cursor-not-allowed";
const iconButtonShape =
  "size-component-icon-button-size rounded-component-icon-button";
const iconButtonState =
  "bg-component-icon-button-default-background text-component-icon-button-default-foreground active:bg-component-icon-button-pressed-background active:text-component-icon-button-pressed-foreground disabled:bg-component-icon-button-disabled-background disabled:text-component-icon-button-disabled-foreground";
const iconButtonIcon =
  "[&_svg]:size-component-icon-button-icon-size [&_svg]:shrink-0";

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
      type={type}
      {...props}
    >
      {icon}
    </button>
  );
}
