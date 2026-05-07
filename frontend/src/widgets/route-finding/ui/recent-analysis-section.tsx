"use client";

import { useSyncExternalStore } from "react";

import type { RouteAnalysis } from "@/entities/route-analysis";
import { RouteAnalysisCard } from "@/entities/route-analysis";

import {
  readStoredRouteAnalyses,
  subscribeRouteAnalyses,
} from "../lib/recent-route-analyses-storage";
import { recentRouteAnalyses } from "../model/analysis-history";

function mergeRecentRouteAnalyses(storedAnalyses: RouteAnalysis[]) {
  const storedHrefs = new Set(storedAnalyses.map((analysis) => analysis.href));

  return [
    ...storedAnalyses,
    ...recentRouteAnalyses.filter((analysis) => !storedHrefs.has(analysis.href)),
  ];
}

let cachedStoredAnalyses: RouteAnalysis[] | null = null;
let cachedMergedAnalyses = recentRouteAnalyses;

function getRecentRouteAnalysesSnapshot() {
  const storedAnalyses = readStoredRouteAnalyses();

  if (storedAnalyses === cachedStoredAnalyses) {
    return cachedMergedAnalyses;
  }

  cachedStoredAnalyses = storedAnalyses;
  cachedMergedAnalyses = mergeRecentRouteAnalyses(storedAnalyses);

  return cachedMergedAnalyses;
}

function getServerRecentRouteAnalysesSnapshot() {
  return recentRouteAnalyses;
}

export function RecentAnalysisSection() {
  const analyses = useSyncExternalStore(
    subscribeRouteAnalyses,
    getRecentRouteAnalysesSnapshot,
    getServerRecentRouteAnalysesSnapshot,
  );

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
        {analyses.map((analysis) => (
          <RouteAnalysisCard key={analysis.href} analysis={analysis} />
        ))}
      </div>
    </section>
  );
}
