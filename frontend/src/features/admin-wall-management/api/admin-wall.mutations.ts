import { mutationOptions } from "@tanstack/react-query";

import { registerRoute } from "./register-route";
import { registerWall } from "./register-wall";

export const adminWallMutations = {
  registerRoute: () =>
    mutationOptions({
      mutationFn: registerRoute,
    }),
  registerWall: () =>
    mutationOptions({
      mutationFn: registerWall,
    }),
};
