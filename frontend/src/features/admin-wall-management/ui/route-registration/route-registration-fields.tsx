import {
  Button,
  Select,
  SelectContent,
  SelectField,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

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
  disabled = false,
  files,
  onFilesChange,
}: {
  disabled?: boolean;
  files: File[];
  onFilesChange: (files: File[]) => void;
}) {
  return (
    <ImageUploadField
      description="TOP hold를 가장 잘 보여주는 대표 이미지를 먼저 선택하세요."
      disabled={disabled}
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

export function RouteProblemTypesField({
  disabled,
  onToggle,
  options,
  selectedIds,
}: {
  disabled: boolean;
  onToggle: (id: number) => void;
  options: { id: number; label: string }[];
  selectedIds: number[];
}) {
  return (
    <div>
      <p className="mb-2 text-sm leading-5 font-medium text-(--color-semantic-text-neutral-primary)">
        문제 유형
      </p>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => {
          const isSelected = selectedIds.includes(option.id);

          return (
            <button
              key={option.id}
              aria-pressed={isSelected}
              className={cn(
                "rounded-2xl border px-4 py-3 text-sm leading-5 font-semibold transition-colors disabled:opacity-60",
                isSelected
                  ? "border-(--color-semantic-brand-primary) bg-(--color-semantic-brand-primary) text-white"
                  : "border-(--color-primitive-gray-200) bg-white text-(--color-semantic-text-neutral-secondary)",
              )}
              disabled={disabled}
              onClick={() => onToggle(option.id)}
              type="button"
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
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

export function SubmitRouteButton({
  disabled,
  isSubmitting,
}: {
  disabled: boolean;
  isSubmitting: boolean;
}) {
  return (
    <Button disabled={disabled} raised size="lg" type="submit" width="full">
      {isSubmitting ? "업로드 중..." : "루트 TOP 업로드"}
    </Button>
  );
}
