"use client";

import { useId } from "react";

import { cn } from "@/shared/lib/cn";

import { SelectedImageList } from "./selected-image-list";
import { UploadDropzone } from "./upload-dropzone";
import { UploadFieldHeader } from "./upload-field-header";

interface ImageUploadFieldProps {
  description: string;
  disabled?: boolean;
  files: File[];
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  title: string;
}

export function ImageUploadField({
  description,
  disabled = false,
  files,
  multiple = false,
  onFilesChange,
  title,
}: ImageUploadFieldProps) {
  const inputId = useId();
  const uploadHint = multiple ? "여러 장 선택 가능" : "대표 이미지 1장";

  const handleFilesChange = (selectedFiles: File[]) => {
    if (!multiple) {
      onFilesChange(selectedFiles.slice(0, 1));
      return;
    }

    onFilesChange(mergeUniqueFiles(files, selectedFiles));
  };

  const handleRemoveFile = (fileIndex: number) => {
    onFilesChange(files.filter((_, index) => index !== fileIndex));
  };

  return (
    <div className={cn("space-y-3", disabled && "opacity-45")}>
      <UploadFieldHeader description={description} title={title} />
      <UploadDropzone
        disabled={disabled}
        inputId={inputId}
        multiple={multiple}
        onFilesChange={handleFilesChange}
        uploadHint={uploadHint}
      />
      <SelectedImageList files={files} onRemoveFile={handleRemoveFile} />
    </div>
  );
}

function mergeUniqueFiles(currentFiles: File[], selectedFiles: File[]) {
  const fileMap = new Map<string, File>();

  [...currentFiles, ...selectedFiles].forEach((file) => {
    fileMap.set(getFileKey(file), file);
  });

  return Array.from(fileMap.values());
}

function getFileKey(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}
