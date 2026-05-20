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
      <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
        TOP REGISTRY
      </p>
      <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-1">
        선택 지점에 TOP 정보 등록
      </h2>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-2">
        대표 이미지, 보조 각도, 난이도와 유형을 한 번에 검수합니다.
      </p>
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
  disabledReason,
  files,
  onFilesChange,
}: {
  disabled: boolean;
  disabledReason?: string;
  files: File[];
  onFilesChange: (files: File[]) => void;
}) {
  return (
    <div className="space-y-2">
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
      {disabledReason ? (
        <StepDependencyMessage>{disabledReason}</StepDependencyMessage>
      ) : null}
    </div>
  );
}

export function RouteLevelField({
  disabled,
  disabledReason,
  onValueChange,
  value,
}: {
  disabled: boolean;
  disabledReason?: string;
  onValueChange: (value: string) => void;
  value: string;
}) {
  return (
    <div className="space-y-2">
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
      {disabledReason ? (
        <StepDependencyMessage>{disabledReason}</StepDependencyMessage>
      ) : null}
    </div>
  );
}

export function RouteProblemTypesField({
  disabled,
  disabledReason,
  onToggle,
  options,
  selectedIds,
}: {
  disabled: boolean;
  disabledReason?: string;
  onToggle: (id: number) => void;
  options: { id: number; label: string }[];
  selectedIds: number[];
}) {
  return (
    <div>
      <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm mb-2">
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
                "disabled:opacity-component-route-level-button-disabled focus-visible:outline-semantic-border-focus text-body-sm leading-body-sm font-body-sm-strong min-h-11 rounded-2xl border px-4 py-3 outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed",
                isSelected
                  ? "border-semantic-brand-primary bg-semantic-brand-primary text-semantic-text-neutral-inverse"
                  : "border-semantic-border-neutral-default bg-semantic-surface-container-default text-semantic-text-neutral-secondary",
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
      {disabledReason ? (
        <StepDependencyMessage>{disabledReason}</StepDependencyMessage>
      ) : null}
    </div>
  );
}

export function RouteUploadMessage({ show }: { show: boolean }) {
  if (!show) {
    return null;
  }

  return (
    <p className="bg-semantic-surface-container-muted text-semantic-brand-primary text-body-sm leading-body-sm rounded-2xl px-4 py-3">
      루트 등록이 완료됐어요. 다음 루트를 이어서 등록할 수 있어요.
    </p>
  );
}

export function SubmitRouteButton({
  disabled,
  disabledReason,
  isSubmitting,
}: {
  disabled: boolean;
  disabledReason?: string;
  isSubmitting: boolean;
}) {
  return (
    <div className="space-y-2">
      <Button disabled={disabled} raised size="lg" type="submit" width="full">
        {isSubmitting ? "업로드 중..." : "루트 TOP 업로드"}
      </Button>
      {disabledReason ? (
        <StepDependencyMessage>{disabledReason}</StepDependencyMessage>
      ) : null}
    </div>
  );
}

function StepDependencyMessage({ children }: { children: string }) {
  return (
    <p className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption">
      {children}
    </p>
  );
}
