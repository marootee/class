// Nova Class service worker: shows WhatsApp-style device notifications.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'show-notification') {
    e.waitUntil(self.registration.showNotification(d.title || 'Nova', {
      body: d.body || '',
      tag: d.tag || 'nova'
    }));
  }
});

// Ready for future server push (WhatsApp-style even when app is closed).
self.addEventListener('push', (e) => {
  let data = { title: 'Nova - New post', body: 'You have a new post!' };
  try { data = Object.assign(data, e.data.json()); } catch (err) { }
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    tag: data.tag || 'nova-push'
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of clients) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  })());
});
