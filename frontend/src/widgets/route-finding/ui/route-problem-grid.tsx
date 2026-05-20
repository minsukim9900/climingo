"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import type { ProblemResult } from "@/features/route-image-upload";

interface RouteProblemGridProps {
  problems: ProblemResult[];
  wallId: string;
}

function RouteProblemCard({
  problem,
  wallId,
}: {
  problem: ProblemResult;
  wallId: string;
}) {
  const router = useRouter();

  const openRouteVideos = () => {
    router.push(
      `/route-finding/videos/${problem.problemId}?wallId=${encodeURIComponent(wallId)}`,
    );
  };

  return (
    <button
      aria-label={`문제 ${problem.problemId} 선택`}
      className="block"
      onClick={openRouteVideos}
      type="button"
    >
      <div className="relative aspect-4/3 overflow-hidden">
        <Image
          alt={`문제 ${problem.problemId} TOP 홀드`}
          className="bg-semantic-surface-container-subtle object-contain"
          fill
          sizes="(max-width: 480px) 33vw, 160px"
          src={problem.topImageUrl}
          unoptimized
        />
      </div>
    </button>
  );
}

export function RouteProblemGrid({ problems, wallId }: RouteProblemGridProps) {
  return (
    <div className="bg-semantic-surface-container-default grid grid-cols-3 gap-2.5">
      {problems.map((problem) => (
        <RouteProblemCard
          key={problem.problemId}
          problem={problem}
          wallId={wallId}
        />
      ))}
    </div>
  );
}
