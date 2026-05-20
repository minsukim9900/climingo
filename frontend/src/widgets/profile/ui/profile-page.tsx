"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { useLogout } from "@/features/auth";
import { NotificationPermissionSheet } from "@/features/push-notification";
import { hasBodyEmbedding, userQueries } from "@/entities/user";
import { Button, EmptyState } from "@/shared/ui";

import { ProfileBodyAnalysisSection } from "./profile-body-analysis-section";
import { ProfileHeader } from "./profile-header";
import { ProfileMenu } from "./profile-menu";
import { ProfileNicknameEditSheet } from "./profile-nickname-edit-sheet";
import { ProfileShell } from "./profile-shell";
import {
  ProfileStatEditSheet,
  type StatField,
} from "./profile-stat-edit-sheet";

export function ProfilePage() {
  const router = useRouter();
  const {
    data: user,
    isError: isUserError,
    isFetching: isUserFetching,
    isLoading: isUserLoading,
    refetch: refetchUser,
  } = useQuery(userQueries.me());
  const { mutate: logout } = useLogout();
  const canAccessAdminPage = user?.role === "ADMIN";

  const [openSheet, setOpenSheet] = useState<
    "nickname" | "notification" | StatField | null
  >(null);

  return (
    <ProfileShell>
      {isUserError ? (
        <EmptyState
          action={
            <Button
              disabled={isUserFetching}
              onClick={() => void refetchUser()}
              variant="secondary"
            >
              {isUserFetching ? "다시 불러오는 중" : "다시 불러오기"}
            </Button>
          }
          role="alert"
          title="프로필 정보를 불러오지 못했어요"
          description="잠시 후 다시 시도해 주세요. 문제가 계속되면 로그아웃 후 다시 로그인해 주세요."
        />
      ) : (
        <div className="flex flex-col gap-8">
          <ProfileHeader
            email={user?.email}
            nickname={user?.nickname}
            profileImageUrl={user?.profileImageUrl ?? undefined}
            height={user?.height}
            isLoading={isUserLoading}
            weight={user?.weight}
            reach={user?.reach}
            onNicknameEdit={() => setOpenSheet("nickname")}
            onHeightEdit={() => setOpenSheet("height")}
            onWeightEdit={() => setOpenSheet("weight")}
            onReachEdit={() => setOpenSheet("reach")}
          />
          <ProfileBodyAnalysisSection
            hasAnalysis={hasBodyEmbedding(user?.bodyEmbedding)}
            isLoadingAnalysis={isUserLoading}
            isRefreshingAnalysis={isUserFetching && !isUserLoading}
            onRefreshAnalysis={() => void refetchUser()}
          />
          <ProfileMenu
            onLogout={() => logout()}
            onNotificationClick={() => setOpenSheet("notification")}
            onAdminClick={
              canAccessAdminPage
                ? () => router.push("/admin/centers")
                : undefined
            }
          />
        </div>
      )}

      <ProfileNicknameEditSheet
        key={openSheet === "nickname" ? (user?.nickname ?? "") : "closed"}
        open={openSheet === "nickname"}
        onOpenChange={(open) => setOpenSheet(open ? "nickname" : null)}
        currentNickname={user?.nickname}
      />

      <NotificationPermissionSheet
        open={openSheet === "notification"}
        onOpenChange={(open) => setOpenSheet(open ? "notification" : null)}
      />

      {(["height", "weight", "reach"] as const).map((field) => (
        <ProfileStatEditSheet
          key={field}
          field={field}
          open={openSheet === field}
          onOpenChange={(open) => setOpenSheet(open ? field : null)}
          currentValue={user?.[field]}
        />
      ))}
    </ProfileShell>
  );
}
