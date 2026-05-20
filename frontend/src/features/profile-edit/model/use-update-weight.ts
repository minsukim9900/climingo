import { useMutation, useQueryClient } from "@tanstack/react-query";

import { problemQueryKeys } from "@/entities/problem";
import { userQueryKeys, type UserProfileResponse } from "@/entities/user";

import { profileEditMutations } from "../api/profile-edit.mutations";

export function useUpdateWeight() {
  const queryClient = useQueryClient();

  return useMutation({
    ...profileEditMutations.updateWeight(),
    onSuccess: (_data, { weight }) => {
      queryClient.setQueryData<UserProfileResponse>(
        userQueryKeys.me(),
        (currentUser) => (currentUser ? { ...currentUser, weight } : currentUser),
      );

      void queryClient.invalidateQueries({ queryKey: userQueryKeys.me() });
      void queryClient.invalidateQueries({ queryKey: problemQueryKeys.all });
    },
  });
}
