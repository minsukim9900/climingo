import { backendEndpoints, http } from "@/shared/api";

export async function deleteLogbookRecord(
  userProblemId: number,
): Promise<null> {
  return http.delete<null>(backendEndpoints.userProblems.byId(userProblemId));
}
