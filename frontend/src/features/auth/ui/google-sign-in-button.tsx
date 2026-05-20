"use client";

import type * as React from "react";

import { cn } from "@/shared/lib/cn";

interface GoogleSignInButtonProps {
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

function startGoogleSignIn() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    console.error("API base URL is not defined");
    return;
  }

  const authUrl = new URL("/oauth2/authorization/google", baseUrl);

  window.location.assign(authUrl.toString());
}

export function GoogleSignInButton({
  className,
  onClick,
}: GoogleSignInButtonProps) {
  return (
    <button
      className={cn(
        "h-component-google-sign-in-height w-component-google-sign-in-width gap-component-google-sign-in-gap rounded-component-google-sign-in border-component-google-sign-in-border bg-component-google-sign-in-background px-component-google-sign-in-padding-horizontal text-google-sign-in-label leading-google-sign-in-label text-component-google-sign-in-text hover:bg-component-google-sign-in-hover-background focus-visible:outline-semantic-border-focus active:bg-component-google-sign-in-pressed-background disabled:opacity-component-google-sign-in-disabled inline-flex items-center justify-center border [font-family:var(--font-google-sign-in-label)] [font-weight:var(--font-weight-google-sign-in-label)] shadow-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed",
        className,
      )}
      onClick={onClick ?? startGoogleSignIn}
      type="button"
    >
      <span
        aria-hidden="true"
        className="size-component-google-sign-in-icon-size shrink-0 [background-image:var(--background-image-component-google-sign-in-logo)] bg-contain bg-center bg-no-repeat"
      />
      <span>Google로 시작하기</span>
    </button>
  );
}
