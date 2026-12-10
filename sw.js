// BiG Jam : affiche les notifications envoyées quand un morceau est ajouté.
self.addEventListener('install', () => self.skipWaiting()); // v3
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Pastille sur l'icône : nombre de morceaux ajoutés depuis la dernière ouverture.
const BADGE = new Request('/__bigjam_badge');
async function bump(n) {
  try {
    const c = await caches.open('bigjam-badge');
    const r = await c.match(BADGE);
    const v = n === 0 ? 0 : ((r ? Number(await r.text()) || 0 : 0) + n);
    await c.put(BADGE, new Response(String(v)));
    if (self.navigator.setAppBadge) { if (v) await self.navigator.setAppBadge(v); else await self.navigator.clearAppBadge(); }
  } catch (_) {}
}
self.addEventListener('message', e => { if (e.data === 'clear-badge') e.waitUntil(bump(0)); });
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(Promise.all([bump(1), self.registration.showNotification((d.title || 'BiG Jam').replace(/^Big Jam/, 'BiG Jam'), {
    body: d.body || 'Nouveau morceau proposé',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag,
    data: { url: d.url || './' }
  })]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
