import { ImagePlus } from "lucide-react";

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
  return (
    <label
      className={cn(
        "flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-(--color-semantic-border-neutral-default) bg-white px-5 py-8 text-center shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-colors active:bg-(--color-primitive-gray-100)",
        disabled && "pointer-events-none cursor-not-allowed",
      )}
      htmlFor={inputId}
    >
      <UploadDropzoneIcon />
      <span className="mt-3 text-sm leading-5 font-semibold text-(--color-semantic-text-neutral-primary)">
        갤러리에서 이미지 선택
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
        onChange={(event) => {
          onFilesChange(Array.from(event.target.files ?? []));
        }}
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
