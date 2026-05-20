import Image from "next/image";
import type { ChangeEvent } from "react";

import { Button } from "@/shared/ui";

export interface SelectedWallImage {
  file: File;
  previewUrl: string;
}

interface WallImageSelectButtonProps {
  onImageSelect: (file: File | null) => void;
  selectedImage: SelectedWallImage | null;
}

export function WallImageSelectButton({
  onImageSelect,
  selectedImage,
}: WallImageSelectButtonProps) {
  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    onImageSelect(event.target.files?.[0] ?? null);
  };

  return (
    <div className="flex flex-col">
      {selectedImage ? (
        <div className="bg-semantic-surface-container-default overflow-hidden rounded-3xl">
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

      <Button asChild shape="pill" size="lg" width="full">
        <label className="cursor-pointer">
          <input
            className="sr-only"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
          {selectedImage ? "벽 사진 다시 선택" : "벽 사진 선택"}
        </label>
      </Button>
    </div>
  );
}
