import Link from "next/link";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui";

export function NewCenterLink() {
  return (
    <Button asChild shape="pill" size="sm">
      <Link href="/admin/centers/new">
        <Plus className="size-4" />새 암장
      </Link>
    </Button>
  );
}
