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
    <section
      aria-labelledby="body-profile-section"
      className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default space-y-4 rounded-[2rem] border p-5"
    >
      <h2
        className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm"
        id="body-profile-section"
      >
        3. 신체 정보
      </h2>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm">
        키, 몸무게, 리치는 루트 거리감과 움직임 추천을 맞추는 데 사용돼요.
      </p>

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
