import { adminCenters } from "@/entities/admin-center";
import { adminWalls } from "@/entities/admin-wall";

import { AdminCenterNotFound } from "./admin-center-not-found";
import { CenterWallList } from "./center-wall-list";
import { NewCenterWallLink } from "./new-center-wall-link";
import { AdminBackAppBar } from "../shared/admin-back-app-bar";
import { AdminPageHeading } from "../shared/admin-page-heading";
import { AdminPageShell } from "../shared/admin-page-shell";

interface AdminCenterDetailPageProps {
  centerId: string;
}

export function AdminCenterDetailPage({
  centerId,
}: AdminCenterDetailPageProps) {
  const center = adminCenters.find((item) => item.id === centerId);

  if (!center) {
    return <AdminCenterNotFound />;
  }

  const centerWalls = adminWalls.filter((wall) => wall.centerId === center.id);

  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href="/admin/centers" title="암장 상세" />}
    >
      <AdminPageHeading
        action={<NewCenterWallLink centerId={center.id} />}
        description={`${center.address ?? "주소 미등록"} · 등록된 벽 ${centerWalls.length}개`}
        eyebrow="암장 상세"
        title={center.name}
      />
      <CenterWallList walls={centerWalls} />
    </AdminPageShell>
  );
}
