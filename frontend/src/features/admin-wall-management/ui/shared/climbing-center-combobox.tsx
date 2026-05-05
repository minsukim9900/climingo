"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/cn";

import { ComboboxInput } from "./combobox-input";
import { ComboboxMenu } from "./combobox-menu";

interface ClimbingCenterComboboxProps {
  disabled?: boolean;
  initialOptions: string[];
  onValueChange: (value: string) => void;
  value: string;
}

export function ClimbingCenterCombobox({
  disabled = false,
  initialOptions,
  onValueChange,
  value,
}: ClimbingCenterComboboxProps) {
  const [options, setOptions] = useState(initialOptions);
  const [inputValue, setInputValue] = useState(value);
  const [open, setOpen] = useState(false);
  const normalizedInput = inputValue.trim();
  const canAdd =
    normalizedInput.length > 0 && !options.includes(normalizedInput);

  const selectValue = (nextValue: string) => {
    setInputValue(nextValue);
    onValueChange(nextValue);
    setOpen(false);
  };

  const addOption = () => {
    if (!canAdd) return;

    setOptions((previousOptions) => [...previousOptions, normalizedInput]);
    selectValue(normalizedInput);
  };

  const removeOption = (option: string) => {
    setOptions((previousOptions) =>
      previousOptions.filter((item) => item !== option),
    );
    if (inputValue === option) {
      setInputValue("");
      onValueChange("");
    }
  };

  return (
    <div className={cn("relative space-y-1.5", disabled && "opacity-45")}>
      <ComboboxInput
        disabled={disabled}
        onInputChange={(nextValue) => {
          setInputValue(nextValue);
          onValueChange(nextValue);
          setOpen(true);
        }}
        onOpenChange={() => setOpen((previousOpen) => !previousOpen)}
        onOpenRequest={() => setOpen(true)}
        value={inputValue}
      />
      <ComboboxMenu
        canAdd={canAdd}
        inputValue={normalizedInput}
        onAdd={addOption}
        onRemoveOption={removeOption}
        onSelectOption={selectValue}
        open={open && !disabled}
        options={options}
      />
    </div>
  );
}
