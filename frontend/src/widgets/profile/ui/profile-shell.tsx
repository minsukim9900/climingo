import type * as React from "react";

import { AppBar, BottomNav, Logo } from "@/shared/ui";

export function ProfileShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-semantic-surface-container-muted flex h-dvh justify-center overflow-hidden">
      <div className="bg-semantic-surface-container-subtle flex h-full w-full max-w-(--width-layout-app-shell-max) flex-col overflow-hidden">
        <div className="mx-auto w-full max-w-120 shrink-0">
          <AppBar title={<Logo height={28} width={71} />} />
        </div>
        <div className="mx-auto min-h-0 w-full max-w-120 flex-1 overflow-y-auto px-4 pt-8 pb-4">
          {children}
        </div>
        <footer className="bg-component-bottom-nav-background mx-auto w-full max-w-120 shrink-0">
          <BottomNav activeKey="profile" />
        </footer>
      </div>
    </main>
  );
}
