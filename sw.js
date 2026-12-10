/* Lưu sẵn phần mềm trong máy để mở được khi không có mạng.
   Khi có mạng, tự tải bản mới (nếu có) cho lần mở sau. Dữ liệu văn bản KHÔNG đi qua đây. */
const CACHE = "qlvb-app";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === "navigate" ? await c.match("./index.html") : null);
    const net = fetch(req, { cache: "no-cache" }).then(res => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    if (hit){ e.waitUntil(net); return hit; }
    return (await net) || new Response("Không có mạng và chưa lưu sẵn tệp này.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }));
});
