"use client";

import { useRouter } from "next/navigation";

import { useState } from "react";

import { UploadSuccessDialog } from "./upload-success-dialog";
import { WallUploadForm } from "./wall-upload-form";

export function WallRegistrationForm() {
  const router = useRouter();
  const [representativeImages, setRepresentativeImages] = useState<File[]>([]);
  const [angleImages, setAngleImages] = useState<File[]>([]);
  const [centerName, setCenterName] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const hasRepresentativeImage = representativeImages.length > 0;
  const hasAngleImages = angleImages.length > 0;
  const canSubmit =
    hasRepresentativeImage && hasAngleImages && centerName.trim().length > 0;

  return (
    <>
      <WallUploadForm
        angleImages={angleImages}
        canSubmit={canSubmit}
        centerName={centerName}
        hasAngleImages={hasAngleImages}
        hasRepresentativeImage={hasRepresentativeImage}
        onAngleImagesChange={setAngleImages}
        onCenterNameChange={setCenterName}
        onRepresentativeImagesChange={setRepresentativeImages}
        onSubmit={() => setSuccessOpen(true)}
        representativeImages={representativeImages}
      />

      <UploadSuccessDialog
        open={successOpen}
        onConfirm={() => router.push("/admin/walls")}
      />
    </>
  );
}
