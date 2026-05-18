import { backendEndpoints, http } from "@/shared/api";

import type { AdminWall } from "../model/types";
import type { AdminWallListResponseDto, AdminWallResponseDto } from "./types";

function toAdminWall(
  wall: AdminWallResponseDto,
  center: Pick<
    AdminWallListResponseDto,
    "climbingCenterId" | "climbingCenterName"
  >,
): AdminWall {
  return {
    centerId: String(center.climbingCenterId),
    gymName: center.climbingCenterName,
    id: String(wall.climbingCenterWallId),
    thumbnailUrl: wall.representativeImageUrl,
  };
}

export async function getAdminWallsByCenter(
  climbingCenterId: number,
): Promise<AdminWall[]> {
  const response = await http.get<AdminWallListResponseDto>(
    backendEndpoints.climbingCenter.walls(climbingCenterId),
  );

  return response.walls.map((wall) => toAdminWall(wall, response));
}
