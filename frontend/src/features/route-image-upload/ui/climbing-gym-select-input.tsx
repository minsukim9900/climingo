"use client";

import { MapPin } from "lucide-react";

import type { ClimbingCenter } from "@/entities/climbing-center";
import { SearchSelect } from "@/shared/ui";

interface ClimbingGymSelectInputProps {
  options: ClimbingCenter[];
  onGymSelect: (gym: ClimbingCenter | null) => void;
  selectedGym: ClimbingCenter | null;
}

export function ClimbingGymSelectInput({
  options,
  onGymSelect,
  selectedGym,
}: ClimbingGymSelectInputProps) {
  const gymOptions = options.map((gym) => ({
    label: gym.name,
    value: String(gym.id),
  }));

  const handleGymValueChange = (value: string) => {
    const selectedOption =
      options.find((gym) => String(gym.id) === value) ?? null;

    onGymSelect(selectedOption);
  };

  return (
    <SearchSelect
      emptyText="검색 결과가 없습니다."
      inputName="climbingGymSearch"
      label="암장"
      leading={<MapPin className="size-5" />}
      name="climbingCenterId"
      onValueChange={handleGymValueChange}
      options={gymOptions}
      placeholder="암장 이름을 검색하세요"
      value={selectedGym ? String(selectedGym.id) : ""}
    />
  );
}
