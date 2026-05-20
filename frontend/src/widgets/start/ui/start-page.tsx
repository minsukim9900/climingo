import { GoogleSignInButton } from "@/features/auth";
import { Logo } from "@/shared/ui";

export function StartPage() {
  return (
    <main className="bg-semantic-surface-canvas flex h-dvh justify-center overflow-hidden">
      <section className="bg-semantic-surface-container-default flex h-full w-full max-w-(--width-layout-onboarding-shell-max) flex-col items-center px-5 pt-[30.7dvh]">
        <h1 className="sr-only">Climbing GO 시작하기</h1>
        <div className="flex h-65 w-full max-w-87 items-center justify-center">
          <Logo height={232} preload width={348} />
        </div>
        <GoogleSignInButton />
      </section>
    </main>
  );
}
