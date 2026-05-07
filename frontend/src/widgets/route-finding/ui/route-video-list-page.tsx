import { Play } from "lucide-react";

import { cn } from "@/shared/lib/cn";

import { getRouteVideos, type RouteProblem } from "../model/route-problems";

interface RouteVideoListPageProps {
  problem: RouteProblem;
}

export function RouteVideoListPage({ problem }: RouteVideoListPageProps) {
  const videos = getRouteVideos(problem.id);

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-(--color-semantic-brand-primary)">
          {problem.gymName} · {problem.wallName}
        </p>
        <h1 className="text-(length:--text-2xl) leading-(--leading-2xl) font-medium text-(--color-semantic-text-neutral-primary)">
          {problem.title}
        </h1>
        <p className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-secondary)">
          내 체형과 비슷한 클라이머의 완등 영상을 확인하세요.
        </p>
      </header>

      <div className="space-y-4">
        {videos.map((video) => (
          <article key={video.id} className="rounded-3xl bg-white p-4">
            <div
              className={cn(
                "relative aspect-video overflow-hidden rounded-2xl",
                video.imageClassName,
              )}
            >
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-white/90 text-(--color-semantic-brand-primary)">
                  <Play className="ml-0.5 size-5 fill-current" />
                </span>
              </span>
              <span className="absolute right-3 bottom-3 rounded-full bg-black/70 px-2 py-1 text-xs font-medium text-white">
                {video.duration}
              </span>
            </div>
            <div className="mt-3 space-y-1">
              <h2 className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-primary)">
                {video.climberName}님의 완등 영상
              </h2>
              <p className="text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
                {video.note}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
