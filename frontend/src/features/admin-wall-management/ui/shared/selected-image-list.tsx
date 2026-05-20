"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/shared/lib/cn";

interface SelectedImageListProps {
  files: File[];
  onRemoveFile: (fileIndex: number) => void;
}

export function SelectedImageList({
  files,
  onRemoveFile,
}: SelectedImageListProps) {
  const shouldScroll = files.length >= 5;

  if (files.length === 0) {
    return null;
  }

  return (
    <div className="bg-semantic-surface-container-muted rounded-2xl p-3">
      <p className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption-strong">
        선택된 이미지 {files.length}장
      </p>
      <ul
        className={cn(
          "mt-2 space-y-2",
          shouldScroll &&
            "max-h-[22.25rem] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        {files.map((file, index) => (
          <SelectedImageListItem
            file={file}
            key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
            onRemove={() => onRemoveFile(index)}
          />
        ))}
      </ul>
    </div>
  );
}

function SelectedImageListItem({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  return (
    <li className="bg-semantic-surface-container-default flex items-center gap-3 rounded-xl p-2">
      <SelectedImagePreview file={file} />
      <div className="min-w-0 flex-1">
        <p className="text-semantic-text-neutral-primary text-body-sm leading-body-sm font-body-sm truncate">
          {file.name}
        </p>
        <p className="text-semantic-text-neutral-secondary text-caption leading-caption mt-0.5">
          {formatFileSize(file.size)}
        </p>
      </div>
      <button
        aria-label={`${file.name} 이미지 제거`}
        className="text-semantic-text-neutral-secondary active:bg-component-interactive-pressed-background active:text-semantic-text-neutral-primary focus-visible:outline-semantic-border-focus flex size-11 shrink-0 items-center justify-center rounded-full outline-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={onRemove}
        type="button"
      >
        <X className="size-4" />
      </button>
    </li>
  );
}

function SelectedImagePreview({ file }: { file: File }) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const previewTimerId = window.setTimeout(() => {
      setPreviewUrl(objectUrl);
    }, 0);

    return () => {
      window.clearTimeout(previewTimerId);
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  return (
    <div className="bg-semantic-surface-container-muted size-14 shrink-0 overflow-hidden rounded-xl">
      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" className="h-full w-full object-cover" src={previewUrl} />
      ) : null}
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
