// Keeps the entry page available without internet. The encrypted parts are stored by the page itself.
const SHELL = 'math-shell', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\.(bin|json)$/.test(u.pathname)) return;
  const page = e.request.mode === 'navigate', key = page ? new URL('./', self.registration.scope).href : e.request;
  e.respondWith((async () => {
    const c = await caches.open(SHELL), old = await c.match(key);
    const net = fetch(e.request).then(async r => { if (r.ok) await c.put(key, r.clone()); return r.ok || !old ? r : old; });
    if (!old) return net; e.waitUntil(net.catch(() => { }));
    return page ? Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 2500))]) : old;
  })());
});
