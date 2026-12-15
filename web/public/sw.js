// Hoyo 2000: permite instalar el juego y jugar sin conexión (modo individual).
// La página siempre se pide primero a internet para tener la última versión; si no hay conexión, se usa la guardada.
const C = 'hoyo2000-v1';
const BASE = ['./', 'three-r160.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (u.pathname.endsWith('three-r160.min.js') || /\.(png|webmanifest)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); return res; })));
    return;
  }
  e.respondWith(fetch(r).then((res) => { if (res.ok && (r.mode === 'navigate' || u.pathname === '/')) { const cp = res.clone(); caches.open(C).then((c) => c.put('./', cp)); } return res; })
    .catch(() => caches.match(r).then((m) => m || caches.match('./'))));
});
