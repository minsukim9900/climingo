import type { FormEvent } from "react";

import { Button } from "@/shared/ui";

import {
  WallAngleImagesStep,
  WallRepresentativeImageStep,
} from "./wall-upload-steps";

interface WallUploadFormProps {
  angleImages: File[];
  canSubmit: boolean;
  hasRepresentativeImage: boolean;
  onAngleImagesChange: (files: File[]) => void;
  onRepresentativeImagesChange: (files: File[]) => void;
  onSubmit: () => void;
  representativeImages: File[];
}

export function WallUploadForm({
  angleImages,
  canSubmit,
  hasRepresentativeImage,
  onAngleImagesChange,
  onRepresentativeImagesChange,
  onSubmit,
  representativeImages,
}: WallUploadFormProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    onSubmit();
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <WallRepresentativeImageStep
        files={representativeImages}
        onFilesChange={onRepresentativeImagesChange}
      />
      <WallAngleImagesStep
        disabled={!hasRepresentativeImage}
        files={angleImages}
        onFilesChange={onAngleImagesChange}
      />
      <SubmitWallButton disabled={!canSubmit} />
    </form>
  );
}

function SubmitWallButton({ disabled }: { disabled: boolean }) {
  return (
    <Button disabled={disabled} raised size="lg" type="submit" width="full">
      벽 정보 업로드
    </Button>
  );
}
