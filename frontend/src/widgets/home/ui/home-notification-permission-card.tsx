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
          className="fixed bottom-[calc(var(--spacing-component-bottom-nav-height)+16px)] left-1/2 z-40 flex w-[calc(100%-32px)] max-w-[28rem] -translate-x-1/2 items-center gap-3 rounded-full bg-(--color-semantic-text-neutral-primary) px-4 py-3 text-left text-white shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
          onClick={moveToProfile}
          type="button"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/12">
            <Bell className="size-5" />
          </span>
          <span className="min-w-0 flex-1 text-sm leading-5 font-medium">
            프로필에서 알림 설정을 다시 켤 수 있어요.
          </span>
          <span className="shrink-0 text-sm leading-5 font-semibold text-(--color-semantic-brand-primary)">
            설정하기
          </span>
        </button>
      ) : null}
    </>
  );
}
