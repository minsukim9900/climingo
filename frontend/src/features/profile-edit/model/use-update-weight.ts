import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userQueryKeys } from "@/entities/user";

import { profileEditMutations } from "../api/profile-edit.mutations";

export function useUpdateWeight() {
  const queryClient = useQueryClient();

  return useMutation({
    ...profileEditMutations.updateWeight(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userQueryKeys.me() }),
  });
}
