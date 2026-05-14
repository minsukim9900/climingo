import { mutationOptions } from "@tanstack/react-query";

import { registerPushDevice } from "./register-push-device";

export const pushNotificationMutations = {
  registerDevice: () => mutationOptions({ mutationFn: registerPushDevice }),
};
