import { backendEndpoints, http } from "@/shared/api";

export async function createInquiry(userProblemId: number): Promise<null> {
  return http.post<null>(backendEndpoints.userProblems.inquiry(userProblemId));
}
