import { Trash2 } from "lucide-react";

import type { AdminRoute } from "../model/types";

import { cn } from "@/shared/lib/cn";

interface AdminRouteCardProps {
  onDelete: () => void;
  route: AdminRoute;
}

export function AdminRouteCard({ onDelete, route }: AdminRouteCardProps) {
  return (
    <article className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-low flex items-center gap-3 rounded-3xl border p-3">
      <RouteThumbnail route={route} />
      <RouteSummary route={route} />
      <RouteDeleteButton onDelete={onDelete} route={route} />
    </article>
  );
}

function RouteThumbnail({ route }: { route: AdminRoute }) {
  return (
    <div
      className={cn(
        "bg-component-media-placeholder-subtle h-24 w-24 shrink-0 rounded-2xl bg-cover bg-center",
        route.thumbnailClassName,
      )}
      style={getThumbnailStyle(route.thumbnailUrl)}
    />
  );
}

function RouteSummary({ route }: { route: AdminRoute }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-center">
      <p className="text-semantic-text-neutral-primary text-body leading-body font-body-strong truncate">
        난이도 {route.level}
      </p>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-1">
        TOP 사진 {route.imageCount}장
      </p>
    </div>
  );
}

function RouteDeleteButton({
  onDelete,
  route,
}: {
  onDelete: () => void;
  route: AdminRoute;
}) {
  return (
    <button
      aria-label={`난이도 ${route.level} 루트 삭제`}
      className="text-semantic-text-neutral-secondary active:bg-component-interactive-pressed-background active:text-semantic-text-neutral-primary focus-visible:outline-semantic-border-focus flex size-11 shrink-0 items-center justify-center rounded-full outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      onClick={onDelete}
      type="button"
    >
      <Trash2 className="size-4" />
    </button>
  );
}

function getThumbnailStyle(thumbnailUrl?: string) {
  return thumbnailUrl ? { backgroundImage: `url(${thumbnailUrl})` } : undefined;
}
