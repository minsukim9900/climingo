"use client";

import { useRouter } from "next/navigation";

import { ProfileBodyAnalysisSection } from "./profile-body-analysis-section";
import { ProfileHeader } from "./profile-header";
import { ProfileMenu } from "./profile-menu";
import { ProfileShell } from "./profile-shell";

export function ProfilePage() {
  const router = useRouter();

  return (
    <ProfileShell>
      <div className="flex flex-col gap-8">
        <ProfileHeader />
        <ProfileBodyAnalysisSection />
        <ProfileMenu onAdminClick={() => router.push("/admin/centers")} />
      </div>
    </ProfileShell>
  );
}
