// Gives the Clock page an offline fallback. Signed-in pages hold client data, so
// only the two static fallback files are ever cached.
const CACHE_NAME = "icr-clock-offline-v2"
const OFFLINE_PAGE = "/clock-offline.html"

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll([OFFLINE_PAGE, "/clock-offline.js"]))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  )
})

self.addEventListener("fetch", (event) => {
  const { pathname } = new URL(event.request.url)
  if (event.request.mode === "navigate" && pathname === "/clock") {
    event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_PAGE)))
  } else if (pathname === "/clock-offline.js") {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)))
  }
})
