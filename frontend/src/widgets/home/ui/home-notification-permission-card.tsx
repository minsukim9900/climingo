"use client";

import { useRouter } from "next/navigation";

import { useState } from "react";

import { usePushNotification } from "@/features/push-notification";
import { Button } from "@/shared/ui";

export function HomeNotificationPermissionCard() {
  const router = useRouter();
  const { permission, requestPermissionAndRegisterDevice } =
    usePushNotification();
  const [isRequesting, setIsRequesting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const isNotificationUnsupported = permission === "unsupported";

  const closePrompt = () => router.replace("/");

  const handleAllowNotification = async () => {
    setIsRequesting(true);
    setMessage(null);

    try {
      const token = await requestPermissionAndRegisterDevice();

      if (!token) {
        setMessage(
          "알림 토큰을 발급하지 못했어요. 브라우저 권한과 설정을 확인해 주세요.",
        );
        return;
      }

      closePrompt();
    } catch {
      setMessage("알림 설정을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <section className="rounded-3xl bg-white p-5 shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
      <p className="text-sm leading-5 font-medium text-(--color-semantic-brand-primary)">
        프로필 설정 완료
      </p>
      <h2 className="mt-2 text-xl leading-7 font-semibold text-(--color-semantic-text-neutral-primary)">
        영상 분석 결과를 알림으로 받아보세요
      </h2>
      <p className="mt-2 text-sm leading-5 font-medium text-(--color-semantic-text-neutral-secondary)">
        업로드한 등반 영상 분석이 끝나면 브라우저 알림으로 알려드릴게요.
      </p>

      {isNotificationUnsupported ? (
        <p className="mt-4 text-sm leading-5 font-medium text-(--color-semantic-status-error-fg)">
          현재 브라우저에서는 알림을 지원하지 않아요.
        </p>
      ) : null}
      {message ? (
        <p
          className="mt-4 text-sm leading-5 font-medium text-(--color-semantic-status-error-fg)"
          role="alert"
        >
          {message}
        </p>
      ) : null}

      <div className="mt-5 flex flex-col gap-2">
        <Button
          disabled={isRequesting || isNotificationUnsupported}
          onClick={handleAllowNotification}
          raised
          size="md"
          type="button"
          width="full"
        >
          {isRequesting ? "설정 중" : "알림 받기"}
        </Button>
        <Button
          onClick={closePrompt}
          size="md"
          type="button"
          variant="secondary"
          width="full"
        >
          나중에
        </Button>
      </div>
    </section>
  );
}
