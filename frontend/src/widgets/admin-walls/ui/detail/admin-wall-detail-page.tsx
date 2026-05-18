"use client";

import { type MouseEvent, useState } from "react";

import type { AdminRoute, AdminWall } from "@/entities/admin-wall";
import { adminRoutesByWallId, adminWalls } from "@/entities/admin-wall";
import { RouteRegistrationForm } from "@/features/admin-wall-management";
import { cn } from "@/shared/lib/cn";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
  Button,
} from "@/shared/ui";

import { AdminWallNotFound } from "./admin-wall-not-found";
import { AdminBackAppBar } from "../shared/admin-back-app-bar";
import { AdminPageShell } from "../shared/admin-page-shell";

const wallImageWidth = 3000;
const wallImageHeight = 4000;

interface AdminWallDetailPageProps {
  centerId: string;
  wallId: string;
}

function createLocalRoute(payload: {
  imageCount: number;
  level: number;
  thumbnailUrl: string;
  x: number;
  y: number;
}): AdminRoute {
  return {
    id: `local-${Date.now()}`,
    imageCount: payload.imageCount,
    level: payload.level,
    thumbnailUrl: payload.thumbnailUrl,
    x: payload.x,
    y: payload.y,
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
  const [selectedPoint, setSelectedPoint] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [isRouteSheetOpen, setIsRouteSheetOpen] = useState(false);
  const [routeToDelete, setRouteToDelete] = useState<AdminRoute | null>(null);

  if (!wall || wall.centerId !== centerId) {
    return <AdminWallNotFound />;
  }

  const centerHref = `/admin/centers/${centerId}`;

  const handleWallImageClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    setSelectedPoint({
      x: clamp(
        Math.round((clickX * wallImageWidth) / rect.width),
        0,
        wallImageWidth,
      ),
      y: clamp(
        Math.round((clickY * wallImageHeight) / rect.height),
        0,
        wallImageHeight,
      ),
    });
    setIsRouteSheetOpen(true);
  };

  const handleDeleteRoute = (routeId: string) => {
    const routeToDelete = routes.find((route) => route.id === routeId);

    if (routeToDelete?.thumbnailUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(routeToDelete.thumbnailUrl);
    }

    setRoutes((previousRoutes) =>
      previousRoutes.filter((route) => route.id !== routeId),
    );
    setRouteToDelete(null);
  };

  const handleAddRoute = (newRoute: AdminRoute) => {
    setRoutes((previousRoutes) => [...previousRoutes, newRoute]);
  };

  return (
    <AdminPageShell
      appBar={<AdminBackAppBar href={centerHref} title="벽 상세" />}
      contentClassName="px-0 pt-0 pb-0"
    >
      <WallDetailApiNotice />
      <WallRoutePlacement
        onDeleteRouteRequest={setRouteToDelete}
        onWallImageClick={handleWallImageClick}
        routes={routes}
        wall={wall}
      />

      <BottomSheet
        onOpenChange={(open) => {
          setIsRouteSheetOpen(open);
          if (!open) {
            setSelectedPoint(null);
          }
        }}
        open={isRouteSheetOpen}
      >
        <BottomSheetContent>
          <BottomSheetHeader className="pr-10">
            <BottomSheetTitle>루트 TOP 등록</BottomSheetTitle>
            <BottomSheetDescription>
              선택 좌표 {selectedPoint?.x ?? 0}, {selectedPoint?.y ?? 0}에
              등록할 TOP 정보를 입력하세요.
            </BottomSheetDescription>
          </BottomSheetHeader>
          <div className="overflow-y-auto pb-2">
            <RouteRegistrationForm
              climbingCenterWallId={wallId}
              onUpload={(payload) => handleAddRoute(createLocalRoute(payload))}
              onUploadComplete={() => {
                setIsRouteSheetOpen(false);
                setSelectedPoint(null);
              }}
              selectedPoint={selectedPoint}
            />
          </div>
        </BottomSheetContent>
      </BottomSheet>

      <DeleteRouteDialog
        onCancel={() => setRouteToDelete(null)}
        onConfirm={() => {
          if (routeToDelete) {
            handleDeleteRoute(routeToDelete.id);
          }
        }}
        route={routeToDelete}
      />
    </AdminPageShell>
  );
}

function WallDetailApiNotice() {
  return (
    <div className="bg-(--color-semantic-surface-container-muted) px-5 py-3 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
      벽 상세와 기존 루트 목록 조회 API가 아직 없어 임시 화면으로 표시합니다. 새
      루트 TOP 등록 API는 연결되어 있어요.
    </div>
  );
}

function WallRoutePlacement({
  onDeleteRouteRequest,
  onWallImageClick,
  routes,
  wall,
}: {
  onDeleteRouteRequest: (route: AdminRoute) => void;
  onWallImageClick: (event: MouseEvent<HTMLButtonElement>) => void;
  routes: AdminRoute[];
  wall: AdminWall;
}) {
  return (
    <section className="min-h-[calc(100dvh-3.5rem)] bg-black px-4 py-4">
      <div className="mx-auto flex min-h-[calc(100dvh-5.5rem)] max-w-120 flex-col justify-center">
        <div
          className={cn(
            "relative aspect-[3/4] w-full overflow-hidden rounded-[32px] bg-[#d8dce2] bg-cover bg-center shadow-[0_24px_64px_rgba(0,0,0,0.34)]",
            wall.thumbnailClassName,
          )}
          style={getThumbnailStyle(wall.thumbnailUrl)}
        >
          <button
            aria-label="벽 대표 이미지에서 루트 TOP 위치 선택"
            className="absolute inset-0 z-0 cursor-crosshair"
            onClick={onWallImageClick}
            type="button"
          />
          <WallImageGuide routeCount={routes.length} wall={wall} />
          {routes.map((route) => (
            <RouteMarker
              key={route.id}
              onClick={() => onDeleteRouteRequest(route)}
              route={route}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function WallImageGuide({
  routeCount,
  wall,
}: {
  routeCount: number;
  wall: AdminWall;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 via-black/35 to-transparent p-5 text-white">
      <p className="text-sm leading-5 font-semibold text-white/75">
        {wall.gymName}
      </p>
      <h1 className="mt-1 text-2xl leading-8 font-bold">
        TOP 위치를 눌러 루트 등록
      </h1>
      <p className="mt-2 text-sm leading-5 text-white/80">
        등록된 루트 {routeCount}개 · 기준 좌표 {wallImageWidth}x
        {wallImageHeight}
      </p>
    </div>
  );
}

function RouteMarker({
  onClick,
  route,
}: {
  onClick: () => void;
  route: AdminRoute;
}) {
  return (
    <button
      aria-label={`난이도 ${route.level} 루트 삭제 확인`}
      className="absolute z-10 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-(--color-semantic-brand-primary) text-xs leading-4 font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.32)] transition-transform active:scale-95"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      style={{
        left: `${(route.x * 100) / wallImageWidth}%`,
        top: `${(route.y * 100) / wallImageHeight}%`,
      }}
      type="button"
    >
      {route.level}
    </button>
  );
}

function DeleteRouteDialog({
  onCancel,
  onConfirm,
  route,
}: {
  onCancel: () => void;
  onConfirm: () => void;
  route: AdminRoute | null;
}) {
  if (!route) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5"
      role="dialog"
    >
      <div className="w-full max-w-85 rounded-[32px] bg-white p-6 shadow-[0_24px_64px_rgba(0,0,0,0.22)]">
        <h2 className="text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
          루트를 삭제할까요?
        </h2>
        <p className="mt-2 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
          난이도 {route.level} 루트와 벽 사진 위 TOP 표시를 삭제합니다.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button onClick={onCancel} type="button" variant="secondary">
            취소
          </Button>
          <Button
            className="border-red-500 bg-red-500 text-white active:border-red-600 active:bg-red-600 active:text-white"
            onClick={onConfirm}
            type="button"
          >
            삭제하기
          </Button>
        </div>
      </div>
    </div>
  );
}

function getThumbnailStyle(thumbnailUrl?: string) {
  return thumbnailUrl ? { backgroundImage: `url(${thumbnailUrl})` } : undefined;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
