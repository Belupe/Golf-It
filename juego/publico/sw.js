// Hoyo 2000: permite instalar el juego y jugar sin conexión (modo individual).
// - La página se pide siempre primero a internet (para tener la última versión); sin conexión se usa la guardada.
// - Los archivos con huella en el nombre (juego.1a2b3c.js) no cambian nunca: se sirven desde la caché.
const C = 'hoyo2000-v2';
const BASE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (/\.[0-9a-f]{8,}\.(js|css)$/.test(u.pathname) || /\.(png|webmanifest)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; })));
    return;
  }
  e.respondWith(fetch(r).then((res) => {
    if (res.ok && (r.mode === 'navigate' || u.pathname === '/')) {
      const cp = res.clone();
      caches.open(C).then(async (c) => {
        await c.put('./', cp);
        // borra de la caché las versiones viejas del juego que ya no usa la página nueva
        const html = await (await c.match('./')).text(), keys = await c.keys();
        for (const k of keys) { const n = new URL(k.url).pathname.split('/').pop(); if (/\.[0-9a-f]{8,}\.(js|css)$/.test(n) && !html.includes(n)) c.delete(k); }
      });
    }
    return res;
  }).catch(() => caches.match(r).then((m) => m || caches.match('./'))));
});
