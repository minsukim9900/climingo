import { useMutation, useQueryClient } from "@tanstack/react-query";

import { adminWallQueryKeys } from "@/entities/admin-wall";

import { adminWallMutations } from "../api/admin-wall.mutations";

export function useRegisterWall() {
  const queryClient = useQueryClient();

  return useMutation({
    ...adminWallMutations.registerWall(),
    onSuccess: (_data, { climbingCenterId }) =>
      queryClient.invalidateQueries({
        queryKey: adminWallQueryKeys.listByCenter(climbingCenterId),
      }),
  });
}
