import { type ChangeEvent } from "react";

import { CloudUpload } from "lucide-react";

import { cn } from "@/shared/lib/cn";

interface VideoUploadFieldProps {
  disabled?: boolean;
  onVideoSelect: (file: File | null) => void;
}

export function VideoUploadField({
  disabled = false,
  onVideoSelect,
}: VideoUploadFieldProps) {
  const handleVideoChange = (event: ChangeEvent<HTMLInputElement>) => {
    onVideoSelect(event.currentTarget.files?.[0] ?? null);
    event.currentTarget.value = "";
  };

  return (
    <label
      className={cn(
        "mt-4 flex h-40 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-(--color-semantic-border-neutral-default) bg-white px-6 text-center transition-colors",
        disabled
          ? "cursor-not-allowed opacity-60"
          : "cursor-pointer active:bg-(--color-primitive-gray-100)",
      )}
    >
      <input
        className="sr-only"
        type="file"
        accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
        disabled={disabled}
        onChange={handleVideoChange}
      />
      <CloudUpload className="size-7 text-(--color-semantic-brand-primary)" />
      <span className="mt-3 text-base leading-6 font-medium text-(--color-semantic-text-neutral-primary)">
        등반 영상 선택
      </span>
    </label>
  );
}
