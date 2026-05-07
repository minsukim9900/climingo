import Link from "next/link";

import { Button } from "@/shared/ui";

export function AdminCenterNotFound() {
  return (
    <main className="flex min-h-dvh justify-center bg-(--color-semantic-surface-container-muted)">
      <div className="flex min-h-dvh w-full max-w-120 flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl leading-8 font-semibold text-(--color-semantic-text-neutral-primary)">
          암장 정보를 찾을 수 없어요
        </h1>
        <Button asChild className="mt-6" shape="pill">
          <Link href="/admin/centers">암장 목록으로 이동</Link>
        </Button>
      </div>
    </main>
  );
}
