/* core/thong-bao-day.js — thông báo đẩy về máy học sinh (24/12/2026), miễn phí.
   Thầy Phong 08:27: khi thầy cô giao đề thi, đề luyện tập hoặc đăng thông báo thì máy học sinh hiện trên màn hình khóa, không cần mở app;
   mỗi máy bấm cho phép 1 lần.
   - Trình duyệt (Chrome, Edge, Firefox trên máy tính và Android; iPhone/iPad iOS 16.4+ khi đã "Thêm vào MH chính"):
     Web Push chuẩn. Em bấm "Bật thông báo" 1 lần → máy đăng ký với máy chủ (bảng dang_ky_day, SQL mig28).
   - App Android "Thầy Phong" (bản 1.2 trở lên): app tự hỏi tin mới khi đóng; trang chỉ gửi mã máy lên (HCTPApp.maMay).
   - Gửi: thầy cô lưu đề công khai / đăng thông báo → máy chủ tự gửi (Edge Function gui-day), không cần thầy bấm thêm.
   - Đăng xuất: bỏ đăng ký trên máy này để người sau không nhận nhầm thông báo của em.
   Chỉ tài khoản học sinh (kể cả HS trợ giúp) nhận. Lỗi ở đây không ảnh hưởng phần khác. */
(function () {
  "use strict";
  if (window.__hctpDay) return; window.__hctpDay = true;
  var D = document, K_AN = "hctp-day-an", K_DK = "hctp-day-dk", S = { uid: null, hs: false, dang: false };
  function sb() { var H = window.HCTP; return H && H.sb && H.sb.auth ? H.sb : null; }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function app() { var a = window.HCTPApp; return a && typeof a.maMay === "function" ? a : null; }
  function ios() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function caiApp() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function coDay() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
  function trangThai() {
    if (app()) { try { return window.HCTPApp.coQuyen && !window.HCTPApp.coQuyen() ? "chua" : "bat"; } catch (e) { return "chua"; } }
    if (ios() && !caiApp()) return "can-cai";
    if (!coDay()) return "khong";
    return Notification.permission === "granted" ? "bat" : Notification.permission === "denied" ? "chan" : "chua";
  }
  function b64(s) { var p = "=".repeat((4 - (s.length % 4)) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function chuoi(buf) { var a = new Uint8Array(buf), s = ""; for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  async function layKhoa(c) {
    var r = await c.functions.invoke("gui-day", { body: { hanh_dong: "khoa" } });
    if (r.error || !r.data || !r.data.khoa) throw new Error("Máy chủ chưa sẵn sàng gửi thông báo.");
    return r.data.khoa;
  }
  /* đăng ký máy này cho tài khoản đang đăng nhập (chỉ học sinh) */
  async function dangKy(epBuoc) {
    var c = sb(); if (!c || !S.uid || !S.hs || S.dang) return false;
    S.dang = true;
    try {
      var a = app();
      if (a) {
        var ma = String(a.maMay() || ""); if (!/^[A-Za-z0-9]{24,64}$/.test(ma)) return false;
        var khoaA = S.uid + "|app:" + ma; if (!epBuoc && lsGet(K_DK) === khoaA) return true;
        var ra = await c.rpc("dat_dang_ky_day", { p_endpoint: "app:" + ma, p_p256dh: "", p_auth: "", p_loai: "android", p_ua: navigator.userAgent.slice(0, 300) });
        if (ra.error) return false; lsSet(K_DK, khoaA); return true;
      }
      if (!coDay() || Notification.permission !== "granted") return false;
      var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(await layKhoa(c)) });
      var khoa = S.uid + "|" + sub.endpoint + "|" + new Date().toISOString().slice(0, 10);
      if (!epBuoc && lsGet(K_DK) === khoa) return true;
      var r = await c.rpc("dat_dang_ky_day", { p_endpoint: sub.endpoint, p_p256dh: chuoi(sub.getKey("p256dh")), p_auth: chuoi(sub.getKey("auth")), p_loai: "web", p_ua: navigator.userAgent.slice(0, 300) });
      if (r.error) return false; lsSet(K_DK, khoa); return true;
    } catch (e) { return false; }
    finally { S.dang = false; }
  }
  /* đăng xuất: bỏ đăng ký trên máy này (máy chủ nhận 410 và tự xóa) */
  async function boDangKy() {
    lsSet(K_DK, null);
    var a = app(), c = sb(); if (a) { try { var ma = String(a.maMay() || ""); if (c && ma) await c.rpc("huy_may_app", { p_ma: ma }); } catch (e) {} return; }
    try { if (!coDay()) return; var reg = await navigator.serviceWorker.getRegistration(); var sub = reg && (await reg.pushManager.getSubscription()); if (sub) await sub.unsubscribe(); } catch (e) {}
  }
  async function bat() {
    var t = trangThai();
    if (t === "can-cai") { bao("Trên iPhone, iPad: em mở trang bằng Safari, bấm Chia sẻ > Thêm vào MH chính, rồi mở từ màn hình chính và bấm “Bật thông báo” lần nữa."); return t; }
    if (t === "chan") { bao("Máy đang chặn thông báo của trang. Em mở Cài đặt của trình duyệt hoặc điện thoại, cho phép thông báo cho trang này rồi thử lại."); return t; }
    if (t === "khong") { bao("Trình duyệt này chưa nhận được thông báo. Em dùng Chrome, Edge, Safari hoặc cài app Thầy Phong nhé."); return t; }
    if (app()) { try { window.HCTPApp.xinQuyen && window.HCTPApp.xinQuyen(); } catch (e) {} await dangKy(true); veThe(); return trangThai(); }
    try { await Notification.requestPermission(); } catch (e) {}
    t = trangThai();
    if (t === "bat") { var ok = await dangKy(true); bao(ok ? "Đã bật thông báo. Khi thầy cô giao đề hoặc đăng thông báo, máy em báo ngay, kể cả khi đang khóa màn hình." : "Đã cho phép, nhưng chưa đăng ký được với máy chủ. Em thử lại sau nhé."); }
    veThe(); return t;
  }
  /* thẻ mời bật thông báo (trang chủ, trang thi), hiện 1 lần, "Để sau" thì 7 ngày sau hỏi lại */
  var the = null;
  function bao(t) { if (!the) taoThe(); var p = the.querySelector(".tbd-bao"); p.textContent = t; p.hidden = !t; the.hidden = false; }
  function taoThe() {
    if (the) return the;
    if (!D.getElementById("tbdCss")) { var st = D.createElement("style"); st.id = "tbdCss";
      st.textContent = ".tbd{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:2147482000;width:min(520px,calc(100% - 24px));background:var(--surface,#fff);color:var(--ink,#14261c);border:1px solid var(--line,#d9e4dc);border-radius:var(--gd-the-r,16px);box-shadow:0 18px 50px rgba(0,0,0,.22);padding:14px 14px 12px;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
        ".tbd[hidden]{display:none}.tbd b{display:block;font-size:.98rem;margin:0 26px 4px 0}.tbd p{margin:0 0 10px;font-size:.88rem;color:var(--muted,#56685d);line-height:1.45}.tbd .tbd-bao{color:var(--ink,#14261c);background:var(--soft,#e5f1e9);border-radius:10px;padding:8px 10px}.tbd .tbd-bao[hidden]{display:none}" +
        ".tbd .tbd-nut{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.tbd .tbd-x{position:absolute;top:8px;right:8px;border:0;background:none;color:inherit;font-size:1rem;width:32px;height:32px;border-radius:10px;cursor:pointer}" +
        "@media (max-width:699px){.tbd{bottom:calc(84px + env(safe-area-inset-bottom));padding:12px}.tbd .tbd-nut .btn{flex:1 1 0;justify-content:center}}";
      D.head.appendChild(st); }
    the = D.createElement("div"); the.className = "tbd"; the.hidden = true; the.setAttribute("role", "dialog"); the.setAttribute("aria-label", "Bật thông báo");
    the.innerHTML = '<button type="button" class="tbd-x" aria-label="Đóng">✕</button><b>🔔 Bật thông báo cho máy này?</b><p>Thầy cô giao đề thi, đề luyện tập hoặc đăng thông báo là máy em báo ngay, kể cả khi đang khóa màn hình. Em chỉ cần bấm cho phép 1 lần.</p><p class="tbd-bao" role="status" hidden></p><div class="tbd-nut"><button type="button" class="btn alt sm tbd-sau">Để sau</button><button type="button" class="btn sm tbd-bat">Bật thông báo</button></div>';
    the.querySelector(".tbd-x").addEventListener("click", deSau); the.querySelector(".tbd-sau").addEventListener("click", deSau);
    the.querySelector(".tbd-bat").addEventListener("click", function () { bat(); });
    D.body.appendChild(the); return the;
  }
  function deSau() { lsSet(K_AN, String(Date.now())); if (the) the.hidden = true; }
  function veThe() {
    var t = trangThai(), daBat = t === "bat";
    if (the) { var nut = the.querySelector(".tbd-bat"); nut.hidden = daBat || t === "chan" || t === "khong"; the.querySelector(".tbd-sau").textContent = daBat ? "Đóng" : "Để sau"; }
  }
  function nenHoi() {
    if (!S.uid || !S.hs) return false;
    if (D.documentElement.getAttribute("data-trang") !== "chu" && !/thi\.html/.test(location.pathname)) return false;
    if (window.HCTP && window.HCTP.dangLamBai) return false;
    var t = trangThai(); if (t !== "chua" && t !== "can-cai") return false;
    var an = +lsGet(K_AN) || 0; return Date.now() - an > 7 * 864e5;
  }
  function hoi() { if (!nenHoi()) return; taoThe(); veThe(); the.querySelector(".tbd-bao").hidden = true; the.hidden = false; }

  /* nút “Bật thông báo” có sẵn (lưới chức năng điện thoại, core/bao-tin.js): bật xong thì đăng ký luôn với máy chủ */
  function ganBaoTin() {
    var b = window.hctpBaoTin; if (!b || b.__day || typeof b.xinQuyen !== "function") return !!b;
    var cu = b.xinQuyen; b.xinQuyen = function () { return Promise.resolve(cu.apply(b, arguments)).then(function (k) { dangKy(true); return k; }); }; b.__day = true; return true;
  }
  function nguoi(uid) {
    if (uid === S.uid) return;
    var truoc = S.uid; S.uid = uid; S.hs = false;
    if (!uid) { if (truoc) boDangKy(); if (the) the.hidden = true; return; }
    var n = window.HCTP && window.HCTP.nguoi;
    var xet = function (p) { S.hs = !!p && p.vai_tro !== "giao_vien" && p.vai_tro !== "quan_tri"; if (!S.hs) return; dangKy(false); setTimeout(hoi, 2500); };
    if (n && n.id === uid && n.vai_tro) return xet(n);
    var c = sb(); if (!c) return;
    Promise.resolve(c.from("profiles").select("vai_tro").eq("id", uid).maybeSingle()).then(function (r) { if (S.uid === uid) xet(r && r.data); }, function () {});
  }
  function theoDoi() {
    var c = sb(); if (!c) return false;
    c.auth.getSession().then(function (r) { var u = r && r.data && r.data.session && r.data.session.user; nguoi(u ? u.id : null); }, function () {});
    try { c.auth.onAuthStateChange(function (_e, s) { setTimeout(function () { nguoi(s && s.user ? s.user.id : null); }, 0); }); } catch (e) {}
    return true;
  }
  (function cho(n) { ganBaoTin(); if (theoDoi()) { (function g(i) { if (!ganBaoTin() && i < 40) setTimeout(function () { g(i + 1); }, 500); })(0); return; } if (n < 120) setTimeout(function () { cho(n + 1); }, 250); })(0);
  addEventListener("hctp:nguoi", function (e) { var n = e.detail; if (n && n.id && n.id === S.uid && n.vai_tro) { S.hs = n.vai_tro !== "giao_vien" && n.vai_tro !== "quan_tri"; } });

  /* hỏi đáp */
  var FAQ = [{ h: "Bật thông báo đề thi, đề luyện tập, thông báo của thầy cô thế nào?", tu: "bat thong bao thong bao day man hinh khoa bao de thi de luyen tap thong bao moi chuong bao khong nhan thong bao tat thong bao",
    a: ["Đăng nhập tài khoản học sinh, bấm “Bật thông báo” rồi bấm Cho phép (mỗi máy 1 lần). Từ đó, thầy cô giao đề thi, đề luyện tập hoặc đăng thông báo là máy báo ngay, kể cả khi khóa màn hình.",
        "iPhone, iPad: mở trang bằng Safari, bấm Chia sẻ > Thêm vào MH chính, mở từ màn hình chính rồi mới bật được. App Android Thầy Phong: cập nhật bản mới, app tự báo khoảng 15 phút một lần khi đóng.",
        "Muốn tắt: vào Cài đặt thông báo của trình duyệt hoặc điện thoại, tắt thông báo của trang. Đăng xuất thì máy này thôi nhận thông báo của em."] }];
  var TL = [{ t: "Thông báo đẩy về máy học sinh", go: "tb", k: "thong bao day man hinh khoa bao hoc sinh giao de dang thong bao hoc sinh nhan thong bao dien thoai",
    b: "Học sinh bấm “Bật thông báo” 1 lần trên máy (trang chủ tự mời). Sau đó:\n• Thầy cô lưu đề thi hoặc đề luyện tập có bật “Công khai” → học sinh đúng khối nhận “📝 Thầy cô giao đề thi mới” / “🎯 Đề luyện tập mới”.\n• Đăng thông báo (chọn lớp hoặc Chung) → học sinh lớp đó nhận “📢 …”.\nMáy chủ tự gửi, thầy cô không cần bấm thêm. Miễn phí. iPhone/iPad cần thêm trang ra màn hình chính." }];
  (function dk(n) { var H = window.HCTP, ok = false;
    if (H && typeof H.dangKyModule === "function") { try { H.dangKyModule({ id: "thong-bao-day", ten: "Thông báo đẩy", faq: FAQ }); ok = true; } catch (e) {} }
    if (window.TROLY && typeof window.TROLY.them === "function") { try { window.TROLY.them(TL); ok = true; } catch (e) {} }
    if (!ok && n < 60) setTimeout(function () { dk(n + 1); }, 300); })(0);

  window.hctpDay = { trangThai: trangThai, bat: bat, dangKy: dangKy, boDangKy: boDangKy, hoi: hoi };
})();
