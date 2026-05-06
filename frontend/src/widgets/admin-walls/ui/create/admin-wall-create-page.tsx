import { adminCenters } from "@/entities/admin-center";
import { WallRegistrationForm } from "@/features/admin-wall-management";

import { AdminBackAppBar } from "../shared/admin-back-app-bar";
import { AdminPageHeading } from "../shared/admin-page-heading";
import { AdminPageShell } from "../shared/admin-page-shell";

interface AdminWallCreatePageProps {
  centerId: string;
}

export function AdminWallCreatePage({ centerId }: AdminWallCreatePageProps) {
  const center = adminCenters.find((item) => item.id === centerId);
  const returnHref = center ? `/admin/centers/${center.id}` : "/admin/centers";

  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href={returnHref} title="벽 사진 업로드" />}
    >
      <AdminPageHeading
        className="mb-8"
        description={`${center?.name ?? "선택한 암장"}에 등록할 벽 이미지를 업로드하세요.`}
        eyebrow="대표 이미지부터 차례대로"
        title="새 클라이밍 벽 등록"
      />
      <WallRegistrationForm returnHref={returnHref} />
    </AdminPageShell>
  );
}
