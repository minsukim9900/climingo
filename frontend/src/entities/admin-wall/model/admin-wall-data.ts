import type { AdminRoute, AdminWall } from "./types";

export const adminWalls: AdminWall[] = [
  {
    centerId: "1",
    gymName: "더클라임 강남",
    id: "1",
    imageCount: 7,
    routeCount: 3,
    thumbnailClassName:
      "[background-image:var(--background-image-component-admin-wall-thumbnail-nature)]",
  },
  {
    centerId: "2",
    gymName: "클라이밍파크 신논현점",
    id: "2",
    imageCount: 5,
    routeCount: 2,
    thumbnailClassName:
      "[background-image:var(--background-image-component-admin-wall-thumbnail-sky)]",
  },
  {
    centerId: "3",
    gymName: "더클라임 사당",
    id: "3",
    imageCount: 6,
    routeCount: 4,
    thumbnailClassName:
      "[background-image:var(--background-image-component-admin-wall-thumbnail-clay)]",
  },
];

export const adminRoutesByWallId: Record<string, AdminRoute[]> = {
  "1": [
    {
      id: "route-a",
      imageCount: 4,
      level: 4,
      thumbnailClassName:
        "[background-image:var(--background-image-component-admin-wall-thumbnail-orange)]",
      x: 1210,
      y: 980,
    },
    {
      id: "route-b",
      imageCount: 3,
      level: 7,
      thumbnailClassName:
        "[background-image:var(--background-image-component-admin-wall-thumbnail-blue)]",
      x: 1860,
      y: 1720,
    },
  ],
  "2": [
    {
      id: "route-a",
      imageCount: 3,
      level: 5,
      thumbnailClassName:
        "[background-image:var(--background-image-component-admin-wall-thumbnail-green)]",
      x: 1440,
      y: 1320,
    },
  ],
  "3": [],
};
