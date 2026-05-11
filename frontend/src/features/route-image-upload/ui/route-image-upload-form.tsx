"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { useEffect, useState } from "react";

import type { ClimbingCenter } from "@/entities/climbing-center";
import { climbingCenterQueries } from "@/entities/climbing-center";
import { Button } from "@/shared/ui";

import { ClimbingGymSelectInput } from "./climbing-gym-select-input";
import {
  type SelectedWallImage,
  WallImageSelectButton,
} from "./wall-image-select-button";

export function RouteImageUploadForm() {
  const router = useRouter();
  const { data: climbingCenters } = useQuery(climbingCenterQueries.list());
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

  const openTopSelectionPage = () => {
    if (!selectedGym || !selectedWallImage) {
      return;
    }

    router.push(`/route-finding/walls/${selectedGym.climbingCenterId}`);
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
        disabled={!canFindTop}
        onClick={openTopSelectionPage}
        shape="pill"
        size="lg"
        type="button"
        width="full"
      >
        TOP 선택하기
      </Button>
    </div>
  );
}
