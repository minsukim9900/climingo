"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { useEffect, useState } from "react";

import { ClimbingCenterSelectInput } from "@/entities/climbing-center";
import { hasBodyEmbedding, userQueries } from "@/entities/user";
import { Button } from "@/shared/ui";

import { useUploadAndAnalyze } from "../model/use-upload-and-analyze";
import {
  type SelectedWallImage,
  WallImageSelectButton,
} from "./wall-image-select-button";

export function RouteImageUploadForm() {
  const router = useRouter();
  const { data: user, isPending: isUserPending } = useQuery(userQueries.me());
  const { mutate: uploadAndAnalyze, isPending } = useUploadAndAnalyze();
  const [selectedClimbingCenterId, setSelectedClimbingCenterId] = useState("");
  const [selectedWallImage, setSelectedWallImage] =
    useState<SelectedWallImage | null>(null);
  const hasAnalysis = hasBodyEmbedding(user?.bodyEmbedding);
  const canFindTop =
    hasAnalysis &&
    selectedClimbingCenterId.length > 0 &&
    selectedWallImage !== null;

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

    uploadAndAnalyze(
      { file: selectedWallImage.file },
      {
        onSuccess: () => {
          router.push(`/route-finding/walls/${selectedClimbingCenterId}`);
        },
      },
    );
  };

  if (isUserPending) {
    return (
      <div className="bg-component-empty-state-background text-semantic-text-neutral-secondary text-body leading-body font-body mt-8 rounded-3xl p-5 text-center">
        체형 등록 정보를 확인하고 있습니다.
      </div>
    );
  }

  if (!hasAnalysis) {
    return (
      <div className="bg-component-empty-state-background text-semantic-text-neutral-secondary text-body leading-body font-body mt-8 rounded-3xl p-5 text-center">
        탐색 기능을 사용하려면 먼저 체형을 등록해 주세요.
      </div>
    );
  }

  return (
    <>
      <div className="mt-8 flex flex-col gap-8">
        <div className="w-full">
          <ClimbingCenterSelectInput
            disabled={isPending}
            name="climbingCenterId"
            onValueChange={setSelectedClimbingCenterId}
            value={selectedClimbingCenterId}
          />
        </div>
        <div className="flex flex-col gap-4">
          <div className="w-full">
            <WallImageSelectButton
              selectedImage={selectedWallImage}
              onImageSelect={selectWallImage}
            />
          </div>
          <Button
            disabled={!canFindTop || isPending}
            onClick={handleFindTop}
            shape="pill"
            size="lg"
            type="button"
            width="full"
          >
            {isPending ? "분석 중..." : "TOP 선택하기"}
          </Button>
        </div>
      </div>

      <FindingTopLoadingModal open={isPending} />
    </>
  );
}

function FindingTopLoadingModal({ open }: { open: boolean }) {
  if (!open) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="bg-semantic-surface-scrim fixed inset-0 z-50 flex items-center justify-center px-5"
      role="dialog"
    >
      <div className="bg-semantic-surface-container-default shadow-semantic-dialog rounded-semantic-surface-4xl w-full max-w-85 p-6 text-center">
        <div
          aria-hidden="true"
          className="border-component-spinner-track border-t-semantic-brand-primary mx-auto size-12 animate-spin rounded-full border-4"
        />
        <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-5">
          TOP을 찾고 있어요
        </h2>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-2">
          벽 사진을 분석하는 동안 잠시만 기다려 주세요.
        </p>
      </div>
    </div>
  );
}
