import type { AdminWall } from "../model/types";

import { cn } from "@/shared/lib/cn";

interface AdminWallCardProps {
  wall: AdminWall;
}

export function AdminWallCard({ wall }: AdminWallCardProps) {
  return (
    <article className="overflow-hidden rounded-[28px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
      <WallThumbnail wall={wall} />
    </article>
  );
}

function WallThumbnail({ wall }: { wall: AdminWall }) {
  return (
    <div
      className={cn(
        "relative h-56 overflow-hidden bg-[#d8dce2] bg-cover bg-center",
        wall.thumbnailClassName,
      )}
      style={getThumbnailStyle(wall.thumbnailUrl)}
    >
      <WallThumbnailOverlay />
      <WallThumbnailCaption wall={wall} />
    </div>
  );
}

function WallThumbnailOverlay() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/35 to-transparent" />
  );
}

function WallThumbnailCaption({ wall }: { wall: AdminWall }) {
  return (
    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
      <p className="text-lg leading-6 font-semibold drop-shadow-sm">
        {wall.gymName}
      </p>
      <p className="mt-1 text-sm leading-5 text-white/85">
        벽 사진 {wall.imageCount}장 · 루트 {wall.routeCount}개
      </p>
    </div>
  );
}

function getThumbnailStyle(thumbnailUrl?: string) {
  return thumbnailUrl ? { backgroundImage: `url(${thumbnailUrl})` } : undefined;
}
