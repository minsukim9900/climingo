"use client";

import { useRouter } from "next/navigation";

import { Building2 } from "lucide-react";

import { adminCenters } from "@/entities/admin-center";
import { adminWalls } from "@/entities/admin-wall";
import { ListItem } from "@/shared/ui";

export function AdminCenterList() {
  const router = useRouter();

  return (
    <div className="mt-8 grid gap-3">
      {adminCenters.map((center) => (
        <ListItem
          key={center.id}
          description={`${center.address ?? "주소 미등록"} · 벽 ${getWallCount(center.id)}개`}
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
