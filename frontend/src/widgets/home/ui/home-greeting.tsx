"use client";

import { useQuery } from "@tanstack/react-query";

import { userQueries } from "@/entities/user";

export function HomeGreeting() {
  const { data: statistics } = useQuery(userQueries.statistics());

  return (
    <section className="space-y-1">
      <h1 className="text-2xl leading-[30px] font-medium tracking-[-0.025em] text-[#191c1d]">
        오늘도 홀드를 향해
        <br />
        힘차게 나아가볼까요?
      </h1>
      <p className="text-base leading-6 font-medium text-[#564338]">
        {statistics?.nickname}님, 새로운 완등을 응원합니다.
      </p>
    </section>
  );
}
