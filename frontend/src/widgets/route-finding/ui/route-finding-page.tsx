import { RouteImageUploadPanel } from "@/features/route-image-upload";

import { RecentAnalysisSection } from "./recent-analysis-section";

function RouteFindingIntro() {
  return (
    <p className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-secondary)">
      암장과 벽 사진을 입력하면 비슷한 체형의 클라이머가 완등한 영상을 찾아드려요.
    </p>
  );
}

export function RouteFindingPage() {
  return (
    <div className="flex flex-col gap-6">
      <RouteFindingIntro />
      <RouteImageUploadPanel />
      <RecentAnalysisSection />
    </div>
  );
}
