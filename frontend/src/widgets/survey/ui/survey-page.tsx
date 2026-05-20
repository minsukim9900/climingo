import Link from "next/link";

import { ChevronLeft } from "lucide-react";

import { AppBar } from "@/shared/ui";

import { SurveyOnboardingFlow } from "./survey-onboarding-flow";

function BackToStartLink() {
  return (
    <Link aria-label="시작 페이지로 돌아가기" href="/start">
      <ChevronLeft className="size-5" />
    </Link>
  );
}

function SurveyIntro() {
  return (
    <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm">
      추천에 필요한 기본 정보만 입력하세요.
    </p>
  );
}

export function SurveyPage() {
  return (
    <main className="bg-semantic-surface-canvas flex min-h-dvh justify-center">
      <div className="bg-semantic-surface-container-default min-h-dvh w-full max-w-(--width-layout-onboarding-shell-max)">
        <AppBar
          leading={<BackToStartLink />}
          title="프로필 설정"
          titleAlign="center"
        />

        <div className="px-5 pt-8 pb-16">
          <SurveyIntro />
          <div className="mt-8">
            <SurveyOnboardingFlow />
          </div>
        </div>
      </div>
    </main>
  );
}
