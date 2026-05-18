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

const notificationPermissionChangeEvent =
  "climingo-notification-permission-change";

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

function subscribeNotificationPermission(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  window.addEventListener("focus", onStoreChange);
  window.addEventListener(notificationPermissionChangeEvent, onStoreChange);
  document.addEventListener("visibilitychange", onStoreChange);

  return () => {
    window.removeEventListener("focus", onStoreChange);
    window.removeEventListener(
      notificationPermissionChangeEvent,
      onStoreChange,
    );
    document.removeEventListener("visibilitychange", onStoreChange);
  };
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
  const [registrationToken, setRegistrationToken] = useState<string | null>(
    null,
  );
  const permission = browserPermission;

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

    window.dispatchEvent(new Event(notificationPermissionChangeEvent));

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
