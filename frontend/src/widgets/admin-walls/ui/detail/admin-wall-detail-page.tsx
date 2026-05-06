"use client";

import { useState } from "react";

import type { AdminRoute } from "@/entities/admin-wall";
import { adminRoutesByWallId, adminWalls } from "@/entities/admin-wall";
import { RouteRegistrationForm } from "@/features/admin-wall-management";

import { AdminWallNotFound } from "./admin-wall-not-found";
import { RouteListSection } from "./route-list-section";
import { WallOverviewSection } from "./wall-overview-section";
import { AdminBackAppBar } from "../shared/admin-back-app-bar";
import { AdminPageShell } from "../shared/admin-page-shell";

interface AdminWallDetailPageProps {
  centerId: string;
  wallId: string;
}

function createLocalRoute(payload: {
  imageCount: number;
  level: number;
  thumbnailUrl: string;
}): AdminRoute {
  return {
    id: `local-${Date.now()}`,
    imageCount: payload.imageCount,
    level: payload.level,
    thumbnailUrl: payload.thumbnailUrl,
  };
}

export function AdminWallDetailPage({
  centerId,
  wallId,
}: AdminWallDetailPageProps) {
  const wall = adminWalls.find((item) => item.id === wallId);
  const [routes, setRoutes] = useState<AdminRoute[]>(
    adminRoutesByWallId[wallId] ?? [],
  );

  if (!wall || wall.centerId !== centerId) {
    return <AdminWallNotFound />;
  }

  const centerHref = `/admin/centers/${centerId}`;

  const handleDeleteRoute = (routeId: string) => {
    const routeToDelete = routes.find((route) => route.id === routeId);

    if (routeToDelete?.thumbnailUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(routeToDelete.thumbnailUrl);
    }

    setRoutes((previousRoutes) =>
      previousRoutes.filter((route) => route.id !== routeId),
    );
  };

  const handleAddRoute = (newRoute: AdminRoute) => {
    setRoutes((previousRoutes) => [...previousRoutes, newRoute]);
  };

  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href={centerHref} title="벽 상세" />}
      contentClassName="space-y-8"
    >
      <WallOverviewSection routeCount={routes.length} wall={wall} />
      <RouteListSection onDeleteRoute={handleDeleteRoute} routes={routes} />
      <RouteRegistrationForm
        onUpload={(payload) => handleAddRoute(createLocalRoute(payload))}
      />
    </AdminPageShell>
  );
}
