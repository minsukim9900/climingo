import type * as React from "react";

import { AppBar, Avatar, BottomNav, Logo } from "@/shared/ui";

export function ProfileShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex h-dvh justify-center overflow-hidden bg-(--color-semantic-surface-container-muted)">
      <div className="flex h-full w-full max-w-172.5 flex-col overflow-hidden bg-(--color-semantic-surface-container-subtle)">
        <div className="mx-auto w-full max-w-120 shrink-0">
          <AppBar
            leading={<Avatar size="sm" />}
            title={<Logo height={28} width={71} />}
          />
        </div>
        <div className="mx-auto min-h-0 w-full max-w-120 flex-1 overflow-y-auto px-4 pt-8 pb-4">
          {children}
        </div>
        <footer className="mx-auto w-full max-w-120 shrink-0 bg-(--color-component-bottom-nav-background)">
          <BottomNav activeKey="profile" />
        </footer>
      </div>
    </main>
  );
}
