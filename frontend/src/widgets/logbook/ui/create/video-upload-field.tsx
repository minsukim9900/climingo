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
        "border-semantic-border-neutral-default bg-semantic-surface-container-default mt-4 flex h-40 flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 text-center transition-colors",
        disabled
          ? "opacity-component-video-upload-disabled cursor-not-allowed"
          : "active:bg-component-interactive-pressed-background cursor-pointer",
      )}
    >
      <input
        className="sr-only"
        type="file"
        accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
        disabled={disabled}
        onChange={handleVideoChange}
      />
      <CloudUpload className="text-semantic-brand-primary size-7" />
      <span className="text-semantic-text-neutral-primary text-body leading-body font-body mt-3">
        등반 영상 선택
      </span>
    </label>
  );
}
