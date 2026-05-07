"use client";

import { ImagePlus } from "lucide-react";
import { type ChangeEvent, type DragEvent, useState } from "react";

import { cn } from "@/shared/lib/cn";

interface UploadDropzoneProps {
  disabled: boolean;
  inputId: string;
  multiple: boolean;
  onFilesChange: (files: File[]) => void;
  uploadHint: string;
}

export function UploadDropzone({
  disabled,
  inputId,
  multiple,
  onFilesChange,
  uploadHint,
}: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDragOver = (event: DragEvent) => {
    if (disabled) return;

    event.preventDefault();
    setIsDragging(true);
  };

  const handleDrop = (event: DragEvent) => {
    if (disabled) return;

    event.preventDefault();
    setIsDragging(false);

    const droppedImages = Array.from(event.dataTransfer.files).filter((file) =>
      file.type.startsWith("image/"),
    );

    if (droppedImages.length === 0) return;

    onFilesChange(droppedImages);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFilesChange(Array.from(event.currentTarget.files ?? []));
    event.currentTarget.value = "";
  };

  return (
    <label
      aria-disabled={disabled}
      className={cn(
        "flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-(--color-semantic-border-neutral-default) bg-white px-5 py-8 text-center shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-colors active:bg-(--color-primitive-gray-100)",
        isDragging &&
          "border-(--color-semantic-brand-primary) bg-(--color-semantic-surface-container-muted)",
        disabled && "pointer-events-none cursor-not-allowed",
      )}
      htmlFor={inputId}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <UploadDropzoneIcon />
      <span className="mt-3 text-sm leading-5 font-semibold text-(--color-semantic-text-neutral-primary)">
        이미지 선택 또는 드래그
      </span>
      <span className="mt-1 text-xs leading-4 text-(--color-semantic-text-neutral-secondary)">
        {uploadHint}
      </span>
      <input
        accept="image/*"
        className="sr-only"
        disabled={disabled}
        id={inputId}
        multiple={multiple}
        onChange={handleFileChange}
        type="file"
      />
    </label>
  );
}

function UploadDropzoneIcon() {
  return (
    <span className="flex size-12 items-center justify-center rounded-2xl bg-(--color-semantic-surface-container-muted) text-(--color-semantic-brand-primary)">
      <ImagePlus className="size-6" />
    </span>
  );
}
