"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/cn";

const selectTriggerBase =
  "flex h-[var(--spacing-component-select-height)] w-full items-center justify-between gap-3 rounded-[var(--radius-component-select-card)] border bg-[var(--color-component-select-card-background)] px-4 text-left outline-none transition-colors data-[placeholder]:text-[var(--color-component-select-placeholder)]";
const selectTriggerDefault =
  "border-[var(--color-component-select-border-default)] focus:border-[var(--color-component-select-border-focus)] focus:border-2";
const selectTriggerError = "border-[var(--color-component-input-border-error)]";
const selectContentBase =
  "z-50 w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--radius-component-select-content)] border border-[var(--color-component-select-border-default)] bg-[var(--color-component-select-content-background-default)] shadow-[var(--shadow-component-select-content-raised)]";
const selectItemBase =
  "relative flex w-full cursor-default items-center rounded-[var(--radius-semantic-surface-sm)] py-[var(--spacing-component-select-content-item-padding-vertical)] pr-10 pl-[var(--spacing-component-select-content-item-padding-horizontal)] outline-none data-[highlighted]:bg-[var(--color-component-select-content-background-pressed)] data-[state=checked]:bg-[var(--color-component-select-content-background-selected)] data-[state=checked]:text-[var(--color-component-select-content-text-selected)]";
const selectFieldMessageDefault = "text-[var(--color-component-select-helper)]";
const selectFieldMessageError = "text-[var(--color-component-input-error)]";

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
      style={{
        color: "var(--color-component-select-text)",
        fontFamily: "var(--font-select-label)",
        fontSize: "var(--text-md)",
        fontWeight: "var(--font-weight-regular)",
        lineHeight: "var(--leading-md)",
      }}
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
    <SelectPrimitive.Item
      className={cn(selectItemBase, className)}
      style={{
        color: "var(--color-component-select-content-text-default)",
        fontFamily: "var(--font-select-label)",
        fontSize: "var(--text-md)",
        fontWeight: "var(--font-weight-regular)",
        lineHeight: "var(--leading-md)",
      }}
      {...props}
    >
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
    <div className={cn("flex w-full flex-col gap-1.5", className)} {...props}>
      {label ? (
        <div
          className="text-(--color-semantic-text-neutral-primary)"
          style={{
            fontFamily: "var(--font-select-label)",
            fontSize: "var(--text-select-label)",
            fontWeight: "var(--font-weight-select-label)",
            lineHeight: "var(--leading-select-label)",
          }}
        >
          {label}
        </div>
      ) : null}
      {children}
      {message ? (
        <p
          className={cn(
            error ? selectFieldMessageError : selectFieldMessageDefault,
          )}
          style={{
            fontFamily: "var(--font-select-helper)",
            fontSize: "var(--text-select-helper)",
            fontWeight: "var(--font-weight-select-helper)",
            lineHeight: "var(--leading-select-helper)",
          }}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
