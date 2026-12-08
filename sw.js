/* مسیر رشد 2.6 — سرویس‌ورکر: کار کاملاً آفلاین. داده‌ها در IndexedDB می‌مانند و با به‌روزرسانی پاک نمی‌شوند. */
const V = "masir-roshd-2.6";
const ASSETS = ["./", "index.html", "manifest.webmanifest", "fonts/Vazirmatn-Variable.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("masir-roshd-") && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  if (r.mode === "navigate") { // اول شبکه (برای نسخه تازه)، در نبود اینترنت نسخه ذخیره‌شده
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put("index.html", cp)); return res; })
      .catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(res => {
    if (res.ok && new URL(r.url).origin === location.origin) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  })));
});
