"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { userQueries } from "@/entities/user";

import { ProfileBodyAnalysisSection } from "./profile-body-analysis-section";
import { ProfileHeader } from "./profile-header";
import { ProfileMenu } from "./profile-menu";
import { ProfileShell } from "./profile-shell";

export function ProfilePage() {
  const router = useRouter();
  const { data: user } = useQuery(userQueries.me());

  return (
    <ProfileShell>
      <div className="flex flex-col gap-8">
        <ProfileHeader
          email={user?.email}
          nickname={user?.nickname}
          profileImageUrl={user?.profileImageUrl ?? undefined}
          height={user?.height}
          weight={user?.weight}
          reach={user?.reach}
        />
        <ProfileBodyAnalysisSection />
        <ProfileMenu onAdminClick={() => router.push("/admin/centers")} />
      </div>
    </ProfileShell>
  );
}
