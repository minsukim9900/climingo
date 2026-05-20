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
    <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default rounded-2xl border p-3">
      <p className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption-strong">
        선택된 영상
      </p>
      <div className="bg-semantic-surface-container-default mt-2 flex items-center gap-3 rounded-xl p-2">
        <span className="bg-semantic-surface-container-muted text-semantic-brand-primary flex size-14 shrink-0 items-center justify-center rounded-xl">
          <FileVideo className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm truncate">
            {file.name}
          </p>
          <p className="text-semantic-text-neutral-secondary text-caption leading-caption mt-0.5">
            {formatFileSize(file.size)}
          </p>
        </div>
        <button
          aria-label={`${file.name} 영상 제거`}
          className={cn(
            "text-semantic-text-neutral-secondary focus-visible:outline-semantic-border-focus flex size-11 shrink-0 items-center justify-center rounded-full outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
            disabled
              ? "opacity-component-video-upload-disabled cursor-not-allowed"
              : "active:bg-component-interactive-pressed-background active:text-semantic-text-neutral-primary",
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
