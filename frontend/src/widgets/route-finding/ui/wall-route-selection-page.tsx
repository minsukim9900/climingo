"use client";

import { useAtomValue } from "jotai";

import { searchResultAtom } from "@/features/route-image-upload";

import { RouteProblemGrid } from "./route-problem-grid";

interface WallRouteSelectionPageProps {
  wallId: string;
}

export function WallRouteSelectionPage({
  wallId,
}: WallRouteSelectionPageProps) {
  const searchResult = useAtomValue(searchResultAtom);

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

      <RouteProblemGrid
        problems={searchResult?.problems ?? []}
        wallId={wallId}
      />
    </div>
  );
}
