"use client";

import { useRouter } from "next/navigation";

import { useState } from "react";

import { UploadSuccessDialog } from "./upload-success-dialog";
import { WallUploadForm } from "./wall-upload-form";

interface WallRegistrationFormProps {
  returnHref: string;
}

export function WallRegistrationForm({
  returnHref,
}: WallRegistrationFormProps) {
  const router = useRouter();
  const [representativeImages, setRepresentativeImages] = useState<File[]>([]);
  const [angleImages, setAngleImages] = useState<File[]>([]);
  const [successOpen, setSuccessOpen] = useState(false);
  const hasRepresentativeImage = representativeImages.length > 0;
  const hasAngleImages = angleImages.length > 0;
  const canSubmit = hasRepresentativeImage && hasAngleImages;

  return (
    <>
      <WallUploadForm
        angleImages={angleImages}
        canSubmit={canSubmit}
        hasRepresentativeImage={hasRepresentativeImage}
        onAngleImagesChange={setAngleImages}
        onRepresentativeImagesChange={setRepresentativeImages}
        onSubmit={() => setSuccessOpen(true)}
        representativeImages={representativeImages}
      />

      <UploadSuccessDialog
        open={successOpen}
        onConfirm={() => router.push(returnHref)}
      />
    </>
  );
}
