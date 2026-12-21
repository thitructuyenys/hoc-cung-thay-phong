/* 18/12 (sửa 19/12: app Android .apk, gợi ý iPhone Safari): Cài trang thành ứng dụng (PWA) — miễn phí, không qua CH Play / App Store.
   - Đăng ký service worker sw.js (cùng thư mục với tệp này).
   - Bắt sự kiện beforeinstallprompt (Chrome, Edge, Android) để hiện nút "Cài ứng dụng" ngay trên trang.
   - iPhone/iPad (Safari) và trình duyệt chưa hỗ trợ: nút mở trang hướng dẫn cai-app.html.
   - Nút nằm trong menu Hỗ trợ nổi (#hsPop) và trong thẻ tài khoản (#authIn, cạnh nút Đăng xuất) nếu trang có.
   Dùng được ở index.html, thi.html, quan-tri.html (trang nào không có các khung trên thì chỉ đăng ký service worker). */
(function () {
  "use strict";
  if (window.hctpCaiApp) return;
  var cs = document.currentScript, goc;
  try { goc = new URL(".", (cs && cs.src) || location.href).href; } catch (e) { goc = "./"; }
  var HUONG_DAN = goc + "cai-app.html";
  var hoan = null; /* sự kiện beforeinstallprompt giữ lại */

  /* 19/12: app Android (tệp .apk) gắn chữ HocCungThayPhongApp vào trình duyệt bên trong */
  function laAppAndroid() { return /HocCungThayPhongApp/.test(navigator.userAgent || ""); }
  /* Trình duyệt nằm trong Zalo, Facebook, Messenger, Instagram, TikTok... không cài app được */
  function laTrinhDuyetTrongApp() { return /Zalo|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|musical_ly|Bytedance|TikTok|MicroMessenger|Snapchat/i.test(navigator.userAgent || ""); }
  /* iPhone nhưng không phải Safari (Chrome, Firefox, Edge, Cốc Cốc... trên iPhone) */
  function laIOSKhongSafari() { return laIOS() && /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|coc_coc|YaBrowser|GSA\//i.test(navigator.userAgent || ""); }
  function laApp() {
    if (laAppAndroid()) return true;
    try { if (window.matchMedia && (matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: minimal-ui)").matches || matchMedia("(display-mode: window-controls-overlay)").matches)) return true; } catch (e) {}
    return window.navigator.standalone === true;
  }
  function laIOS() {
    var ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function thietBi() {
    var ua = navigator.userAgent || "";
    if (laIOS()) return "iphone";
    if (/Android/i.test(ua)) return "android";
    return "may-tinh";
  }
  if (laApp()) document.documentElement.classList.add("la-app");

  /* ---- service worker ---- */
  function dangKy() {
    if (!("serviceWorker" in navigator)) return;
    if (!(location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) return;
    navigator.serviceWorker.register(goc + "sw.js", { scope: goc }).catch(function () {});
  }
  if (document.readyState === "complete") setTimeout(dangKy, 800);
  else window.addEventListener("load", function () { setTimeout(dangKy, 800); });

  /* ---- thông báo nhỏ ---- */
  function bao(t) {
    var n = document.createElement("div"); n.className = "cai-app-tb"; n.setAttribute("role", "status"); n.textContent = t;
    document.body.appendChild(n);
    try { if (getComputedStyle(n).position !== "fixed") n.style.cssText = "position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:80;max-width:calc(100vw - 32px);background:#14261c;color:#fff;border-radius:14px;padding:10px 16px;font:600 .92rem/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.28)"; } catch (e) {}
    setTimeout(function () { n.remove(); }, 4200);
  }

  /* ---- cài ---- */
  function cai() {
    if (laApp()) { bao("Em đang mở trang dưới dạng ứng dụng rồi."); return Promise.resolve("da-cai"); }
    var tb = thietBi();
    /* Android: ưu tiên app .apk (đăng nhập nhanh, nhớ đăng nhập); trình duyệt trong Zalo/Facebook hay iPhone ngoài Safari: xem hướng dẫn */
    if (tb === "android" || laTrinhDuyetTrongApp() || laIOSKhongSafari()) { location.href = HUONG_DAN + "#" + tb; return Promise.resolve("huong-dan"); }
    if (hoan && typeof hoan.prompt === "function") {
      var e = hoan; hoan = null;
      try { e.prompt(); } catch (x) { location.href = HUONG_DAN + "#" + thietBi(); return Promise.resolve("huong-dan"); }
      return Promise.resolve(e.userChoice).then(function (c) {
        capNhat();
        if (c && c.outcome === "accepted") { bao("Đang cài ứng dụng Học cùng Thầy Phong…"); return "dong-y"; }
        return "bo-qua";
      }, function () { capNhat(); return "bo-qua"; });
    }
    location.href = HUONG_DAN + "#" + thietBi();
    return Promise.resolve("huong-dan");
  }

  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7.5v7M9 11.5l3 3 3-3M10.5 18.5h3"/></svg>';

  function chenNut() {
    if (laApp()) return;
    /* menu Hỗ trợ nổi */
    var pop = document.getElementById("hsPop");
    if (pop && !document.getElementById("hsCaiApp")) {
      var b = document.createElement("button"); b.type = "button"; b.className = "hs-it hs-app"; b.id = "hsCaiApp";
      b.innerHTML = '<span class="hs-i" aria-hidden="true">' + SVG + '</span><span class="hs-t"><b>Cài ứng dụng<span class="hs-moi">MỚI</span></b><small></small></span>';
      var tl = document.getElementById("hsTroLy");
      if (tl && tl.parentNode === pop) pop.insertBefore(b, tl); else pop.appendChild(b);
      b.addEventListener("click", function () {
        pop.hidden = true; var f = document.getElementById("hsBtn"); if (f) f.setAttribute("aria-expanded", "false");
        cai();
      });
    }
    /* thẻ tài khoản (đã đăng nhập) */
    var out = document.getElementById("btnOut");
    if (out && out.parentNode && !document.getElementById("btnCaiApp")) {
      var a = document.createElement("button"); a.type = "button"; a.className = "btn alt"; a.id = "btnCaiApp";
      a.innerHTML = '<span aria-hidden="true">📲</span> Cài ứng dụng';
      out.parentNode.insertBefore(a, out);
      a.addEventListener("click", function () { cai(); });
    }
    capNhat();
  }

  function capNhat() {
    var app = laApp();
    document.documentElement.classList.toggle("la-app", app);
    var tb = thietBi();
    var g = tb === "android" ? "Tải app Android, mở nhanh và nhớ đăng nhập" : laIOS() ? "iPhone, iPad: mở bằng Safari rồi Thêm vào MH chính" : hoan ? "Bấm để cài lên máy, mở nhanh như một app" : "Xem cách cài lên điện thoại, máy tính";
    var s = document.querySelector("#hsCaiApp small"); if (s) s.textContent = g;
    ["hsCaiApp", "btnCaiApp"].forEach(function (id) { var n = document.getElementById(id); if (n) { n.hidden = app; n.title = g; } });
  }

  /* ---- iPhone/iPad mở bằng Safari, chưa cài: hiện gợi ý nhỏ, tối đa 1 lần mỗi 7 ngày ---- */
  var KHOA_GOI_Y = "hctp-goi-y-ios";
  function goiYIOS() {
    if (!laIOS() || laApp() || laTrinhDuyetTrongApp() || laIOSKhongSafari()) return;
    if (!document.getElementById("hsPop")) return; /* chỉ ở trang chủ */
    try { var t = +localStorage.getItem(KHOA_GOI_Y) || 0; if (Date.now() - t < 7 * 864e5) return; } catch (e) { return; }
    var cho = 0;
    (function doi() {
      if (document.querySelector(".splash:not(.het)") && cho++ < 20) { setTimeout(doi, 500); return; }
      if (document.getElementById("goiYIOS")) return;
      var k = document.createElement("div"); k.id = "goiYIOS"; k.className = "goi-y-ios"; k.setAttribute("role", "dialog"); k.setAttribute("aria-label", "Cài ứng dụng trên iPhone");
      k.innerHTML = '<button type="button" class="gy-x" aria-label="Đóng">×</button>' +
        '<b>📲 Cài app Thầy Phong lên iPhone</b>' +
        '<ol><li>Bấm nút <b>Chia sẻ</b> <span class="gy-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg></span> ở thanh dưới của Safari.</li>' +
        '<li>Chọn <b>Thêm vào MH chính</b>, rồi bấm <b>Thêm</b>.</li></ol>' +
        '<div class="gy-n"><a href="' + HUONG_DAN + '#iphone">Xem hướng dẫn có hình</a><button type="button" class="gy-sau">Để sau</button></div>' +
        '<span class="gy-mui" aria-hidden="true"></span>';
      document.body.appendChild(k);
      function dong() { try { localStorage.setItem(KHOA_GOI_Y, String(Date.now())); } catch (e) {} k.remove(); }
      k.querySelector(".gy-x").addEventListener("click", dong);
      k.querySelector(".gy-sau").addEventListener("click", dong);
      k.querySelector("a").addEventListener("click", function () { try { localStorage.setItem(KHOA_GOI_Y, String(Date.now())); } catch (e) {} });
    })();
  }

  /* ---- App Android: mở xong mà chưa đăng nhập thì hiện ngay khung đăng nhập (1 lần mỗi lần mở app) ---- */
  function moDangNhapTrongApp() {
    if (!laAppAndroid() || typeof window.hctpMoDangNhap !== "function") return;
    try {
      if (sessionStorage.getItem("hctp-app-dn") === "1") return;
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i) || ""; if (/^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) return; }
      sessionStorage.setItem("hctp-app-dn", "1");
    } catch (e) { return; }
    var cho = 0;
    (function doi() {
      if (document.querySelector(".splash:not(.het)") && cho++ < 20) { setTimeout(doi, 500); return; }
      try { window.hctpMoDangNhap(); } catch (e) {}
    })();
  }

  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); hoan = e; capNhat(); });
  window.addEventListener("appinstalled", function () { hoan = null; capNhat(); bao("Đã cài xong. Em mở ứng dụng “Thầy Phong” trên màn hình nhé!"); });
  try { matchMedia("(display-mode: standalone)").addEventListener("change", capNhat); } catch (e) {}

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", chenNut); else chenNut();
  function sauKhiTai() { setTimeout(goiYIOS, 4000); setTimeout(moDangNhapTrongApp, 900); }
  if (document.readyState === "complete") sauKhiTai(); else window.addEventListener("load", sauKhiTai);

  window.hctpCaiApp = { cai: cai, laApp: laApp, laAppAndroid: laAppAndroid, laTrinhDuyetTrongApp: laTrinhDuyetTrongApp, laIOSKhongSafari: laIOSKhongSafari, coNutCai: function () { return !!hoan; }, thietBi: thietBi, huongDan: HUONG_DAN };
})();
/* Đăng ký với lõi (core/hctp.js) kèm mục hỏi đáp của module này (đợt C 21/12/2026, chuyển từ idx_faq18.js).
   Sửa chức năng module này thì sửa luôn mục hỏi đáp ở đây; Trung tâm trợ giúp và Trợ lý tự học lại.
   Lõi chưa sẵn (tệp nạp trước lõi) thì chờ sự kiện "hctp:da-nap" của nap.js rồi đăng ký. */
(function () {
  var M = { id: "ung-dung", ten: "Cài ứng dụng", faq: [
    { h: "Cài ứng dụng Học cùng Thầy Phong trên điện thoại hoặc máy tính thế nào?",
      tu: "cai ung dung cai app tai app ung dung dien thoai them vao man hinh chinh them vao mh chinh iphone ipad android may tinh chrome edge safari bieu tuong ch play app store",
      a: ["Trang cài được thành ứng dụng, miễn phí, không cần CH Play hay App Store.",
          "Android (nên dùng): tải app Android (.apk) ở trang hướng dẫn, mở tệp → cho phép cài từ nguồn này → Cài đặt. App nhớ đăng nhập, lần sau mở là vào học ngay.",
          "Android (cách khác, Chrome): bấm ⋮ → “Cài đặt ứng dụng” → Cài đặt.",
          "Máy tính (Chrome, Edge): bấm biểu tượng cài ở cuối thanh địa chỉ → Cài đặt.",
          "iPhone, iPad: phải mở bằng Safari, bấm nút Chia sẻ (ô vuông có mũi tên lên) → “Thêm vào MH chính” → Thêm.",
          "Nhanh nhất: bấm nút Hỗ trợ ở góc phải dưới → “Cài ứng dụng”.",
          { chu: "Xem hướng dẫn có hình từng bước", href: "cai-app.html" }] },
    { h: "Vì sao bấm biểu tượng ứng dụng lại mở ra trang web thường?",
      tu: "bung ra trang web mo ra trang web khong thanh app bieu tuong mo trinh duyet zalo messenger chrome iphone safari loi cai app tao loi tat",
      a: ["Thường do lúc cài em đang mở trang trong Zalo, Messenger hoặc Chrome trên iPhone. Những chỗ đó chỉ tạo lối tắt, không tạo app.",
          "iPhone, iPad: xóa biểu tượng cũ, mở trang bằng Safari rồi Chia sẻ → “Thêm vào MH chính”.",
          "Android: dùng app Android (.apk) ở trang hướng dẫn, hoặc trong Chrome chọn “Cài đặt ứng dụng”, không chọn “Tạo lối tắt”.",
          { chu: "Xem hướng dẫn có hình", href: "cai-app.html" }] },
    { h: "Mở ứng dụng mà mất mạng thì sao?",
      tu: "khong co mang mat mang offline ung dung khong vao duoc wifi 4g",
      a: ["Bài giảng, bài thi và điểm lưu trên mạng nên em cần Wi-Fi hoặc 4G. Khi mất mạng, ứng dụng hiện “Không có mạng”; em bật mạng lại rồi bấm Thử lại.",
          "Ứng dụng tự cập nhật bản mới mỗi lần mở khi có mạng."] }
  ] };
  function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
  function duPhong() {
    try { if (dk()) return; var H = (window.HCTP = window.HCTP || {}); H._faqTam = H._faqTam || {}; if (H._faqTam[M.id]) return; H._faqTam[M.id] = 1;
      H.faqDs = H.faqDs || []; M.faq.forEach(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.module = M.id; H.faqDs.push(y); });
      dispatchEvent(new CustomEvent("hctp:faq", { detail: { id: M.id } })); } catch (e) {}
  }
  try { if (!dk()) addEventListener("hctp:da-nap", duPhong, { once: true }); } catch (e) {}
})();
