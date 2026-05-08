import {
  Button,
  Select,
  SelectContent,
  SelectField,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui";

import {
  ImageUploadField,
  MAX_ADMIN_ANGLE_IMAGE_COUNT,
  MAX_ADMIN_IMAGE_FILE_SIZE,
} from "../shared/image-upload-field";

const routeLevels = Array.from({ length: 11 }, (_, index) => String(index + 1));

export function RouteRegistrationHeader() {
  return (
    <div>
      <p className="text-sm leading-5 font-semibold text-(--color-semantic-brand-primary)">
        루트 등록
      </p>
      <h2 className="mt-1 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
        TOP 이미지 업로드
      </h2>
    </div>
  );
}

export function TopRepresentativeImageField({
  files,
  onFilesChange,
}: {
  files: File[];
  onFilesChange: (files: File[]) => void;
}) {
  return (
    <ImageUploadField
      description="TOP hold를 가장 잘 보여주는 대표 이미지를 먼저 선택하세요."
      files={files}
      maxFiles={1}
      maxFileSize={MAX_ADMIN_IMAGE_FILE_SIZE}
      onFilesChange={onFilesChange}
      title="TOP 대표 이미지"
    />
  );
}

export function TopAngleImagesField({
  disabled,
  files,
  onFilesChange,
}: {
  disabled: boolean;
  files: File[];
  onFilesChange: (files: File[]) => void;
}) {
  return (
    <ImageUploadField
      description="같은 TOP hold를 다른 각도에서 찍은 사진들을 추가하세요."
      disabled={disabled}
      files={files}
      maxFiles={MAX_ADMIN_ANGLE_IMAGE_COUNT}
      maxFileSize={MAX_ADMIN_IMAGE_FILE_SIZE}
      multiple
      onFilesChange={onFilesChange}
      title="TOP 다각도 이미지"
    />
  );
}

export function RouteLevelField({
  disabled,
  onValueChange,
  value,
}: {
  disabled: boolean;
  onValueChange: (value: string) => void;
  value: string;
}) {
  return (
    <SelectField label="루트 난이도">
      <Select disabled={disabled} onValueChange={onValueChange} value={value}>
        <SelectTrigger aria-label="루트 난이도 선택">
          <SelectValue placeholder="난이도 1~11" />
        </SelectTrigger>
        <SelectContent>
          {routeLevels.map((routeLevel) => (
            <SelectItem key={routeLevel} value={routeLevel}>
              난이도 {routeLevel}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SelectField>
  );
}

export function RouteUploadMessage({ show }: { show: boolean }) {
  if (!show) {
    return null;
  }

  return (
    <p className="rounded-2xl bg-(--color-semantic-surface-container-muted) px-4 py-3 text-sm leading-5 text-(--color-semantic-brand-primary)">
      루트 등록이 완료됐어요. 다음 루트를 이어서 등록할 수 있어요.
    </p>
  );
}

export function SubmitRouteButton({ disabled }: { disabled: boolean }) {
  return (
    <Button disabled={disabled} raised size="lg" type="submit" width="full">
      루트 TOP 업로드
    </Button>
  );
}
