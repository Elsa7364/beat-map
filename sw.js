/* Service worker: keeps a copy of the app so it works offline.
 * When you change any file, bump VERSION so browsers pick up the new copy. */
var VERSION = 'beat-map-v1';
var FILES = [
  './', 'index.html', 'styles.css', 'print.css', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'data/verbs.js', 'data/check-words.js',
  'samples/proposal-texts.js', 'samples/samples.js',
  'js/util.js', 'js/tokenize.js', 'js/checks.js', 'js/store.js', 'js/model.js', 'js/help.js',
  'js/picker.js', 'js/setup.js', 'js/beats.js', 'js/versions.js', 'js/script-view.js',
  'js/practice.js', 'js/io.js', 'js/app.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Serve from the cache straight away; refresh the cache in the background.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (res) {
        if (res && res.ok) cache.put(e.request, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
