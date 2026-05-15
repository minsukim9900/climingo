"use client";

import { isAxiosError } from "axios";
import { useQuery } from "@tanstack/react-query";

import { problemQueries, type SimilarProblemVideo } from "@/entities/problem";
import { backendErrorCodes, type BackendResponse } from "@/shared/api";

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
    <section className="rounded-3xl bg-white p-6 text-center shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
      <p className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-secondary)">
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
      className="overflow-hidden rounded-3xl bg-white shadow-[0_12px_32px_rgba(0,0,0,0.08)]"
    >
      <div className="relative aspect-video overflow-hidden bg-(--color-primitive-gray-200)">
        <video
          aria-label={videoLabel}
          className="h-full w-full object-cover"
          controls
          playsInline
          preload="metadata"
          src={video.videoUrl}
        />
      </div>
      <div className="space-y-1 p-4">
        <h2 className="text-base leading-6 font-medium text-(--color-semantic-text-neutral-primary)">
          {videoLabel}
        </h2>
        <p className="text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
          나와 비슷한 체형의 클라이머가 해결한 흐름을 확인해보세요.
        </p>
      </div>
    </article>
  );
}

export function SimilarProblemVideoList({
  problemId,
}: SimilarProblemVideoListProps) {
  const {
    data: videos = [],
    error,
    isError,
    isPending,
  } = useQuery(problemQueries.similarVideos(problemId));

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
