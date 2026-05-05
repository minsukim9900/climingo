import Link from "next/link";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui";

export function NewWallLink() {
  return (
    <Button asChild shape="pill" size="sm">
      <Link href="/admin/walls/new">
        <Plus className="size-4" />새 벽
      </Link>
    </Button>
  );
}
