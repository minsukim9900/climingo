"use client";

import {
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { ChevronDown } from "lucide-react";

import { matchKoreanSearch } from "@/shared/lib/match-korean-search";
import { cn } from "@/shared/lib/cn";

import { Input } from "./input";

export interface SearchSelectOption {
  label: string;
  value: string;
}

export interface SearchSelectProps<TOption extends SearchSelectOption> {
  disabled?: boolean;
  emptyText?: string;
  error?: string;
  helperText?: string;
  inputName?: string;
  label?: string;
  leading?: ReactNode;
  name?: string;
  onValueChange: (value: string) => void;
  options: TOption[];
  placeholder?: string;
  trailing?: ReactNode;
  value: string;
}

function getFilteredOptions<TOption extends SearchSelectOption>(
  options: TOption[],
  searchText: string,
) {
  return options.filter((option) =>
    matchKoreanSearch(option.label, searchText),
  );
}

function findExactMatchedOption<TOption extends SearchSelectOption>(
  options: TOption[],
  searchText: string,
) {
  const normalizedSearchText = searchText.toLowerCase().replace(/\s+/g, "");

  return options.find(
    (option) =>
      option.label.toLowerCase().replace(/\s+/g, "") === normalizedSearchText,
  );
}

export function SearchSelect<TOption extends SearchSelectOption>({
  disabled = false,
  emptyText = "검색 결과가 없습니다.",
  error,
  helperText,
  inputName,
  label,
  leading,
  name,
  onValueChange,
  options,
  placeholder,
  trailing = <ChevronDown className="size-5" />,
  value,
}: SearchSelectProps<TOption>) {
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const selectedOption = options.find((option) => option.value === value);
  const [searchText, setSearchText] = useState(selectedOption?.label ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [activeOptionIndex, setActiveOptionIndex] = useState(0);
  const filteredOptions = getFilteredOptions(options, searchText);
  const hasNoResult = !disabled && isOpen && filteredOptions.length === 0;
  const shouldShowOptions = !disabled && isOpen && filteredOptions.length > 0;
  const activeOption = filteredOptions[activeOptionIndex] ?? filteredOptions[0];
  const activeOptionId =
    shouldShowOptions && activeOption
      ? `${listboxId}-option-${activeOption.value}`
      : undefined;

  const selectOption = (option: TOption) => {
    onValueChange(option.value);
    setSearchText(option.label);
    setIsOpen(false);
    setActiveOptionIndex(0);
  };

  const selectExactMatchedOption = () => {
    const exactMatchedOption = findExactMatchedOption(options, searchText);

    if (exactMatchedOption) {
      selectOption(exactMatchedOption);
    }
  };

  const moveActiveOption = (offset: number) => {
    if (filteredOptions.length === 0) {
      return;
    }

    setIsOpen(true);
    setActiveOptionIndex((currentIndex) => {
      const nextIndex = currentIndex + offset;

      if (nextIndex < 0) {
        return filteredOptions.length - 1;
      }

      if (nextIndex >= filteredOptions.length) {
        return 0;
      }

      return nextIndex;
    });
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActiveOption(1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActiveOption(-1);
      return;
    }

    if (event.key === "Enter" && shouldShowOptions && activeOption) {
      event.preventDefault();
      selectOption(activeOption);
      return;
    }

    if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleSearchBlur = () => {
    selectExactMatchedOption();
    setIsOpen(false);
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchText(event.target.value);
    onValueChange("");
    setActiveOptionIndex(0);
    setIsOpen(true);
  };

  const handleSearchFocus = () => {
    setIsOpen(true);
  };

  const handleTriggerMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }

    event.preventDefault();
    const inputElement = inputRef.current;

    if (!inputElement) {
      return;
    }

    if (document.activeElement === inputElement) {
      inputElement.blur();
      setIsOpen(false);
      return;
    }

    inputElement.focus();
    setIsOpen(true);
  };

  const handleTriggerClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
  };

  const handleOptionMouseDown = (event: MouseEvent) => {
    event.preventDefault();
  };

  return (
    <div className="relative text-left">
      {name ? <input name={name} type="hidden" value={value} /> : null}
      <div
        onClickCapture={handleTriggerClickCapture}
        onMouseDown={handleTriggerMouseDown}
      >
        <Input
          ref={inputRef}
          aria-activedescendant={activeOptionId}
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={!disabled && isOpen}
          disabled={disabled}
          error={error}
          helperText={helperText}
          label={label}
          leading={leading}
          name={inputName}
          onBlur={handleSearchBlur}
          onChange={handleSearchChange}
          onFocus={handleSearchFocus}
          onKeyDown={handleSearchKeyDown}
          placeholder={placeholder}
          role="combobox"
          trailing={trailing}
          type="text"
          value={searchText}
        />
      </div>

      {shouldShowOptions ? (
        <ul
          className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-2xl border border-(--color-component-select-border-default) bg-white p-1 shadow-(--shadow-component-select-content-raised) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          id={listboxId}
          role="listbox"
        >
          {filteredOptions.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeOptionIndex;

            return (
              <li
                key={option.value}
                aria-selected={isSelected}
                className={cn(
                  "w-full cursor-pointer rounded-xl px-4 py-3 text-base leading-6 text-(--color-semantic-text-neutral-primary)",
                  isSelected || isActive
                    ? "bg-(--color-component-select-content-background-selected)"
                    : "active:bg-(--color-component-select-content-background-pressed)",
                )}
                id={`${listboxId}-option-${option.value}`}
                onClick={() => selectOption(option)}
                onMouseDown={handleOptionMouseDown}
                onMouseEnter={() => setActiveOptionIndex(index)}
                role="option"
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      ) : null}

      {hasNoResult ? (
        <div className="absolute z-20 mt-2 w-full rounded-2xl border border-(--color-component-select-border-default) bg-white px-4 py-3 text-sm text-(--color-semantic-text-neutral-secondary) shadow-(--shadow-component-select-content-raised)">
          {emptyText}
        </div>
      ) : null}
    </div>
  );
}
