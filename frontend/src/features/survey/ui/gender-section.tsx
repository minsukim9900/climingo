"use client";

import type { UserGender } from "@/entities/user";

import { cn } from "@/shared/lib/cn";

const genderOptions = [
  {
    value: "M",
    label: "남성",
  },
  {
    value: "F",
    label: "여성",
  },
] as const;

interface GenderSectionProps {
  selectedGender: UserGender | "";
  onGenderChange: (gender: UserGender) => void;
}

export function GenderSection({
  selectedGender,
  onGenderChange,
}: GenderSectionProps) {
  return (
    <section
      aria-labelledby="gender-section"
      className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default space-y-4 rounded-[2rem] border p-5"
    >
      <h2
        className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm"
        id="gender-section"
      >
        2. 성별
      </h2>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm">
        추천 모델의 기본 기준을 맞추기 위해 사용돼요.
      </p>
      <input name="gender" type="hidden" value={selectedGender} />
      <div
        aria-describedby="gender-helper"
        aria-label="성별 선택"
        className="grid grid-cols-2 gap-2.5"
        role="group"
      >
        {genderOptions.map((option) => {
          const isSelected = selectedGender === option.value;

          return (
            <button
              aria-pressed={isSelected}
              className={cn(
                "focus-visible:outline-semantic-border-focus text-body-sm leading-body-sm font-body-sm-strong flex min-h-14 items-center gap-2.5 rounded-2xl border px-4 py-3 text-left outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                isSelected
                  ? "border-semantic-brand-primary bg-semantic-surface-brand-subtle text-semantic-brand-primary shadow-component-toggle-selected"
                  : "border-semantic-border-neutral-default bg-semantic-surface-container-subtle text-semantic-text-neutral-primary active:bg-semantic-surface-container-pressed",
              )}
              key={option.value}
              onClick={() => onGenderChange(option.value)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border",
                  isSelected
                    ? "border-semantic-brand-primary bg-semantic-brand-primary"
                    : "border-semantic-border-neutral-strong bg-semantic-surface-container-default",
                )}
              >
                {isSelected ? (
                  <span className="bg-semantic-surface-container-default size-2 rounded-full" />
                ) : null}
              </span>
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
