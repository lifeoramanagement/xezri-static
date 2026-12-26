/* XƏZRİ service worker: yalnız bildirişlər üçün. Faylları keşləmir ki, yeniləmələr dərhal görünsün. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    let items = [];
    try { const r = await fetch('/api/push/inbox', { credentials: 'include', cache: 'no-store' }); items = (await r.json()).items || []; } catch (err) { items = []; }
    if (!items.length) items = [{ title: 'XƏZRİ', body: 'Şəhərinizdə yenilik var.', url: '/' }];
    await Promise.all(items.map((n, i) => self.registration.showNotification(n.title || 'XƏZRİ', { body: n.body, icon: '/static/icon-192.png', badge: '/static/icon-192.png', tag: 'xezri-' + Date.now() + '-' + i, data: { url: n.url || '/' } })));
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) if ('focus' in c) return c.focus();
    return self.clients.openWindow(e.notification.data?.url || '/');
  })());
});
