"use client";

import { useSyncExternalStore } from "react";

import type { RouteAnalysis } from "@/entities/route-analysis";
import { RouteAnalysisCard } from "@/entities/route-analysis";

import {
  readStoredRouteAnalyses,
  subscribeRouteAnalyses,
} from "../lib/recent-route-analyses-storage";

const emptyRecentRouteAnalyses: RouteAnalysis[] = [];

function getServerRecentRouteAnalysesSnapshot() {
  return emptyRecentRouteAnalyses;
}

export function RecentAnalysisSection() {
  const analyses = useSyncExternalStore(
    subscribeRouteAnalyses,
    readStoredRouteAnalyses,
    getServerRecentRouteAnalysesSnapshot,
  );

  if (analyses.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title">
          최근 분석 기록
        </h2>
      </div>
      <div
        aria-label="최근 분석 기록 목록"
        className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
      >
        {analyses.map((analysis) => (
          <RouteAnalysisCard key={analysis.href} analysis={analysis} />
        ))}
      </div>
    </section>
  );
}
