"use client";

import { MapPin } from "lucide-react";

import { SearchSelect } from "@/shared/ui";

import {
  climbingGymOptions,
  type ClimbingGymOption,
} from "../model/climbing-gyms";

interface ClimbingGymSelectInputProps {
  onGymSelect: (gym: ClimbingGymOption | null) => void;
  selectedGym: ClimbingGymOption | null;
}

export function ClimbingGymSelectInput({
  onGymSelect,
  selectedGym,
}: ClimbingGymSelectInputProps) {
  const handleGymValueChange = (value: string) => {
    const selectedOption =
      climbingGymOptions.find((gym) => gym.value === value) ?? null;

    onGymSelect(selectedOption);
  };

  return (
    <SearchSelect
      inputName="climbingGymSearch"
      label="암장"
      leading={<MapPin className="size-5" />}
      name="climbingGymId"
      onValueChange={handleGymValueChange}
      options={climbingGymOptions}
      placeholder="암장 이름을 검색하세요"
      value={selectedGym?.value ?? ""}
    />
  );
}
