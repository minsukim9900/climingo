import Link from "next/link";

import { Plus } from "lucide-react";

import { Button } from "@/shared/ui";

export function NewCenterWallLink({ centerId }: { centerId: string }) {
  return (
    <Button asChild shape="pill" size="sm">
      <Link href={`/admin/centers/${centerId}/walls/new`}>
        <Plus className="size-4" />새 벽
      </Link>
    </Button>
  );
}
