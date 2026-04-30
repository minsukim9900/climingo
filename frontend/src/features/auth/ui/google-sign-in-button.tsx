import { cn } from "@/shared/lib/cn";

export interface GoogleSignInButtonProps {
  className?: string;
}

export function GoogleSignInButton({ className }: GoogleSignInButtonProps) {
  return (
    <button
      aria-label="Google 계정으로 로그인"
      className={cn(
        "flex h-[51px] w-[216px] items-center justify-center gap-3 rounded-[4px] border border-[#747775] bg-white text-sm leading-5 font-medium text-[#3c4043] shadow-none transition-colors hover:bg-[#f8fafd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-semantic-border-focus)]",
        className,
      )}
      type="button"
    >
      <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 48 48">
        <path
          d="M47.5 24.5c0-1.7-.2-3.4-.5-5H24v9.5h13.1c-.6 3-2.3 5.6-4.8 7.3v6h7.8c4.6-4.2 7.4-10.4 7.4-17.8Z"
          fill="#4285F4"
        />
        <path
          d="M24 48c6.5 0 12-2.1 16-5.8l-7.8-6c-2.2 1.5-5 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9H2.4v6.2C6.4 42.6 14.5 48 24 48Z"
          fill="#34A853"
        />
        <path
          d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6v-6.2H2.4C.9 16.4 0 20.1 0 24s.9 7.6 2.4 10.8l8.1-6.2Z"
          fill="#FBBC05"
        />
        <path
          d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C36 2.3 30.5 0 24 0 14.5 0 6.4 5.4 2.4 13.2l8.1 6.2C12.4 13.7 17.7 9.5 24 9.5Z"
          fill="#EA4335"
        />
      </svg>
      <span>Sign in with Google</span>
    </button>
  );
}
