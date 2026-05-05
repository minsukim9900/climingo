import { WallRegistrationForm } from "@/features/admin-wall-management";

import { AdminBackAppBar } from "../shared/admin-back-app-bar";
import { AdminPageHeading } from "../shared/admin-page-heading";
import { AdminPageShell } from "../shared/admin-page-shell";

export function AdminWallCreatePage() {
  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href="/admin/walls" title="벽 사진 업로드" />}
    >
      <AdminPageHeading
        className="mb-8"
        description="갤러리에서 이미지를 선택하고 벽이 위치한 암장을 등록하세요."
        eyebrow="대표 이미지부터 차례대로"
        title="새 클라이밍 벽 등록"
      />
      <WallRegistrationForm />
    </AdminPageShell>
  );
}
