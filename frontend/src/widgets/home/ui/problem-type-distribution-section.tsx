"use client";

import { useQuery } from "@tanstack/react-query";

import { userQueries } from "@/entities/user";

import { ProblemTypeRadarChart } from "./problem-type-radar-chart";
import { ProblemTypeStatList } from "./problem-type-stat-list";
import { TrainingInsightCard } from "./training-insight-card";

export function ProblemTypeDistributionSection() {
  const { data: statistics } = useQuery(userQueries.statistics());

  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default space-y-5 rounded-[2rem] border p-5">
      <div>
        <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
          COACHING MAP
        </p>
        <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong tracking-title-tight mt-1">
          이번 달 움직임 지도
        </h2>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-1">
          자주 완등한 문제 유형과 다음에 보완할 움직임을 함께 봅니다.
        </p>
      </div>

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
