import { mutationOptions } from "@tanstack/react-query";

import {
  updateHeight,
  updateNickname,
  updateReach,
  updateWeight,
} from "./update-profile-fields";

export const profileEditMutations = {
  updateNickname: () => mutationOptions({ mutationFn: updateNickname }),
  updateHeight: () => mutationOptions({ mutationFn: updateHeight }),
  updateWeight: () => mutationOptions({ mutationFn: updateWeight }),
  updateReach: () => mutationOptions({ mutationFn: updateReach }),
};
