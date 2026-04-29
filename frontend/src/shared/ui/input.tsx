import * as React from "react";

import { cn } from "@/shared/lib/cn";

const inputFieldBase =
  "flex h-[var(--spacing-component-input-height)] w-full items-center gap-3 rounded-[var(--radius-component-input-card)] border bg-[var(--color-component-input-card-background)] px-4 transition-colors focus-within:border-[var(--color-component-input-border-focus)] focus-within:border-2";
const inputFieldDefault =
  "border-[var(--color-component-input-border-default)]";
const inputFieldError = "border-[var(--color-component-input-border-error)]";
const inputElementBase =
  "w-full border-0 bg-transparent outline-none placeholder:text-[var(--color-component-input-placeholder)]";
const inputMessageDefault = "text-[var(--color-component-input-helper)]";
const inputMessageError = "text-[var(--color-component-input-error)]";

export interface InputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  error?: string;
  helperText?: string;
  label?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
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
      trailing,
      type = "text",
      ...props
    },
    ref,
  ) => {
    const message = error ?? helperText;

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label ? (
          <label
            className="text-(--color-semantic-text-neutral-primary)"
            htmlFor={id}
            style={{
              fontFamily: "var(--font-input-label)",
              fontSize: "var(--text-input-label)",
              fontWeight: "var(--font-weight-input-label)",
              lineHeight: "var(--leading-input-label)",
            }}
          >
            {label}
          </label>
        ) : null}
        <div
          className={cn(
            inputFieldBase,
            error ? inputFieldError : inputFieldDefault,
          )}
        >
          {leading ? (
            <span className="text-(--color-component-input-icon)">
              {leading}
            </span>
          ) : null}
          <input
            ref={ref}
            className={cn(inputElementBase, className)}
            id={id}
            style={{
              color: "var(--color-component-input-text)",
              fontFamily: "var(--font-input-label)",
              fontSize: "var(--text-md)",
              fontWeight: "var(--font-weight-regular)",
              lineHeight: "var(--leading-md)",
            }}
            type={type}
            {...props}
          />
          {trailing ? (
            <span className="text-(--color-component-input-icon)">
              {trailing}
            </span>
          ) : null}
        </div>
        {message ? (
          <p
            className={cn(error ? inputMessageError : inputMessageDefault)}
            style={{
              fontFamily: "var(--font-input-helper)",
              fontSize: "var(--text-input-helper)",
              fontWeight: "var(--font-weight-input-helper)",
              lineHeight: "var(--leading-input-helper)",
            }}
          >
            {message}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
