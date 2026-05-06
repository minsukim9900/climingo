import type * as React from "react";

import { cn } from "@/shared/lib/cn";

interface AdminPageShellProps {
  appBar?: React.ReactNode;
  children: React.ReactNode;
  contentClassName?: string;
}

export function AdminPageShell({
  appBar,
  children,
  contentClassName,
}: AdminPageShellProps) {
  return (
    <main className="flex min-h-dvh justify-center bg-(--color-semantic-surface-container-muted)">
      <div className="min-h-dvh w-full max-w-172.5 bg-(--color-semantic-surface-container-subtle)">
        <div className="mx-auto min-h-dvh w-full max-w-120 bg-(--color-semantic-surface-container-subtle)">
          {appBar}
          <div
            className={cn(
              "px-4 pt-8 pb-12",
              appBar && "pt-6",
              contentClassName,
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
