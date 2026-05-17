import { useMutation } from "@tanstack/react-query";

import { adminWallMutations } from "../api/admin-wall.mutations";

export function useRegisterRoute() {
  return useMutation(adminWallMutations.registerRoute());
}
