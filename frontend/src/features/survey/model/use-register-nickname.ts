import { useMutation } from "@tanstack/react-query";

import { surveyMutations } from "../api/survey.mutations";

export function useRegisterNickname() {
  return useMutation(surveyMutations.registerNickname());
}
