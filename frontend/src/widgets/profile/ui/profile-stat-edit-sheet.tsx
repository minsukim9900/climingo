"use client";

import { useState } from "react";

import {
  useUpdateHeight,
  useUpdateWeight,
  useUpdateReach,
} from "@/features/profile-edit";
import { userValidation } from "@/entities/user";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDismiss,
  BottomSheetHeader,
  BottomSheetTitle,
  Button,
  Input,
} from "@/shared/ui";

export type StatField = "height" | "weight" | "reach";

const statConfig: Record<
  StatField,
  { label: string; unit: string; validation: { min: number; max: number } }
> = {
  height: { label: "키", unit: "cm", validation: userValidation.height },
  weight: { label: "몸무게", unit: "kg", validation: userValidation.weight },
  reach: { label: "리치", unit: "cm", validation: userValidation.reach },
};

interface ProfileStatEditSheetProps {
  field: StatField;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentValue?: number | null;
}

export function ProfileStatEditSheet({
  field,
  open,
  onOpenChange,
  currentValue,
}: ProfileStatEditSheetProps) {
  const [value, setValue] = useState(
    currentValue != null ? String(currentValue) : "",
  );
  const [error, setError] = useState<string | undefined>();

  const updateHeight = useUpdateHeight();
  const updateWeight = useUpdateWeight();
  const updateReach = useUpdateReach();

  const config = statConfig[field];
  const isPending =
    updateHeight.isPending || updateWeight.isPending || updateReach.isPending;

  const validate = (v: string) => {
    const num = Number(v);
    if (!v || isNaN(num)) return "올바른 숫자를 입력해주세요";
    const { min, max } = config.validation;
    if (num < min || num > max) return `${min}~${max} 사이의 값을 입력해주세요`;
    return undefined;
  };

  const handleSubmit = () => {
    const err = validate(value);
    if (err) {
      setError(err);
      return;
    }
    const num = Number(value);
    const onSuccess = () => onOpenChange(false);
    if (field === "height") updateHeight.mutate({ height: num }, { onSuccess });
    else if (field === "weight")
      updateWeight.mutate({ weight: num }, { onSuccess });
    else updateReach.mutate({ reach: num }, { onSuccess });
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>{config.label} 수정</BottomSheetTitle>
        </BottomSheetHeader>
        <BottomSheetDismiss />
        <div className="flex flex-col gap-6 pt-2 pb-2">
          <Input
            label={config.label}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(undefined);
            }}
            error={error}
            type="number"
            inputMode="decimal"
            trailing={
              <span className="text-semantic-text-neutral-secondary text-body-sm">
                {config.unit}
              </span>
            }
          />
          <Button
            raised
            width="full"
            onClick={handleSubmit}
            disabled={isPending}
          >
            저장
          </Button>
        </div>
      </BottomSheetContent>
    </BottomSheet>
  );
}
