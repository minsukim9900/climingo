import type { ChangeEventHandler } from "react";

import { userValidation } from "@/entities/user";
import { Button, Input } from "@/shared/ui";

interface NicknameSectionProps {
  error?: string;
  isCheckDisabled?: boolean;
  isChecking: boolean;
  isConfirmed: boolean;
  nickname: string;
  onNicknameChange: ChangeEventHandler<HTMLInputElement>;
  onNicknameCheck: () => void;
}

function getCheckButtonLabel(isChecking: boolean, isConfirmed: boolean) {
  if (isChecking) {
    return "확인 중";
  }

  if (isConfirmed) {
    return "확인 완료";
  }

  return "중복 확인";
}

export function NicknameSection({
  error,
  isCheckDisabled = false,
  isChecking,
  isConfirmed,
  nickname,
  onNicknameChange,
  onNicknameCheck,
}: NicknameSectionProps) {
  const checkButtonLabel = getCheckButtonLabel(isChecking, isConfirmed);
  const helperText = isConfirmed ? "사용 가능한 닉네임입니다." : undefined;
  const isButtonDisabled = isCheckDisabled || isConfirmed;

  return (
    <section aria-labelledby="nickname-section" className="space-y-4">
      <h2
        className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm"
        id="nickname-section"
      >
        닉네임
      </h2>
      <div className="space-y-2">
        <div className="flex gap-1">
          <div className="min-w-0 flex-1">
            <Input
              id="nickname"
              error={error}
              helperText={helperText}
              maxLength={userValidation.nickname.maxLength}
              minLength={userValidation.nickname.minLength}
              name="nickname"
              onChange={onNicknameChange}
              pattern={userValidation.nickname.pattern.source}
              placeholder="닉네임을 입력해 주세요"
              required
              type="text"
              value={nickname}
            />
          </div>
          <Button
            disabled={isButtonDisabled}
            onClick={onNicknameCheck}
            type="button"
          >
            {checkButtonLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}
