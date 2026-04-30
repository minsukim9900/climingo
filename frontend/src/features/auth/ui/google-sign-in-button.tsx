import type * as React from "react";

import { cn } from "@/shared/lib/cn";

const googleLogoUrl =
  "https://developers.google.com/static/identity/images/g-logo.png";

export type GoogleSignInButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
>;

export function GoogleSignInButton({
  className,
  style,
  type = "button",
  ...props
}: GoogleSignInButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-12.75 w-54 items-center justify-center gap-2.5 rounded-(--radius-primitive-sm) border border-[#747775] bg-(--color-primitive-white) px-3 text-[#1f1f1f] shadow-none transition-colors hover:bg-[#f8fafd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-semantic-border-focus) active:bg-[#f1f3f4] disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      style={{
        fontFamily: "var(--font-button-label)",
        fontSize: "var(--text-sm)",
        fontWeight: "var(--font-weight-button-label)",
        lineHeight: "var(--leading-sm)",
        ...style,
      }}
      type={type}
      {...props}
    >
      <span
        aria-hidden="true"
        className="size-5 shrink-0 bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${googleLogoUrl})` }}
      />
      <span>Sign in with Google</span>
    </button>
  );
}
