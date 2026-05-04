import { userValidation } from "@/entities/user";
import { Button } from "@/shared/ui";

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
          <div className="flex h-14 min-w-0 flex-1 items-center rounded-(--radius-component-input-card) border border-(--color-component-input-border-default) bg-(--color-component-input-card-background) px-4 focus-within:border-2 focus-within:border-(--color-component-input-border-focus)">
            <input
              className="w-full bg-transparent text-base leading-6 text-(--color-component-input-text) outline-none placeholder:text-(--color-component-input-placeholder)"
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
          <Button
            className="h-14 w-22 px-0"
            style={{
              fontSize: "var(--text-sm)",
              lineHeight: "var(--leading-sm)",
            }}
            type="button"
          >
            중복 확인
          </Button>
        </div>
      </div>
    </section>
  );
}
