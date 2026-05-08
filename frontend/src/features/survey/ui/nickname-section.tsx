import { userValidation } from "@/entities/user";
import { Button, Input } from "@/shared/ui";

export function NicknameSection() {
  return (
    <section aria-labelledby="nickname-section" className="space-y-4">
      <h2
        className="text-sm leading-5 font-medium text-(--color-semantic-text-neutral-primary)"
        id="nickname-section"
      >
        닉네임
      </h2>
      <div className="space-y-2">
        <div className="flex gap-1">
          <div className="min-w-0 flex-1">
            <Input
              id="nickname"
              maxLength={userValidation.nickname.maxLength}
              minLength={userValidation.nickname.minLength}
              name="nickname"
              pattern={userValidation.nickname.pattern.source}
              placeholder="닉네임을 입력해 주세요"
              required
              type="text"
            />
          </div>
          <Button type="button">중복 확인</Button>
        </div>
      </div>
    </section>
  );
}
