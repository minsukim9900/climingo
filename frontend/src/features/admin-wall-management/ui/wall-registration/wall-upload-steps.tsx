import type * as React from "react";

import {
  ImageUploadField,
  MAX_ADMIN_ANGLE_IMAGE_COUNT,
  MAX_ADMIN_IMAGE_FILE_SIZE,
} from "../shared/image-upload-field";

const wallImageAspectRatio = { width: 3, height: 4 };

export function WallRepresentativeImageStep({
  files,
  onFilesChange,
}: {
  files: File[];
  onFilesChange: (files: File[]) => void;
}) {
  return (
    <FormStepSection stepLabel="1단계">
      <ImageUploadField
        description="벽 목록에서 썸네일로 사용할 3:4 비율의 대표 사진을 먼저 선택하세요."
        files={files}
        maxFiles={1}
        maxFileSize={MAX_ADMIN_IMAGE_FILE_SIZE}
        onFilesChange={onFilesChange}
        requiredAspectRatio={wallImageAspectRatio}
        title="벽 대표 이미지"
      />
    </FormStepSection>
  );
}

export function WallAngleImagesStep({
  disabled,
  files,
  onFilesChange,
}: {
  disabled: boolean;
  files: File[];
  onFilesChange: (files: File[]) => void;
}) {
  return (
    <FormStepSection stepLabel="2단계">
      <ImageUploadField
        description="AI 매칭 정확도를 위해 같은 벽을 3:4 비율로 촬영한 다각도 사진을 올리세요."
        disabled={disabled}
        files={files}
        maxFiles={MAX_ADMIN_ANGLE_IMAGE_COUNT}
        maxFileSize={MAX_ADMIN_IMAGE_FILE_SIZE}
        multiple
        onFilesChange={onFilesChange}
        requiredAspectRatio={wallImageAspectRatio}
        title="여러 각도의 벽 사진"
      />
    </FormStepSection>
  );
}

function FormStepSection({
  children,
  stepLabel,
}: {
  children: React.ReactNode;
  stepLabel: string;
}) {
  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-semantic-surface-4xl border p-5">
      <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
        {stepLabel}
      </p>
      <div className="mt-4">{children}</div>
    </section>
  );
}
