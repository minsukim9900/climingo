"use client";

import { type FormEvent, useState } from "react";

import {
  RouteLevelField,
  RouteRegistrationHeader,
  RouteUploadMessage,
  SubmitRouteButton,
  TopAngleImagesField,
  TopRepresentativeImageField,
} from "./route-registration-fields";

interface RouteUploadPayload {
  imageCount: number;
  level: number;
  thumbnailUrl: string;
}

interface RouteRegistrationFormProps {
  onUpload: (payload: RouteUploadPayload) => void;
}

export function RouteRegistrationForm({ onUpload }: RouteRegistrationFormProps) {
  const [representativeImages, setRepresentativeImages] = useState<File[]>([]);
  const [angleImages, setAngleImages] = useState<File[]>([]);
  const [level, setLevel] = useState("");
  const [isUploadComplete, setIsUploadComplete] = useState(false);
  const hasRepresentativeImage = representativeImages.length > 0;
  const hasAngleImages = angleImages.length > 0;
  const canSelectLevel = hasRepresentativeImage && hasAngleImages;
  const canSubmit = canSelectLevel && level.length > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    onUpload({
      imageCount: representativeImages.length + angleImages.length,
      level: Number(level),
      thumbnailUrl: URL.createObjectURL(representativeImages[0]),
    });
    setIsUploadComplete(true);
    setRepresentativeImages([]);
    setAngleImages([]);
    setLevel("");
  };

  return (
    <form
      className="space-y-5 rounded-[32px] bg-white p-5 shadow-[0_12px_32px_rgba(0,0,0,0.06)]"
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
      <RouteUploadMessage show={isUploadComplete} />
      <SubmitRouteButton disabled={!canSubmit} />
    </form>
  );
}
