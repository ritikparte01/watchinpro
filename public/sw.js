// Service Worker for Web Push Notifications
// This file runs in the background on the user's device

self.addEventListener('push', function(event) {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: 'Watchin', body: event.data.text() };
    }
  }

  const title = data.title || 'Watchin';
  const options = {
    body: data.body || 'You have a new notification.',
    icon: '/images/logo/logo_line.png',
    badge: '/images/logo/logo_line.png',
    data: data.url || '/',
    vibrate: [100, 50, 100],
    requireInteraction: false,
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const url = event.notification.data || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      for (const client of clientList) {
        if (client.url === url && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
