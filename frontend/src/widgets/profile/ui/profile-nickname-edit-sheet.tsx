"use client";

import { useState } from "react";

import { useUpdateNickname } from "@/features/profile-edit";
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

interface ProfileNicknameEditSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentNickname?: string;
}

export function ProfileNicknameEditSheet({
  open,
  onOpenChange,
  currentNickname,
}: ProfileNicknameEditSheetProps) {
  const [value, setValue] = useState(currentNickname ?? "");
  const [error, setError] = useState<string | undefined>();
  const { mutate, isPending } = useUpdateNickname();

  const validate = (v: string) => {
    const { minLength, maxLength, pattern } = userValidation.nickname;
    if (v.length < minLength || v.length > maxLength)
      return `닉네임은 ${minLength}~${maxLength}자여야 해요`;
    if (!pattern.test(v)) return "한글, 영문, 숫자, _만 사용 가능해요";
    return undefined;
  };

  const handleSubmit = () => {
    const err = validate(value);
    if (err) {
      setError(err);
      return;
    }
    mutate({ nickname: value }, { onSuccess: () => onOpenChange(false) });
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>닉네임 수정</BottomSheetTitle>
        </BottomSheetHeader>
        <BottomSheetDismiss />
        <div className="flex flex-col gap-6 pb-2 pt-2">
          <Input
            label="닉네임"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(undefined);
            }}
            error={error}
            maxLength={userValidation.nickname.maxLength}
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
