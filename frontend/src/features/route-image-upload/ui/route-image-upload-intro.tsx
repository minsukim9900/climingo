import { Camera } from "lucide-react";

export function RouteImageUploadIntro() {
  return (
    <div className="flex items-start gap-4">
      <div className="bg-semantic-brand-primary text-semantic-text-neutral-inverse flex size-12 shrink-0 items-center justify-center rounded-2xl">
        <Camera className="size-6 stroke-[2.4]" />
      </div>
      <div className="min-w-0">
        <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title">
          벽 사진 업로드
        </h2>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm mt-1">
          암장을 선택하고 막힌 벽 사진을 올려주세요.
        </p>
      </div>
    </div>
  );
}
