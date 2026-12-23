// Service worker de ACO: páginas siempre frescas (red primero) y copia guardada para abrir sin conexión.
const CACHE = 'aco-v1';
const MAX = 90;
const CORE = ['/', '/icon-192.png', '/favicon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const save = async (req, res) => {
  const c = await caches.open(CACHE);
  await c.put(req, res);
  const keys = (await c.keys()).filter((k) => !CORE.includes(new URL(k.url).pathname));
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX)).map((k) => c.delete(k)));
};

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/solicitud') || url.pathname.startsWith('/en/request')) return;

  if (request.mode === 'navigate') {
    e.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok && !url.search) e.waitUntil(save(url.pathname, res.clone()));
          return res;
        })
        .catch(async () => (await caches.match(url.pathname)) || (await caches.match('/')) || Response.error()),
    );
    return;
  }
  // Archivos con hash en el nombre: nunca cambian
  if (url.pathname.startsWith('/_astro/')) {
    e.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((res) => {
        if (res.ok) e.waitUntil(save(request, res.clone()));
        return res;
      })),
    );
    return;
  }
  e.respondWith(fetch(request).catch(async () => (await caches.match(request, { ignoreSearch: true })) || Response.error()));
});
