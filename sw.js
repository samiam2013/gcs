// Caches the app so it works offline. See docs/decisions/0004-local-only-storage-and-offline.md
// VERSION is a hash of the files below. `node --test` fails with the right value when they change.
const VERSION = '2ffc09598fb1';
const ASSETS = [
  './',
  'manifest.webmanifest',
  'css/style.css',
  'icons/icon.svg',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'js/app.mjs',
  'js/findings.mjs',
  'js/generate.mjs',
  'js/preferences.mjs',
  'js/scales.mjs',
  'js/score.mjs',
  'js/stats.mjs',
  'js/timer.mjs',
];
const PREFIX = 'gcs-'; // other sites on the same origin may have caches too
const CACHE = PREFIX + VERSION;

// A new version waits until every open copy of the app is closed, so files from two versions never mix.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) =>
    cache.addAll(ASSETS.map((path) => new Request(path, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(
    names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)))));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // index.html is cached as './', so both addresses must give the same copy.
  const isIndex = event.request.mode === 'navigate'
    && new URL(event.request.url).pathname === new URL('index.html', self.location.href).pathname;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(isIndex ? './' : event.request, { ignoreSearch: true }))
    .then((cached) => cached ?? fetch(event.request)));
});
