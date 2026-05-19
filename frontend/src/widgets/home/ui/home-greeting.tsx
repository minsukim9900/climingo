"use client";

import { useQuery } from "@tanstack/react-query";

import { userQueries } from "@/entities/user";

export function HomeGreeting() {
  const { data: statistics } = useQuery(userQueries.statistics());

  return (
    <section className="space-y-1">
      <h1 className="text-semantic-text-neutral-primary text-screen-title leading-hero-title-compact font-screen-title tracking-title-tight">
        오늘도 홀드를 향해
        <br />
        힘차게 나아가볼까요?
      </h1>
      <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
        {statistics?.nickname}님, 새로운 완등을 응원합니다.
      </p>
    </section>
  );
}
