"use client";

import { type ChangeEvent, useEffect, useRef, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { problemQueryKeys } from "@/entities/problem";
import { userQueryKeys } from "@/entities/user";

import { bodyImageUploadMutations } from "../api/body-image-upload.mutations";
import {
  getBodyImageValidationMessage,
  validateBodyImageFile,
} from "../lib/validate-body-image-file";

export function useBodyImageUpload() {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );

  const mutation = useMutation({
    ...bodyImageUploadMutations.upload(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userQueryKeys.me() });
      void queryClient.invalidateQueries({ queryKey: problemQueryKeys.all });
    },
  });

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const pickFile = () => inputRef.current?.click();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setValidationMessage(null);

    const validationError = validateBodyImageFile(file);
    if (validationError) {
      setValidationMessage(getBodyImageValidationMessage(validationError));
      return;
    }

    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(file));

    mutation.mutate({ file });
  };

  return {
    inputRef,
    pickFile,
    handleFileChange,
    previewUrl,
    isUploading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    errorMessage:
      validationMessage ??
      (mutation.isError ? "업로드에 실패했어요. 다시 시도해 주세요." : null),
  };
}
