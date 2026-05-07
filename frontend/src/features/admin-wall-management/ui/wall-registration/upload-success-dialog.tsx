import { CheckCircle2 } from "lucide-react";

import { Button } from "@/shared/ui";

interface UploadSuccessDialogProps {
  onConfirm: () => void;
  open: boolean;
}

export function UploadSuccessDialog({
  onConfirm,
  open,
}: UploadSuccessDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5"
      role="dialog"
    >
      <div className="w-full max-w-85 rounded-[32px] bg-white p-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.22)]">
        <SuccessDialogIcon />
        <h2 className="mt-5 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
          벽 업로드 완료
        </h2>
        <p className="mt-2 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
          대표 이미지와 다각도 사진, 암장 위치 정보가 등록됐어요.
        </p>
        <Button className="mt-6" onClick={onConfirm} type="button" width="full">
          확인
        </Button>
      </div>
    </div>
  );
}

function SuccessDialogIcon() {
  return (
    <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-(--color-semantic-brand-primary) text-white">
      <CheckCircle2 className="size-7" />
    </div>
  );
}
