"use client";

import { type FormEvent, useState } from "react";

import {
  RouteLevelField,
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
  onUploadComplete?: () => void;
  onUpload: (payload: RouteUploadPayload) => void;
  selectedPoint: {
    x: number;
    y: number;
  } | null;
}

export function RouteRegistrationForm({
  onUpload,
  onUploadComplete,
  selectedPoint,
}: RouteRegistrationFormProps) {
  const [representativeImages, setRepresentativeImages] = useState<File[]>([]);
  const [angleImages, setAngleImages] = useState<File[]>([]);
  const [level, setLevel] = useState("");
  const hasRepresentativeImage = representativeImages.length > 0;
  const hasAngleImages = angleImages.length > 0;
  const canSelectLevel = hasRepresentativeImage && hasAngleImages;
  const canSubmit =
    selectedPoint !== null && canSelectLevel && level.length > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || selectedPoint === null) return;

    onUpload({
      imageCount: representativeImages.length + angleImages.length,
      level: Number(level),
      thumbnailUrl: URL.createObjectURL(representativeImages[0]),
      x: selectedPoint.x,
      y: selectedPoint.y,
    });
    setRepresentativeImages([]);
    setAngleImages([]);
    setLevel("");
    onUploadComplete?.();
  };

  return (
    <form
      className="space-y-5 rounded-[32px] bg-white p-5"
      onSubmit={handleSubmit}
    >
      <RouteRegistrationHeader />
      <TopRepresentativeImageField
        files={representativeImages}
        onFilesChange={setRepresentativeImages}
      />
      <TopAngleImagesField
        disabled={!hasRepresentativeImage}
        files={angleImages}
        onFilesChange={setAngleImages}
      />
      <RouteLevelField
        disabled={!canSelectLevel}
        onValueChange={setLevel}
        value={level}
      />
      <SubmitRouteButton disabled={!canSubmit} />
    </form>
  );
}
