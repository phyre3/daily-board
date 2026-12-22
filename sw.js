/* Keeps the board's own files on the device so it opens fast and works with a weak signal.
   The page is fetched fresh when online (so updates show up), and the cached copy is used offline.
   Your data is never cached here; it comes from your Google Sheet. */
var CACHE = "board-v3";
var FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "looks.css",
  "jost-latin-400-normal.woff2", "jost-latin-500-normal.woff2", "jost-latin-600-normal.woff2",
  "newsreader-latin-400-normal.woff2", "newsreader-latin-500-normal.woff2", "newsreader-latin-400-italic.woff2",
  "public-sans-latin-400-normal.woff2", "public-sans-latin-600-normal.woff2",
  "spectral-latin-400-normal.woff2", "spectral-latin-400-italic.woff2", "spectral-latin-500-italic.woff2",
  "ibm-plex-sans-condensed-latin-400-normal.woff2", "ibm-plex-sans-condensed-latin-500-normal.woff2", "ibm-plex-sans-condensed-latin-600-normal.woff2"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; /* sheet calls and fonts go straight to the network */
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match("index.html"); }); })
  );
});
