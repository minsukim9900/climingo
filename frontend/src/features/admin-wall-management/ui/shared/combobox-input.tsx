import { ChevronDown } from "lucide-react";

interface ComboboxInputProps {
  disabled: boolean;
  onInputChange: (value: string) => void;
  onOpenChange: () => void;
  onOpenRequest: () => void;
  value: string;
}

export function ComboboxInput({
  disabled,
  onInputChange,
  onOpenChange,
  onOpenRequest,
  value,
}: ComboboxInputProps) {
  return (
    <>
      <label className="[font-family:var(--font-input-label)] text-(length:--text-input-label) leading-(--leading-input-label) [font-weight:var(--font-weight-input-label)] text-(--color-semantic-text-neutral-primary)">
        암장 위치
      </label>
      <div className="flex h-(--spacing-component-input-height) items-center gap-2 rounded-(--radius-component-input-card) border border-(--color-component-input-border-default) bg-white px-4 focus-within:border-2 focus-within:border-(--color-component-input-border-focus)">
        <input
          className="min-w-0 flex-1 border-0 bg-transparent text-(--color-component-input-text) outline-none placeholder:text-(--color-component-input-placeholder)"
          disabled={disabled}
          onChange={(event) => onInputChange(event.target.value)}
          onFocus={onOpenRequest}
          placeholder="암장을 선택하거나 입력하세요"
          type="text"
          value={value}
        />
        <button
          aria-label="암장 목록 열기"
          className="inline-flex size-8 items-center justify-center rounded-full text-(--color-component-input-icon)"
          disabled={disabled}
          onClick={onOpenChange}
          type="button"
        >
          <ChevronDown className="size-5" />
        </button>
      </div>
    </>
  );
}
