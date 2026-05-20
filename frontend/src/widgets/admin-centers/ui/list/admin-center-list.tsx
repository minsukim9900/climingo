"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { Building2, Search } from "lucide-react";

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
    <section className="mt-8 space-y-3">
      <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default flex items-center gap-2 rounded-2xl border px-4 py-3">
        <Search className="text-semantic-icon-neutral-secondary size-4" />
        <span className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm">
          암장 {centers.length}개 · 이름순 정렬
        </span>
      </div>
      <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default overflow-hidden rounded-[2rem] border">
        {centers.map((center) => (
          <ListItem
            key={center.id}
            className="rounded-none border-x-0 border-t-0 shadow-none last:border-b-0"
            description={`벽 ${getWallCount(String(center.id))}개`}
            leading={<Building2 className="size-5" />}
            onClick={() => router.push(`/admin/centers/${center.id}`)}
            title={center.name}
          />
        ))}
      </div>
    </section>
  );
}

function getWallCount(centerId: string) {
  return adminWalls.filter((wall) => wall.centerId === centerId).length;
}

function AdminCenterListMessage({ message }: { message: string }) {
  return (
    <div className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default text-semantic-text-neutral-secondary rounded-semantic-surface-3xl text-body-sm leading-body-sm mt-8 border px-5 py-8 text-center">
      {message}
    </div>
  );
}
