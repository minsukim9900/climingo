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
      className="bg-semantic-surface-scrim fixed inset-0 z-50 flex items-center justify-center px-5"
      role="dialog"
    >
      <div className="bg-semantic-surface-container-default shadow-semantic-dialog rounded-semantic-surface-4xl w-full max-w-85 p-6 text-center">
        <SuccessDialogIcon />
        <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-5">
          벽 업로드 완료
        </h2>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-2">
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
    <div className="bg-semantic-brand-primary text-semantic-text-neutral-inverse mx-auto flex size-14 items-center justify-center rounded-full">
      <CheckCircle2 className="size-7" />
    </div>
  );
}
