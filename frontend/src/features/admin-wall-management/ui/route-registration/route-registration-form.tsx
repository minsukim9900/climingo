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
  const sharedDisabledReason = !canSelectLevel
    ? "대표 이미지와 다각도 이미지를 모두 추가하면 이어서 입력할 수 있어요."
    : undefined;
  const submitDisabledReason = getRouteSubmitDisabledReason({
    canSelectLevel,
    hasLevel: level.length > 0,
    hasPoint: selectedPoint !== null,
    hasProblemType,
    isPending,
  });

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
      className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-semantic-surface-4xl space-y-5 border p-5"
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
        disabledReason={
          !hasRepresentativeImage
            ? "대표 이미지를 먼저 선택하면 다각도 이미지를 추가할 수 있어요."
            : undefined
        }
        files={angleImages}
        onFilesChange={setAngleImages}
      />
      <RouteLevelField
        disabled={!canSelectLevel || isPending}
        disabledReason={sharedDisabledReason}
        onValueChange={setLevel}
        value={level}
      />
      <RouteProblemTypesField
        disabled={!canSelectLevel || isPending}
        disabledReason={sharedDisabledReason}
        onToggle={toggleProblemType}
        options={adminRouteProblemTypeOptions}
        selectedIds={selectedProblemTypeIds}
      />
      <SubmitRouteButton
        disabled={!canSubmit || isPending}
        disabledReason={submitDisabledReason}
        isSubmitting={isPending}
      />
    </form>
  );
}

function getRouteSubmitDisabledReason({
  canSelectLevel,
  hasLevel,
  hasPoint,
  hasProblemType,
  isPending,
}: {
  canSelectLevel: boolean;
  hasLevel: boolean;
  hasPoint: boolean;
  hasProblemType: boolean;
  isPending: boolean;
}) {
  if (isPending) {
    return "업로드가 끝나면 다음 루트를 이어서 등록할 수 있어요.";
  }

  if (!hasPoint) {
    return "벽 이미지에서 TOP 위치를 먼저 선택해 주세요.";
  }

  if (!canSelectLevel) {
    return "대표 이미지와 다각도 이미지를 추가하면 업로드할 수 있어요.";
  }

  if (!hasLevel) {
    return "난이도를 선택해 주세요.";
  }

  if (!hasProblemType) {
    return "문제 유형을 하나 이상 선택해 주세요.";
  }

  return undefined;
}
