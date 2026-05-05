import type { AdminRoute, AdminWall } from "@/entities/admin-wall";

export const adminWalls: AdminWall[] = [
  {
    gymName: "더클라임 강남",
    id: "gangnam-main",
    imageCount: 7,
    routeCount: 3,
    thumbnailClassName:
      "bg-[linear-gradient(135deg,#f4c780,#8d9f36_45%,#56644b)]",
  },
  {
    gymName: "클라이밍파크 신논현점",
    id: "sinnonhyeon-left",
    imageCount: 5,
    routeCount: 2,
    thumbnailClassName:
      "bg-[linear-gradient(135deg,#d9e8f6,#7ba3c7_46%,#46596c)]",
  },
  {
    gymName: "더클라임 사당",
    id: "sadang-slab",
    imageCount: 6,
    routeCount: 4,
    thumbnailClassName:
      "bg-[linear-gradient(135deg,#f1d0c1,#bd846e_48%,#58423b)]",
  },
];

export const adminRoutesByWallId: Record<string, AdminRoute[]> = {
  "gangnam-main": [
    {
      id: "route-a",
      imageCount: 4,
      level: 4,
      name: "A 루트",
      thumbnailClassName: "bg-[linear-gradient(135deg,#f7dc83,#d85d4b)]",
    },
    {
      id: "route-b",
      imageCount: 3,
      level: 7,
      name: "B 루트",
      thumbnailClassName: "bg-[linear-gradient(135deg,#9fd7ff,#4d74d8)]",
    },
  ],
  "sinnonhyeon-left": [
    {
      id: "route-a",
      imageCount: 3,
      level: 5,
      name: "A 루트",
      thumbnailClassName: "bg-[linear-gradient(135deg,#b7e4c7,#2d6a4f)]",
    },
  ],
  "sadang-slab": [],
};
