"use client";

import { useRouter } from "next/navigation";

import { cn } from "@/shared/lib/cn";

import { saveRouteAnalysis } from "../lib/recent-route-analyses-storage";
import {
  createRouteAnalysis,
  type RouteProblem,
  type RouteProblemGroup,
} from "../model/route-problems";

interface RouteProblemGridProps {
  groups: RouteProblemGroup[];
}

function RouteProblemCard({ problem }: { problem: RouteProblem }) {
  const router = useRouter();

  const openRouteVideos = () => {
    saveRouteAnalysis(createRouteAnalysis(problem));
    router.replace(`/route-finding/videos/${problem.id}`);
  };

  return (
    <button
      aria-label={`${problem.grade} ${problem.title} 선택`}
      className="block"
      onClick={openRouteVideos}
      type="button"
    >
      <div
        className={cn(
          "relative aspect-square overflow-hidden",
          problem.imageClassName,
        )}
      >
        <span className="absolute top-2 right-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-(--color-semantic-brand-primary)">
          {problem.grade}
        </span>
      </div>
    </button>
  );
}

export function RouteProblemGrid({ groups }: RouteProblemGridProps) {
  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <section key={group.grade} className="space-y-3">
          <h2 className="text-lg leading-7 font-medium text-(--color-semantic-text-neutral-primary)">
            {group.grade}
          </h2>
          <div className="grid grid-cols-3 bg-white">
            {group.problems.map((problem) => (
              <RouteProblemCard key={problem.id} problem={problem} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
