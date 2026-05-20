import { ThreeDRouteFindingList } from "./3d-route-finding-list";
import { SimilarProblemVideoList } from "./similar-problem-video-list";

interface RouteVideoListPageProps {
  problemId: number;
}

export function RouteVideoListPage({ problemId }: RouteVideoListPageProps) {
  return (
    <div className="space-y-6 pb-8">
      <header className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-[2rem] border p-5">
        <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
          BETA LIBRARY
        </p>
        <h1 className="leading-screen-title text-semantic-text-neutral-primary text-screen-title font-screen-title-strong tracking-title-tight mt-1">
          비슷한 체형의 클라이머 영상
        </h1>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-2">
          손 순서, 발 위치, 리듬을 먼저 보고 내 시도에 바로 적용해보세요.
        </p>
      </header>

      <SimilarProblemVideoList problemId={problemId} />

      <section className="space-y-2">
        <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
          BODY BETA
        </p>
        <h2 className="leading-section-title text-semantic-text-neutral-primary text-section-title-lg font-section-title-strong">
          AI 3D 루트파인딩
        </h2>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm">
          내 체형에 맞춘 아바타의 3D 동작을 확인하세요.
        </p>
      </section>

      <ThreeDRouteFindingList problemId={problemId} />
    </div>
  );
}
