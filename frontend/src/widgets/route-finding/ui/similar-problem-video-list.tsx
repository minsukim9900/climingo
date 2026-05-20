"use client";

import { isAxiosError } from "axios";
import { useQuery } from "@tanstack/react-query";

import { problemQueries, type SimilarProblemVideo } from "@/entities/problem";
import { backendErrorCodes, type BackendResponse } from "@/shared/api";
import { MutedVideoPlayer } from "@/shared/ui";

interface SimilarProblemVideoListProps {
  problemId: number;
}

const defaultSimilarProblemVideoErrorMessage = "완등 영상을 불러오지 못했어요.";

function getSimilarProblemVideoErrorMessage(error: unknown) {
  if (!isAxiosError<BackendResponse>(error)) {
    return defaultSimilarProblemVideoErrorMessage;
  }

  const errorCode = error.response?.data.errorCode;

  if (errorCode === backendErrorCodes.BODY_EMBEDDING_NOT_FOUND) {
    return "체형 분석 정보를 먼저 등록해 주세요.";
  }

  if (errorCode === backendErrorCodes.PROBLEM_NOT_FOUND) {
    return "선택한 문제를 찾을 수 없습니다.";
  }

  return defaultSimilarProblemVideoErrorMessage;
}

function SimilarProblemVideoStatus({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-3xl border p-6 text-center">
      <p className="text-semantic-text-neutral-secondary text-body leading-body font-body">
        {children}
      </p>
    </section>
  );
}

function SimilarProblemVideoCard({ video }: { video: SimilarProblemVideo }) {
  const videoLabel = `${video.nickname}님의 완등 영상`;

  return (
    <article
      aria-label={videoLabel}
      className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-raised overflow-hidden rounded-[2rem] border"
    >
      <MutedVideoPlayer
        aria-label={videoLabel}
        className="bg-component-media-placeholder"
        controlsLabel={`${videoLabel} 재생 제어`}
        src={video.videoUrl}
      />
      <div className="space-y-1 p-4">
        <h2 className="text-semantic-text-neutral-primary text-body leading-body font-body">
          {videoLabel}
        </h2>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm">
          비슷한 체형의 클라이머가 해결한 손 순서와 리듬을 확인해보세요.
        </p>
      </div>
    </article>
  );
}

export function SimilarProblemVideoList({
  problemId,
}: SimilarProblemVideoListProps) {
  const { data, error, isError, isPending } = useQuery(
    problemQueries.similarVideos(problemId),
  );

  const videos = data?.videos ?? [];

  if (isPending) {
    return (
      <SimilarProblemVideoStatus>
        완등 영상을 불러오는 중입니다.
      </SimilarProblemVideoStatus>
    );
  }

  if (isError) {
    return (
      <SimilarProblemVideoStatus>
        {getSimilarProblemVideoErrorMessage(error)}
      </SimilarProblemVideoStatus>
    );
  }

  if (videos.length === 0) {
    return (
      <SimilarProblemVideoStatus>
        아직 참고할 수 있는 완등 영상이 없습니다.
      </SimilarProblemVideoStatus>
    );
  }

  return (
    <div className="space-y-4">
      {videos.map((video) => (
        <SimilarProblemVideoCard key={video.userProblemId} video={video} />
      ))}
    </div>
  );
}
