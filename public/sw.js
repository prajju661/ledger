// LifeLedger AI — Browser Background Service Worker
// Manages background service operations and native browser push notifications.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { title, body, icon, tag } = event.data;
    
    // Check if permission is granted
    if (Notification.permission === 'granted') {
      event.waitUntil(
        self.registration.showNotification(title, {
          body: body || '',
          icon: icon || '/favicon.ico',
          badge: '/favicon.ico',
          tag: tag || 'lifeledger-reminder',
          renotify: true,
          requireInteraction: false,
        })
      );
    }
  }
});
