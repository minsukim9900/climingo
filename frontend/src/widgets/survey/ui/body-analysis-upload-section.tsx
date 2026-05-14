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

const bodyAnalysisInstructions = `ai가 체형을 분석해줘요!
A 포즈를 한 본인의 사진을 올려주세요
다른 인물이 보이면 분석이 부정확 할 수 있어요.
대상자만 화면에 담아주세요`;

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
    <section aria-labelledby="body-analysis-section" className="pt-2">
      <div className="flex items-center gap-4">
        <h2
          className="shrink-0 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)"
          id="body-analysis-section"
        >
          체형 분석
        </h2>
        <span className="h-0.5 flex-1 rounded-full bg-(--color-semantic-border-neutral-default)" />
      </div>
      <p className="mt-8 text-base leading-6 font-medium whitespace-pre-line text-[#5b5e66]">
        {bodyAnalysisInstructions}
      </p>
      <div className="relative mt-10 flex h-74.25 w-full items-center justify-center overflow-hidden rounded-[32px] border-2 border-dashed border-[#bdc9d7] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05)]">
        {previewUrl ? (
          <>
            <Image
              alt=""
              aria-hidden="true"
              className="scale-125 object-cover opacity-80 blur-sm"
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
            className="object-contain opacity-20"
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
            size="sm"
            type="button"
            width="full"
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
      {errorMessage ? (
        <p
          className="mt-3 text-sm leading-5 font-medium text-(--color-semantic-status-error-fg)"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
      {!errorMessage ? (
        <div className="mt-3 space-y-2">
          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-4 font-medium"
            role="status"
          >
            {isUploading ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-[15px] animate-spin text-(--color-semantic-text-neutral-secondary)"
                />
                <span className="text-(--color-semantic-text-neutral-secondary)">
                  체형 사진을 업로드하고 있습니다
                </span>
              </>
            ) : hasAnalysis ? (
              <>
                <CircleCheck
                  aria-hidden="true"
                  className="size-[15px] text-(--color-semantic-icon-status-success)"
                />
                <span className="text-(--color-semantic-icon-status-success)">
                  체형 임베딩값이 존재합니다
                </span>
              </>
            ) : isSuccess ? (
              <>
                <CircleCheck
                  aria-hidden="true"
                  className="size-[15px] text-(--color-semantic-icon-status-success)"
                />
                <span className="text-(--color-semantic-icon-status-success)">
                  체형 사진 업로드가 완료되었습니다
                </span>
              </>
            ) : (
              <>
                <CircleDashed
                  aria-hidden="true"
                  className="size-[15px] text-(--color-semantic-icon-neutral-subtle)"
                />
                <span className="text-(--color-semantic-text-neutral-secondary)">
                  체형 임베딩값이 아직 없습니다
                </span>
              </>
            )}
            {!hasAnalysis ? (
              <button
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary) transition-colors active:text-(--color-semantic-text-neutral-primary) disabled:text-(--color-semantic-text-neutral-disabled)"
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
            <p className="text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
              임베딩 생성은 잠시 후 반영될 수 있어요
            </p>
          ) : null}
          {showPendingEmbeddingMessage ? (
            <p className="text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
              아직 임베딩 생성 중입니다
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
