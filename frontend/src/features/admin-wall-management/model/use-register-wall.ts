import { useMutation } from "@tanstack/react-query";

import { adminWallMutations } from "../api/admin-wall.mutations";

export function useRegisterWall() {
  return useMutation(adminWallMutations.registerWall());
}
