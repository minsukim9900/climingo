"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";

import { NotificationPermissionSheet } from "@/features/push-notification";

const profileHintDurationMs = 5_000;

export function HomeNotificationPermissionCard() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);
  const [showProfileHint, setShowProfileHint] = useState(false);

  useEffect(() => {
    if (!showProfileHint) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setShowProfileHint(false);
      router.replace("/");
    }, profileHintDurationMs);

    return () => window.clearTimeout(timeoutId);
  }, [router, showProfileHint]);

  const closePrompt = () => {
    setIsOpen(false);
    setShowProfileHint(false);
    router.replace("/");
  };

  const dismissPromptWithoutPermission = () => {
    setIsOpen(false);
    setShowProfileHint(true);
  };

  const moveToProfile = () => {
    setShowProfileHint(false);
    router.replace("/profile");
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setIsOpen(true);
      return;
    }

    closePrompt();
  };

  return (
    <>
      <NotificationPermissionSheet
        open={isOpen}
        onDismissWithoutPermission={dismissPromptWithoutPermission}
        onOpenChange={handleOpenChange}
        onPermissionEnabled={closePrompt}
      />

      {showProfileHint ? (
        <button
          className="inset-x-component-home-notification-hint-inline-offset bottom-component-home-notification-hint-bottom-offset bg-semantic-text-neutral-primary text-semantic-text-neutral-inverse shadow-semantic-floating fixed z-40 mx-auto flex max-w-(--width-component-home-notification-hint-max) items-center gap-3 rounded-full px-4 py-3 text-left"
          onClick={moveToProfile}
          type="button"
        >
          <span className="bg-component-icon-on-inverse-subtle-background flex size-9 shrink-0 items-center justify-center rounded-full">
            <Bell className="size-5" />
          </span>
          <span className="text-body-sm leading-body-sm font-body-sm min-w-0 flex-1">
            프로필에서 알림 설정을 다시 켤 수 있어요.
          </span>
          <span className="text-semantic-brand-primary text-body-sm leading-body-sm font-body-sm-strong shrink-0">
            설정하기
          </span>
        </button>
      ) : null}
    </>
  );
}
