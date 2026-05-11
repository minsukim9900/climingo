import {
  updateHeight,
  updateNickname,
  updateReach,
  updateWeight,
} from "./update-profile-fields";

export const profileEditMutations = {
  updateNickname: () => ({ mutationFn: updateNickname }),
  updateHeight: () => ({ mutationFn: updateHeight }),
  updateWeight: () => ({ mutationFn: updateWeight }),
  updateReach: () => ({ mutationFn: updateReach }),
};
