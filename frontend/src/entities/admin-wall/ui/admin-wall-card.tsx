import type { AdminWall } from "../model/types";

import { cn } from "@/shared/lib/cn";

interface AdminWallCardProps {
  wall: AdminWall;
}

export function AdminWallCard({ wall }: AdminWallCardProps) {
  return (
    <article className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default overflow-hidden rounded-[2rem] border">
      <WallThumbnail wall={wall} />
    </article>
  );
}

function WallThumbnail({ wall }: { wall: AdminWall }) {
  return (
    <div
      className={cn(
        "bg-component-wall-image-placeholder relative h-56 overflow-hidden bg-cover bg-center",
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
    <div className="absolute inset-x-0 bottom-0 h-28 [background-image:var(--background-image-component-admin-wall-card-overlay)]" />
  );
}

function WallThumbnailCaption({ wall }: { wall: AdminWall }) {
  const hasCounts =
    wall.imageCount !== undefined && wall.routeCount !== undefined;

  return (
    <div className="text-semantic-text-neutral-inverse absolute inset-x-0 bottom-0 p-4">
      <p className="text-card-title leading-card-title font-card-title-strong drop-shadow-sm">
        벽 ID {wall.id}
      </p>
      {hasCounts ? (
        <p className="text-semantic-text-neutral-inverse-secondary text-body-sm leading-body-sm mt-1">
          벽 사진 {wall.imageCount}장 · 루트 {wall.routeCount}개
        </p>
      ) : (
        <p className="text-semantic-text-neutral-inverse-secondary text-body-sm leading-body-sm mt-1">
          대표 이미지 등록됨
        </p>
      )}
    </div>
  );
}

function getThumbnailStyle(thumbnailUrl?: string) {
  return thumbnailUrl ? { backgroundImage: `url(${thumbnailUrl})` } : undefined;
}
