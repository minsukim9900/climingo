import { getToken, onMessage, type MessagePayload } from "firebase/messaging";

import {
  getFirebaseMessaging,
  getFirebaseVapidKey,
} from "@/shared/config/firebase";

export type ForegroundFcmMessageHandler = (payload: MessagePayload) => void;

async function getFirebaseServiceWorkerRegistration() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  return navigator.serviceWorker.register("/firebase-messaging-sw.js");
}

export async function requestFcmRegistrationToken() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return null;
  }

  if (Notification.permission === "denied") {
    return null;
  }

  const messaging = await getFirebaseMessaging();
  const vapidKey = getFirebaseVapidKey();
  const serviceWorkerRegistration =
    await getFirebaseServiceWorkerRegistration();

  if (!messaging || !vapidKey || !serviceWorkerRegistration) {
    return null;
  }

  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    return null;
  }

  console.log("Requesting FCM registration token with VAPID key:", vapidKey);

  return getToken(messaging, { serviceWorkerRegistration, vapidKey });
}

export async function subscribeForegroundFcmMessage(
  handler: ForegroundFcmMessageHandler,
) {
  const messaging = await getFirebaseMessaging();

  if (!messaging) {
    return () => undefined;
  }

  return onMessage(messaging, handler);
}
