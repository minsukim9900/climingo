import { userValidation } from "@/entities/user";

const metricFields = [
  {
    id: "height",
    label: "키",
    helperText: "Your total stature",
    unit: "cm",
    min: userValidation.height.min,
    max: userValidation.height.max,
    placeholder: "173",
  },
  {
    id: "weight",
    label: "몸무게",
    helperText: "Current body mass",
    unit: "kg",
    min: userValidation.weight.min,
    max: userValidation.weight.max,
    placeholder: "75",
  },
  {
    id: "reach",
    label: "리치",
    helperText: "Arm span length",
    unit: "cm",
    min: userValidation.reach.min,
    max: userValidation.reach.max,
    placeholder: "173",
  },
] as const;

export function BodyProfileSection() {
  return (
    <section aria-labelledby="body-profile-section" className="pt-2">
      <div className="flex items-center gap-4">
        <h2
          className="shrink-0 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)"
          id="body-profile-section"
        >
          신체 정보
        </h2>
        <span className="h-0.5 flex-1 rounded-full bg-(--color-semantic-border-neutral-default)" />
      </div>

      <div className="mt-8 space-y-8">
        {metricFields.map((field) => (
          <div
            className="flex items-center justify-between gap-5"
            key={field.id}
          >
            <div className="min-w-0">
              <label
                className="block text-base leading-5 font-medium text-[#564338]"
                htmlFor={field.id}
              >
                {field.label}
              </label>
              <p className="mt-0.5 text-xs leading-4 text-[rgba(86,67,56,0.6)]">
                {field.helperText}
              </p>
            </div>
            <div className="flex h-12 w-32 items-center rounded-(--radius-component-input-card) border border-(--color-component-input-border-default) bg-(--color-component-input-card-background) px-4 focus-within:border-2 focus-within:border-(--color-component-input-border-focus)">
              <input
                className="min-w-0 flex-1 bg-transparent text-right text-base leading-6 text-(--color-component-input-text) outline-none placeholder:text-(--color-component-input-placeholder)"
                id={field.id}
                inputMode="numeric"
                max={field.max}
                min={field.min}
                name={field.id}
                placeholder={field.placeholder}
                required
                step="1"
                type="number"
              />
              <span className="ml-2 shrink-0 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
                {field.unit}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
