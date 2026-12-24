/* Service worker của "Học cùng Thầy Phong" (18/12).
   - Trang HTML: lấy từ mạng trước, mất mạng mới dùng bản đã lưu, không có thì hiện trang "Không có mạng".
   - Tệp tĩnh cùng trang (js, css, ảnh, phông...): dùng bản đã lưu cho nhanh, đồng thời tải bản mới về thay.
   - KHÔNG BAO GIỜ lưu yêu cầu tới Supabase (dữ liệu, đăng nhập, ảnh trong kho) hay bất kỳ trang nào khác tên miền.
   - Đổi PHIEN mỗi lần muốn xóa toàn bộ bản lưu cũ. */
var PHIEN = "v24t-1";
var TIEN_TO = "hctp-";
var KHO_TRANG = TIEN_TO + "trang-" + PHIEN;
var KHO_TINH = TIEN_TO + "tinh-" + PHIEN;
var TOI_DA_TINH = 160; /* số tệp tĩnh tối đa giữ lại */

/* Tệp lưu sẵn khi cài (đường dẫn tương đối theo chỗ đặt sw.js) */
var LUU_SAN = ["./", "pwa/upload-f61414d5309582d8.png", "pwa/manifest.webmanifest", "cai-app.html", "thu-vien/supabase-2.121.0.js"];

var DUOI_TINH = /\.(?:js|mjs|css|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|webmanifest|json|mp3|ogg|wav|glb|gltf)$/i;

/* Yêu cầu có được service worker xử lý không */
function duocXuLy(req, goc) {
  if (!req || req.method !== "GET") return false;
  var u;
  try { u = new URL(req.url); } catch (e) { return false; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  if (/(^|\.)supabase\.(co|in|net|com)$/i.test(u.hostname)) return false;   /* Supabase: không bao giờ lưu */
  if (/\/(rest|auth|storage|realtime|functions)\/v1\//.test(u.pathname)) return false;
  if (u.origin !== goc) return false;                                         /* khác tên miền: để trình duyệt tự lo */
  if (/\/sw\.js$/.test(u.pathname)) return false;
  if (u.searchParams.has("khong-luu")) return false;
  if (req.headers && req.headers.get && req.headers.get("range")) return false;
  if (req.cache === "only-if-cached" && req.mode !== "same-origin") return false;
  return true;
}

function laTrang(req) {
  if (req.mode === "navigate" || req.destination === "document") return true;
  var a = (req.headers && req.headers.get && req.headers.get("accept")) || "";
  var p = "";
  try { p = new URL(req.url).pathname; } catch (e) {}
  return a.indexOf("text/html") >= 0 || /\/$|\.html?$/i.test(p);
}

function laTinh(req) {
  var p = "";
  try { p = new URL(req.url).pathname; } catch (e) {}
  return DUOI_TINH.test(p) || ["script", "style", "image", "font", "manifest", "audio"].indexOf(req.destination) >= 0;
}

var TRANG_MAT_MANG = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0f5a3c"><title>Không có mạng · Học cùng Thầy Phong</title>' +
  '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#e6f4ec;color:#14261c;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px;box-sizing:border-box}' +
  '.k{max-width:420px;background:#fff;border:1.5px solid #cfe3d6;border-radius:20px;padding:28px 24px;text-align:center;box-shadow:0 10px 30px rgba(15,90,60,.12)}' +
  'h1{font-size:1.35rem;margin:10px 0 6px;color:#0f5a3c}p{margin:0 0 16px;color:#56685d}button{font:inherit;font-weight:700;border:0;border-radius:999px;background:#0f5a3c;color:#fff;padding:11px 22px;min-height:44px;cursor:pointer}' +
  '@media (prefers-color-scheme:dark){body{background:#0c1511;color:#e8f1ec}.k{background:#13211a;border-color:#233a2e}h1{color:#4cc38a}p{color:#9bb0a4}button{background:#4cc38a;color:#08140e}}</style></head>' +
  '<body><div class="k"><div style="font-size:2.6rem" aria-hidden="true">📡</div><h1>Không có mạng</h1><p>Máy của em đang mất kết nối Internet. Em kiểm tra Wi-Fi hoặc dữ liệu di động rồi bấm Thử lại nhé.</p>' +
  '<button type="button" onclick="location.reload()">Thử lại</button></div></body></html>';

function trangMatMang() {
  return new Response(TRANG_MAT_MANG, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

function luuDuoc(res) { return !!(res && res.ok && res.status === 200 && !res.redirected && (res.type === "basic" || res.type === "default")); }

function catBot(kho, toiDa) {
  return caches.open(kho).then(function (c) {
    return c.keys().then(function (ks) {
      if (ks.length <= toiDa) return;
      return Promise.all(ks.slice(0, ks.length - toiDa).map(function (k) { return c.delete(k); }));
    });
  }).catch(function () {});
}

/* Trang: mạng trước */
function mangTruoc(event) {
  var req = event.request;
  return fetch(req).then(function (res) {
    if (luuDuoc(res)) {
      var ban = res.clone();
      event.waitUntil(caches.open(KHO_TRANG).then(function (c) { return c.put(req, ban); }).catch(function () {}));
    }
    return res;
  }).catch(function () {
    return caches.open(KHO_TRANG).then(function (c) {
      return c.match(req).then(function (r) { return r || c.match(req, { ignoreSearch: true }); });
    }).then(function (r) {
      if (r) return r;
      return caches.match(req, { ignoreSearch: true }).then(function (r2) { return r2 || trangMatMang(); });
    }).catch(trangMatMang);
  });
}

/* Tệp tĩnh: dùng bản lưu, tải bản mới ở nền */
function luuTruocTaiSau(event) {
  var req = event.request;
  return caches.open(KHO_TINH).then(function (c) {
    return c.match(req).then(function (cu) {
      var moi = fetch(req, { cache: "no-cache" }).then(function (res) {
        if (luuDuoc(res)) {
          return c.put(req, res.clone()).then(function () { return catBot(KHO_TINH, TOI_DA_TINH); }).then(function () { return res; }, function () { return res; });
        }
        return res;
      });
      if (cu) { event.waitUntil(moi.catch(function () {})); return cu; }
      return moi;
    });
  }).catch(function () { return fetch(req); });
}

if (typeof self !== "undefined" && typeof self.addEventListener === "function" && typeof caches !== "undefined") {
  self.addEventListener("install", function (event) {
    event.waitUntil(caches.open(KHO_TRANG).then(function (c) {
      return Promise.all(LUU_SAN.map(function (p) {
        var u = new URL(p, self.registration ? self.registration.scope : self.location.href).href;
        return fetch(u, { cache: "no-cache" }).then(function (r) { if (luuDuoc(r)) return c.put(u, r); }).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); }));
  });

  self.addEventListener("activate", function (event) {
    event.waitUntil(caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf(TIEN_TO) === 0 && k !== KHO_TRANG && k !== KHO_TINH; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
  });

  self.addEventListener("message", function (event) {
    var d = event.data || {};
    if (d === "SKIP_WAITING" || d.loai === "SKIP_WAITING") self.skipWaiting();
    if (d.loai === "XOA_BAN_LUU") event.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf(TIEN_TO) === 0; }).map(function (k) { return caches.delete(k); })); }));
  });

  /* đợt J: bấm thông báo tin nhắn thì mở app (đã mở thì đưa lên trước) */
  self.addEventListener("notificationclick", function (event) {
    event.notification.close();
    var dich = new URL((event.notification.data && event.notification.data.url) || "./", self.registration.scope).href;
    event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (ds) {
      for (var i = 0; i < ds.length; i++) { if (ds[i].url.indexOf(self.registration.scope) === 0 && "focus" in ds[i]) return ds[i].focus(); }
      return self.clients.openWindow ? self.clients.openWindow(dich) : null;
    }));
  });

  self.addEventListener("fetch", function (event) {
    var req = event.request;
    if (!duocXuLy(req, self.location.origin)) return; /* không gọi respondWith: trình duyệt tự xử lý như bình thường */
    if (laTrang(req)) { event.respondWith(mangTruoc(event)); return; }
    if (laTinh(req)) { event.respondWith(luuTruocTaiSau(event)); return; }
    /* tệp khác cùng trang (docx, pdf...): không lưu, đi thẳng mạng */
  });
}

if (typeof module !== "undefined" && module.exports) module.exports = { duocXuLy: duocXuLy, laTrang: laTrang, laTinh: laTinh, PHIEN: PHIEN, TRANG_MAT_MANG: TRANG_MAT_MANG };

/* hctp-day-push (24/12): thông báo đẩy từ máy chủ (Edge Function gui-day): đề thi, đề luyện tập, thông báo mới */
if (typeof self !== "undefined" && self.registration && typeof self.addEventListener === "function") {
  self.addEventListener("push", function (event) {
    var d = {}; try { d = event.data ? event.data.json() : {}; } catch (e) { d = { tieu_de: "Học cùng Thầy Phong", noi_dung: event.data ? event.data.text() : "" }; }
    var url = typeof d.url === "string" && !/^[a-z]+:/i.test(d.url) ? d.url : "./";
    event.waitUntil(self.registration.showNotification(String(d.tieu_de || "Học cùng Thầy Phong").slice(0, 120), {
      body: String(d.noi_dung || "Em mở trang để xem nhé.").slice(0, 240), tag: String(d.tag || "day").slice(0, 60), renotify: true,
      icon: "pwa/upload-f61414d5309582d8.png", badge: "pwa/upload-f61414d5309582d8.png", data: { url: url, day: true } }));
  });
  /* bấm thông báo đẩy: trang đang mở thì chuyển tới đúng mục (bộ xử lý cũ chỉ đưa trang lên trước) */
  self.addEventListener("notificationclick", function (event) {
    var dl = event.notification && event.notification.data; if (!dl || !dl.day) return;
    var dich = new URL(dl.url || "./", self.registration.scope).href;
    event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (ds) {
      for (var i = 0; i < ds.length; i++) { if (ds[i].url.indexOf(self.registration.scope) === 0 && "navigate" in ds[i]) return ds[i].navigate(dich).catch(function () {}); }
      return null;
    }));
  });
}
