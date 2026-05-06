import Link from "next/link";

import { ChevronLeft } from "lucide-react";

import { OnboardingSurveyForm } from "@/features/onboarding";
import { AppBar } from "@/shared/ui";

export function OnboardingPage() {
  return (
    <main className="flex min-h-dvh justify-center bg-(--color-semantic-surface-canvas)">
      <div className="min-h-dvh w-full max-w-97.5 bg-white">
        <AppBar
          title={
            <Link
              aria-label="시작 페이지로 돌아가기"
              className="flex items-center gap-4"
              href="/start"
            >
              <ChevronLeft className="size-4" />
              뒤로가기
            </Link>
          }
        />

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
