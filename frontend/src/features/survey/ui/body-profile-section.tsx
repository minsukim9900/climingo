import { userValidation } from "@/entities/user";
import { Input } from "@/shared/ui";

const metricFields = [
  {
    id: "height",
    label: "키",
    unit: "cm",
    min: userValidation.height.min,
    max: userValidation.height.max,
    placeholder: "173",
  },
  {
    id: "weight",
    label: "몸무게",
    unit: "kg",
    min: userValidation.weight.min,
    max: userValidation.weight.max,
    placeholder: "75",
  },
  {
    id: "reach",
    label: "리치",
    unit: "cm",
    min: userValidation.reach.min,
    max: userValidation.reach.max,
    placeholder: "173",
  },
] as const;

export function BodyProfileSection() {
  return (
    <section aria-labelledby="body-profile-section" className="space-y-4">
      <h2
        className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm"
        id="body-profile-section"
      >
        신체 정보
      </h2>

      <div className="space-y-3">
        {metricFields.map((field) => (
          <Input
            id={field.id}
            inputMode="numeric"
            key={field.id}
            label={field.label}
            max={field.max}
            min={field.min}
            name={field.id}
            placeholder={field.placeholder}
            required
            step="1"
            trailing={field.unit}
            type="number"
            textAlign="end"
          />
        ))}
      </div>
    </section>
  );
}
