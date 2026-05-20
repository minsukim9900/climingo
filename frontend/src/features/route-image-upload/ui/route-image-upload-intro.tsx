import { Camera } from "lucide-react";

export function RouteImageUploadIntro() {
  return (
    <div className="flex items-start gap-4">
      <div className="bg-semantic-brand-primary text-semantic-text-neutral-inverse flex size-12 shrink-0 items-center justify-center rounded-2xl">
        <Camera className="size-6 stroke-[2.4]" />
      </div>
      <div className="min-w-0">
        <p className="text-semantic-brand-primary text-caption leading-caption font-caption tracking-metadata">
          CRUX SCAN
        </p>
        <h2 className="text-semantic-text-neutral-primary text-section-title-lg leading-section-title font-section-title-strong mt-1">
          오늘 막힌 벽을 올려주세요
        </h2>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm mt-1">
          암장을 고르고 벽 사진을 올리면 TOP 후보와 참고 영상을 이어서 볼 수
          있어요.
        </p>
      </div>
    </div>
  );
}
