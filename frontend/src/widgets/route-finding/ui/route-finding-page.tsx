import { RouteImageUploadPanel } from "@/features/route-image-upload";
import { AppBar, BottomNav, Logo } from "@/shared/ui";

import { RecentAnalysisSection } from "./recent-analysis-section";

export function RouteFindingPage() {
  return (
    <main className="flex min-h-dvh justify-center bg-[#d9d9d9]">
      <div className="flex min-h-dvh w-full max-w-172.5 flex-col overflow-hidden bg-[#f8f9fa]">
        <AppBar
          title={<Logo height={57} preload width={90} />}
          titleAlign="center"
        />

        <div className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-10 px-4 pt-8 pb-16">
          <RouteImageUploadPanel />
          <RecentAnalysisSection />
        </div>

        <footer className="mx-auto w-full max-w-120 shrink-0 bg-white">
          <BottomNav activeKey="home" />
        </footer>
      </div>
    </main>
  );
}
