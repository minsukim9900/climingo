"use client";

import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectField,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui";

import { climbingCenterQueries } from "../api/climbing-center.queries";

interface ClimbingCenterSelectInputProps {
  disabled?: boolean;
  name?: string;
  onValueChange: (value: string) => void;
  value: string;
}

function getClimbingCenterSelectHelperText({
  centerCount,
  isPending,
}: {
  centerCount: number;
  isPending: boolean;
}) {
  if (isPending) {
    return "암장 목록을 불러오는 중입니다.";
  }

  if (centerCount === 0) {
    return "등록된 암장이 없습니다.";
  }

  return undefined;
}

export function ClimbingCenterSelectInput({
  disabled = false,
  name,
  onValueChange,
  value,
}: ClimbingCenterSelectInputProps) {
  const {
    data: centers = [],
    isError,
    isPending,
  } = useQuery(climbingCenterQueries.list());
  const centerOptions = centers.map((center) => ({
    label: center.name,
    value: String(center.id),
  }));
  const helperText = getClimbingCenterSelectHelperText({
    centerCount: centers.length,
    isPending,
  });
  const isDisabled = disabled || isPending || isError || centers.length === 0;

  return (
    <SelectField
      error={isError ? "암장 목록을 불러오지 못했어요." : undefined}
      helperText={helperText}
      label="암장"
    >
      <Select
        disabled={isDisabled}
        name={name}
        onValueChange={onValueChange}
        value={value}
      >
        <SelectTrigger>
          <span className="flex min-w-0 items-center gap-2">
            <MapPin className="size-5 shrink-0" />
            <SelectValue placeholder="암장을 선택하세요" />
          </span>
        </SelectTrigger>
        <SelectContent>
          {centerOptions.map((centerOption) => (
            <SelectItem key={centerOption.value} value={centerOption.value}>
              {centerOption.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SelectField>
  );
}
