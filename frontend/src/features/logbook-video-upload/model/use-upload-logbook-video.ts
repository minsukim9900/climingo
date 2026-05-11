import { useMutation, useQueryClient } from "@tanstack/react-query";

import { logbookQueryKeys } from "@/entities/logbook";

import { logbookVideoUploadMutations } from "../api/logbook-video-upload.mutations";

export function useUploadLogbookVideo() {
  const queryClient = useQueryClient();

  return useMutation({
    ...logbookVideoUploadMutations.upload(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: logbookQueryKeys.all }),
  });
}
