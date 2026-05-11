import { http, backendEndpoints } from "@/shared/api";
import type {
  UpdateHeightRequest,
  UpdateNicknameRequest,
  UpdateReachRequest,
  UpdateWeightRequest,
} from "@/entities/user";

export async function updateNickname(body: UpdateNicknameRequest): Promise<null> {
  return http.patch<null>(backendEndpoints.usersMe.nickname, body);
}

export async function updateHeight(body: UpdateHeightRequest): Promise<null> {
  return http.patch<null>(backendEndpoints.usersMe.height, body);
}

export async function updateWeight(body: UpdateWeightRequest): Promise<null> {
  return http.patch<null>(backendEndpoints.usersMe.weight, body);
}

export async function updateReach(body: UpdateReachRequest): Promise<null> {
  return http.patch<null>(backendEndpoints.usersMe.reach, body);
}
