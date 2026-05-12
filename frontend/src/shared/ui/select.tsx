"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/cn";

const selectTriggerBase =
  "flex h-(--spacing-component-select-height) w-full items-center justify-between gap-3 rounded-(--radius-component-select-card) border bg-(--color-component-select-card-background) px-4 text-left text-(--color-component-select-text) [font-family:var(--font-select-label)] [font-weight:var(--font-weight-regular)] text-(length:--text-md) leading-(--leading-md) outline-none transition-colors data-[placeholder]:text-(--color-component-select-placeholder) data-[disabled]:cursor-not-allowed data-[disabled]:border-(--color-component-select-disabled-border) data-[disabled]:bg-(--color-component-select-disabled-background) data-[disabled]:text-(--color-component-select-disabled-text) [&[data-disabled][data-placeholder]]:text-(--color-component-select-disabled-text) [&[data-disabled]>svg]:text-(--color-component-select-disabled-icon)";
const selectTriggerDefault =
  "border-(--color-component-select-border-default) focus:border-(--color-component-select-border-focus) focus:shadow-[0_0_0_1px_var(--color-component-select-border-focus)]";
const selectTriggerError = "border-(--color-component-input-border-error)";
const selectContentBase =
  "z-50 max-h-72 w-(--radix-select-trigger-width) overflow-auto rounded-(--radius-component-select-content) border border-(--color-component-select-border-default) bg-(--color-component-select-content-background-default) shadow-(--shadow-component-select-content-raised) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const selectItemBase =
  "relative flex w-full cursor-default items-center rounded-(--radius-semantic-surface-sm) py-(--spacing-component-select-content-item-padding-vertical) pr-10 pl-(--spacing-component-select-content-item-padding-horizontal) text-(--color-component-select-content-text-default) [font-family:var(--font-select-label)] [font-weight:var(--font-weight-regular)] text-(length:--text-md) leading-(--leading-md) outline-none data-[highlighted]:bg-(--color-component-select-content-background-pressed) data-[state=checked]:bg-(--color-component-select-content-background-selected) data-[state=checked]:text-(--color-component-select-content-text-selected)";
const selectFieldMessageDefault = "text-(--color-component-select-helper)";
const selectFieldMessageError = "text-(--color-component-input-error)";
const selectFieldLabel =
  "text-(--color-semantic-text-neutral-primary) [font-family:var(--font-select-label)] [font-weight:var(--font-weight-select-label)] text-(length:--text-select-label) leading-(--leading-select-label)";
const selectFieldMessage =
  "absolute top-full left-0 mt-1.5 [font-family:var(--font-select-helper)] [font-weight:var(--font-weight-select-helper)] text-(length:--text-select-helper) leading-(--leading-select-helper)";

export function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root {...props} />;
}

export function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value {...props} />;
}

export function SelectTrigger({
  children,
  className,
  hasError = false,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  hasError?: boolean;
}) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        selectTriggerBase,
        hasError ? selectTriggerError : selectTriggerDefault,
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown className="size-5 shrink-0 text-(--color-component-select-icon)" />
    </SelectPrimitive.Trigger>
  );
}

export function SelectContent({
  className,
  position = "popper",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        className={cn(selectContentBase, className)}
        position={position}
        {...props}
      >
        <SelectPrimitive.Viewport className="p-component-select-content-padding-vertical">
          {props.children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export function SelectItem({
  children,
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item className={cn(selectItemBase, className)} {...props}>
      <span className="absolute right-4 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

export interface SelectFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  error?: string;
  helperText?: string;
  label?: string;
}

export function SelectField({
  children,
  className,
  error,
  helperText,
  label,
  ...props
}: SelectFieldProps) {
  const message = error ?? helperText;

  return (
    <div
      className={cn("relative flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {label ? <div className={selectFieldLabel}>{label}</div> : null}
      {children}
      {message ? (
        <p
          className={cn(
            selectFieldMessage,
            error ? selectFieldMessageError : selectFieldMessageDefault,
          )}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
