import { FileVideo, X } from "lucide-react";

import { cn } from "@/shared/lib/cn";

interface SelectedVideoFileProps {
  disabled?: boolean;
  file: File;
  onRemove: () => void;
}

export function SelectedVideoFile({
  disabled = false,
  file,
  onRemove,
}: SelectedVideoFileProps) {
  return (
    <div className="rounded-2xl bg-(--color-semantic-surface-container-muted) p-3">
      <p className="text-xs leading-4 font-semibold text-(--color-semantic-text-neutral-secondary)">
        선택된 영상
      </p>
      <div className="mt-2 flex items-center gap-3 rounded-xl bg-white p-2">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-(--color-primitive-gray-100) text-(--color-semantic-brand-primary)">
          <FileVideo className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-5 font-medium text-(--color-semantic-text-neutral-primary)">
            {file.name}
          </p>
          <p className="mt-0.5 text-xs leading-4 text-(--color-semantic-text-neutral-secondary)">
            {formatFileSize(file.size)}
          </p>
        </div>
        <button
          aria-label={`${file.name} 영상 제거`}
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full text-(--color-semantic-text-neutral-secondary) transition-colors",
            disabled
              ? "cursor-not-allowed opacity-60"
              : "active:bg-(--color-primitive-gray-100) active:text-(--color-semantic-text-neutral-primary)",
          )}
          disabled={disabled}
          onClick={onRemove}
          type="button"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}

function formatFileSize(size: number) {
  const kilobytes = size / 1024;

  if (kilobytes < 1024) {
    return `${Math.max(1, Math.round(kilobytes))}KB`;
  }

  return `${(kilobytes / 1024).toFixed(1)}MB`;
}
