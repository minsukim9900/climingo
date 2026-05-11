import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userQueryKeys } from "@/entities/user";

import { surveyMutations } from "../api/survey.mutations";

export function useSubmitSurvey() {
  const queryClient = useQueryClient();

  return useMutation({
    ...surveyMutations.submitSurvey(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userQueryKeys.all }),
  });
}
