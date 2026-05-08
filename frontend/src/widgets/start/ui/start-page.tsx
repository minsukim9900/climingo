import { GoogleSignInButton } from "@/features/auth";
import { Logo } from "@/shared/ui";

export function StartPage() {
  return (
    <main className="flex h-dvh justify-center overflow-hidden bg-(--color-semantic-surface-canvas)">
      <section className="flex h-full w-full max-w-97.5 flex-col items-center bg-white px-5.25 pt-[30.7dvh]">
        <h1 className="sr-only">Climbing GO 시작하기</h1>
        <div className="flex h-65 w-full max-w-87 items-center justify-center">
          <Logo height={232} preload width={348} />
        </div>
        <GoogleSignInButton />
      </section>
    </main>
  );
}
