import { useMutation, useQueryClient } from "@tanstack/react-query";

import { logbookQueryKeys } from "@/entities/logbook";
import { userQueryKeys } from "@/entities/user";

import { logbookVideoUploadMutations } from "../api/logbook-video-upload.mutations";

export function useUploadLogbookVideo() {
  const queryClient = useQueryClient();

  return useMutation({
    ...logbookVideoUploadMutations.upload(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: logbookQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: userQueryKeys.statistics() });
    },
  });
}
