"use client";

import { useQuery } from "@tanstack/react-query";

import { adminWallQueries, type AdminWall } from "@/entities/admin-wall";
import { climbingCenterQueries } from "@/entities/climbing-center";

import { AdminCenterNotFound } from "./admin-center-not-found";
import { CenterWallList } from "./center-wall-list";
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
  const centerIdNumber = Number(centerId);
  const { data: centers, isPending } = useQuery(climbingCenterQueries.list());
  const center = centers?.find((item) => item.id === centerIdNumber);
  const {
    data: walls = [],
    isError: isWallListError,
    isPending: isWallListPending,
  } = useQuery({
    ...adminWallQueries.listByCenter(centerIdNumber),
    enabled: Boolean(center),
  });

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
        description="등록된 벽을 확인하고 새 벽을 추가할 수 있어요."
        eyebrow="암장 상세"
        title={center.name}
      />
      <CenterWallListContent
        isError={isWallListError}
        isPending={isWallListPending}
        walls={walls}
      />
    </AdminPageShell>
  );
}

function AdminCenterLoading() {
  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href="/admin/centers" title="암장 상세" />}
    >
      <div className="bg-semantic-surface-container-default text-semantic-text-neutral-secondary rounded-semantic-surface-3xl text-body-sm leading-body-sm mt-8 px-5 py-8 text-center">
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

function CenterWallListContent({
  isError,
  isPending,
  walls,
}: {
  isError: boolean;
  isPending: boolean;
  walls: AdminWall[];
}) {
  if (isPending) {
    return <CenterWallListMessage message="벽 목록을 불러오고 있어요." />;
  }

  if (isError) {
    return <CenterWallListMessage message="벽 목록을 불러오지 못했어요." />;
  }

  return <CenterWallList walls={walls} />;
}

function CenterWallListMessage({ message }: { message: string }) {
  return (
    <div className="bg-semantic-surface-container-default text-semantic-text-neutral-secondary rounded-semantic-surface-3xl text-body-sm leading-body-sm mt-6 px-5 py-8 text-center">
      {message}
    </div>
  );
}
