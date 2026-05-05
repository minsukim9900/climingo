import { AdminPageHeading } from "../shared/admin-page-heading";
import { AdminPageShell } from "../shared/admin-page-shell";
import { AdminWallList } from "./admin-wall-list";
import { NewWallLink } from "./new-wall-link";

export function AdminWallListPage() {
  return (
    <AdminPageShell>
      <AdminPageHeading
        action={<NewWallLink />}
        description="대표 이미지로 등록된 벽을 확인하고 새 벽을 추가하세요."
        eyebrow="관리자"
        title="벽 목록 사진"
      />
      <AdminWallList />
    </AdminPageShell>
  );
}
