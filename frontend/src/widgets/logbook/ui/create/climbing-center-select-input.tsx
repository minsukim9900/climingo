import { MapPin } from "lucide-react";

import { type ClimbingCenter } from "@/entities/climbing-center";
import { SearchSelect } from "@/shared/ui";

interface ClimbingCenterSelectInputProps {
  centers: ClimbingCenter[];
  disabled: boolean;
  isError: boolean;
  isPending: boolean;
  onValueChange: (value: string) => void;
  value: string;
}

function getClimbingCenterSelectMessage({
  centers,
  isPending,
}: Pick<ClimbingCenterSelectInputProps, "centers" | "isPending">) {
  if (isPending) {
    return "암장 목록을 불러오는 중입니다.";
  }

  if (centers.length === 0) {
    return "등록된 암장이 없습니다.";
  }

  return undefined;
}

export function ClimbingCenterSelectInput({
  centers,
  disabled,
  isError,
  isPending,
  onValueChange,
  value,
}: ClimbingCenterSelectInputProps) {
  const helperText = getClimbingCenterSelectMessage({ centers, isPending });
  const centerOptions = centers.map((center) => ({
    label: center.name,
    value: String(center.id),
  }));

  return (
    <SearchSelect
      disabled={disabled}
      error={isError ? "암장 목록을 불러오지 못했어요." : undefined}
      helperText={helperText}
      inputName="climbingCenterSearch"
      label="암장"
      leading={<MapPin className="size-5" />}
      onValueChange={onValueChange}
      options={centerOptions}
      placeholder="암장 이름을 검색하세요"
      value={value}
    />
  );
}
