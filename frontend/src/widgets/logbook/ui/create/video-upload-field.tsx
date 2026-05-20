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
        "border-semantic-border-neutral-default bg-semantic-surface-container-subtle focus-within:ring-semantic-border-focus relative mt-4 flex h-44 flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed px-6 text-center transition-colors focus-within:ring-2 focus-within:ring-offset-2",
        disabled
          ? "opacity-component-video-upload-disabled cursor-not-allowed"
          : "active:bg-component-interactive-pressed-background cursor-pointer",
      )}
    >
      <input
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        type="file"
        accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
        disabled={disabled}
        onChange={handleVideoChange}
      />
      <CloudUpload className="text-semantic-brand-primary size-7" />
      <span className="text-semantic-text-neutral-primary text-body leading-body font-body-strong mt-3">
        등반 영상 선택
      </span>
      <span className="text-semantic-text-neutral-secondary text-caption leading-caption font-caption mt-1">
        MP4, MOV, WEBM 형식을 지원해요
      </span>
    </label>
  );
}
