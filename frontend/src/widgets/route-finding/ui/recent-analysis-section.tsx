import { RouteAnalysisCard } from "@/entities/route-analysis";

import { recentRouteAnalyses } from "../model/analysis-history";

export function RecentAnalysisSection() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xl leading-7 font-medium text-[#212529]">
          최근 분석 기록
        </h2>
      </div>
      <div
        aria-label="최근 분석 기록 목록"
        className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
      >
        {recentRouteAnalyses.map((analysis) => (
          <RouteAnalysisCard key={analysis.title} analysis={analysis} />
        ))}
      </div>
    </section>
  );
}
