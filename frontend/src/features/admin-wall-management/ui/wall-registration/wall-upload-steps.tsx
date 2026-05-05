import type * as React from "react";

import { ClimbingCenterCombobox } from "../shared/climbing-center-combobox";
import { ImageUploadField } from "../shared/image-upload-field";

const initialCenterOptions = [
  "더클라임 강남",
  "클라이밍파크 신논현점",
  "더클라임 사당",
  "서울숲 클라이밍",
];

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
        description="벽 목록에서 썸네일로 사용할 대표 사진을 먼저 선택하세요."
        files={files}
        onFilesChange={onFilesChange}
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
        description="AI 매칭 정확도를 위해 같은 벽을 여러 각도에서 촬영한 사진을 올리세요."
        disabled={disabled}
        files={files}
        multiple
        onFilesChange={onFilesChange}
        title="여러 각도의 벽 사진"
      />
    </FormStepSection>
  );
}

export function WallCenterStep({
  disabled,
  onValueChange,
  value,
}: {
  disabled: boolean;
  onValueChange: (value: string) => void;
  value: string;
}) {
  return (
    <FormStepSection stepLabel="3단계">
      <ClimbingCenterCombobox
        disabled={disabled}
        initialOptions={initialCenterOptions}
        onValueChange={onValueChange}
        value={value}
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
    <section className="rounded-[32px] bg-white p-5 shadow-[0_12px_32px_rgba(0,0,0,0.06)]">
      <p className="text-sm leading-5 font-semibold text-(--color-semantic-brand-primary)">
        {stepLabel}
      </p>
      <div className="mt-4">{children}</div>
    </section>
  );
}
