"use client";

import { ChevronDown, MapPin } from "lucide-react";
import {
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  useId,
  useState,
} from "react";

import { cn } from "@/shared/lib/cn";
import { Input } from "@/shared/ui";

import { matchKoreanSearch } from "../lib/match-korean-search";
import {
  climbingGymOptions,
  type ClimbingGymOption,
} from "../model/climbing-gyms";

interface ClimbingGymSelectInputProps {
  onGymSelect: (gym: ClimbingGymOption | null) => void;
  selectedGym: ClimbingGymOption | null;
}

function getFilteredGyms(searchText: string) {
  return climbingGymOptions.filter((gym) =>
    matchKoreanSearch(gym.label, searchText),
  );
}

function normalizeGymLabel(label: string) {
  return label.toLowerCase().replace(/\s+/g, "");
}

function findExactMatchedGym(searchText: string) {
  const normalizedSearchText = normalizeGymLabel(searchText);

  return climbingGymOptions.find(
    (gym) => normalizeGymLabel(gym.label) === normalizedSearchText,
  );
}

export function ClimbingGymSelectInput({
  onGymSelect,
  selectedGym,
}: ClimbingGymSelectInputProps) {
  const listboxId = useId();
  const [searchText, setSearchText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeGymIndex, setActiveGymIndex] = useState(0);
  const filteredGyms = getFilteredGyms(searchText);
  const hasNoResult = isOpen && filteredGyms.length === 0;
  const shouldShowOptions = isOpen && filteredGyms.length > 0;
  const activeGym = filteredGyms[activeGymIndex] ?? filteredGyms[0];
  const activeGymOptionId =
    shouldShowOptions && activeGym
      ? `${listboxId}-option-${activeGym.value}`
      : undefined;

  const selectGym = (gym: ClimbingGymOption) => {
    onGymSelect(gym);
    setSearchText(gym.label);
    setIsOpen(false);
    setActiveGymIndex(0);
  };

  const selectExactMatchedGym = () => {
    const exactMatchedGym = findExactMatchedGym(searchText);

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
        name="climbingGymId"
        type="hidden"
        value={selectedGym?.value ?? ""}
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
            const isSelected = gym.value === selectedGym?.value;
            const isActive = index === activeGymIndex;

            return (
              <li
                key={gym.value}
                aria-selected={isSelected}
                className={cn(
                  "w-full cursor-pointer rounded-xl px-4 py-3 text-base leading-6 text-(--color-semantic-text-neutral-primary)",
                  isSelected || isActive
                    ? "bg-(--color-component-select-content-background-selected)"
                    : "active:bg-(--color-component-select-content-background-pressed)",
                )}
                id={`${listboxId}-option-${gym.value}`}
                onClick={() => selectGym(gym)}
                onMouseDown={handleOptionMouseDown}
                onMouseEnter={() => setActiveGymIndex(index)}
                role="option"
              >
                {gym.label}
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
