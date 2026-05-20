import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/lib/cn";

const buttonBase =
  "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap border text-center outline-hidden transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-semantic-border-focus disabled:cursor-not-allowed disabled:opacity-component-button-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0";
const buttonPrimaryState =
  "border-component-button-primary-default-border bg-component-button-primary-default-bg text-component-button-primary-default-fg shadow-component-button-raised active:border-component-button-primary-pressed-border active:bg-component-button-primary-pressed-bg active:text-component-button-primary-pressed-fg disabled:border-component-button-primary-disabled-border disabled:bg-component-button-primary-disabled-bg disabled:text-component-button-primary-disabled-fg";
const buttonSecondaryState =
  "border-component-button-secondary-default-border bg-component-button-secondary-default-bg text-component-button-secondary-default-fg active:border-component-button-secondary-pressed-border active:bg-component-button-secondary-pressed-bg active:text-component-button-secondary-pressed-fg disabled:border-component-button-secondary-disabled-border disabled:bg-component-button-secondary-disabled-bg disabled:text-component-button-secondary-disabled-fg";
const buttonDangerState =
  "border-component-button-danger-default-border bg-component-button-danger-default-bg text-component-button-danger-default-fg active:border-component-button-danger-pressed-border active:bg-component-button-danger-pressed-bg active:text-component-button-danger-pressed-fg disabled:border-component-button-danger-disabled-border disabled:bg-component-button-danger-disabled-bg disabled:text-component-button-danger-disabled-fg";
const buttonDefaultShape = "rounded-component-button-default";
const buttonPillShape = "rounded-component-button-pill";
const buttonSmSize =
  "px-component-button-sm-padding-horizontal py-component-button-sm-padding-vertical [font-family:var(--font-button-label-sm)] [font-weight:var(--font-weight-button-label-sm)] text-button-label-sm leading-button-label-sm";

const buttonMdSize =
  "px-component-button-md-padding-horizontal py-component-button-md-padding-vertical [font-family:var(--font-button-label-md)] [font-weight:var(--font-weight-button-label-md)] text-button-label-md leading-button-label-md";
const buttonLgSize =
  "px-component-button-lg-padding-horizontal py-component-button-lg-padding-vertical [font-family:var(--font-button-label-lg)] [font-weight:var(--font-weight-button-label-lg)] text-button-label-lg leading-button-label-lg";
const buttonIconSize =
  "size-12 rounded-component-button-default px-0 [font-family:var(--font-button-label-md)] [font-weight:var(--font-weight-button-label-md)] text-button-label-md leading-button-label-md";

const buttonVariants = cva(buttonBase, {
  variants: {
    variant: {
      primary: buttonPrimaryState,
      secondary: buttonSecondaryState,
      danger: buttonDangerState,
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
      true: "shadow-component-button-raised",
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
