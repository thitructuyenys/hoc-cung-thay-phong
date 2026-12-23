/* Báo tin nhắn mới (đợt J 23/12/2026). Thầy Phong: "Khi gv hay quản trị nhắn tin cho hs sẽ hiện thông báo số trên ứng dụng trên điện thoại luôn".
   - Đếm tin chưa đọc: học sinh (tin thầy cô gửi), thầy cô (tin học sinh gửi). Theo dõi tin mới qua Supabase realtime (miễn phí).
   - Số trên biểu tượng app: navigator.setAppBadge (bản cài từ Safari iPhone/iPad iOS 16.4+, Chrome trên máy tính, Edge).
   - App Android "Thầy Phong": gọi cầu nối HCTPApp.baoTin(số, tiêu đề, nội dung) để hiện thông báo và số trên biểu tượng.
   - Thông báo khi app chạy nền: service worker showNotification (cần em cho phép thông báo).
   - Phát sự kiện "hctp:tin-chua-doc" {n} cho lưới chức năng và nhân vật trợ giúp.
   Khi app đã đóng hẳn thì chưa báo được (cần máy chủ gửi thông báo đẩy, làm riêng sau). Lỗi ở đây không ảnh hưởng phần khác. */
(function () {
  "use strict";
  if (window.__baoTin) return; window.__baoTin = true;
  var S = { uid: null, n: -1, kenh: [], moi: null, t: 0 };
  function sb() { return window.HCTP && window.HCTP.sb; }
  function app() { return window.HCTPApp && typeof window.HCTPApp.baoTin === "function" ? window.HCTPApp : null; }
  function gon(s) { s = String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); return s.length > 120 ? s.slice(0, 117) + "…" : s; }
  function phat(n) { try { document.dispatchEvent(new CustomEvent("hctp:tin-chua-doc", { detail: { n: n } })); } catch (e) {} }
  function datSo(n) {
    var moi = S.moi; S.moi = null;
    var tang = S.n >= 0 && n > S.n; S.n = n; phat(n);
    try { if (navigator.setAppBadge) { if (n > 0) navigator.setAppBadge(n).catch(function () {}); else if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {}); } } catch (e) {}
    var tieuDe = moi ? (moi.tu_gv ? "📩 Thầy cô nhắn em" : "📩 Học sinh nhắn thầy cô") : "", noiDung = moi ? (moi.anh && (!moi.noi_dung || /^\W*ảnh\W*$/i.test(moi.noi_dung)) ? "📷 Ảnh" : gon(moi.noi_dung)) : "";
    var a = app();
    if (a) { try { a.baoTin(n, tang && moi ? tieuDe : "", tang && moi ? noiDung : ""); } catch (e) {} return; }
    if (!tang || !moi || !document.hidden) return;
    try {
      if (!("Notification" in window) || Notification.permission !== "granted" || !navigator.serviceWorker) return;
      navigator.serviceWorker.ready.then(function (r) {
        return r.showNotification(tieuDe, { body: noiDung || "Em mở app để đọc tin.", tag: "tin-nhan", renotify: true, icon: "pwa/upload-f61414d5309582d8.png", badge: "pwa/upload-f61414d5309582d8.png", data: { url: "./?tin=1" } });
      }).catch(function () {});
    } catch (e) {}
  }
  function dem() {
    var c = sb(), uid = S.uid; if (!c || !uid) return datSo(0);
    var q1 = c.from("tin_nhan").select("id", { count: "exact", head: true }).eq("hs", uid).eq("tu_gv", true).is("da_xem_luc", null);
    var q2 = c.from("tin_nhan").select("id", { count: "exact", head: true }).eq("gv", uid).eq("tu_gv", false).is("da_xem_luc", null);
    Promise.all([q1, q2]).then(function (r) { if (uid !== S.uid) return; var n = 0; r.forEach(function (x) { if (x && !x.error && typeof x.count === "number") n += x.count; }); datSo(n); }, function () {});
  }
  function demSau() { clearTimeout(S.t); S.t = setTimeout(dem, 400); }
  function dung() { var c = sb(); S.kenh.forEach(function (k) { try { c && c.removeChannel(k); } catch (e) {} }); S.kenh = []; }
  function batDau(uid) {
    if (uid === S.uid) return; dung(); S.uid = uid; S.n = -1;
    if (!uid) { datSo(0); return; }
    var c = sb();
    function nghe(cot) {
      try {
        S.kenh.push(c.channel("bao-tin-" + cot + "-" + uid).on("postgres_changes", { event: "*", schema: "public", table: "tin_nhan", filter: cot + "=eq." + uid }, function (ev) {
          var m = ev && ev.new; if (ev.eventType === "INSERT" && m && !m.da_xem_luc && ((cot === "hs" && m.tu_gv) || (cot === "gv" && !m.tu_gv))) S.moi = m;
          demSau();
        }).subscribe(function () {}));
      } catch (e) {}
    }
    nghe("hs"); nghe("gv"); dem();
  }
  function theoDoi() {
    var c = sb(); if (!c || !c.auth) return false;
    c.auth.getSession().then(function (r) { var u = r && r.data && r.data.session && r.data.session.user; batDau(u ? u.id : null); }, function () {});
    try { c.auth.onAuthStateChange(function (_e, s) { setTimeout(function () { batDau(s && s.user ? s.user.id : null); }, 0); }); } catch (e) {}
    return true;
  }
  var lan = 0; (function cho() { if (theoDoi()) return; if (++lan < 120) setTimeout(cho, 250); })();
  document.addEventListener("visibilitychange", function () { if (!document.hidden && S.uid) demSau(); });
  /* bật thông báo: phải do em bấm (Safari, Chrome yêu cầu) */
  function trangThai() {
    var a = window.HCTPApp;
    if (a && typeof a.coQuyen === "function") { try { return a.coQuyen() ? "bat" : "chua"; } catch (e) { return "chua"; } }
    if (!("Notification" in window) || !navigator.serviceWorker) return "khong";
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var caiApp = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    if (ios && !caiApp) return "can-cai";
    return Notification.permission === "granted" ? "bat" : Notification.permission === "denied" ? "chan" : "chua";
  }
  function xinQuyen() {
    var a = window.HCTPApp;
    if (a && typeof a.xinQuyen === "function") { try { a.xinQuyen(); } catch (e) {} return Promise.resolve(trangThai()); }
    if (!("Notification" in window)) return Promise.resolve("khong");
    return Promise.resolve(Notification.requestPermission()).then(function () { var t = trangThai(); if (t === "bat") demSau(); return t; }, function () { return trangThai(); });
  }
  window.hctpBaoTin = { trangThai: trangThai, xinQuyen: xinQuyen, so: function () { return Math.max(0, S.n); }, demLai: demSau };
})();
