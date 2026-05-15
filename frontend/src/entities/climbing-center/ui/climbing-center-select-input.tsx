"use client";

import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";

import { SearchSelect } from "@/shared/ui";

import { climbingCenterQueries } from "../api/climbing-center.queries";

interface ClimbingCenterSelectInputProps {
  disabled?: boolean;
  inputName?: string;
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
  inputName = "climbingCenterSearch",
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
    <SearchSelect
      disabled={isDisabled}
      error={isError ? "암장 목록을 불러오지 못했어요." : undefined}
      helperText={helperText}
      inputName={inputName}
      label="암장"
      leading={<MapPin className="size-5" />}
      name={name}
      onValueChange={onValueChange}
      options={centerOptions}
      placeholder="암장 이름을 검색하세요"
      value={value}
    />
  );
}
