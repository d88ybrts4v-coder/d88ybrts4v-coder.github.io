const CACHE_NAME = "muath-v1";
const APP_SCOPE = self.registration.scope;
const CORE_ASSETS = ["", "index.html", "styles.css", "app.js", "manifest.webmanifest", "assets/muath-logo.jpeg"].map(asset => new URL(asset, APP_SCOPE).href);
const OFFLINE_DOCUMENT = new URL("index.html", APP_SCOPE).href;

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request).then(match => match || caches.match(OFFLINE_DOCUMENT)))
  );
});
