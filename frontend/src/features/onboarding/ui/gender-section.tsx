import { Mars, Venus } from "lucide-react";

const genderOptions = [
  {
    value: "M",
    label: "남성",
    icon: <Mars className="size-4" />,
    checked: true,
  },
  {
    value: "F",
    label: "여성",
    icon: <Venus className="size-4" />,
    checked: false,
  },
] as const;

export function GenderSection() {
  return (
    <section aria-labelledby="gender-section" className="space-y-4">
      <h2
        className="text-sm leading-5 font-medium text-(--color-semantic-text-neutral-primary)"
        id="gender-section"
      >
        성별
      </h2>
      <div className="grid grid-cols-2 gap-5">
        {genderOptions.map((option) => (
          <label
            className="flex min-h-21 cursor-pointer items-center gap-4 rounded-3xl border-2 border-(--color-component-toggle-unselected-border) bg-(--color-component-toggle-unselected-background) px-5.5 py-5.5 text-lg leading-7 font-medium text-(--color-component-toggle-unselected-text) transition-colors has-[input:checked]:border-(--color-component-toggle-selected-border) has-[input:checked]:bg-(--color-component-toggle-selected-background) has-[input:checked]:text-(--color-component-toggle-selected-text) has-[input:checked]:shadow-(--shadow-component-toggle-selected)"
            key={option.value}
          >
            <input
              className="peer sr-only"
              defaultChecked={option.checked}
              name="gender"
              type="radio"
              value={option.value}
            />
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--color-component-toggle-unselected-border) text-(--color-component-toggle-unselected-text) peer-checked:bg-(--color-component-toggle-selected-border) peer-checked:text-(--color-semantic-text-on-brand-primary)">
              {option.icon}
            </span>
            {option.label}
          </label>
        ))}
      </div>
    </section>
  );
}
