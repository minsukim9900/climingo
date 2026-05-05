import {
  Button,
  Select,
  SelectContent,
  SelectField,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui";

import { ImageUploadField } from "../shared/image-upload-field";

const routeLevels = Array.from({ length: 11 }, (_, index) => String(index + 1));

export function RouteRegistrationHeader({
  nextRouteName,
}: {
  nextRouteName: string;
}) {
  return (
    <div>
      <p className="text-sm leading-5 font-semibold text-(--color-semantic-brand-primary)">
        다음 등록 루트
      </p>
      <h2 className="mt-1 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
        {nextRouteName}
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

export function RouteUploadMessage({ routeName }: { routeName: string }) {
  if (!routeName) {
    return null;
  }

  return (
    <p className="rounded-2xl bg-(--color-semantic-surface-container-muted) px-4 py-3 text-sm leading-5 text-(--color-semantic-brand-primary)">
      {routeName} 등록이 완료됐어요. 다음 루트를 이어서 등록할 수 있어요.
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
