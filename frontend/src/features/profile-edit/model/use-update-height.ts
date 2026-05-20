import { useMutation, useQueryClient } from "@tanstack/react-query";

import { problemQueryKeys } from "@/entities/problem";
import { userQueryKeys, type UserProfileResponse } from "@/entities/user";

import { profileEditMutations } from "../api/profile-edit.mutations";

export function useUpdateHeight() {
  const queryClient = useQueryClient();

  return useMutation({
    ...profileEditMutations.updateHeight(),
    onSuccess: (_data, { height }) => {
      queryClient.setQueryData<UserProfileResponse>(
        userQueryKeys.me(),
        (currentUser) => (currentUser ? { ...currentUser, height } : currentUser),
      );

      void queryClient.invalidateQueries({ queryKey: userQueryKeys.me() });
      void queryClient.invalidateQueries({ queryKey: problemQueryKeys.all });
    },
  });
}
