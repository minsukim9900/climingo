"use client";

import { useAtomValue } from "jotai";
import Image from "next/image";
import Link from "next/link";

import { searchResultAtom } from "@/features/route-image-upload";
import { Button, EmptyState } from "@/shared/ui";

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
  const problems = searchResult?.problems ?? [];

  return (
    <div className="space-y-6 pb-8">
      <header className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-[2rem] border p-5">
        <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
          TOP CANDIDATES
        </p>
        <h1 className="leading-screen-title text-semantic-text-neutral-primary text-screen-title font-screen-title-strong mt-1">
          공략할 TOP을 고르세요
        </h1>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-2">
          가장 막혔던 홀드를 선택하면 비슷한 체형의 완등 영상으로 이어집니다.
        </p>
      </header>

      {wallImageUrl ? (
        <section className="space-y-3">
          <h2 className="text-semantic-text-neutral-primary text-section-title leading-section-title font-section-title-strong">
            분석한 벽
          </h2>
          <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-muted shadow-semantic-card-default overflow-hidden rounded-[2rem] border">
            <div className="relative aspect-3/4 w-full">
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
        <h2 className="text-semantic-text-neutral-primary text-section-title leading-section-title font-section-title-strong">
          루트 TOP
        </h2>
        {problems.length > 0 ? (
          <RouteProblemGrid problems={problems} wallId={wallId} />
        ) : (
          <EmptyState
            action={
              <Button asChild variant="secondary">
                <Link href="/route-finding">벽 사진 다시 올리기</Link>
              </Button>
            }
            title="분석된 TOP이 없습니다"
            description="벽 사진 분석 결과가 만료됐거나 아직 준비되지 않았어요. 다시 촬영하면 TOP 후보를 찾을 수 있습니다."
          />
        )}
      </section>
    </div>
  );
}
