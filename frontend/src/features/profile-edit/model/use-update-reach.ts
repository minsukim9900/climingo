import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userQueryKeys } from "@/entities/user";

import { profileEditMutations } from "../api/profile-edit.mutations";

export function useUpdateReach() {
  const queryClient = useQueryClient();

  return useMutation({
    ...profileEditMutations.updateReach(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userQueryKeys.me() }),
  });
}
