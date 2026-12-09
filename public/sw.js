/* Service Worker PWA SMP Empat Lima 3 Kedungpring.
   Strategi: navigasi = network-first (data selalu live, fallback halaman offline),
   aset statis = cache-first, API = network-only (selalu mutakhir). */
const VERSION = "smp453-pwa-v1";
const STATIC_CACHE = `${VERSION}-static`;
const PAGE_CACHE = `${VERSION}-pages`;
const PRECACHE = ["/offline", "/manifest.webmanifest", "/favicon.ico", "/images/logo-sekolah.png", "/web-app-manifest-192x192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigasi halaman: network-first, gagal jaringan -> cache halaman -> offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(PAGE_CACHE).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(async () => (await caches.match(req)) || caches.match("/offline"))
    );
    return;
  }

  // API: selalu jaringan (data live, tidak pernah dari cache).
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(fetch(req).catch(() => Response.json({ error: "Tidak ada koneksi internet." }, { status: 503 })));
    return;
  }

  // Aset statis: cache-first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/images/") || /\.(?:png|ico|svg|woff2?|css|js|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(STATIC_CACHE).then((cache) => cache.put(req, copy));
        return res;
      }))
    );
  }
});

self.addEventListener("push", (event) => {
  let data = { title: "SMP Empat Lima 3 Kedungpring", body: "Ada aktivitas terbaru di sistem sekolah.", url: "/" };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch { /* abaikan payload non-JSON */ }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/web-app-manifest-192x192.png",
      badge: "/favicon-96x96.png",
      tag: data.tag || "smp453",
      data: { url: data.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          client.navigate(target);
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
