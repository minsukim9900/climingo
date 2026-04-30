import { GoogleSignInButton } from "@/features/auth";
import { Logo } from "@/shared/ui";

export function StartPage() {
  return (
    <main className="flex min-h-dvh justify-center bg-[var(--color-semantic-surface-canvas)]">
      <section className="flex min-h-dvh w-full max-w-[390px] flex-col items-center bg-white px-[21px] pt-[clamp(160px,30.7dvh,259px)] pb-[clamp(96px,23.2dvh,196px)]">
        <div className="flex h-[260px] w-full max-w-[348px] items-center justify-center">
          <Logo height={232} priority width={348} />
        </div>
        <GoogleSignInButton className="mt-[78px]" />
      </section>
    </main>
  );
}
