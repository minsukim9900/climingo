"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useMutation } from "@tanstack/react-query";
import type { MessagePayload } from "firebase/messaging";

import { pushNotificationMutations } from "../api/push-notification.mutations";
import {
  requestFcmRegistrationToken,
  subscribeForegroundFcmMessage,
} from "../lib/fcm-messaging";

type BrowserNotificationPermission = NotificationPermission | "unsupported";

interface UsePushNotificationOptions {
  onForegroundMessage?: (payload: MessagePayload) => void;
}

function getBrowserNotificationPermission(): BrowserNotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  return Notification.permission;
}

function getServerNotificationPermission(): BrowserNotificationPermission {
  return "default";
}

function subscribeNotificationPermission() {
  return () => undefined;
}

export function usePushNotification({
  onForegroundMessage,
}: UsePushNotificationOptions = {}) {
  const registerDeviceMutation = useMutation(
    pushNotificationMutations.registerDevice(),
  );
  const browserPermission = useSyncExternalStore(
    subscribeNotificationPermission,
    getBrowserNotificationPermission,
    getServerNotificationPermission,
  );
  const [permissionOverride, setPermissionOverride] =
    useState<BrowserNotificationPermission | null>(null);
  const [registrationToken, setRegistrationToken] = useState<string | null>(
    null,
  );
  const permission = permissionOverride ?? browserPermission;

  useEffect(() => {
    if (!onForegroundMessage) {
      return;
    }

    let isActive = true;
    let unsubscribe: (() => void) | null = null;

    subscribeForegroundFcmMessage((payload) => {
      onForegroundMessage(payload);
    }).then((nextUnsubscribe) => {
      if (!isActive) {
        nextUnsubscribe();
        return;
      }

      unsubscribe = nextUnsubscribe;
    });

    return () => {
      isActive = false;
      unsubscribe?.();
    };
  }, [onForegroundMessage]);

  const requestPermissionAndRegisterDevice = async () => {
    const token = await requestFcmRegistrationToken();

    setPermissionOverride(getBrowserNotificationPermission());

    if (!token) {
      setRegistrationToken(null);
      return null;
    }

    await registerDeviceMutation.mutateAsync({ fcmToken: token });
    setRegistrationToken(token);

    return token;
  };

  return {
    permission,
    registrationToken,
    requestPermissionAndRegisterDevice,
  };
}
