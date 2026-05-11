import { http, backendEndpoints } from "@/shared/api";

export async function logout(): Promise<null> {
  return http.post<null>(backendEndpoints.auth.logout);
}
