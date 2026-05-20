"use client";

import Image from "next/image";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CircleCheck,
  CircleDashed,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { hasBodyEmbedding, userQueries } from "@/entities/user";
import { useBodyImageUpload } from "@/features/body-image-upload";
import { Button } from "@/shared/ui";

const bodyAnalysisInstructions = `선택 사항이에요. 사진 없이도 온보딩을 완료할 수 있어요.
추천 정확도를 높이기 위해 전신 비율을 분석해요.
양팔을 살짝 벌린 A 포즈로 혼자 나온 사진을 올려 주세요.
사진은 맞춤 추천 계산에만 사용돼요.`;

export function BodyAnalysisUploadSection() {
  const [hasCheckedAnalysisStatus, setHasCheckedAnalysisStatus] =
    useState(false);
  const {
    data: user,
    isFetching: isUserFetching,
    isLoading: isUserLoading,
    refetch: refetchUser,
  } = useQuery(userQueries.me());
  const {
    inputRef,
    pickFile,
    handleFileChange,
    previewUrl,
    isUploading,
    isSuccess,
    errorMessage,
  } = useBodyImageUpload();
  const hasAnalysis = hasBodyEmbedding(user?.bodyEmbedding);
  const isCheckingAnalysis = isUserFetching && !isUserLoading;
  const showPendingEmbeddingMessage =
    hasCheckedAnalysisStatus && !hasAnalysis && !isCheckingAnalysis;

  const handleRefreshAnalysis = async () => {
    setHasCheckedAnalysisStatus(true);
    await refetchUser();
  };

  const buttonLabel = isUploading
    ? "업로드 중"
    : isSuccess
      ? "다시 선택"
      : "갤러리에서 선택";

  return (
    <section aria-labelledby="body-analysis-section">
      <div className="flex items-center gap-4">
        <div className="flex shrink-0 items-center gap-2">
          <h2
            className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong"
            id="body-analysis-section"
          >
            4. 체형 분석
          </h2>
          <span className="border-semantic-border-neutral-default bg-semantic-surface-container-subtle text-semantic-text-neutral-secondary text-caption leading-caption font-caption rounded-full border px-2.5 py-1">
            선택
          </span>
        </div>
        <span className="bg-semantic-border-neutral-default h-0.5 flex-1 rounded-full" />
      </div>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-4 whitespace-pre-line">
        {bodyAnalysisInstructions}
      </p>
      <div className="border-component-body-analysis-upload-border bg-semantic-surface-container-subtle shadow-component-body-analysis-upload relative mt-6 flex h-74 w-full items-center justify-center overflow-hidden rounded-[2rem] border-2 border-dashed">
        {previewUrl ? (
          <>
            <Image
              alt=""
              aria-hidden="true"
              className="opacity-component-body-analysis-upload-preview-background scale-125 object-cover blur-sm"
              fill
              sizes="(max-width: 390px) 100vw, 390px"
              src={previewUrl}
              unoptimized
            />
            <Image
              alt="업로드한 체형 분석 사진 미리보기"
              className="object-contain"
              fill
              sizes="(max-width: 390px) 100vw, 390px"
              src={previewUrl}
              unoptimized
            />
          </>
        ) : (
          <Image
            alt=""
            aria-hidden="true"
            className="opacity-component-body-analysis-upload-placeholder object-contain"
            fill
            sizes="(max-width: 390px) 100vw, 390px"
            src="/body-analysis-fallback.png"
          />
        )}
        <div className="relative z-10 flex w-full max-w-44 flex-col gap-3.5 px-2">
          <Button
            disabled={isUploading}
            onClick={pickFile}
            raised
            shape="pill"
            size="md"
            type="button"
            width="full"
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
      {errorMessage ? (
        <p
          className="text-semantic-status-error-fg text-body-sm leading-body-sm font-body-sm mt-3"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
      {!errorMessage ? (
        <div className="mt-3 space-y-2">
          <div
            className="text-caption leading-caption font-caption flex flex-wrap items-center gap-x-3 gap-y-1"
            role="status"
          >
            {isUploading ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="text-semantic-text-neutral-secondary size-4 animate-spin"
                />
                <span className="text-semantic-text-neutral-secondary">
                  체형 사진을 업로드하고 있습니다
                </span>
              </>
            ) : hasAnalysis ? (
              <>
                <CircleCheck
                  aria-hidden="true"
                  className="text-semantic-icon-status-success size-4"
                />
                <span className="text-semantic-icon-status-success">
                  체형 분석 준비 완료
                </span>
              </>
            ) : isSuccess ? (
              <>
                <CircleCheck
                  aria-hidden="true"
                  className="text-semantic-icon-status-success size-4"
                />
                <span className="text-semantic-icon-status-success">
                  체형 사진 업로드가 완료되었습니다
                </span>
              </>
            ) : (
              <>
                <CircleDashed
                  aria-hidden="true"
                  className="text-semantic-icon-neutral-subtle size-4"
                />
                <span className="text-semantic-text-neutral-secondary">
                  체형 분석이 아직 없습니다
                </span>
              </>
            )}
            {!hasAnalysis ? (
              <button
                className="text-semantic-text-neutral-secondary active:text-semantic-text-neutral-primary disabled:text-semantic-text-neutral-disabled text-caption leading-caption font-caption focus-visible:outline-semantic-border-focus inline-flex min-h-11 items-center gap-1 rounded-full px-3 outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                disabled={isCheckingAnalysis}
                onClick={() => void handleRefreshAnalysis()}
                type="button"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={
                    isCheckingAnalysis ? "size-3 animate-spin" : "size-3"
                  }
                />
                상태 확인
              </button>
            ) : null}
          </div>

          {isSuccess && !hasAnalysis ? (
            <p className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption">
              분석 결과는 잠시 후 추천에 반영될 수 있어요
            </p>
          ) : null}
          {showPendingEmbeddingMessage ? (
            <p className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption">
              아직 분석 결과를 추천에 반영하는 중입니다
            </p>
          ) : null}
        </div>
      ) : null}
      <input
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={handleFileChange}
        ref={inputRef}
        type="file"
      />
    </section>
  );
}
