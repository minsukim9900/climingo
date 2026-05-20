"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";

import { cn } from "@/shared/lib/cn";

const selectTriggerBase =
  "flex h-component-input-height w-full items-center justify-between gap-3 rounded-component-input-card border bg-component-input-card-background px-4 text-left text-component-input-text [font-family:var(--font-input-control)] [font-weight:var(--font-weight-input-control)] text-input-control leading-input-control outline-hidden transition-colors focus:border-2 focus:border-component-input-border-focus focus:shadow-component-select-focus data-[placeholder]:text-component-input-placeholder data-[disabled]:cursor-not-allowed";
const selectTriggerDefault = "border-component-input-border-default";
const selectTriggerError = "border-component-input-border-error";
const selectContentBase =
  "border-component-select-border-default bg-semantic-surface-container-default shadow-component-select-content-raised z-20 max-h-60 w-(--radix-select-trigger-width) overflow-y-auto rounded-2xl border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const selectItemBase =
  "text-semantic-text-neutral-primary text-body leading-body w-full cursor-pointer rounded-xl px-4 py-3 outline-hidden data-[highlighted]:bg-component-select-content-background-selected data-[state=checked]:bg-component-select-content-background-selected active:bg-component-select-content-background-pressed";
const selectFieldMessageDefault = "text-component-input-helper";
const selectFieldMessageError = "text-component-input-error";
const selectFieldLabel =
  "text-semantic-text-neutral-primary [font-family:var(--font-input-label)] [font-weight:var(--font-weight-input-label)] text-input-label leading-input-label";
const selectFieldMessage =
  "absolute top-full left-0 mt-1.5 [font-family:var(--font-input-helper)] [font-weight:var(--font-weight-input-helper)] text-input-helper leading-input-helper";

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
      <ChevronDown className="text-component-input-icon size-5 shrink-0" />
    </SelectPrimitive.Trigger>
  );
}

export function SelectContent({
  className,
  position = "popper",
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        className={cn(selectContentBase, className)}
        position={position}
        sideOffset={sideOffset}
        {...props}
      >
        <SelectPrimitive.Viewport className="p-1">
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
