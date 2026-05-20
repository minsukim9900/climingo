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
      <h2 className="text-semantic-text-neutral-primary text-section-title leading-section-title font-section-title tracking-title-tight">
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
