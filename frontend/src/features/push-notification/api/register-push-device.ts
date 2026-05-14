import { backendEndpoints, http } from "@/shared/api";

import type { RegisterPushDeviceRequest } from "./types";

export function registerPushDevice(payload: RegisterPushDeviceRequest) {
  return http.post<null, RegisterPushDeviceRequest>(
    backendEndpoints.usersMe.devices,
    payload,
  );
}
