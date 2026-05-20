"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/shared/ui";

interface DeleteCenterButtonProps {
  centerName: string;
}

export function DeleteCenterButton({ centerName }: DeleteCenterButtonProps) {
  return (
    <Button
      disabled
      shape="pill"
      size="sm"
      title={`${centerName} 삭제는 운영 정책 확인 후 제공됩니다.`}
      type="button"
      variant="danger"
    >
      <Trash2 className="size-4" />
      삭제
    </Button>
  );
}
