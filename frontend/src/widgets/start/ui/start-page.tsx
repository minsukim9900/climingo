import { GoogleSignInButton } from "@/features/auth";
import { Logo } from "@/shared/ui";

export function StartPage() {
  return (
    <main className="bg-semantic-surface-canvas flex min-h-dvh justify-center overflow-hidden">
      <section className="bg-semantic-surface-canvas relative flex min-h-dvh w-full max-w-(--width-layout-onboarding-shell-max) flex-col items-center justify-center overflow-hidden px-5 py-12">
        <div className="bg-semantic-brand-primary/20 absolute -top-16 -right-16 size-48 rounded-full blur-3xl" />
        <div className="bg-semantic-brand-secondary/20 absolute -bottom-20 -left-20 size-56 rounded-full blur-3xl" />
        <h1 className="sr-only">Climbing GO 시작하기</h1>
        <div className="relative flex h-65 w-full max-w-87 items-center justify-center">
          <Logo height={232} preload width={348} />
        </div>
        <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm relative mb-8 max-w-72 text-center">
          벽을 찍고, TOP을 찾고, 오른 순간을 기록하는 클라이밍 파트너
        </p>
        <GoogleSignInButton />
      </section>
    </main>
  );
}
