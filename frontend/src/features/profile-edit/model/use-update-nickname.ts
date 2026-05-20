import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  userQueryKeys,
  type UserProfileResponse,
  type UserStatisticsResponse,
} from "@/entities/user";

import { profileEditMutations } from "../api/profile-edit.mutations";

export function useUpdateNickname() {
  const queryClient = useQueryClient();

  return useMutation({
    ...profileEditMutations.updateNickname(),
    onSuccess: (_data, { nickname }) => {
      queryClient.setQueryData<UserProfileResponse>(
        userQueryKeys.me(),
        (currentUser) =>
          currentUser ? { ...currentUser, nickname } : currentUser,
      );
      queryClient.setQueryData<UserStatisticsResponse>(
        userQueryKeys.statistics(),
        (currentStatistics) =>
          currentStatistics
            ? { ...currentStatistics, nickname }
            : currentStatistics,
      );

      void queryClient.invalidateQueries({ queryKey: userQueryKeys.me() });
      void queryClient.invalidateQueries({ queryKey: userQueryKeys.statistics() });
    },
  });
}
