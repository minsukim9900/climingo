import * as React from "react";

import { cn } from "@/shared/lib/cn";

const inputFieldBase =
  "flex h-(--spacing-component-input-height) w-full items-center gap-3 rounded-(--radius-component-input-card) border bg-(--color-component-input-card-background) px-4 transition-colors focus-within:border-(--color-component-input-border-focus) focus-within:border-2";
const inputFieldDefault = "border-(--color-component-input-border-default)";
const inputFieldError = "border-(--color-component-input-border-error)";
const inputLabel =
  "text-(--color-semantic-text-neutral-primary) [font-family:var(--font-input-label)] [font-weight:var(--font-weight-input-label)] text-(length:--text-input-label) leading-(--leading-input-label)";
const inputElementBase =
  "w-full border-0 bg-transparent text-(--color-component-input-text) [font-family:var(--font-input-label)] [font-weight:var(--font-weight-regular)] text-(length:--text-md) leading-(--leading-md) outline-none placeholder:text-(--color-component-input-placeholder)";
const inputAlign = {
  end: "text-right",
  start: "",
} as const;
const inputMessageDefault = "text-(--color-component-input-helper)";
const inputMessageError = "text-(--color-component-input-error)";
const inputMessage =
  "absolute top-full left-0 mt-1.5 [font-family:var(--font-input-helper)] [font-weight:var(--font-weight-input-helper)] text-(length:--text-input-helper) leading-(--leading-input-helper)";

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
          <label className={inputLabel} htmlFor={id}>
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
            <span className="pointer-events-none text-(--color-component-input-icon)">
              {leading}
            </span>
          ) : null}
          <input
            ref={setInputRef}
            className={cn(inputElementBase, inputAlign[textAlign], className)}
            id={id}
            type={type}
            {...props}
          />
          {trailing ? (
            <span className="pointer-events-none text-(--color-component-input-icon)">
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
          >
            {message}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
