import { BottomNav } from "@/shared/ui";

import { ActivityHeatmapCard } from "./activity-heatmap-card";

export function LogbookPage() {
  return (
    <main className="flex h-dvh justify-center overflow-hidden bg-(--color-semantic-surface-container-muted)">
      <div className="flex h-full w-full max-w-172.5 flex-col overflow-hidden bg-(--color-semantic-surface-container-subtle)">
        <div className="mx-auto flex min-h-0 w-full max-w-120 flex-1 flex-col overflow-y-auto px-4 pt-8 pb-16">
          <header className="space-y-2">
            <h1 className="text-(length:--text-2xl) leading-(--leading-2xl) font-medium text-(--color-semantic-text-neutral-primary)">
              등반 일지
            </h1>
            <p className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-secondary)">
              날짜를 눌러 기록을 확인하거나 새 기록을 추가하세요.
            </p>
          </header>
          <div className="mt-8">
            <ActivityHeatmapCard />
          </div>
        </div>
        <footer className="mx-auto w-full max-w-120 shrink-0 bg-(--color-component-bottom-nav-background)">
          <BottomNav activeKey="logbook" />
        </footer>
      </div>
    </main>
  );
}
