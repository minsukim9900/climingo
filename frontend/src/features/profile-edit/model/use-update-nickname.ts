import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userQueryKeys } from "@/entities/user";

import { profileEditMutations } from "../api/profile-edit.mutations";

export function useUpdateNickname() {
  const queryClient = useQueryClient();

  return useMutation({
    ...profileEditMutations.updateNickname(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userQueryKeys.me() }),
  });
}
