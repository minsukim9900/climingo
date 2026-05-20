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
  const helperText = isConfirmed
    ? "사용 가능한 닉네임입니다."
    : "기록과 추천 화면에서 사용할 이름이에요.";
  const isButtonDisabled = isCheckDisabled || isConfirmed;

  return (
    <section
      aria-labelledby="nickname-section"
      className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default space-y-4 rounded-[2rem] border p-5 pb-10"
    >
      <h2
        className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm"
        id="nickname-section"
      >
        1. 닉네임
      </h2>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm">
        클라이밍 기록을 구분하기 위한 이름입니다.
      </p>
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
            className="min-h-component-input-height"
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
