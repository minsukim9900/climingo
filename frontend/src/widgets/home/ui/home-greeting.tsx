"use client";

import { useQuery } from "@tanstack/react-query";

import { userQueries } from "@/entities/user";

export function HomeGreeting() {
  const { data: statistics } = useQuery(userQueries.statistics());
  const nickname = statistics?.nickname ?? "클라이머";

  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-inverse text-semantic-text-neutral-inverse shadow-semantic-card-raised relative overflow-hidden rounded-[2rem] border p-6">
      <div className="bg-semantic-brand-primary/30 absolute -top-12 -right-10 size-36 rounded-full blur-3xl" />
      <div className="bg-semantic-brand-secondary/25 absolute -bottom-16 -left-10 size-40 rounded-full blur-3xl" />
      <div className="relative">
        <p className="text-semantic-text-neutral-inverse-subtle text-caption leading-caption font-caption tracking-metadata">
          TODAY&apos;S CRUX
        </p>
        <h1 className="text-display-sm leading-screen-title font-display-strong tracking-title-tight mt-3">
          {nickname}님,
          <br />
          오늘은 어떤 홀드를 깨볼까요?
        </h1>
        <p className="text-semantic-text-neutral-inverse-muted text-body-sm leading-body-sm mt-4 max-w-75">
          막힌 동작은 사진으로 찾고, 오른 루트는 바로 기록하세요. Climingo가
          다음 시도를 더 선명하게 만들어줄게요.
        </p>
      </div>
    </section>
  );
}
