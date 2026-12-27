const CACHE = 'meter2-v1';
const FILES = ['./', 'icon.png', 'bg.jpg', 'manifest.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('meter2-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// Open from the phone first, then fetch a newer copy for next time.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.endsWith('.mp4') || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(cache =>
    cache.match(e.request, {ignoreSearch: true}).then(saved => {
      const fresh = fetch(e.request, {cache: 'no-cache'}).then(res => {
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      });
      if (!saved) return fresh;
      e.waitUntil(fresh.catch(() => {}));
      return saved;
    })
  ));
});
