"use client";

import { useState } from "react";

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
  name: string;
}

interface RouteRegistrationFormProps {
  nextRouteName: string;
  onUpload: (payload: RouteUploadPayload) => void;
}

export function RouteRegistrationForm({
  nextRouteName,
  onUpload,
}: RouteRegistrationFormProps) {
  const [representativeImages, setRepresentativeImages] = useState<File[]>([]);
  const [angleImages, setAngleImages] = useState<File[]>([]);
  const [level, setLevel] = useState("");
  const [uploadedRouteName, setUploadedRouteName] = useState("");
  const hasRepresentativeImage = representativeImages.length > 0;
  const hasAngleImages = angleImages.length > 0;
  const canSubmit =
    hasRepresentativeImage && hasAngleImages && level.length > 0;

  return (
    <form
      className="space-y-5 rounded-[32px] bg-white p-5 shadow-[0_12px_32px_rgba(0,0,0,0.06)]"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSubmit) return;

        onUpload({
          imageCount: representativeImages.length + angleImages.length,
          level: Number(level),
          name: nextRouteName,
        });
        setUploadedRouteName(nextRouteName);
        setRepresentativeImages([]);
        setAngleImages([]);
        setLevel("");
      }}
    >
      <RouteRegistrationHeader nextRouteName={nextRouteName} />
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
        disabled={!hasAngleImages}
        onValueChange={setLevel}
        value={level}
      />
      <RouteUploadMessage routeName={uploadedRouteName} />
      <SubmitRouteButton disabled={!canSubmit} />
    </form>
  );
}
