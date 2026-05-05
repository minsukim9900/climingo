import type { AdminRoute } from "../model/types";

import { cn } from "@/shared/lib/cn";

interface AdminRouteCardProps {
  route: AdminRoute;
}

export function AdminRouteCard({ route }: AdminRouteCardProps) {
  return (
    <article className="flex gap-3 rounded-3xl bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
      <RouteThumbnail route={route} />
      <RouteSummary route={route} />
    </article>
  );
}

function RouteThumbnail({ route }: { route: AdminRoute }) {
  return (
    <div
      className={cn(
        "h-24 w-24 shrink-0 rounded-2xl bg-[#e2e6eb] bg-cover bg-center",
        route.thumbnailClassName,
      )}
      style={getThumbnailStyle(route.thumbnailUrl)}
    />
  );
}

function RouteSummary({ route }: { route: AdminRoute }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-center">
      <p className="truncate text-base leading-6 font-semibold text-(--color-semantic-text-neutral-primary)">
        {route.name}
      </p>
      <p className="mt-1 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
        난이도 {route.level} · TOP 사진 {route.imageCount}장
      </p>
    </div>
  );
}

function getThumbnailStyle(thumbnailUrl?: string) {
  return thumbnailUrl ? { backgroundImage: `url(${thumbnailUrl})` } : undefined;
}
