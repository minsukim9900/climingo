"use client";

import { useRouter } from "next/navigation";

import { useState } from "react";

import { useRegisterWall } from "../../model/use-register-wall";
import { UploadSuccessDialog } from "./upload-success-dialog";
import { WallUploadForm } from "./wall-upload-form";

interface WallRegistrationFormProps {
  centerId: string;
  returnHref: string;
}

export function WallRegistrationForm({
  centerId,
  returnHref,
}: WallRegistrationFormProps) {
  const router = useRouter();
  const { mutate: registerWall, isPending } = useRegisterWall();
  const [representativeImages, setRepresentativeImages] = useState<File[]>([]);
  const [angleImages, setAngleImages] = useState<File[]>([]);
  const [successOpen, setSuccessOpen] = useState(false);
  const hasRepresentativeImage = representativeImages.length > 0;
  const hasAngleImages = angleImages.length > 0;
  const canSubmit = hasRepresentativeImage && hasAngleImages;

  const handleSubmit = () => {
    const representativeImage = representativeImages[0];

    if (!canSubmit || !representativeImage) {
      return;
    }

    registerWall(
      {
        angleImages,
        climbingCenterId: Number(centerId),
        representativeImage,
      },
      {
        onSuccess: () => setSuccessOpen(true),
      },
    );
  };

  return (
    <>
      <WallUploadForm
        angleImages={angleImages}
        canSubmit={canSubmit}
        hasRepresentativeImage={hasRepresentativeImage}
        isSubmitting={isPending}
        onAngleImagesChange={setAngleImages}
        onRepresentativeImagesChange={setRepresentativeImages}
        onSubmit={handleSubmit}
        representativeImages={representativeImages}
      />

      <UploadSuccessDialog
        open={successOpen}
        onConfirm={() => router.push(returnHref)}
      />
    </>
  );
}
