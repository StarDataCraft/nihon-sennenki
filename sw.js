/* 一度ひらいた後は、電波のない場所でも遊べるようにする */
const V = 'sennenki-3de4b01830', FILES = ["./assets/biz-400-Dp4acqgZ.woff2","./assets/biz-700-C14Nq-to.woff2","./assets/index-Cu-LCODy.js","./assets/index-DdgdtMp0.css","./assets/shippori-700-DUKrsX_K.woff2","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(['./', ...FILES])).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('sennenki-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const put = (r) => { if (r.ok) { const k = r.clone(); caches.open(V).then((c) => c.put(e.request, k)); } return r; };
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then(put).catch(() => caches.match(e.request).then((r) => r || caches.match('./'))));
  else e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then(put)));
});
