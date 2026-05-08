import type { AdminRoute, AdminWall } from "./types";

export const adminWalls: AdminWall[] = [
  {
    centerId: "1",
    gymName: "더클라임 강남",
    id: "1",
    imageCount: 7,
    routeCount: 3,
    thumbnailClassName:
      "bg-[linear-gradient(135deg,#f4c780,#8d9f36_45%,#56644b)]",
  },
  {
    centerId: "2",
    gymName: "클라이밍파크 신논현점",
    id: "2",
    imageCount: 5,
    routeCount: 2,
    thumbnailClassName:
      "bg-[linear-gradient(135deg,#d9e8f6,#7ba3c7_46%,#46596c)]",
  },
  {
    centerId: "3",
    gymName: "더클라임 사당",
    id: "3",
    imageCount: 6,
    routeCount: 4,
    thumbnailClassName:
      "bg-[linear-gradient(135deg,#f1d0c1,#bd846e_48%,#58423b)]",
  },
];

export const adminRoutesByWallId: Record<string, AdminRoute[]> = {
  "1": [
    {
      id: "route-a",
      imageCount: 4,
      level: 4,
      thumbnailClassName: "bg-[linear-gradient(135deg,#f7dc83,#d85d4b)]",
      x: 1210,
      y: 980,
    },
    {
      id: "route-b",
      imageCount: 3,
      level: 7,
      thumbnailClassName: "bg-[linear-gradient(135deg,#9fd7ff,#4d74d8)]",
      x: 1860,
      y: 1720,
    },
  ],
  "2": [
    {
      id: "route-a",
      imageCount: 3,
      level: 5,
      thumbnailClassName: "bg-[linear-gradient(135deg,#b7e4c7,#2d6a4f)]",
      x: 1440,
      y: 1320,
    },
  ],
  "3": [],
};
