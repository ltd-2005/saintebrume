// Keeps the park's photos in a cache of their own. GitHub Pages sends max-age=600 for everything, so after ten
// minutes a browser checks every photo again, which costs a round trip each on a far-away link. Here a photo is
// served from the cache at once and only refreshed in the background when the copy is a day old.
// Pages, scripts and styles are never touched, so a deploy shows immediately.
const CACHE = 'saintebrume-photos-v1', DAY = 864e5;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !/\/photos\/[^/]+\.(avif|webp)$/.test(url.pathname) || req.headers.has('range')) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreVary: true });
    const refresh = () => fetch(req).then((res) => { if (res.ok && res.status === 200) cache.put(req, res.clone()); return res; });
    if (!hit) return refresh();
    if (!(Date.now() - Date.parse(hit.headers.get('date') || '') < DAY)) e.waitUntil(refresh().catch(() => {}));
    return hit;
  }));
});
