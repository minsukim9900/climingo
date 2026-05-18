export interface AdminWall {
  centerId: string;
  gymName: string;
  id: string;
  imageCount?: number;
  routeCount?: number;
  thumbnailClassName?: string;
  thumbnailUrl?: string;
}

export interface AdminRoute {
  id: string;
  imageCount: number;
  level: number;
  thumbnailClassName?: string;
  thumbnailUrl?: string;
  x: number;
  y: number;
}
