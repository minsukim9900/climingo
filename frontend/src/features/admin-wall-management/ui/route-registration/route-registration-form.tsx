"use client";

import { type FormEvent, useState } from "react";

import { adminRouteProblemTypeOptions } from "../../model/problem-type-options";
import { useRegisterRoute } from "../../model/use-register-route";
import {
  RouteLevelField,
  RouteProblemTypesField,
  RouteRegistrationHeader,
  SubmitRouteButton,
  TopAngleImagesField,
  TopRepresentativeImageField,
} from "./route-registration-fields";

interface RouteUploadPayload {
  imageCount: number;
  level: number;
  thumbnailUrl: string;
  x: number;
  y: number;
}

interface RouteRegistrationFormProps {
  climbingCenterWallId: string;
  onUploadComplete?: () => void;
  onUpload: (payload: RouteUploadPayload) => void;
  selectedPoint: {
    x: number;
    y: number;
  } | null;
}

export function RouteRegistrationForm({
  climbingCenterWallId,
  onUpload,
  onUploadComplete,
  selectedPoint,
}: RouteRegistrationFormProps) {
  const { mutate: registerRoute, isPending } = useRegisterRoute();
  const [representativeImages, setRepresentativeImages] = useState<File[]>([]);
  const [angleImages, setAngleImages] = useState<File[]>([]);
  const [level, setLevel] = useState("");
  const [selectedProblemTypeIds, setSelectedProblemTypeIds] = useState<
    number[]
  >([]);
  const hasRepresentativeImage = representativeImages.length > 0;
  const hasAngleImages = angleImages.length > 0;
  const canSelectLevel = hasRepresentativeImage && hasAngleImages;
  const hasProblemType = selectedProblemTypeIds.length > 0;
  const canSubmit =
    selectedPoint !== null &&
    canSelectLevel &&
    level.length > 0 &&
    hasProblemType;

  const toggleProblemType = (problemTypeId: number) => {
    setSelectedProblemTypeIds((previousIds) =>
      previousIds.includes(problemTypeId)
        ? previousIds.filter((id) => id !== problemTypeId)
        : [...previousIds, problemTypeId],
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const representativeImage = representativeImages[0];

    if (!canSubmit || selectedPoint === null || !representativeImage) return;

    const routeDraft = {
      imageCount: representativeImages.length + angleImages.length,
      level: Number(level),
      x: selectedPoint.x,
      y: selectedPoint.y,
    };

    registerRoute(
      {
        angleImages,
        climbingCenterWallId: Number(climbingCenterWallId),
        level: routeDraft.level,
        problemTypeIds: selectedProblemTypeIds,
        representativeImage,
        topX: routeDraft.x,
        topY: routeDraft.y,
      },
      {
        onSuccess: ({ thumbnailUrl }) => {
          onUpload({
            ...routeDraft,
            thumbnailUrl:
              thumbnailUrl ?? URL.createObjectURL(representativeImage),
          });
          setRepresentativeImages([]);
          setAngleImages([]);
          setLevel("");
          setSelectedProblemTypeIds([]);
          onUploadComplete?.();
        },
      },
    );
  };

  return (
    <form
      className="bg-semantic-surface-container-default rounded-semantic-surface-4xl space-y-5 p-5"
      onSubmit={handleSubmit}
    >
      <RouteRegistrationHeader />
      <TopRepresentativeImageField
        disabled={isPending}
        files={representativeImages}
        onFilesChange={setRepresentativeImages}
      />
      <TopAngleImagesField
        disabled={!hasRepresentativeImage || isPending}
        files={angleImages}
        onFilesChange={setAngleImages}
      />
      <RouteLevelField
        disabled={!canSelectLevel || isPending}
        onValueChange={setLevel}
        value={level}
      />
      <RouteProblemTypesField
        disabled={!canSelectLevel || isPending}
        onToggle={toggleProblemType}
        options={adminRouteProblemTypeOptions}
        selectedIds={selectedProblemTypeIds}
      />
      <SubmitRouteButton
        disabled={!canSubmit || isPending}
        isSubmitting={isPending}
      />
    </form>
  );
}
