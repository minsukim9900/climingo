"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import type { ProblemResult } from "@/features/route-image-upload";

interface RouteProblemGridProps {
  problems: ProblemResult[];
}

function RouteProblemCard({ problem }: { problem: ProblemResult }) {
  const router = useRouter();

  const openRouteVideos = () => {
    router.replace(`/route-finding/videos/${problem.problemId}`);
  };

  return (
    <button
      aria-label={`문제 ${problem.problemId} 선택`}
      className="block"
      onClick={openRouteVideos}
      type="button"
    >
      <div className="relative aspect-square overflow-hidden">
        <Image
          alt={`문제 ${problem.problemId} TOP 홀드`}
          className="object-cover"
          fill
          sizes="(max-width: 480px) 33vw, 160px"
          src={problem.topImageUrl}
          unoptimized
        />
      </div>
    </button>
  );
}

export function RouteProblemGrid({ problems }: RouteProblemGridProps) {
  return (
    <div className="grid grid-cols-3 bg-white">
      {problems.map((problem) => (
        <RouteProblemCard key={problem.problemId} problem={problem} />
      ))}
    </div>
  );
}
