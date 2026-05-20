"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/cn";

const selectTriggerBase =
  "flex h-component-select-height w-full items-center justify-between gap-3 rounded-component-select-card border bg-component-select-card-background px-4 text-left text-component-select-text [font-family:var(--font-select-trigger)] [font-weight:var(--font-weight-select-trigger)] text-select-trigger leading-select-trigger outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-semantic-border-focus data-[placeholder]:text-component-select-placeholder data-[disabled]:cursor-not-allowed data-[disabled]:border-component-select-disabled-border data-[disabled]:bg-component-select-disabled-background data-[disabled]:text-component-select-disabled-text [&[data-disabled][data-placeholder]]:text-component-select-disabled-text [&[data-disabled]>svg]:text-component-select-disabled-icon";
const selectTriggerDefault =
  "border-component-select-border-default focus:border-component-select-border-focus focus:shadow-component-select-focus";
const selectTriggerError = "border-component-input-border-error";
const selectContentBase =
  "z-50 max-h-72 w-(--radix-select-trigger-width) overflow-auto rounded-component-select-content border border-component-select-border-default bg-component-select-content-background-default shadow-component-select-content-raised [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const selectItemBase =
  "relative flex w-full cursor-default items-center rounded-semantic-surface-sm py-component-select-content-item-padding-vertical pr-10 pl-component-select-content-item-padding-horizontal text-component-select-content-text-default [font-family:var(--font-select-content)] [font-weight:var(--font-weight-select-content)] text-select-content leading-select-content outline-hidden data-[highlighted]:bg-component-select-content-background-pressed data-[state=checked]:bg-component-select-content-background-selected data-[state=checked]:text-component-select-content-text-selected";
const selectFieldMessageDefault = "text-component-select-helper";
const selectFieldMessageError = "text-component-input-error";
const selectFieldLabel =
  "text-semantic-text-neutral-primary [font-family:var(--font-select-label)] [font-weight:var(--font-weight-select-label)] text-select-label leading-select-label";
const selectFieldMessage =
  "absolute top-full left-0 mt-1.5 [font-family:var(--font-select-helper)] [font-weight:var(--font-weight-select-helper)] text-select-helper leading-select-helper";

interface SelectFieldContextValue {
  hasError: boolean;
  labelId?: string;
  messageId?: string;
}

const SelectFieldContext = React.createContext<SelectFieldContextValue | null>(
  null,
);

function joinIds(...ids: Array<string | undefined>) {
  return ids.filter(Boolean).join(" ") || undefined;
}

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
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  hasError?: boolean;
}) {
  const fieldContext = React.useContext(SelectFieldContext);
  const resolvedHasError = hasError || Boolean(fieldContext?.hasError);

  return (
    <SelectPrimitive.Trigger
      aria-describedby={joinIds(ariaDescribedBy, fieldContext?.messageId)}
      aria-invalid={resolvedHasError ? true : ariaInvalid}
      aria-label={ariaLabel}
      aria-labelledby={
        ariaLabelledBy ?? (ariaLabel ? undefined : fieldContext?.labelId)
      }
      className={cn(
        selectTriggerBase,
        resolvedHasError ? selectTriggerError : selectTriggerDefault,
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown className="text-component-select-icon size-5 shrink-0" />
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
  const fieldId = React.useId();
  const labelId = label ? `${fieldId}-label` : undefined;
  const messageId = message ? `${fieldId}-message` : undefined;

  return (
    <SelectFieldContext.Provider
      value={{ hasError: Boolean(error), labelId, messageId }}
    >
      <div
        className={cn("relative flex w-full flex-col gap-1.5", className)}
        {...props}
      >
        {label ? (
          <div className={selectFieldLabel} id={labelId}>
            {label}
          </div>
        ) : null}
        {children}
        {message ? (
          <p
            className={cn(
              selectFieldMessage,
              error ? selectFieldMessageError : selectFieldMessageDefault,
            )}
            id={messageId}
          >
            {message}
          </p>
        ) : null}
      </div>
    </SelectFieldContext.Provider>
  );
}
