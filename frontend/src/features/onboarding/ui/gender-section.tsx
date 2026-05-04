"use client";

import { useState } from "react";

import { Mars, Venus } from "lucide-react";

import { Toggle } from "@/shared/ui";

const genderOptions = [
  {
    value: "M",
    label: "남성",
    icon: <Mars className="size-4" />,
  },
  {
    value: "F",
    label: "여성",
    icon: <Venus className="size-4" />,
  },
] as const;

export function GenderSection() {
  const [selectedGender, setSelectedGender] = useState("M");

  return (
    <section aria-labelledby="gender-section" className="space-y-4">
      <h2
        className="text-sm leading-5 font-medium text-(--color-semantic-text-neutral-primary)"
        id="gender-section"
      >
        성별
      </h2>
      <input name="gender" type="hidden" value={selectedGender} />
      <div className="grid grid-cols-2 gap-5">
        {genderOptions.map((option) => (
          <Toggle
            icon={option.icon}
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
