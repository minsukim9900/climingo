import { Plus } from "lucide-react";

import { Button } from "@/shared/ui";

export function NewCenterLink() {
  return (
    <Button
      disabled
      shape="pill"
      size="sm"
      title="암장 등록 API가 없어 현재 비활성화되어 있어요."
      type="button"
    >
      <Plus className="size-4" />새 암장
    </Button>
  );
}
