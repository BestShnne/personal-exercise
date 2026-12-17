// เปิดแอปได้แม้ไม่มีเน็ต: ใช้ของใหม่จากเน็ตก่อน ถ้าไม่ได้ค่อยใช้ที่เก็บไว้
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("/data")) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open("fit").then(k => k.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
