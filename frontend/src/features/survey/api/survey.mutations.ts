import { registerNickname } from "./register-nickname";
import { submitSurvey } from "./submit-survey";

export const surveyMutations = {
  registerNickname: () => ({
    mutationFn: registerNickname,
  }),
  submitSurvey: () => ({
    mutationFn: submitSurvey,
  }),
};
