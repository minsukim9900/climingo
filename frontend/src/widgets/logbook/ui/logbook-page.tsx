import { BottomNav } from "@/shared/ui";

import { ActivityHeatmapCard } from "./activity-heatmap-card";

export function LogbookPage() {
  return (
    <main className="flex min-h-dvh justify-center bg-[var(--color-semantic-surface-canvas)]">
      <div className="flex min-h-dvh w-full max-w-172.5 flex-col overflow-hidden bg-[var(--color-semantic-surface-canvas)]">
        <div className="mx-auto flex w-full max-w-120 flex-1 flex-col px-3 pt-[clamp(32px,10vw,42px)] pb-16 min-[360px]:px-4">
          <h1 className="text-[clamp(32px,9.2vw,36px)] leading-[1.2] font-medium text-[var(--color-primitive-black)]">
            등반 일지
          </h1>
          <div className="mt-5">
            <ActivityHeatmapCard />
          </div>
        </div>
        <footer className="mx-auto w-full max-w-120 shrink-0 bg-[var(--color-semantic-surface-canvas)]">
          <BottomNav activeKey="logbook" />
        </footer>
      </div>
    </main>
  );
}
