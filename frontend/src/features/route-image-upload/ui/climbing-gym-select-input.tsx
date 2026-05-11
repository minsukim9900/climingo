"use client";

import { ChevronDown, MapPin } from "lucide-react";
import {
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  useId,
  useState,
} from "react";

import type { ClimbingCenter } from "@/entities/climbing-center";
import { cn } from "@/shared/lib/cn";
import { Input } from "@/shared/ui";

import { matchKoreanSearch } from "../lib/match-korean-search";

interface ClimbingGymSelectInputProps {
  options: ClimbingCenter[];
  onGymSelect: (gym: ClimbingCenter | null) => void;
  selectedGym: ClimbingCenter | null;
}

function getFilteredGyms(options: ClimbingCenter[], searchText: string) {
  return options.filter((gym) => matchKoreanSearch(gym.name, searchText));
}

function normalizeGymName(name: string) {
  return name.toLowerCase().replace(/\s+/g, "");
}

function findExactMatchedGym(options: ClimbingCenter[], searchText: string) {
  const normalizedSearchText = normalizeGymName(searchText);

  return options.find(
    (gym) => normalizeGymName(gym.name) === normalizedSearchText,
  );
}

export function ClimbingGymSelectInput({
  options,
  onGymSelect,
  selectedGym,
}: ClimbingGymSelectInputProps) {
  const listboxId = useId();
  const [searchText, setSearchText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeGymIndex, setActiveGymIndex] = useState(0);
  const filteredGyms = getFilteredGyms(options, searchText);
  const hasNoResult = isOpen && filteredGyms.length === 0;
  const shouldShowOptions = isOpen && filteredGyms.length > 0;
  const activeGym = filteredGyms[activeGymIndex] ?? filteredGyms[0];
  const activeGymOptionId =
    shouldShowOptions && activeGym
      ? `${listboxId}-option-${activeGym.climbingCenterId}`
      : undefined;

  const selectGym = (gym: ClimbingCenter) => {
    onGymSelect(gym);
    setSearchText(gym.name);
    setIsOpen(false);
    setActiveGymIndex(0);
  };

  const selectExactMatchedGym = () => {
    const exactMatchedGym = findExactMatchedGym(options, searchText);

    if (exactMatchedGym) {
      selectGym(exactMatchedGym);
    }
  };

  const moveActiveGym = (offset: number) => {
    if (filteredGyms.length === 0) {
      return;
    }

    setIsOpen(true);
    setActiveGymIndex((currentIndex) => {
      const nextIndex = currentIndex + offset;

      if (nextIndex < 0) {
        return filteredGyms.length - 1;
      }

      if (nextIndex >= filteredGyms.length) {
        return 0;
      }

      return nextIndex;
    });
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActiveGym(1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActiveGym(-1);
      return;
    }

    if (event.key === "Enter" && shouldShowOptions && activeGym) {
      event.preventDefault();
      selectGym(activeGym);
      return;
    }

    if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleSearchBlur = () => {
    selectExactMatchedGym();
    setIsOpen(false);
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchText(event.target.value);
    onGymSelect(null);
    setActiveGymIndex(0);
    setIsOpen(true);
  };

  const handleSearchFocus = () => {
    setIsOpen(true);
  };

  const handleOptionMouseDown = (event: MouseEvent) => {
    event.preventDefault();
  };

  return (
    <div className="relative text-left">
      <input
        name="climbingCenterId"
        type="hidden"
        value={selectedGym?.climbingCenterId ?? ""}
      />
      <Input
        aria-activedescendant={activeGymOptionId}
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={isOpen}
        label="암장"
        leading={<MapPin className="size-5" />}
        name="climbingGymSearch"
        onBlur={handleSearchBlur}
        onChange={handleSearchChange}
        onFocus={handleSearchFocus}
        onKeyDown={handleSearchKeyDown}
        placeholder="암장 이름을 검색하세요"
        role="combobox"
        trailing={<ChevronDown className="size-5" />}
        type="text"
        value={searchText}
      />

      {shouldShowOptions ? (
        <ul
          className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-2xl border border-(--color-component-select-border-default) bg-white p-1 shadow-(--shadow-component-select-content-raised)"
          id={listboxId}
          role="listbox"
        >
          {filteredGyms.map((gym, index) => {
            const isSelected =
              gym.climbingCenterId === selectedGym?.climbingCenterId;
            const isActive = index === activeGymIndex;

            return (
              <li
                key={gym.climbingCenterId}
                aria-selected={isSelected}
                className={cn(
                  "w-full cursor-pointer rounded-xl px-4 py-3 text-base leading-6 text-(--color-semantic-text-neutral-primary)",
                  isSelected || isActive
                    ? "bg-(--color-component-select-content-background-selected)"
                    : "active:bg-(--color-component-select-content-background-pressed)",
                )}
                id={`${listboxId}-option-${gym.climbingCenterId}`}
                onClick={() => selectGym(gym)}
                onMouseDown={handleOptionMouseDown}
                onMouseEnter={() => setActiveGymIndex(index)}
                role="option"
              >
                {gym.name}
              </li>
            );
          })}
        </ul>
      ) : null}

      {hasNoResult ? (
        <div className="absolute z-20 mt-2 w-full rounded-2xl border border-(--color-component-select-border-default) bg-white px-4 py-3 text-sm text-(--color-semantic-text-neutral-secondary) shadow-(--shadow-component-select-content-raised)">
          검색 결과가 없습니다.
        </div>
      ) : null}
    </div>
  );
}
