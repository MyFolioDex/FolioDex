/* FolioDex to go: keeps this page on the device, so it opens without a network.
   It stores the page's own files only. The collection is not here: the page keeps it in the browser's storage. */
const CACHE = 'fdx-togo-v1';
const FILES = ['./', 'manifest.json', '../icon-192.png', '../icon-512.png'];
const SCOPE = new URL('./', self.location).pathname;
const mine = u => u.origin === self.location.origin && (u.pathname.startsWith(SCOPE) || /\/icon-(192|512)\.png$/.test(u.pathname));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('fdx-togo-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* the kept copy answers at once; when there is a network, a newer page is fetched for the next start */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !mine(new URL(req.url))) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(res => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
