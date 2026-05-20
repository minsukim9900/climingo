"use client";

import Image from "next/image";
import {
  CircleCheck,
  CircleDashed,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useBodyImageUpload } from "@/features/body-image-upload";
import { Button } from "@/shared/ui";

const bodyAnalysisInstructions = `추천 정확도를 높이기 위해 전신 비율을 분석해요.
양팔을 살짝 벌린 A 포즈로 혼자 나온 사진을 올려 주세요.
사진은 맞춤 추천 계산에만 사용돼요.`;

interface ProfileBodyAnalysisSectionProps {
  hasAnalysis?: boolean;
  isLoadingAnalysis?: boolean;
  isRefreshingAnalysis?: boolean;
  onRefreshAnalysis?: () => void;
}

export function ProfileBodyAnalysisSection({
  hasAnalysis,
  isLoadingAnalysis = false,
  isRefreshingAnalysis = false,
  onRefreshAnalysis,
}: ProfileBodyAnalysisSectionProps) {
  const {
    inputRef,
    pickFile,
    handleFileChange,
    previewUrl,
    isUploading,
    isSuccess,
    errorMessage,
  } = useBodyImageUpload();

  const buttonLabel = isUploading
    ? "업로드 중"
    : isSuccess
      ? "다시 선택"
      : "갤러리에서 선택";

  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default space-y-4 rounded-[2rem] border p-5">
      <div>
        <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
          BODY READINESS
        </p>
        <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-1">
          맞춤 추천 준비도
        </h2>
      </div>

      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm whitespace-pre-line">
        {bodyAnalysisInstructions}
      </p>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {isLoadingAnalysis ? (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="text-semantic-text-neutral-secondary size-4 animate-spin"
            />
            <span className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption">
              추천에 반영할 체형 분석을 확인하고 있어요
            </span>
          </>
        ) : hasAnalysis ? (
          <>
            <CircleCheck className="text-semantic-icon-status-success size-4" />
            <span className="text-semantic-icon-status-success text-caption leading-caption font-caption">
              체형 분석 준비 완료
            </span>
          </>
        ) : (
          <>
            <CircleDashed className="text-semantic-icon-neutral-subtle size-4" />
            <span className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption">
              체형 분석이 아직 없습니다
            </span>
          </>
        )}
        {!isLoadingAnalysis && (!hasAnalysis || isSuccess) ? (
          <button
            className="text-semantic-text-neutral-secondary active:text-semantic-text-neutral-primary disabled:text-semantic-text-neutral-disabled text-caption leading-caption font-caption focus-visible:outline-semantic-border-focus inline-flex min-h-11 items-center gap-1 rounded-full px-3 outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            disabled={isRefreshingAnalysis}
            onClick={onRefreshAnalysis}
            type="button"
          >
            <RefreshCw
              aria-hidden="true"
              className={
                isRefreshingAnalysis ? "size-3 animate-spin" : "size-3"
              }
            />
            상태 확인
          </button>
        ) : null}
      </div>

      <div className="border-semantic-border-neutral-default bg-semantic-surface-container-subtle shadow-semantic-control-subtle relative flex h-74 w-full items-center justify-center overflow-hidden rounded-[2rem] border-2 border-dashed">
        {previewUrl ? (
          <>
            <Image
              alt=""
              aria-hidden="true"
              className="opacity-component-body-analysis-upload-preview-background scale-125 object-cover blur-sm"
              fill
              sizes="(max-width: 480px) 100vw, 480px"
              src={previewUrl}
              unoptimized
            />
            <Image
              alt="업로드한 체형 분석 사진 미리보기"
              className="object-contain"
              fill
              sizes="(max-width: 480px) 100vw, 480px"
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
            sizes="(max-width: 480px) 100vw, 480px"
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
          className="text-semantic-status-error-fg text-body-sm leading-body-sm font-body-sm"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
      {!errorMessage && (isUploading || isSuccess) ? (
        <div
          className="text-caption leading-caption font-caption flex items-center gap-1.5"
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
          ) : (
            <>
              <CircleCheck
                aria-hidden="true"
                className="text-semantic-icon-status-success size-4"
              />
              <span className="text-semantic-icon-status-success">
                체형 사진 업로드가 완료되었습니다
              </span>
            </>
          )}
        </div>
      ) : null}
      {isSuccess && !hasAnalysis ? (
        <p className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption">
          분석 결과는 잠시 후 추천에 반영될 수 있어요
        </p>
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
