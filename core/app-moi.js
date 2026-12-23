/* core/app-moi.js — app Android báo "Có phiên bản mới" (đợt N, 23/12/2026).
   Chỉ chạy khi trang mở trong app Android "Thầy Phong". Trang đọc app-android.json (máy dựng app ghi tự động mỗi lần dựng),
   so với mã phiên bản app đang cài; app cũ hơn thì hiện thanh "📲 Có phiên bản mới" + nút "Cập nhật".
   - App 1.2 trở đi cho biết mã phiên bản (HCTPApp.phienBan) và dấu khóa ký (HCTPApp.chuKy). App 1.1 cũ không có → coi là bản cũ.
   - Khóa ký khác (app cũ dựng bằng khóa ngẫu nhiên) thì hướng dẫn thêm: gỡ app cũ rồi cài (chỉ một lần).
   - Không hiện trên trang thi (thi.html) để không làm phiền lúc làm bài. "Để sau" thì 1 ngày sau mới nhắc lại bản đó.
   Lỗi ở đây không ảnh hưởng phần khác. */
(function () {
  "use strict";
  try {
    var W = window, ua = navigator.userAgent || "", m = ua.match(/HocCungThayPhongApp\/(\d+)/);
    if (!m && !W.HCTPApp) return; // không phải app Android
    if (/\/thi\.html$/.test(location.pathname)) return;
    var A = W.HCTPApp || {}, dung = function (f, mac) { try { return typeof A[f] === "function" ? A[f]() : mac; } catch (e) { return mac; } };
    var ma = +dung("phienBan", m ? +m[1] : 1) || 1, ten = dung("tenPhienBan", ""), ky = String(dung("chuKy", "") || "").toLowerCase();
    var KHOA = "hctp-app-de-sau";
    var hopLe = function (u) { try { var x = new URL(u); return x.protocol === "https:" && /(^|\.)github\.com$|(^|\.)githubusercontent\.com$/.test(x.hostname); } catch (e) { return false; } };

    function css() {
      if (document.getElementById("appMoiCss")) return;
      var s = document.createElement("style"); s.id = "appMoiCss";
      s.textContent =
        ".apm-thanh{position:fixed;left:50%;transform:translateX(-50%);bottom:max(16px,calc(env(safe-area-inset-bottom) + 72px));z-index:2147481900;width:min(560px,calc(100vw - 24px));box-sizing:border-box;display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#0f5a3c;color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,.28),0 0 0 2px #fde68a;font:600 15px/1.45 Inter,system-ui,sans-serif}" +
        ".apm-thanh span{flex:1 1 220px}.apm-nut{border:0;border-radius:999px;padding:9px 16px;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;background:#fde68a;color:#3b2a00}.apm-nut.phu{background:rgba(255,255,255,.16);color:#fff}" +
        ".apm-nen{position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,15,.5);display:grid;place-items:center;padding:16px;box-sizing:border-box}" +
        ".apm-hop{width:min(460px,100%);max-height:90vh;overflow:auto;background:#fff;color:#14261c;border-radius:18px;padding:18px 18px 16px;box-shadow:0 20px 48px rgba(0,0,0,.3);font:15px/1.55 Inter,system-ui,sans-serif}" +
        ".apm-hop h2{margin:0 0 8px;font-size:1.15rem}.apm-hop ol{margin:8px 0 10px;padding-left:22px}.apm-hop li{margin:4px 0}" +
        ".apm-luu{margin:8px 0 12px;padding:10px 12px;border-radius:12px;background:#fff7d6;border:1px solid #fde68a}" +
        ".apm-hang{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.apm-hop .apm-nut{background:#0f5a3c;color:#fff;text-decoration:none;display:inline-block}.apm-hop .apm-nut.phu{background:#e5f1e9;color:#0f5a3c}" +
        "@media (prefers-color-scheme:dark){.apm-hop{background:#13211a;color:#e8f1ec}.apm-luu{background:#2a2410;border-color:#6b5a1a}.apm-hop .apm-nut.phu{background:#173023;color:#9be3bf}}";
      document.head.appendChild(s);
    }

    function hop(moi) {
      css(); var nen = document.createElement("div"); nen.className = "apm-nen"; nen.setAttribute("role", "dialog"); nen.setAttribute("aria-modal", "true");
      var phaiGo = !ky || !moi.khoa || ky !== String(moi.khoa).toLowerCase();
      nen.innerHTML = '<div class="apm-hop"><h2>📲 Cập nhật app Thầy Phong ' + esc(moi.ten || "") + '</h2>' +
        '<ol><li>Bấm <b>Tải bản mới</b>. Máy tải tệp <b>hoc-cung-thay-phong.apk</b>.</li>' +
        '<li>Mở tệp vừa tải (trong thông báo hoặc thư mục Tải xuống), bấm <b>Cập nhật</b> hoặc <b>Cài đặt</b>.</li>' +
        '<li>Máy hỏi "cho phép cài ứng dụng" thì bấm <b>Cài đặt</b>/<b>Cho phép</b> rồi làm lại bước 2.</li></ol>' +
        (phaiGo ? '<div class="apm-luu">Máy báo <b>"Ứng dụng chưa được cài đặt"</b> thì gỡ app Thầy Phong cũ (giữ ngón tay trên biểu tượng app → Gỡ cài đặt) rồi mở lại tệp vừa tải. Chỉ cần làm một lần; lần sau cập nhật cài đè được. Gỡ app không mất bài làm hay điểm, chỉ cần đăng nhập lại.</div>' : "") +
        '<div class="apm-hang"><button type="button" class="apm-nut phu apm-thoi">Để sau</button><a class="apm-nut apm-tai" href="' + esc(moi.tai) + '" rel="noopener">⬇ Tải bản mới</a></div></div>';
      document.body.appendChild(nen);
      var dong = function () { nen.remove(); };
      nen.querySelector(".apm-thoi").addEventListener("click", function () { deSau(moi); dong(); });
      nen.querySelector(".apm-tai").addEventListener("click", function () { setTimeout(dong, 400); });
      nen.addEventListener("click", function (e) { if (e.target === nen) dong(); });
      setTimeout(function () { var a = nen.querySelector(".apm-tai"); if (a) a.focus(); }, 30);
    }
    function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function deSau(moi) { try { localStorage.setItem(KHOA, JSON.stringify({ ma: moi.ma, luc: Date.now() })); } catch (e) {} }
    function daHoan(moi) { try { var x = JSON.parse(localStorage.getItem(KHOA) || "null"); return x && x.ma === moi.ma && Date.now() - x.luc < 864e5; } catch (e) { return false; } }

    function thanh(moi) {
      if (document.querySelector(".apm-thanh")) return; css();
      var t = document.createElement("div"); t.className = "apm-thanh"; t.setAttribute("role", "status");
      t.innerHTML = '<span>📲 Có phiên bản mới của app (' + esc(moi.ten || ("mã " + moi.ma)) + '). Cập nhật để dùng chức năng mới nhất.</span>' +
        '<button type="button" class="apm-nut apm-cn">Cập nhật</button><button type="button" class="apm-nut phu apm-sau">Để sau</button>';
      document.body.appendChild(t);
      t.querySelector(".apm-cn").addEventListener("click", function () { t.remove(); hop(moi); });
      t.querySelector(".apm-sau").addEventListener("click", function () { deSau(moi); t.remove(); });
    }

    function kiem() {
      fetch("app-android.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (moi) {
        if (!moi || !(+moi.ma > 0) || !hopLe(moi.tai)) return;
        moi.ma = +moi.ma;
        if (moi.ma <= ma || daHoan(moi)) return;
        thanh(moi);
      }).catch(function () {});
    }
    W.HCTP = W.HCTP || {}; W.HCTP.appMoi = { kiem: kiem, ma: ma, ten: ten };
    var bd = function () { setTimeout(kiem, 2500); };
    if (document.readyState === "complete") bd(); else W.addEventListener("load", bd);
    document.addEventListener("visibilitychange", function () { if (!document.hidden && !document.querySelector(".apm-thanh,.apm-nen")) kiem(); });
  } catch (e) { /* bỏ qua */ }
})();
