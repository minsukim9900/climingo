"use client";

import { useState } from "react";

import type { AdminRoute } from "@/entities/admin-wall";
import { RouteRegistrationForm } from "@/features/admin-wall-management";

import { adminRoutesByWallId, adminWalls } from "../../model/admin-wall-data";
import { AdminWallNotFound } from "./admin-wall-not-found";
import { RouteListSection } from "./route-list-section";
import { WallOverviewSection } from "./wall-overview-section";
import { AdminBackAppBar } from "../shared/admin-back-app-bar";
import { AdminPageShell } from "../shared/admin-page-shell";

interface AdminWallDetailPageProps {
  wallId: string;
}

function getNextRouteName(routeCount: number) {
  return `${String.fromCharCode(65 + routeCount)} 루트`;
}

function createLocalRoute(payload: {
  imageCount: number;
  level: number;
  name: string;
}): AdminRoute {
  return {
    id: `local-${Date.now()}`,
    imageCount: payload.imageCount,
    level: payload.level,
    name: payload.name,
    thumbnailClassName:
      "bg-[linear-gradient(135deg,#f6e7a5,#ef8f6f_52%,#4e6f82)]",
  };
}

export function AdminWallDetailPage({ wallId }: AdminWallDetailPageProps) {
  const wall = adminWalls.find((item) => item.id === wallId);
  const [routes, setRoutes] = useState<AdminRoute[]>(
    adminRoutesByWallId[wallId] ?? [],
  );

  if (!wall) {
    return <AdminWallNotFound />;
  }

  const nextRouteName = getNextRouteName(routes.length);

  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href="/admin/walls" title="벽 상세" />}
      contentClassName="space-y-8"
    >
      <WallOverviewSection routeCount={routes.length} wall={wall} />
      <RouteListSection routes={routes} />
      <RouteRegistrationForm
        nextRouteName={nextRouteName}
        onUpload={(payload) => {
          setRoutes((previousRoutes) => [
            ...previousRoutes,
            createLocalRoute(payload),
          ]);
        }}
      />
    </AdminPageShell>
  );
}
