"use client";

import { useRouter } from "next/navigation";

import { useEffect, useState } from "react";

import { ClimbingCenterSelectInput } from "@/entities/climbing-center";
import { Button } from "@/shared/ui";

import { useUploadAndAnalyze } from "../model/use-upload-and-analyze";
import {
  type SelectedWallImage,
  WallImageSelectButton,
} from "./wall-image-select-button";

export function RouteImageUploadForm() {
  const router = useRouter();
  const { mutate: uploadAndAnalyze, isPending } = useUploadAndAnalyze();
  const [selectedClimbingCenterId, setSelectedClimbingCenterId] = useState("");
  const [selectedWallImage, setSelectedWallImage] =
    useState<SelectedWallImage | null>(null);
  const canFindTop =
    selectedClimbingCenterId.length > 0 && selectedWallImage !== null;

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

  return (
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
  );
}
