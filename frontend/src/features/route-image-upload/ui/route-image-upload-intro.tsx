import { Camera } from "lucide-react";

export function RouteImageUploadIntro() {
  return (
    <div className="flex items-start gap-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-(--color-semantic-brand-primary) text-white">
        <Camera className="size-6 stroke-[2.4]" />
      </div>
      <div className="min-w-0">
        <h2 className="text-xl leading-7 font-medium text-[#1a1c1e]">
          벽 사진 업로드
        </h2>
        <p className="mt-1 text-sm leading-5 font-medium text-[#5b5e66]">
          암장을 선택하고 막힌 벽 사진을 올려주세요.
        </p>
      </div>
    </div>
  );
}
