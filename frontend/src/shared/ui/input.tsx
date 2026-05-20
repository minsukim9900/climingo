import * as React from "react";

import { cn } from "@/shared/lib/cn";

const inputFieldBase =
  "flex h-component-input-height w-full items-center gap-3 rounded-component-input-card border bg-component-input-card-background px-4 transition-colors focus-within:border-2 focus-within:border-component-input-border-focus focus-within:shadow-component-select-focus";
const inputFieldDefault = "border-component-input-border-default";
const inputFieldError = "border-component-input-border-error";
const inputLabel =
  "text-semantic-text-neutral-primary [font-family:var(--font-input-label)] [font-weight:var(--font-weight-input-label)] text-input-label leading-input-label";
const inputElementBase =
  "w-full border-0 bg-component-input-control-background text-component-input-text [font-family:var(--font-input-control)] [font-weight:var(--font-weight-input-control)] text-input-control leading-input-control outline-hidden placeholder:text-component-input-placeholder disabled:cursor-not-allowed";
const inputAlign = {
  end: "text-right",
  start: "",
} as const;
const inputMessageDefault = "text-component-input-helper";
const inputMessageError = "text-component-input-error";
const inputMessage =
  "absolute top-full left-0 mt-1.5 [font-family:var(--font-input-helper)] [font-weight:var(--font-weight-input-helper)] text-input-helper leading-input-helper";

export interface InputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  error?: string;
  helperText?: string;
  label?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  textAlign?: keyof typeof inputAlign;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      error,
      helperText,
      id,
      label,
      leading,
      textAlign = "start",
      trailing,
      type = "text",
      ...props
    },
    ref,
  ) => {
    const message = error ?? helperText;
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const messageId = message ? `${inputId}-message` : undefined;
    const describedBy = [ariaDescribedBy, messageId].filter(Boolean).join(" ");
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    const setInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;

        if (typeof ref === "function") {
          ref(node);
          return;
        }

        if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    const handleInputFieldClick = (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.currentTarget === event.target) {
        inputRef.current?.focus();
      }
    };

    return (
      <div className="relative flex w-full flex-col gap-1.5">
        {label ? (
          <label className={inputLabel} htmlFor={inputId}>
            {label}
          </label>
        ) : null}
        <div
          className={cn(
            inputFieldBase,
            error ? inputFieldError : inputFieldDefault,
          )}
          onClick={handleInputFieldClick}
        >
          {leading ? (
            <span className="text-component-input-icon pointer-events-none">
              {leading}
            </span>
          ) : null}
          <input
            ref={setInputRef}
            aria-describedby={describedBy || undefined}
            aria-invalid={error ? true : ariaInvalid}
            className={cn(inputElementBase, inputAlign[textAlign], className)}
            id={inputId}
            type={type}
            {...props}
          />
          {trailing ? (
            <span className="text-component-input-icon pointer-events-none">
              {trailing}
            </span>
          ) : null}
        </div>
        {message ? (
          <p
            className={cn(
              inputMessage,
              error ? inputMessageError : inputMessageDefault,
            )}
            id={messageId}
          >
            {message}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
