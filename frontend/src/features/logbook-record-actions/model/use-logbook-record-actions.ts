"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { logbookQueryKeys } from "@/entities/logbook";
import { userQueryKeys } from "@/entities/user";
import { backendEndpoints, http } from "@/shared/api";

async function deleteLogbookRecord(userProblemId: number): Promise<null> {
  return http.delete<null>(backendEndpoints.userProblems.byId(userProblemId));
}

async function createInquiry(userProblemId: number): Promise<null> {
  return http.post<null>(backendEndpoints.userProblems.inquiry(userProblemId));
}

export function useDeleteLogbookRecord({
  onSuccess,
}: {
  onSuccess?: () => void;
} = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteLogbookRecord,
    onSuccess: () => {
      onSuccess?.();
      void queryClient.invalidateQueries({ queryKey: logbookQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: userQueryKeys.statistics() });
    },
  });
}

export function useCreateLogbookInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createInquiry,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: logbookQueryKeys.all }),
  });
}
