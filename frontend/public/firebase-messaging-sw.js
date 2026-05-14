/* global clients, firebase, importScripts, self */

importScripts(
  "https://www.gstatic.com/firebasejs/12.13.0/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/12.13.0/firebase-messaging-compat.js",
);

firebase.initializeApp({
  apiKey: "AIzaSyCfqSBvJqhvWHuwWstWV7EbxydcSVe4-VI",
  appId: "1:921147340123:web:621bc92345438637b7967e",
  authDomain: "climingo-ce524.firebaseapp.com",
  measurementId: "G-3D16NY7G2G",
  messagingSenderId: "921147340123",
  projectId: "climingo-ce524",
  storageBucket: "climingo-ce524.firebasestorage.app",
});

const messaging = firebase.messaging();

function getNotificationTargetUrl(data) {
  if (data?.type === "USER_PROBLEM_RESULT") {
    return "/logbook";
  }

  return "/";
}

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title ?? "Climingo";
  const options = {
    body: payload.notification?.body,
    data: payload.data,
  };

  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = getNotificationTargetUrl(event.notification.data);

  event.waitUntil(
    clients
      .matchAll({ includeUncontrolled: true, type: "window" })
      .then((clientList) => {
        for (const client of clientList) {
          const clientUrl = new URL(client.url);

          if (clientUrl.pathname === targetUrl && "focus" in client) {
            return client.focus();
          }
        }

        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }

        return undefined;
      }),
  );
});
