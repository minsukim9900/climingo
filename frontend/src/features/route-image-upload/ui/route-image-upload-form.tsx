"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { useEffect, useState } from "react";

import { ClimbingCenterSelectInput } from "@/entities/climbing-center";
import { hasBodyEmbedding, userQueries } from "@/entities/user";
import { Button, EmptyState } from "@/shared/ui";

import { useUploadAndAnalyze } from "../model/use-upload-and-analyze";
import {
  type SelectedWallImage,
  WallImageSelectButton,
} from "./wall-image-select-button";

export function RouteImageUploadForm() {
  const router = useRouter();
  const {
    data: user,
    isError: isUserError,
    isFetching: isUserFetching,
    isPending: isUserPending,
    refetch: refetchUser,
  } = useQuery(userQueries.me());
  const {
    mutate: uploadAndAnalyze,
    isError: isAnalyzeError,
    isPending: isAnalyzing,
    reset: resetAnalyze,
  } = useUploadAndAnalyze();
  const [selectedClimbingCenterId, setSelectedClimbingCenterId] = useState("");
  const [selectedWallImage, setSelectedWallImage] =
    useState<SelectedWallImage | null>(null);
  const hasAnalysis = hasBodyEmbedding(user?.bodyEmbedding);
  const canFindTop =
    hasAnalysis &&
    selectedClimbingCenterId.length > 0 &&
    selectedWallImage !== null;
  const findTopButtonLabel = isAnalyzing
    ? "분석 중..."
    : isAnalyzeError
      ? "다시 분석하기"
      : "TOP 선택하기";

  useEffect(() => {
    return () => {
      if (selectedWallImage) {
        URL.revokeObjectURL(selectedWallImage.previewUrl);
      }
    };
  }, [selectedWallImage]);

  const selectWallImage = (file: File | null) => {
    setSelectedWallImage(
      file ? { file, previewUrl: URL.createObjectURL(file) } : null,
    );
  };

  const handleFindTop = () => {
    if (!canFindTop || !selectedWallImage) {
      return;
    }

    resetAnalyze();
    uploadAndAnalyze(
      { file: selectedWallImage.file },
      {
        onSuccess: () => {
          resetAnalyze();
          router.push(`/route-finding/walls/${selectedClimbingCenterId}`);
        },
      },
    );
  };

  if (isUserPending) {
    return (
      <EmptyState
        className="mt-8"
        role="status"
        title="추천 준비 상태를 확인하고 있어요"
        description="맞춤 TOP 탐색에 필요한 분석 상태를 불러오는 중입니다."
      />
    );
  }

  if (isUserError) {
    return (
      <EmptyState
        action={
          <Button
            disabled={isUserFetching}
            onClick={() => void refetchUser()}
            variant="secondary"
          >
            {isUserFetching ? "다시 불러오는 중" : "다시 불러오기"}
          </Button>
        }
        className="mt-8"
        role="alert"
        title="추천 준비 상태를 불러오지 못했어요"
        description="네트워크 상태를 확인한 뒤 다시 시도해 주세요."
      />
    );
  }

  if (!hasAnalysis) {
    return (
      <EmptyState
        action={
          <Button onClick={() => router.push("/profile")} variant="secondary">
            체형 분석하러 가기
          </Button>
        }
        className="mt-8"
        title="맞춤 TOP 탐색을 준비해 주세요"
        description="전신 사진을 한 번 분석하면 암장 벽 사진에서 내게 맞는 TOP을 찾을 수 있어요."
      />
    );
  }

  return (
    <>
      <div className="mt-6 flex flex-col gap-5">
        <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-subtle rounded-3xl border p-4">
          <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm-strong mb-3">
            1. 암장 선택
          </p>
          <ClimbingCenterSelectInput
            disabled={isAnalyzing}
            name="climbingCenterId"
            onValueChange={setSelectedClimbingCenterId}
            value={selectedClimbingCenterId}
          />
        </div>
        <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-subtle flex flex-col gap-4 rounded-3xl border p-4">
          <div>
            <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm-strong mb-3">
              2. 벽 사진 선택
            </p>
            <WallImageSelectButton
              disabled={isAnalyzing}
              selectedImage={selectedWallImage}
              onImageSelect={selectWallImage}
            />
          </div>
          <Button
            disabled={!canFindTop || isAnalyzing}
            onClick={handleFindTop}
            shape="pill"
            size="lg"
            type="button"
            width="full"
          >
            {findTopButtonLabel}
          </Button>
          <p className="text-semantic-text-neutral-tertiary text-caption leading-caption font-caption text-center">
            사진은 TOP 후보 분석에만 사용돼요. 흐릿하면 다른 사진으로 다시
            시도할 수 있습니다.
          </p>
          {isAnalyzeError ? (
            <p
              className="text-semantic-status-error-fg text-body-sm leading-body-sm font-body-sm"
              role="alert"
            >
              사진 분석에 실패했어요. 같은 사진으로 다시 시도하거나 더 선명한 벽
              사진을 선택해 주세요.
            </p>
          ) : null}
        </div>
      </div>

      <FindingTopLoadingModal open={isAnalyzing} />
    </>
  );
}

function FindingTopLoadingModal({ open }: { open: boolean }) {
  if (!open) {
    return null;
  }

  return (
    <div
      aria-describedby="finding-top-loading-description"
      aria-labelledby="finding-top-loading-title"
      aria-modal="true"
      className="bg-semantic-surface-scrim fixed inset-0 z-50 flex items-center justify-center px-5"
      role="dialog"
    >
      <div className="bg-semantic-surface-container-default shadow-semantic-dialog rounded-semantic-surface-4xl w-full max-w-85 p-6 text-center">
        <div
          aria-hidden="true"
          className="border-component-spinner-track border-t-semantic-brand-primary mx-auto size-12 animate-spin rounded-full border-4"
        />
        <h2
          className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-5"
          id="finding-top-loading-title"
        >
          TOP을 찾고 있어요
        </h2>
        <p
          className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-2"
          id="finding-top-loading-description"
        >
          벽의 윤곽과 TOP 후보를 찾고 있어요. 보통 몇 초 안에 끝납니다.
        </p>
      </div>
    </div>
  );
}
