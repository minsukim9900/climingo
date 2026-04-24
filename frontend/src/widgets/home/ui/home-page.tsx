export function HomePage() {
  return (
    <section className="bg-background text-foreground flex min-h-screen items-center justify-center px-6 py-24">
      <div className="flex w-full max-w-3xl flex-col gap-6 rounded-3xl border border-black/5 bg-white p-10 shadow-sm dark:border-white/10 dark:bg-zinc-950">
        <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Next.js 16 · Feature-Sliced Design
        </span>
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Frontend bootstrap is ready.
          </h1>
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-300">
            This project starts with an App Router, server-first flow, and the
            FSD layers defined in the team convention.
          </p>
        </div>
      </div>
    </section>
  );
}
