import { backendEndpoints, http } from "@/shared/api";

import type { ClimbingCenter } from "../model/types";
import type { ClimbingCenterDto } from "./types";

function toClimbingCenter(dto: ClimbingCenterDto): ClimbingCenter {
  return { climbingCenterId: dto.climbingCenterId, name: dto.name };
}

export async function getClimbingCenters(): Promise<ClimbingCenter[]> {
  const dtos = await http.get<ClimbingCenterDto[]>(
    backendEndpoints.climbingCenters,
  );
  return dtos.map(toClimbingCenter);
}
