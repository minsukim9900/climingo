"use client";

import { type ReactNode, useState } from "react";
import { BellOff, BellRing, CheckCircle2 } from "lucide-react";

import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetDismiss,
  BottomSheetHeader,
  BottomSheetTitle,
  Button,
} from "@/shared/ui";

import { usePushNotification } from "../model/use-push-notification";

interface NotificationPermissionSheetProps {
  onDismissWithoutPermission?: () => void;
  onOpenChange: (open: boolean) => void;
  onPermissionEnabled?: () => void;
  open: boolean;
}

export function NotificationPermissionSheet({
  onDismissWithoutPermission,
  onOpenChange,
  onPermissionEnabled,
  open,
}: NotificationPermissionSheetProps) {
  const { permission, requestPermissionAndRegisterDevice } =
    usePushNotification();
  const [isRequesting, setIsRequesting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const isGranted = permission === "granted";
  const isDenied = permission === "denied";
  const isUnsupported = permission === "unsupported";

  const closeSheet = () => {
    if (!isGranted && !isUnsupported && onDismissWithoutPermission) {
      onDismissWithoutPermission();
      return;
    }

    onOpenChange(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      onOpenChange(true);
      return;
    }

    closeSheet();
  };

  const handleEnableNotification = async () => {
    if (isDenied) {
      setMessage("브라우저 또는 휴대폰 설정에서 알림 권한을 허용해 주세요.");
      return;
    }

    setIsRequesting(true);
    setMessage(null);

    try {
      const token = await requestPermissionAndRegisterDevice();

      if (!token) {
        setMessage("알림 설정을 완료하지 못했어요. 권한 설정을 확인해 주세요.");
        return;
      }

      onPermissionEnabled?.();
    } catch {
      setMessage("알림 설정을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <BottomSheet open={open} onOpenChange={handleOpenChange}>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>알림 설정</BottomSheetTitle>
          <BottomSheetDescription>
            영상 분석 결과를 놓치지 않도록 알림 수신을 관리하세요.
          </BottomSheetDescription>
        </BottomSheetHeader>
        <BottomSheetDismiss />

        <div className="flex flex-col gap-5 pt-2 pb-2">
          <NotificationSettingsBody
            isDenied={isDenied}
            isGranted={isGranted}
            isUnsupported={isUnsupported}
          />

          {message ? (
            <p
              className="text-semantic-status-error-fg text-body-sm leading-body-sm font-body-sm"
              role="alert"
            >
              {message}
            </p>
          ) : null}

          {isDenied ? <NotificationSettingsGuide /> : null}

          <div className="flex flex-col gap-2">
            {isGranted || isDenied || isUnsupported ? (
              <Button onClick={closeSheet} type="button" width="full">
                확인
              </Button>
            ) : (
              <Button
                disabled={isRequesting}
                onClick={handleEnableNotification}
                raised
                type="button"
                width="full"
              >
                {isRequesting ? "설정 중" : "알림 켜기"}
              </Button>
            )}
            {!isGranted && !isDenied && !isUnsupported ? (
              <Button
                onClick={closeSheet}
                type="button"
                variant="secondary"
                width="full"
              >
                나중에
              </Button>
            ) : null}
          </div>
        </div>
      </BottomSheetContent>
    </BottomSheet>
  );
}

function NotificationSettingsBody({
  isDenied,
  isGranted,
  isUnsupported,
}: {
  isDenied: boolean;
  isGranted: boolean;
  isUnsupported: boolean;
}) {
  if (isGranted) {
    return (
      <NotificationSettingsNotice
        description="영상 분석이 끝나면 브라우저 알림으로 알려드릴게요."
        icon={<CheckCircle2 className="size-6" />}
        title="알림을 받을 준비가 됐어요"
      />
    );
  }

  if (isDenied) {
    return (
      <NotificationSettingsNotice
        description="앱에서 다시 요청할 수 없어서 브라우저 또는 휴대폰 설정에서 직접 허용해야 해요."
        icon={<BellOff className="size-6" />}
        title="알림이 차단되어 있어요"
      />
    );
  }

  if (isUnsupported) {
    return (
      <NotificationSettingsNotice
        description="알림을 받으려면 푸시 알림을 지원하는 브라우저에서 이용해 주세요."
        icon={<BellOff className="size-6" />}
        title="알림을 지원하지 않는 환경이에요"
      />
    );
  }

  return (
    <NotificationSettingsNotice
      description="앱을 계속 열어두지 않아도 영상 분석 결과를 놓치지 않아요."
      icon={<BellRing className="size-6" />}
      title="분석이 끝나면 바로 알려드릴게요"
    />
  );
}

function NotificationSettingsNotice({
  description,
  icon,
  title,
}: {
  description: string;
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="bg-semantic-surface-container-muted rounded-3xl p-5">
      <div className="bg-semantic-surface-container-default text-semantic-brand-primary flex size-11 items-center justify-center rounded-full">
        {icon}
      </div>
      <h3 className="text-semantic-text-neutral-primary text-card-title leading-card-title font-card-title-strong mt-4">
        {title}
      </h3>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm font-body-sm mt-2">
        {description}
      </p>
    </div>
  );
}

function NotificationSettingsGuide() {
  return (
    <div className="border-component-list-item-border bg-semantic-surface-container-default text-semantic-text-neutral-secondary text-body-sm leading-body-sm rounded-2xl border p-4">
      <p className="text-semantic-text-neutral-primary font-content-strong">
        다시 켜는 방법
      </p>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>브라우저 주소창의 사이트 설정 또는 휴대폰 설정을 열어요.</li>
        <li>Climingo의 알림 권한을 허용으로 바꿔요.</li>
        <li>페이지로 돌아와 새로고침하면 상태가 반영돼요.</li>
      </ol>
    </div>
  );
}
