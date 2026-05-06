import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/lib/cn";

const buttonBase =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap border text-center outline-none transition-colors select-none disabled:cursor-not-allowed disabled:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0";
const buttonPrimaryState =
  "border-(--color-component-button-primary-default-border) bg-(--color-component-button-primary-default-bg) text-(--color-component-button-primary-default-fg) active:border-(--color-component-button-primary-pressed-border) active:bg-(--color-component-button-primary-pressed-bg) active:text-(--color-component-button-primary-pressed-fg) disabled:border-(--color-component-button-primary-disabled-border) disabled:bg-(--color-component-button-primary-disabled-bg) disabled:text-(--color-component-button-primary-disabled-fg)";
const buttonSecondaryState =
  "border-(--color-component-button-secondary-default-border) bg-(--color-component-button-secondary-default-bg) text-(--color-component-button-secondary-default-fg) active:border-(--color-component-button-secondary-pressed-border) active:bg-(--color-component-button-secondary-pressed-bg) active:text-(--color-component-button-secondary-pressed-fg) disabled:border-(--color-component-button-secondary-disabled-border) disabled:bg-(--color-component-button-secondary-disabled-bg) disabled:text-(--color-component-button-secondary-disabled-fg)";
const buttonDefaultShape = "rounded-(--radius-component-button-default)";
const buttonPillShape = "rounded-(--radius-component-button-pill)";
const buttonSmSize =
  "px-(--spacing-component-button-sm-padding-horizontal) py-(--spacing-component-button-sm-padding-vertical) [font-family:var(--font-button-label-sm)] [font-weight:var(--font-weight-button-label-sm)] text-(length:--text-button-label-sm) leading-(--leading-button-label-sm)";

const buttonMdSize =
  "px-(--spacing-component-button-md-padding-horizontal) py-(--spacing-component-button-md-padding-vertical) [font-family:var(--font-button-label-md)] [font-weight:var(--font-weight-button-label-md)] text-(length:--text-button-label-md) leading-(--leading-button-label-md)";
const buttonLgSize =
  "px-(--spacing-component-button-lg-padding-horizontal) py-(--spacing-component-button-lg-padding-vertical) [font-family:var(--font-button-label-lg)] [font-weight:var(--font-weight-button-label-lg)] text-(length:--text-button-label-lg) leading-(--leading-button-label-lg)";
const buttonIconSize =
  "size-12 rounded-(--radius-component-button-default) px-0 [font-family:var(--font-button-label-md)] [font-weight:var(--font-weight-button-label-md)] text-(length:--text-button-label-md) leading-(--leading-button-label-md)";

const buttonVariants = cva(buttonBase, {
  variants: {
    variant: {
      primary: buttonPrimaryState,
      secondary: buttonSecondaryState,
    },
    shape: {
      default: buttonDefaultShape,
      pill: buttonPillShape,
    },
    size: {
      sm: buttonSmSize,
      md: buttonMdSize,
      lg: buttonLgSize,
      icon: buttonIconSize,
    },
    raised: {
      true: "shadow-(--shadow-component-button-raised)",
      false: "shadow-none",
    },
    width: {
      auto: "",
      full: "w-full",
    },
  },
  defaultVariants: {
    variant: "primary",
    shape: "default",
    size: "md",
    raised: false,
    width: "auto",
  },
});

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  asChild = false,
  className,
  shape,
  raised,
  size,
  variant,
  width,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(
        buttonVariants({ variant, shape, size, raised, width, className }),
      )}
      {...props}
    />
  );
}

export { buttonVariants };
