import { CenterRegistrationForm } from "@/features/admin-center-management";

import { AdminBackAppBar } from "../shared/admin-back-app-bar";
import { AdminPageHeading } from "../shared/admin-page-heading";
import { AdminPageShell } from "../shared/admin-page-shell";

export function AdminCenterCreatePage() {
  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href="/admin/centers" title="암장 등록" />}
    >
      <AdminPageHeading
        className="mb-8"
        description="벽 사진을 등록하기 전에 암장 정보를 먼저 만들어 주세요."
        eyebrow="새 암장"
        title="암장 등록"
      />
      <CenterRegistrationForm />
    </AdminPageShell>
  );
}
