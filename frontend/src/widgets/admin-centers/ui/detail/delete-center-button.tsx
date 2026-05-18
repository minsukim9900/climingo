"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/shared/ui";

interface DeleteCenterButtonProps {
  centerName: string;
}

export function DeleteCenterButton({ centerName }: DeleteCenterButtonProps) {
  return (
    <Button
      className="border-red-200 bg-red-50 text-red-600 active:border-red-200 active:bg-red-100 active:text-red-700"
      disabled
      shape="pill"
      size="sm"
      title={`${centerName} 삭제 API가 없어 현재 비활성화되어 있어요.`}
      type="button"
      variant="secondary"
    >
      <Trash2 className="size-4" />
      삭제
    </Button>
  );
}
