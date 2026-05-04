"use client";

import type * as React from "react";

import { cn } from "@/shared/lib/cn";

interface GoogleSignInButtonProps {
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

function startGoogleSignIn() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  window.location.assign(
    baseUrl
      ? new URL("/oauth2/authorization/google", baseUrl).toString()
      : "/oauth2/authorization/google",
  );
}

export function GoogleSignInButton({
  className,
  onClick,
}: GoogleSignInButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-12.75 w-54 items-center justify-center gap-2.5 rounded-(--radius-primitive-sm) border border-[#747775] bg-(--color-primitive-white) px-3 [font-family:var(--font-primary)] text-sm leading-5 font-medium text-[#1f1f1f] shadow-none transition-colors hover:bg-[#f8fafd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-semantic-border-focus) active:bg-[#f1f3f4] disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      onClick={onClick ?? startGoogleSignIn}
      type="button"
    >
      <span
        aria-hidden="true"
        className="size-5 shrink-0 bg-[url('https://developers.google.com/static/identity/images/g-logo.png')] bg-contain bg-center bg-no-repeat"
      />
      <span>Sign in with Google</span>
    </button>
  );
}
