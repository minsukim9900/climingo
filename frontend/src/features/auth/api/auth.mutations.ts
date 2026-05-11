import { mutationOptions } from "@tanstack/react-query";

import { logout } from "./logout";

export const authMutations = {
  logout: () => mutationOptions({ mutationFn: logout }),
};
