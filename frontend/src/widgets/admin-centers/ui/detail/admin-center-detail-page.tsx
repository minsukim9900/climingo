"use client";

import { useQuery } from "@tanstack/react-query";

import { climbingCenterQueries } from "@/entities/climbing-center";

import { AdminCenterNotFound } from "./admin-center-not-found";
import { DeleteCenterButton } from "./delete-center-button";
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
  const { data: centers, isPending } = useQuery(climbingCenterQueries.list());
  const center = centers?.find((item) => item.id === Number(centerId));

  if (isPending) {
    return <AdminCenterLoading />;
  }

  if (!center) {
    return <AdminCenterNotFound />;
  }

  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href="/admin/centers" title="암장 상세" />}
    >
      <AdminPageHeading
        action={
          <CenterDetailActions
            centerId={String(center.id)}
            centerName={center.name}
          />
        }
        description="벽 목록 조회 API가 연결되면 등록된 벽을 확인할 수 있어요."
        eyebrow="암장 상세"
        title={center.name}
      />
      <WallListUnavailable />
    </AdminPageShell>
  );
}

function AdminCenterLoading() {
  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href="/admin/centers" title="암장 상세" />}
    >
      <div className="mt-8 rounded-[28px] bg-white px-5 py-8 text-center text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
        암장 정보를 불러오고 있어요.
      </div>
    </AdminPageShell>
  );
}

function CenterDetailActions({
  centerId,
  centerName,
}: {
  centerId: string;
  centerName: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <DeleteCenterButton centerName={centerName} />
      <NewCenterWallLink centerId={centerId} />
    </div>
  );
}

function WallListUnavailable() {
  return (
    <div className="mt-6 rounded-[28px] bg-white px-5 py-8 text-center text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
      벽 목록 조회 API가 아직 없어 목록을 표시하지 않습니다. 새 벽 등록은 오른쪽
      상단 버튼으로 진행할 수 있어요.
    </div>
  );
}
