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

const bodyAnalysisInstructions = `ai가 체형을 분석해줘요!
A 포즈를 한 본인의 사진을 올려주세요
다른 인물이 보이면 분석이 부정확 할 수 있어요.
대상자만 화면에 담아주세요`;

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
    <section className="space-y-3">
      <h2 className="text-lg leading-7 font-medium text-(--color-semantic-text-neutral-primary)">
        체형 분석 다시하기
      </h2>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {isLoadingAnalysis ? (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="size-[15px] animate-spin text-(--color-semantic-text-neutral-secondary)"
            />
            <span className="text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
              체형 임베딩값을 확인하고 있습니다
            </span>
          </>
        ) : hasAnalysis ? (
          <>
            <CircleCheck className="size-[15px] text-(--color-semantic-icon-status-success)" />
            <span className="text-xs leading-4 font-medium text-(--color-semantic-icon-status-success)">
              체형 임베딩값이 존재합니다
            </span>
          </>
        ) : (
          <>
            <CircleDashed className="size-[15px] text-(--color-semantic-icon-neutral-subtle)" />
            <span className="text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
              체형 임베딩값이 아직 없습니다
            </span>
          </>
        )}
        {!isLoadingAnalysis && (!hasAnalysis || isSuccess) ? (
          <button
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary) transition-colors active:text-(--color-semantic-text-neutral-primary) disabled:text-(--color-semantic-text-neutral-disabled)"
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

      <p className="text-base leading-6 font-medium whitespace-pre-line text-(--color-semantic-text-neutral-secondary)">
        {bodyAnalysisInstructions}
      </p>

      <div className="relative flex h-[293px] w-full items-center justify-center overflow-hidden rounded-[32px] border-2 border-dashed border-(--color-semantic-border-neutral-strong) bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        {previewUrl ? (
          <>
            <Image
              alt=""
              aria-hidden="true"
              className="scale-125 object-cover opacity-80 blur-sm"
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
            className="object-contain opacity-20"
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
          className="text-sm leading-5 font-medium text-(--color-semantic-status-error-fg)"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
      {!errorMessage && (isUploading || isSuccess) ? (
        <div
          className="flex items-center gap-1.5 text-xs leading-4 font-medium"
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
          ) : (
            <>
              <CircleCheck
                aria-hidden="true"
                className="size-[15px] text-(--color-semantic-icon-status-success)"
              />
              <span className="text-(--color-semantic-icon-status-success)">
                체형 사진 업로드가 완료되었습니다
              </span>
            </>
          )}
        </div>
      ) : null}
      {isSuccess && !hasAnalysis ? (
        <p className="text-xs leading-4 font-medium text-(--color-semantic-text-neutral-secondary)">
          임베딩 생성은 잠시 후 반영될 수 있어요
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
