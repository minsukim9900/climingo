import Image from "next/image";
import type { ChangeEvent } from "react";

import { Button } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

export interface SelectedWallImage {
  file: File;
  previewUrl: string;
}

interface WallImageSelectButtonProps {
  disabled?: boolean;
  onImageSelect: (file: File | null) => void;
  selectedImage: SelectedWallImage | null;
}

export function WallImageSelectButton({
  disabled = false,
  onImageSelect,
  selectedImage,
}: WallImageSelectButtonProps) {
  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    onImageSelect(event.target.files?.[0] ?? null);
  };

  return (
    <div className="flex flex-col gap-3">
      {selectedImage ? (
        <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default overflow-hidden rounded-3xl border">
          <div className="relative aspect-4/3 w-full">
            <Image
              alt="선택한 벽 사진 미리보기"
              className="object-cover"
              fill
              sizes="(max-width: 480px) 100vw, 480px"
              src={selectedImage.previewUrl}
              unoptimized
            />
          </div>
          <p className="text-semantic-text-neutral-secondary text-body-sm font-body-sm truncate px-4 py-3">
            {selectedImage.file.name}
          </p>
        </div>
      ) : null}

      <Button
        asChild
        className={disabled ? "opacity-component-button-disabled" : undefined}
        shape="pill"
        size="lg"
        width="full"
      >
        <label
          aria-disabled={disabled}
          className={cn(
            "focus-within:ring-semantic-border-focus relative cursor-pointer overflow-hidden focus-within:ring-2 focus-within:ring-offset-2",
            disabled && "pointer-events-none cursor-not-allowed",
          )}
        >
          <input
            accept="image/*"
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            disabled={disabled}
            onChange={handleImageChange}
            type="file"
          />
          {selectedImage ? "다른 벽 사진 선택" : "벽 사진 고르기"}
        </label>
      </Button>
    </div>
  );
}
