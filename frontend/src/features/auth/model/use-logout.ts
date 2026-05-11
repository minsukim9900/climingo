"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authMutations } from "../api/auth.mutations";

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    ...authMutations.logout(),
    onSuccess: () => {
      queryClient.clear();
      router.replace("/start");
    },
  });
}
