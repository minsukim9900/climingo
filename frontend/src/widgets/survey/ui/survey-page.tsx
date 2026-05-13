import Link from "next/link";

import { ChevronLeft } from "lucide-react";

import { SurveyForm } from "@/features/survey";
import { AppBar } from "@/shared/ui";

import { BodyAnalysisUploadSection } from "./body-analysis-upload-section";

function BackToStartLink() {
  return (
    <Link aria-label="시작 페이지로 돌아가기" href="/start">
      <ChevronLeft className="size-5" />
    </Link>
  );
}

function SurveyIntro() {
  return (
    <p className="text-sm leading-5 font-medium text-(--color-semantic-text-neutral-secondary)">
      추천에 필요한 기본 정보만 입력하세요.
    </p>
  );
}

export function SurveyPage() {
  return (
    <main className="flex min-h-dvh justify-center bg-(--color-semantic-surface-canvas)">
      <div className="min-h-dvh w-full max-w-97.5 bg-white">
        <AppBar
          leading={<BackToStartLink />}
          title="프로필 설정"
          titleAlign="center"
        />

        <div className="px-5 pt-8 pb-16">
          <SurveyIntro />
          <div className="mt-8">
            <SurveyForm bodyAnalysisSlot={<BodyAnalysisUploadSection />} />
          </div>
        </div>
      </div>
    </main>
  );
}
