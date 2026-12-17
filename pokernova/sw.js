// PokerNova service worker: app installabile + avvio veloce
const C = 'pokernova-v2';
const ASSETS = ['/pokernova', '/pokernova/app.css?v=1', '/pokernova/app.js?v=1', '/pokernova/manifest.webmanifest', '/pokernova/icons/icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/pokernova/api') || u.pathname.startsWith('/pokernova/admin')) return;
  // rete prima, cache come riserva (così ogni aggiornamento arriva subito)
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request).then((m) => m || caches.match('/pokernova'))));
});
