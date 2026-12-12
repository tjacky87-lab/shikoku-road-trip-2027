importScripts('./cache-files.js');

const prefix = 'shikoku-trip:' + self.registration.scope + ':';
const key = prefix + self.TRIP_REVISION;
const appShell = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(key)
    .then(cache => cache.addAll(self.TRIP_FILES.map(file => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(name => name.startsWith(prefix) && name !== key).map(name => caches.delete(name))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(key).then(cache => cache.match(appShell)).then(cached => cached ?? fetch(request)));
    return;
  }
  event.respondWith(caches.open(key).then(cache => cache.match(request)).then(cached => cached ?? fetch(request)));
});
