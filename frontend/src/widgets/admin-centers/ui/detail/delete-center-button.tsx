"use client";

import { useRouter } from "next/navigation";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/shared/ui";

interface DeleteCenterButtonProps {
  centerName: string;
}

export function DeleteCenterButton({ centerName }: DeleteCenterButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        className="border-red-200 bg-red-50 text-red-600 active:border-red-200 active:bg-red-100 active:text-red-700"
        onClick={() => setOpen(true)}
        shape="pill"
        size="sm"
        type="button"
        variant="secondary"
      >
        <Trash2 className="size-4" />
        삭제
      </Button>

      <DeleteCenterDialog
        centerName={centerName}
        onCancel={() => setOpen(false)}
        onConfirm={() => router.push("/admin/centers")}
        open={open}
      />
    </>
  );
}

function DeleteCenterDialog({
  centerName,
  onCancel,
  onConfirm,
  open,
}: {
  centerName: string;
  onCancel: () => void;
  onConfirm: () => void;
  open: boolean;
}) {
  if (!open) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5"
      role="dialog"
    >
      <div className="w-full max-w-85 rounded-[32px] bg-white p-6 shadow-[0_24px_64px_rgba(0,0,0,0.22)]">
        <h2 className="text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
          암장을 삭제할까요?
        </h2>
        <p className="mt-2 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
          {centerName} 암장과 연결된 벽 정보를 삭제할 수 있어요. 정말
          삭제하시겠어요?
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button onClick={onCancel} type="button" variant="secondary">
            취소
          </Button>
          <Button
            className="border-red-500 bg-red-500 text-white active:border-red-600 active:bg-red-600 active:text-white"
            onClick={onConfirm}
            type="button"
          >
            삭제하기
          </Button>
        </div>
      </div>
    </div>
  );
}
