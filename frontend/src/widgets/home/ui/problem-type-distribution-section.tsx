"use client";

import { useQuery } from "@tanstack/react-query";

import { userQueries } from "@/entities/user";

import { ProblemTypeRadarChart } from "./problem-type-radar-chart";
import { ProblemTypeStatList } from "./problem-type-stat-list";
import { TrainingInsightCard } from "./training-insight-card";

export function ProblemTypeDistributionSection() {
  const { data: statistics } = useQuery(userQueries.statistics());

  return (
    <section className="space-y-4">
      <h2 className="text-lg leading-7 font-medium tracking-[-0.025em] text-[#191c1d]">
        문제 유형 분포
      </h2>

      <ProblemTypeRadarChart
        completedProblems={statistics?.completedProblems ?? {}}
      />
      <ProblemTypeStatList
        completedProblems={statistics?.completedProblems ?? {}}
      />
      {statistics && (
        <TrainingInsightCard
          strength={statistics.strength}
          focus={statistics.focus}
          aiChat={statistics.aiChat}
          shouldConnectSse={statistics.shouldConnectSse}
        />
      )}
    </section>
  );
}
