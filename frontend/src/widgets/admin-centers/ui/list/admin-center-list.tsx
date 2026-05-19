"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { Building2 } from "lucide-react";

import { adminWalls } from "@/entities/admin-wall";
import { climbingCenterQueries } from "@/entities/climbing-center";
import { ListItem } from "@/shared/ui";

export function AdminCenterList() {
  const router = useRouter();
  const {
    data: centers,
    isError,
    isPending,
  } = useQuery(climbingCenterQueries.list());

  if (isPending) {
    return <AdminCenterListMessage message="암장 목록을 불러오고 있어요." />;
  }

  if (isError) {
    return <AdminCenterListMessage message="암장 목록을 불러오지 못했어요." />;
  }

  if (centers.length === 0) {
    return <AdminCenterListMessage message="등록된 암장이 없어요." />;
  }

  return (
    <div className="mt-8 grid gap-3">
      {centers.map((center) => (
        <ListItem
          key={center.id}
          description={`벽 ${getWallCount(String(center.id))}개`}
          leading={<Building2 className="size-5" />}
          onClick={() => router.push(`/admin/centers/${center.id}`)}
          title={center.name}
        />
      ))}
    </div>
  );
}

function getWallCount(centerId: string) {
  return adminWalls.filter((wall) => wall.centerId === centerId).length;
}

function AdminCenterListMessage({ message }: { message: string }) {
  return (
    <div className="bg-semantic-surface-container-default text-semantic-text-neutral-secondary rounded-semantic-surface-3xl text-body-sm leading-body-sm mt-8 px-5 py-8 text-center">
      {message}
    </div>
  );
}
