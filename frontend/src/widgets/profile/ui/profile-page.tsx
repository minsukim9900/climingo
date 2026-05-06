"use client";

import { useRouter } from "next/navigation";

import { ProfileHeader } from "./profile-header";
import { ProfileMenu } from "./profile-menu";
import { ProfileShell } from "./profile-shell";

export function ProfilePage() {
  const router = useRouter();

  return (
    <ProfileShell>
      <ProfileHeader />
      <ProfileMenu onAdminClick={() => router.push("/admin/centers")} />
    </ProfileShell>
  );
}
