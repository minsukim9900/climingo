"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { userQueries } from "@/entities/user";

interface HomeRoleGuardProps {
  children: ReactNode;
}

export function HomeRoleGuard({ children }: HomeRoleGuardProps) {
  const router = useRouter();
  const { data: user, isPending } = useQuery(userQueries.me());

  useEffect(() => {
    if (user?.role === "GUEST") {
      router.replace("/start");
    }
  }, [router, user?.role]);

  if (isPending || user?.role === "GUEST") {
    return null;
  }

  return children;
}
