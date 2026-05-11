import { logout } from "./logout";

export const authMutations = {
  logout: () => ({ mutationFn: logout }),
};
