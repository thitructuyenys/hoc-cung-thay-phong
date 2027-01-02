/* Bản thử: không lưu tệp nào, luôn tải bản mới nhất từ mạng. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return /thu/.test(k); }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
