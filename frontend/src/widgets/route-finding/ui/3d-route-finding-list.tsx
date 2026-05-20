"use client";

import { useRouter } from "next/navigation";

import { useQuery } from "@tanstack/react-query";

import { problemQueries } from "@/entities/problem";

interface ThreeDRouteFindingListProps {
  problemId: number;
}

function ThreeDRouteFindingCard({ url }: { url: string }) {
  const router = useRouter();

  const openViewer = () => {
    router.push(`/route-finding/3d-viewer?url=${encodeURIComponent(url)}`);
  };

  return (
    <article
      aria-label="3D 루트파인딩 보기"
      className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-raised overflow-hidden rounded-[2rem] border"
    >
      <button
        className="focus-visible:outline-semantic-border-focus block w-full text-left outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2"
        type="button"
        onClick={openViewer}
      >
        <div className="bg-component-video-background relative aspect-video w-full overflow-hidden">
          <div className="border-semantic-border-neutral-strong bg-semantic-surface-container-inverse absolute inset-4 overflow-hidden rounded-[1.5rem] border">
            <div className="bg-semantic-border-neutral-strong absolute inset-x-8 top-6 h-px" />
            <div className="border-semantic-brand-accent absolute top-8 left-8 h-28 border-l-2 border-dashed" />
            <div className="border-semantic-brand-accent absolute top-20 left-24 h-24 border-l-2 border-dashed" />
            <div className="border-semantic-brand-accent absolute top-12 right-10 h-28 border-l-2 border-dashed" />
            <div className="bg-semantic-brand-accent shadow-component-button-raised absolute bottom-8 left-8 size-8 rounded-full" />
            <div className="bg-semantic-surface-container-default absolute bottom-16 left-28 size-7 rounded-full" />
            <div className="bg-semantic-brand-primary absolute top-16 right-16 size-7 rounded-full" />
            <div className="border-semantic-border-neutral-strong absolute top-8 left-6 rounded-full border px-3 py-1">
              <span className="text-semantic-text-neutral-inverse-subtle text-caption leading-caption font-caption tracking-metadata">
                3D ROUTE
              </span>
            </div>
          </div>
          <div className="bg-semantic-surface-scrim-subtle absolute inset-0 flex items-center justify-center">
            <div className="bg-component-icon-on-inverse-muted-background flex size-12 items-center justify-center rounded-full backdrop-blur-sm">
              <svg
                aria-hidden="true"
                className="text-semantic-text-neutral-inverse size-5 translate-x-px"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="space-y-1 p-4">
          <h2 className="text-semantic-text-neutral-primary text-body leading-body font-body">
            체형 맞춤 3D beta
          </h2>
          <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm">
            내 체형에 맞춘 아바타의 3D 동작을 확인해보세요.
          </p>
        </div>
      </button>
    </article>
  );
}

export function ThreeDRouteFindingList({
  problemId,
}: ThreeDRouteFindingListProps) {
  const { data, isPending } = useQuery(problemQueries.similarVideos(problemId));
  const aiProblemUrl = data?.aiProblemUrl ?? null;

  if (isPending) {
    return (
      <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-3xl border p-6 text-center">
        <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
          3D 루트파인딩을 불러오는 중입니다.
        </p>
      </section>
    );
  }

  if (!aiProblemUrl) {
    return (
      <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-3xl border p-6 text-center">
        <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
          아직 생성된 3D 루트파인딩이 없습니다.
        </p>
      </section>
    );
  }

  return <ThreeDRouteFindingCard url={aiProblemUrl} />;
}
