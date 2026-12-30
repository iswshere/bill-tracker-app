// Keeps a copy of the app on the phone so it opens without internet. Online, the newest version is used.
const NAME = 'bill-tracker-v8', FILES = ['./', 'app.enc', 'manifest.webmanifest', 'fonts/geist.woff2', 'fonts/doto.woff2', 'icons/full-180.png', 'icons/full-192.png', 'icons/full-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('bill-tracker-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate' && new URL(r.url).pathname !== new URL('./', location).pathname) return;
  const saved = () => caches.open(NAME).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true }));
  const fresh = fetch(r.url, { cache: 'no-cache' }).then(async a => {
    if (a.ok && !a.redirected) { const b = a.clone(), c = await caches.open(NAME); await c.put(r.mode === 'navigate' ? './' : r, b); }
    return a;
  });
  e.waitUntil(fresh.catch(() => {}));
  const slow = new Promise(ok => setTimeout(ok, 2500)).then(saved);
  e.respondWith(Promise.race([fresh, slow.then(a => a || fresh)]).then(a => a.ok ? a : saved().then(s => s || a)).catch(() => saved().then(a => a || Response.error())));
});
