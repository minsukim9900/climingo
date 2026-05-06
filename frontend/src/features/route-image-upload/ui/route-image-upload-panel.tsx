import { Camera } from "lucide-react";

import { Button } from "@/shared/ui";

export function RouteImageUploadPanel() {
  return (
    <section>
      <div className="flex min-h-[313px] flex-col items-center justify-center rounded-[32px] border-2 border-dashed border-[#bdc9d7] bg-white px-8 py-12 shadow-sm">
        <div className="flex size-14 items-center justify-center rounded-xl bg-(--color-semantic-brand-primary) text-white">
          <Camera className="size-8 stroke-[2.4]" />
        </div>
        <h2 className="mt-7 text-2xl leading-8 font-medium text-[#1a1c1e]">
          벽 사진 업로드
        </h2>
        <p className="mt-3 text-center text-base leading-6 font-medium text-[#5b5e66]">
          AI가 벽과 문제 후보를 찾아드려요
        </p>
        <div className="mt-8">
          <Button shape="pill" type="button" size="sm">
            갤러리에서 선택
          </Button>
        </div>
      </div>
    </section>
  );
}
