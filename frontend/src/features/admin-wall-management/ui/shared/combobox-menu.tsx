import { Plus, Trash2 } from "lucide-react";

interface ComboboxMenuProps {
  canAdd: boolean;
  inputValue: string;
  onAdd: () => void;
  onRemoveOption: (option: string) => void;
  onSelectOption: (option: string) => void;
  open: boolean;
  options: string[];
}

export function ComboboxMenu({
  canAdd,
  inputValue,
  onAdd,
  onRemoveOption,
  onSelectOption,
  open,
  options,
}: ComboboxMenuProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-3xl border border-(--color-semantic-border-neutral-default) bg-white p-2 shadow-[0_16px_40px_rgba(0,0,0,0.14)]">
      <ComboboxOptionList
        onRemoveOption={onRemoveOption}
        onSelectOption={onSelectOption}
        options={options}
      />
      <AddCenterOptionButton
        inputValue={inputValue}
        onAdd={onAdd}
        visible={canAdd}
      />
    </div>
  );
}

function ComboboxOptionList({
  onRemoveOption,
  onSelectOption,
  options,
}: {
  onRemoveOption: (option: string) => void;
  onSelectOption: (option: string) => void;
  options: string[];
}) {
  return (
    <div className="max-h-60 overflow-y-auto">
      {options.map((option) => (
        <ComboboxOptionRow
          key={option}
          onRemove={() => onRemoveOption(option)}
          onSelect={() => onSelectOption(option)}
          option={option}
        />
      ))}
    </div>
  );
}

function ComboboxOptionRow({
  onRemove,
  onSelect,
  option,
}: {
  onRemove: () => void;
  onSelect: () => void;
  option: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-2xl hover:bg-(--color-semantic-surface-container-muted)">
      <button
        className="min-w-0 flex-1 truncate px-3 py-3 text-left text-sm leading-5 text-(--color-semantic-text-neutral-primary)"
        onClick={onSelect}
        type="button"
      >
        {option}
      </button>
      <button
        aria-label={`${option} 삭제`}
        className="mr-2 inline-flex size-8 items-center justify-center rounded-full text-(--color-semantic-text-neutral-secondary) active:bg-(--color-primitive-gray-200)"
        onClick={onRemove}
        type="button"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

function AddCenterOptionButton({
  inputValue,
  onAdd,
  visible,
}: {
  inputValue: string;
  onAdd: () => void;
  visible: boolean;
}) {
  if (!visible) {
    return null;
  }

  return (
    <button
      className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-(--color-semantic-surface-container-muted) px-3 py-3 text-sm leading-5 font-semibold text-(--color-semantic-brand-primary)"
      onClick={onAdd}
      type="button"
    >
      <Plus className="size-4" />
      {inputValue} 추가하기
    </button>
  );
}
