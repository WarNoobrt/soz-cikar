// Uygulama kabuğunu ve kütüphaneyi önbelleğe alır; model dosyalarını kütüphane kendisi önbelleğe alır.
const C = "soz-cikar-v1";
const SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => e.waitUntil(clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  const same = u.origin === location.origin;
  if (!same && u.hostname !== "cdn.jsdelivr.net") return;
  const store = (r) => { if (r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; };
  if (same) {
    // kendi dosyaları: önce ağ (güncellemeler gelsin), çevrimdışıysa önbellek
    e.respondWith(fetch(e.request).then(store).catch(() => caches.match(e.request)));
  } else {
    // CDN dosyaları: sürüme sabit olduğu için önce önbellek
    e.respondWith(caches.match(e.request).then((h) => h || fetch(e.request).then(store)));
  }
});
