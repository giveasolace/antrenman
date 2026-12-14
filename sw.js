const CACHE = 'antrenman-v2';
const FILES = ['./', 'index.html', 'sync.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// Aynı adreste Motive ve Cüzdan da var: yalnızca kendi eski önbelleklerini sil
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('antrenman-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Önce ağ, olmazsa önbellek. Salonda çekim zayıfsa 4 saniye sonra önbellekten açılır.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    const slow = new Promise(res => setTimeout(res, 4000)).then(() => c.match(e.request, { ignoreSearch: true })).then(r => r || net);
    try { const r = await Promise.race([net, slow]); if (r.ok) return r; throw r; }
    catch (x) { return await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')) || (x instanceof Response ? x : Response.error()); }
  })());
});
