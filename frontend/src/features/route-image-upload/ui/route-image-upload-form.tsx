"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { useEffect, useState } from "react";

import type { ClimbingCenter } from "@/entities/climbing-center";
import { climbingCenterQueries } from "@/entities/climbing-center";
import { Button } from "@/shared/ui";

import { useUploadAndAnalyze } from "../model/use-upload-and-analyze";
import { ClimbingGymSelectInput } from "./climbing-gym-select-input";
import {
  type SelectedWallImage,
  WallImageSelectButton,
} from "./wall-image-select-button";

export function RouteImageUploadForm() {
  const router = useRouter();
  const { data: climbingCenters } = useQuery(climbingCenterQueries.list());
  const { mutate: uploadAndAnalyze, isPending } = useUploadAndAnalyze();
  const [selectedGym, setSelectedGym] = useState<ClimbingCenter | null>(null);
  const [selectedWallImage, setSelectedWallImage] =
    useState<SelectedWallImage | null>(null);
  const canFindTop = selectedGym !== null && selectedWallImage !== null;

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
    if (!selectedGym || !selectedWallImage) return;

    uploadAndAnalyze(
      { file: selectedWallImage.file },
      {
        onSuccess: () => {
          router.push(`/route-finding/walls/${selectedGym.climbingCenterId}`);
        },
      },
    );
  };

  return (
    <div className="mt-8 space-y-4">
      <div className="w-full rounded-3xl bg-(--color-semantic-surface-container-muted) p-4">
        <ClimbingGymSelectInput
          options={climbingCenters ?? []}
          selectedGym={selectedGym}
          onGymSelect={setSelectedGym}
        />
      </div>
      <div className="w-full rounded-3xl bg-(--color-semantic-surface-container-muted) p-4">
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
  );
}
