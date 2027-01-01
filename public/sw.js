self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.endsWith('.apk')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open('thabat').then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('/')); });

self.addEventListener('push', e => e.waitUntil((async () => {
  const c = await caches.open('wird-plan'), r = await c.match('/plan'), plan = r ? await r.json() : [];
  const due = plan.filter(x => x.at <= Date.now() + 60000 && x.at > Date.now() - 600000);
  const now = due.filter(x => x.at === Math.max(...due.map(d => d.at)));
  if (!now.length) now.push({ title: 'WIRD · وِرد', body: 'Open WIRD to see your goal · افتح وِرد' });
  for (const n of now) await self.registration.showNotification(n.title, { body: n.body, icon: '/icon-512.png' });
})()));
