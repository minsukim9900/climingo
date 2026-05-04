import { RouteImageUploadPanel } from "@/features/route-image-upload";
import { BottomNav } from "@/shared/ui";

import { RecentAnalysisSection } from "./recent-analysis-section";

export function RouteFindingPage() {
  return (
    <main className="flex h-dvh justify-center overflow-hidden bg-(--color-semantic-surface-container-muted)">
      <div className="flex h-full w-full max-w-172.5 flex-col overflow-hidden bg-(--color-semantic-surface-container-subtle)">
        <div className="mx-auto flex min-h-0 w-full max-w-120 flex-1 flex-col gap-10 overflow-y-auto px-4 pt-8 pb-16">
          <header className="space-y-2">
            <h1 className="text-(length:--text-2xl) leading-(--leading-2xl) font-medium text-(--color-semantic-text-neutral-primary)">
              루트 파인딩
            </h1>
            <p className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-secondary)">
              벽 사진을 올리고 풀고 싶은 문제를 찾아보세요.
            </p>
          </header>
          <RouteImageUploadPanel />
          <RecentAnalysisSection />
        </div>

        <footer className="mx-auto w-full max-w-120 shrink-0 bg-(--color-component-bottom-nav-background)">
          <BottomNav activeKey="home" />
        </footer>
      </div>
    </main>
  );
}
