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
    <div className="rounded-2xl bg-(--color-semantic-surface-container-muted) p-3">
      <p className="text-xs leading-4 font-semibold text-(--color-semantic-text-neutral-secondary)">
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
    <li className="flex items-center gap-3 rounded-xl bg-white p-2">
      <SelectedImagePreview file={file} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm leading-5 font-medium text-(--color-semantic-text-neutral-primary)">
          {file.name}
        </p>
        <p className="mt-0.5 text-xs leading-4 text-(--color-semantic-text-neutral-secondary)">
          {formatFileSize(file.size)}
        </p>
      </div>
      <button
        aria-label={`${file.name} 이미지 제거`}
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-(--color-semantic-text-neutral-secondary) transition-colors active:bg-(--color-primitive-gray-100) active:text-(--color-semantic-text-neutral-primary)"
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
    <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-(--color-primitive-gray-100)">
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
