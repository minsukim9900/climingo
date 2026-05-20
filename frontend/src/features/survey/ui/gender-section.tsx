"use client";

import { useState } from "react";

import { Toggle } from "@/shared/ui";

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

export function GenderSection() {
  const [selectedGender, setSelectedGender] = useState("M");

  return (
    <section aria-labelledby="gender-section" className="space-y-4">
      <h2
        className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm"
        id="gender-section"
      >
        성별
      </h2>
      <input name="gender" type="hidden" value={selectedGender} />
      <div className="grid grid-cols-2 gap-3">
        {genderOptions.map((option) => (
          <Toggle
            className="text-body leading-body min-h-12 min-w-0 justify-center rounded-2xl px-4 py-3"
            key={option.value}
            onPressedChange={() => setSelectedGender(option.value)}
            pressed={selectedGender === option.value}
          >
            {option.label}
          </Toggle>
        ))}
      </div>
    </section>
  );
}
