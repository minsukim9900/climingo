import { Button } from "@/shared/ui";

import {
  WallAngleImagesStep,
  WallCenterStep,
  WallRepresentativeImageStep,
} from "./wall-upload-steps";

interface WallUploadFormProps {
  angleImages: File[];
  canSubmit: boolean;
  centerName: string;
  hasAngleImages: boolean;
  hasRepresentativeImage: boolean;
  onAngleImagesChange: (files: File[]) => void;
  onCenterNameChange: (value: string) => void;
  onRepresentativeImagesChange: (files: File[]) => void;
  onSubmit: () => void;
  representativeImages: File[];
}

export function WallUploadForm({
  angleImages,
  canSubmit,
  centerName,
  hasAngleImages,
  hasRepresentativeImage,
  onAngleImagesChange,
  onCenterNameChange,
  onRepresentativeImagesChange,
  onSubmit,
  representativeImages,
}: WallUploadFormProps) {
  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSubmit) return;

        onSubmit();
      }}
    >
      <WallRepresentativeImageStep
        files={representativeImages}
        onFilesChange={onRepresentativeImagesChange}
      />
      <WallAngleImagesStep
        disabled={!hasRepresentativeImage}
        files={angleImages}
        onFilesChange={onAngleImagesChange}
      />
      <WallCenterStep
        disabled={!hasAngleImages}
        onValueChange={onCenterNameChange}
        value={centerName}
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
