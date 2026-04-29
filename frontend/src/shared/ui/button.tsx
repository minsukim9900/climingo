import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/lib/cn";

const buttonBase =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap border text-center outline-none transition-colors select-none disabled:cursor-not-allowed disabled:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0";
const buttonPrimaryState =
  "border-[var(--color-component-button-primary-default-border)] bg-[var(--color-component-button-primary-default-bg)] text-[var(--color-component-button-primary-default-fg)] active:border-[var(--color-component-button-primary-pressed-border)] active:bg-[var(--color-component-button-primary-pressed-bg)] active:text-[var(--color-component-button-primary-pressed-fg)] disabled:border-[var(--color-component-button-primary-disabled-border)] disabled:bg-[var(--color-component-button-primary-disabled-bg)] disabled:text-[var(--color-component-button-primary-disabled-fg)]";
const buttonSecondaryState =
  "border-[var(--color-component-button-secondary-default-border)] bg-[var(--color-component-button-secondary-default-bg)] text-[var(--color-component-button-secondary-default-fg)] active:border-[var(--color-component-button-secondary-pressed-border)] active:bg-[var(--color-component-button-secondary-pressed-bg)] active:text-[var(--color-component-button-secondary-pressed-fg)] disabled:border-[var(--color-component-button-secondary-disabled-border)] disabled:bg-[var(--color-component-button-secondary-disabled-bg)] disabled:text-[var(--color-component-button-secondary-disabled-fg)]";
const buttonDefaultShape = "rounded-[var(--radius-component-button-default)]";
const buttonPillShape = "rounded-[var(--radius-component-button-pill)]";
const buttonDefaultSize =
  "h-[var(--spacing-component-input-height)] px-[var(--spacing-component-button-padding-horizontal)] py-[var(--spacing-component-button-padding-vertical)]";
const buttonIconSize =
  "size-12 rounded-[var(--radius-component-button-default)] px-0";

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
      sm: "h-10 px-4",
      default: buttonDefaultSize,
      lg: "h-14 px-6",
      icon: buttonIconSize,
    },
    raised: {
      true: "shadow-[var(--shadow-component-button-raised)]",
      false: "shadow-none",
    },
  },
  defaultVariants: {
    variant: "primary",
    shape: "default",
    size: "default",
    raised: false,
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
  style,
  variant,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(
        buttonVariants({ variant, shape, size, raised, className }),
      )}
      style={{
        fontFamily: "var(--font-button-label)",
        fontSize: "var(--text-button-label)",
        fontWeight: "var(--font-weight-button-label)",
        lineHeight: "var(--leading-button-label)",
        ...style,
      }}
      {...props}
    />
  );
}

export { buttonVariants };
