import { Button } from "@/shared/ui";

const bodyAnalysisFallbackImageUrl = "/body-analysis-fallback.png";

interface BodyAnalysisUploadSectionProps {
  uploadedBodyImageUrl?: string;
}

export function BodyAnalysisUploadSection({
  uploadedBodyImageUrl,
}: BodyAnalysisUploadSectionProps) {
  return (
    <section aria-labelledby="body-analysis-section" className="pt-2">
      <div className="flex items-center gap-4">
        <h2
          className="shrink-0 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)"
          id="body-analysis-section"
        >
          체형 분석
        </h2>
        <span className="h-0.5 flex-1 rounded-full bg-(--color-semantic-border-neutral-default)" />
      </div>
      <p className="mt-8 text-base leading-6 font-medium whitespace-pre-line text-[#5b5e66]">
        {`ai가 체형을 분석해줘요!
A 포즈를 한 본인의 사진을 올려주세요
다른 인물이 보이면 분석이 부정확 할 수 있어요.
대상자만 화면에 담아주세요`}
      </p>
      <div className="relative mt-10 flex h-74.25 w-full items-center justify-center overflow-hidden rounded-[32px] border-2 border-dashed border-[#bdc9d7] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-contain bg-center bg-no-repeat opacity-20"
          style={{ backgroundImage: `url(${bodyAnalysisFallbackImageUrl})` }}
        />
        {uploadedBodyImageUrl ? (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${uploadedBodyImageUrl})` }}
          />
        ) : null}
        <div className="relative z-10 flex w-full max-w-44 flex-col gap-3.5 px-2">
          <Button
            className="h-9 w-full px-6 shadow-[0_1px_1px_rgba(0,0,0,0.05)]"
            shape="pill"
            size="sm"
            style={{
              fontSize: "var(--text-md)",
              lineHeight: "var(--leading-md)",
            }}
            type="button"
          >
            갤러리에서 선택
          </Button>
          <Button
            className="h-9 w-full px-6 shadow-[0_1px_1px_rgba(0,0,0,0.05)]"
            shape="pill"
            size="sm"
            style={{
              fontSize: "var(--text-md)",
              lineHeight: "var(--leading-md)",
            }}
            type="button"
          >
            사진 촬영 하기
          </Button>
        </div>
      </div>
    </section>
  );
}
