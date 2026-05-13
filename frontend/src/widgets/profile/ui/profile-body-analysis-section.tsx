"use client";

import Image from "next/image";
import { CircleCheck } from "lucide-react";

import { useBodyImageUpload } from "@/features/body-image-upload";
import { Button } from "@/shared/ui";

const bodyAnalysisInstructions = `ai가 체형을 분석해줘요!
A 포즈를 한 본인의 사진을 올려주세요
다른 인물이 보이면 분석이 부정확 할 수 있어요.
대상자만 화면에 담아주세요`;

interface ProfileBodyAnalysisSectionProps {
  hasAnalysis?: boolean;
}

export function ProfileBodyAnalysisSection({
  hasAnalysis,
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

      {hasAnalysis && (
        <div className="flex items-center gap-1">
          <CircleCheck className="size-[15px] text-(--color-semantic-icon-status-success)" />
          <span className="text-xs leading-4 font-medium text-(--color-semantic-icon-status-success)">
            체형 분석 이 존재해요!
          </span>
        </div>
      )}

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
