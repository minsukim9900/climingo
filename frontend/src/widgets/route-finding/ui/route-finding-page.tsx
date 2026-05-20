import { Camera, Footprints, Sparkles } from "lucide-react";

import { RouteImageUploadPanel } from "@/features/route-image-upload";

function RouteFindingIntro() {
  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-inverse text-semantic-text-neutral-inverse shadow-semantic-card-raised overflow-hidden rounded-[2rem] border p-6">
      <p className="text-semantic-text-neutral-inverse-subtle text-caption leading-caption font-caption tracking-metadata">
        ROUTE FINDER
      </p>
      <h1 className="text-display-sm leading-screen-title font-display-strong tracking-title-tight mt-3">
        막힌 벽을 찍으면
        <br />내 TOP을 찾아요
      </h1>
      <p className="text-semantic-text-neutral-inverse-muted text-body-sm leading-body-sm mt-4">
        암장과 벽 사진을 입력하면 비슷한 체형의 클라이머가 완등한 흐름과 TOP
        후보를 연결해 드립니다.
      </p>
      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          { icon: Camera, label: "벽 촬영" },
          { icon: Sparkles, label: "TOP 분석" },
          { icon: Footprints, label: "영상 확인" },
        ].map((step) => {
          const StepIcon = step.icon;

          return (
            <div
              key={step.label}
              className="bg-semantic-text-neutral-inverse/10 rounded-2xl px-2 py-3"
            >
              <StepIcon className="mx-auto size-5" />
              <p className="text-caption leading-caption font-caption mt-2">
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function RouteFindingPage() {
  return (
    <div className="flex flex-col gap-6 pb-4">
      <RouteFindingIntro />
      <RouteImageUploadPanel />
    </div>
  );
}
