import { backendEndpoints, http } from "@/shared/api";

import type { ClimbingCenter } from "../model/types";
import type { ClimbingCenterResponseDto } from "./types";

function toClimbingCenter(response: ClimbingCenterResponseDto): ClimbingCenter {
  return {
    id: response.climbingCenterId,
    name: response.name,
  };
}

export async function getClimbingCenters(): Promise<ClimbingCenter[]> {
  const response = await http.get<ClimbingCenterResponseDto[]>(
    backendEndpoints.climbingCenter.list,
  );

  return response.map(toClimbingCenter);
}
