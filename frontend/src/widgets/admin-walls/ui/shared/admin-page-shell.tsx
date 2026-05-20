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
    <main className="bg-semantic-surface-container-muted flex min-h-dvh justify-center">
      <div className="bg-semantic-surface-container-subtle min-h-dvh w-full max-w-(--width-layout-app-shell-max)">
        <div className="bg-semantic-surface-container-subtle mx-auto flex min-h-dvh w-full max-w-120 flex-col">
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
