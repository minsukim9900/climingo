"use client";

import { useId, useState } from "react";

import { cn } from "@/shared/lib/cn";

import { SelectedImageList } from "./selected-image-list";
import { UploadDropzone } from "./upload-dropzone";
import { UploadFieldHeader } from "./upload-field-header";

export const MAX_ADMIN_IMAGE_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_ADMIN_ANGLE_IMAGE_COUNT = 9;

interface ImageUploadFieldProps {
  description: string;
  disabled?: boolean;
  files: File[];
  maxFileSize?: number;
  maxFiles?: number;
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  requiredAspectRatio?: {
    height: number;
    width: number;
  };
  title: string;
}

export function ImageUploadField({
  description,
  disabled = false,
  files,
  maxFileSize,
  maxFiles,
  multiple = false,
  onFilesChange,
  requiredAspectRatio,
  title,
}: ImageUploadFieldProps) {
  const inputId = useId();
  const [errorMessage, setErrorMessage] = useState("");
  const uploadHint = getUploadHint({ maxFileSize, maxFiles, multiple });

  const handleFilesChange = async (selectedFiles: File[]) => {
    const sizeValidFiles = filterFilesByMaxSize(selectedFiles, maxFileSize);
    const validFiles = await filterFilesByAspectRatio(
      sizeValidFiles,
      requiredAspectRatio,
    );
    const nextFiles = multiple
      ? mergeUniqueFiles(files, validFiles)
      : validFiles.slice(0, maxFiles ?? 1);
    const limitedFiles = limitFiles(nextFiles, maxFiles);

    setErrorMessage(
      getErrorMessage({
        hasCountExceeded: nextFiles.length > limitedFiles.length,
        hasInvalidAspectRatio: validFiles.length !== sizeValidFiles.length,
        hasTooLargeFile: sizeValidFiles.length !== selectedFiles.length,
        maxFileSize,
        maxFiles,
      }),
    );

    if (limitedFiles.length === files.length && validFiles.length === 0) return;

    onFilesChange(limitedFiles);
  };

  const handleRemoveFile = (fileIndex: number) => {
    onFilesChange(files.filter((_, index) => index !== fileIndex));
  };

  return (
    <div
      className={cn(
        "space-y-3",
        disabled && "opacity-component-image-upload-disabled",
      )}
    >
      <UploadFieldHeader description={description} title={title} />
      <UploadDropzone
        disabled={disabled}
        inputId={inputId}
        multiple={multiple}
        onFilesChange={handleFilesChange}
        uploadHint={uploadHint}
      />
      {errorMessage ? (
        <p className="text-semantic-status-error-base text-body-sm leading-body-sm font-body-sm">
          {errorMessage}
        </p>
      ) : null}
      <SelectedImageList files={files} onRemoveFile={handleRemoveFile} />
    </div>
  );
}

function getUploadHint({
  maxFileSize,
  maxFiles,
  multiple,
}: {
  maxFileSize?: number;
  maxFiles?: number;
  multiple: boolean;
}) {
  const fileCountHint = multiple
    ? `최대 ${maxFiles ?? "여러"}장`
    : "대표 이미지 1장";

  if (!maxFileSize) {
    return multiple ? "여러 장 선택 가능" : fileCountHint;
  }

  return `${fileCountHint} · ${formatFileSize(maxFileSize)} 이하`;
}

function filterFilesByMaxSize(files: File[], maxFileSize?: number) {
  if (!maxFileSize) {
    return files;
  }

  return files.filter((file) => file.size <= maxFileSize);
}

function limitFiles(files: File[], maxFiles?: number) {
  if (!maxFiles) {
    return files;
  }

  return files.slice(0, maxFiles);
}

function getErrorMessage({
  hasCountExceeded,
  hasInvalidAspectRatio,
  hasTooLargeFile,
  maxFileSize,
  maxFiles,
}: {
  hasCountExceeded: boolean;
  hasInvalidAspectRatio: boolean;
  hasTooLargeFile: boolean;
  maxFileSize?: number;
  maxFiles?: number;
}) {
  if (hasTooLargeFile && maxFileSize) {
    return `${formatFileSize(maxFileSize)} 이하 이미지만 업로드할 수 있어요.`;
  }

  if (hasInvalidAspectRatio) {
    return "3:4 비율의 이미지만 업로드할 수 있어요.";
  }

  if (hasCountExceeded && maxFiles) {
    return `최대 ${maxFiles}장까지 업로드할 수 있어요.`;
  }

  return "";
}

function formatFileSize(size: number) {
  return `${Math.round(size / 1024 / 1024)}MB`;
}

async function filterFilesByAspectRatio(
  files: File[],
  requiredAspectRatio?: { height: number; width: number },
) {
  if (!requiredAspectRatio) {
    return files;
  }

  const validationResults = await Promise.all(
    files.map(async (file) => ({
      file,
      isValid: await hasAspectRatio(file, requiredAspectRatio),
    })),
  );

  return validationResults
    .filter((result) => result.isValid)
    .map((result) => result.file);
}

function hasAspectRatio(
  file: File,
  requiredAspectRatio: { height: number; width: number },
) {
  return new Promise<boolean>((resolve) => {
    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      resolve(
        image.naturalWidth * requiredAspectRatio.height ===
          image.naturalHeight * requiredAspectRatio.width,
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      resolve(false);
    };

    image.src = imageUrl;
  });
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
