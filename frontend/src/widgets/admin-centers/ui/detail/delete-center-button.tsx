"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/shared/ui";

interface DeleteCenterButtonProps {
  centerName: string;
}

export function DeleteCenterButton({ centerName }: DeleteCenterButtonProps) {
  return (
    <Button
      className="border-semantic-status-error-border-subtle bg-semantic-status-error-bg text-semantic-status-error-base active:border-semantic-status-error-border-subtle active:bg-semantic-status-error-bg active:text-semantic-status-error-fg"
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
