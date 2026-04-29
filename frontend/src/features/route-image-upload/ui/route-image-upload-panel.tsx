import { Camera } from "lucide-react";

import { Button } from "@/shared/ui";

export function RouteImageUploadPanel() {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-[30px] leading-9 font-medium text-[#212529]">
        루트 파인딩
      </h1>
      <p className="max-w-[330px] text-base leading-6 font-medium text-[#495057]">
        클라이밍 영상을 업로드하고 AI의 정밀 분석을 경험해보세요.
      </p>

      <div className="mt-1 flex min-h-[313px] flex-col items-center justify-center rounded-[32px] border-2 border-dashed border-[#bdc9d7] bg-white px-8 py-12 shadow-sm">
        <div className="flex size-14 items-center justify-center rounded-xl bg-[var(--color-semantic-brand-primary)] text-white">
          <Camera className="size-8 stroke-[2.4]" />
        </div>
        <h2 className="mt-7 text-2xl leading-8 font-medium text-[#1a1c1e]">
          사진 업로드
        </h2>
        <p className="mt-3 text-center text-base leading-6 font-medium text-[#5b5e66]">
          AI가 루트와 솔루션을 분석해 드려요
        </p>
        <Button className="mt-8 h-12 px-10" shape="pill" type="button">
          갤러리에서 선택
        </Button>
      </div>
    </section>
  );
}
