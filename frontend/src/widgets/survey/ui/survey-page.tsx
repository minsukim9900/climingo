import Link from "next/link";

import { ChevronLeft } from "lucide-react";

import { AppBar } from "@/shared/ui";

import { SurveyOnboardingFlow } from "./survey-onboarding-flow";

function BackToStartLink() {
  return (
    <Link
      aria-label="시작 페이지로 돌아가기"
      className="focus-visible:outline-semantic-border-focus inline-flex size-11 items-center justify-center rounded-full outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2"
      href="/start"
    >
      <ChevronLeft className="size-5" />
    </Link>
  );
}

function SurveyIntro() {
  return (
    <section className="border-semantic-border-neutral-subtle bg-semantic-surface-container-inverse text-semantic-text-neutral-inverse shadow-semantic-card-raised rounded-[2rem] border p-6">
      <p className="text-semantic-text-neutral-inverse-subtle text-caption leading-caption font-caption tracking-metadata">
        FIRST SETUP
      </p>
      <h1 className="text-display-sm leading-screen-title font-display-strong tracking-title-tight mt-3">
        내 몸에 맞는
        <br />첫 추천을 준비해요
      </h1>
      <p className="text-semantic-text-neutral-inverse-muted text-body-sm leading-body-sm mt-4">
        필요한 정보만 짧게 받고, 나중에 프로필에서 언제든 수정할 수 있습니다.
      </p>
    </section>
  );
}

export function SurveyPage() {
  return (
    <main className="bg-semantic-surface-canvas flex min-h-dvh justify-center">
      <div className="bg-semantic-surface-canvas min-h-dvh w-full max-w-(--width-layout-onboarding-shell-max)">
        <AppBar
          leading={<BackToStartLink />}
          title="프로필 설정"
          titleAlign="center"
        />

        <div className="px-5 pt-6 pb-16">
          <SurveyIntro />
          <div className="mt-6">
            <SurveyOnboardingFlow />
          </div>
        </div>
      </div>
    </main>
  );
}
