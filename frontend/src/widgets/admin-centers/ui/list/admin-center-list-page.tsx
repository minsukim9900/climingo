import { AdminCenterList } from "./admin-center-list";
import { NewCenterLink } from "./new-center-link";
import { AdminBackAppBar } from "../shared/admin-back-app-bar";
import { AdminPageHeading } from "../shared/admin-page-heading";
import { AdminPageShell } from "../shared/admin-page-shell";

export function AdminCenterListPage() {
  return (
    <AdminPageShell appBar={<AdminBackAppBar href="/profile" title="관리자" />}>
      <AdminPageHeading
        action={<NewCenterLink />}
        description="암장을 먼저 선택한 뒤 해당 암장의 벽 사진을 관리하세요."
        eyebrow="관리자"
        title="암장 목록"
      />
      <AdminCenterList />
    </AdminPageShell>
  );
}
