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
        "border-semantic-border-neutral-default bg-semantic-surface-container-default shadow-semantic-card-low active:bg-component-interactive-pressed-background focus-within:ring-semantic-border-focus rounded-semantic-surface-3xl relative flex min-h-36 cursor-pointer flex-col items-center justify-center overflow-hidden border-2 border-dashed px-5 py-8 text-center transition-colors focus-within:ring-2 focus-within:ring-offset-2",
        isDragging &&
          "border-semantic-brand-primary bg-semantic-surface-container-muted",
        disabled && "pointer-events-none cursor-not-allowed",
      )}
      htmlFor={inputId}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <UploadDropzoneIcon />
      <span className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm-strong mt-3">
        이미지 선택 또는 드래그
      </span>
      <span className="text-semantic-text-neutral-secondary text-caption leading-caption mt-1">
        {uploadHint}
      </span>
      <input
        accept="image/*"
        className="absolute inset-0 size-full cursor-pointer opacity-0"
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
    <span className="bg-semantic-surface-container-muted text-semantic-brand-primary flex size-12 items-center justify-center rounded-2xl">
      <ImagePlus className="size-6" />
    </span>
  );
}
