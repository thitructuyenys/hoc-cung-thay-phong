/* 18/12: Cài trang thành ứng dụng (PWA) — miễn phí, không qua CH Play / App Store.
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

  function laApp() {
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
    var g = hoan ? "Bấm để cài lên máy, mở nhanh như một app" : laIOS() ? "iPhone, iPad: xem cách thêm vào màn hình chính" : "Xem cách cài lên điện thoại, máy tính";
    var s = document.querySelector("#hsCaiApp small"); if (s) s.textContent = g;
    ["hsCaiApp", "btnCaiApp"].forEach(function (id) { var n = document.getElementById(id); if (n) { n.hidden = app; n.title = g; } });
  }

  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); hoan = e; capNhat(); });
  window.addEventListener("appinstalled", function () { hoan = null; capNhat(); bao("Đã cài xong. Em mở ứng dụng “Thầy Phong” trên màn hình nhé!"); });
  try { matchMedia("(display-mode: standalone)").addEventListener("change", capNhat); } catch (e) {}

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", chenNut); else chenNut();

  window.hctpCaiApp = { cai: cai, laApp: laApp, coNutCai: function () { return !!hoan; }, thietBi: thietBi, huongDan: HUONG_DAN };
})();
