import Link from "next/link";

import { ChevronLeft } from "lucide-react";

import { OnboardingSurveyForm } from "@/features/onboarding";

export function OnboardingPage() {
  return (
    <main className="flex min-h-dvh justify-center bg-(--color-semantic-surface-canvas)">
      <div className="min-h-dvh w-full max-w-97.5 bg-white">
        <header className="flex h-16 items-center bg-[rgba(255,255,255,0.85)] px-5 shadow-[0_8px_12px_rgba(25,28,29,0.04)] backdrop-blur-[6px]">
          <Link
            aria-label="시작 페이지로 돌아가기"
            className="flex items-center gap-4 text-(--color-semantic-text-neutral-primary)"
            href="/start"
          >
            <ChevronLeft className="size-4" />
            <span className="text-xl leading-7 font-medium tracking-[-0.5px]">
              뒤로가기
            </span>
          </Link>
        </header>

        <div className="px-5 pt-5 pb-32">
          <h1 className="text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
            프로필 입력
          </h1>
          <div className="mt-10">
            <OnboardingSurveyForm />
          </div>
        </div>
      </div>
    </main>
  );
}
