"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Trophy, type LucideIcon } from "lucide-react";

import { userQueries } from "@/entities/user";

interface ClimbingSummary {
  icon: LucideIcon;
  label: string;
  unit: string;
  value: number;
}

function ClimbingSummaryCard({ summary }: { summary: ClimbingSummary }) {
  const SummaryIcon = summary.icon;

  return (
    <article className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-subtle flex min-h-34 flex-col justify-between rounded-3xl border p-5">
      <span className="bg-semantic-surface-brand-muted text-semantic-brand-primary flex size-11 items-center justify-center rounded-2xl">
        <SummaryIcon className="size-5" />
      </span>
      <p className="text-semantic-text-neutral-tertiary text-micro-label leading-micro-label font-micro-label-strong tracking-stat-label mt-5">
        {summary.label}
      </p>
      <p className="text-semantic-text-neutral-primary mt-1 flex items-end gap-0.5">
        <strong className="text-screen-title leading-stat-value font-screen-title-bold">
          {summary.value}
        </strong>
        <span className="text-semantic-text-neutral-tertiary text-caption leading-caption">
          {summary.unit}
        </span>
      </p>
    </article>
  );
}

export function ClimbingSummarySection() {
  const { data: statistics } = useQuery(userQueries.statistics());

  const climbingSummaries: ClimbingSummary[] = [
    {
      icon: CalendarDays,
      label: "이번 달 운동일",
      unit: "일",
      value: statistics?.monthlyCount ?? 0,
    },
    {
      icon: Trophy,
      label: "총 완등",
      unit: "회",
      value: statistics?.totalCount ?? 0,
    },
  ];

  return (
    <section aria-label="등반 요약" className="grid grid-cols-2 gap-3">
      {climbingSummaries.map((summary) => (
        <ClimbingSummaryCard key={summary.label} summary={summary} />
      ))}
    </section>
  );
}
