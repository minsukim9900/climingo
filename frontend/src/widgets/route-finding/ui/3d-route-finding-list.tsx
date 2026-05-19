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
      className="bg-semantic-surface-container-default shadow-semantic-card-raised overflow-hidden rounded-3xl"
    >
      <button
        className="block w-full text-left"
        type="button"
        onClick={openViewer}
      >
        {/* 썸네일 영역: 실제 HTML을 축소 렌더링 */}
        <div className="bg-component-video-background relative aspect-video w-full overflow-hidden">
          <iframe
            src={`/api/3d-proxy?url=${encodeURIComponent(url)}`}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "500%",
              height: "500%",
              transform: "scale(0.2)",
              transformOrigin: "top left",
              pointerEvents: "none",
              border: "none",
            }}
            tabIndex={-1}
            title="3D 루트파인딩 미리보기"
          />
          {/* 클릭 유도 오버레이 */}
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

        {/* 텍스트 영역 */}
        <div className="space-y-1 p-4">
          <h2 className="text-semantic-text-neutral-primary text-body leading-body font-body">
            AI 생성 3D 루트파인딩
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
      <section className="bg-semantic-surface-container-default shadow-semantic-card-default rounded-3xl p-6 text-center">
        <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
          3D 루트파인딩을 불러오는 중입니다.
        </p>
      </section>
    );
  }

  if (!aiProblemUrl) {
    return (
      <section className="bg-semantic-surface-container-default shadow-semantic-card-default rounded-3xl p-6 text-center">
        <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
          아직 생성된 3D 루트파인딩이 없습니다.
        </p>
      </section>
    );
  }

  return <ThreeDRouteFindingCard url={aiProblemUrl} />;
}
