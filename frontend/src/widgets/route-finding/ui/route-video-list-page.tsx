import { ThreeDRouteFindingList } from "./3d-route-finding-list";
import { SimilarProblemVideoList } from "./similar-problem-video-list";

interface RouteVideoListPageProps {
  problemId: number;
}

export function RouteVideoListPage({ problemId }: RouteVideoListPageProps) {
  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2">
        <p className="text-semantic-brand-primary text-body-sm font-body-sm">
          완등 영상
        </p>
        <h1 className="leading-screen-title text-semantic-text-neutral-primary text-screen-title font-screen-title">
          비슷한 체형의 클라이머 영상
        </h1>
        <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
          내 체형과 비슷한 클라이머의 완등 영상을 확인하세요.
        </p>
      </header>

      <SimilarProblemVideoList problemId={problemId} />

      <h1 className="leading-screen-title text-semantic-text-neutral-primary text-screen-title font-screen-title">
        AI 생성 3D 루트파인딩
      </h1>
      <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
        내 체형에 맞춘 아바타의 3D 루트 파인딩을 확인하세요.
      </p>

      <ThreeDRouteFindingList problemId={problemId} />
    </div>
  );
}
