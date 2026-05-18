"use client";

import { useAtomValue } from "jotai";
import Image from "next/image";

import { searchResultAtom } from "@/features/route-image-upload";

import { RouteProblemGrid } from "./route-problem-grid";

interface WallRouteSelectionPageProps {
  wallId: string;
}

export function WallRouteSelectionPage({
  wallId,
}: WallRouteSelectionPageProps) {
  // TODO: GET /walls/{wallId}/problems 조회 API가 생기면 searchResultAtom 의존을 제거하고,
  // URL의 wallId로 대표 이미지와 루트 TOP 목록을 조회해야 한다.
  const searchResult = useAtomValue(searchResultAtom);
  const wallImageUrl = searchResult?.wallImageUrl;

  return (
    <div className="space-y-5 pb-8">
      <header className="space-y-1">
        <p className="text-sm font-medium text-(--color-semantic-brand-primary)">
          {"선택한 암장"}
        </p>
        <h1 className="text-(length:--text-2xl) leading-(--leading-2xl) font-medium text-(--color-semantic-text-neutral-primary)">
          TOP 홀드 선택
        </h1>
      </header>

      {wallImageUrl ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-(--color-semantic-text-neutral-secondary)">
            대표 이미지
          </h2>
          <div className="overflow-hidden rounded-3xl bg-(--color-semantic-surface-container-muted)">
            <div className="relative aspect-[3/4] w-full">
              <Image
                alt="검색된 벽 대표 이미지"
                className="object-cover"
                fill
                sizes="(max-width: 480px) 100vw, 480px"
                src={wallImageUrl}
                unoptimized
              />
            </div>
          </div>
        </section>
      ) : null}

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-(--color-semantic-text-neutral-secondary)">
          루트 TOP
        </h2>
        <RouteProblemGrid
          problems={searchResult?.problems ?? []}
          wallId={wallId}
        />
      </section>
    </div>
  );
}
