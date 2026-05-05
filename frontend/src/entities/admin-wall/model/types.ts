export interface AdminWall {
  gymName: string;
  id: string;
  imageCount: number;
  routeCount: number;
  thumbnailClassName?: string;
  thumbnailUrl?: string;
}

export interface AdminRoute {
  id: string;
  imageCount: number;
  level: number;
  name: string;
  thumbnailClassName?: string;
  thumbnailUrl?: string;
}
