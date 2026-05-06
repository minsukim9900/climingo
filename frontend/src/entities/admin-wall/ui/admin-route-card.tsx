import { Trash2 } from "lucide-react";

import type { AdminRoute } from "../model/types";

import { cn } from "@/shared/lib/cn";

interface AdminRouteCardProps {
  onDelete: () => void;
  route: AdminRoute;
}

export function AdminRouteCard({ onDelete, route }: AdminRouteCardProps) {
  return (
    <article className="flex items-center gap-3 rounded-3xl bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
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
        난이도 {route.level}
      </p>
      <p className="mt-1 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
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
      className="flex size-10 shrink-0 items-center justify-center rounded-full text-(--color-semantic-text-neutral-secondary) transition-colors active:bg-(--color-primitive-gray-100) active:text-(--color-semantic-text-neutral-primary)"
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
