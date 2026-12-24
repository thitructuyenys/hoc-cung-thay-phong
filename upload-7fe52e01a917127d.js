/* core/phim.js — phím ESC, Enter cho trang chủ và trang thi (đợt P, 24/12/2026).
   Phong: "Phím esc để thoát 1 chức năng gì đó, enter để phụ với click chuột". Trang quản trị đã có từ đợt G (core/qt-khung.js).
   - ESC: đóng khung, hộp đang mở trên cùng (bấm nút ✕ / Đóng / Hủy / Thôi của khung đó). Phần nào đã tự đóng bằng ESC thì không đóng thêm.
   - Enter: ở nút giả (thẻ, ô chọn có role=button, tab, menu...) thì bấm như click chuột; ở ô nhập một dòng trong một khung (không phải <form>) thì bấm nút chính của khung.
   - Không bắt Enter ở ô nhiều dòng, trình soạn thảo, khi đang gõ dấu tiếng Việt; không chạm phòng thi: đang làm bài thì chỉ lo hộp đang mở, không bao giờ nộp bài hay rời phòng. */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.__hctpPhim) return; W.__hctpPhim = true;

  var NUT_DONG = /^(✕|×|x|đóng|hủy|thôi|để sau|quay lại)$/i;
  var MOT_DONG = /^(text|number|email|tel|url|password|date|datetime-local|time|month|week|search)$/i;
  var GIA_NUT = '[role="button"],[role="tab"],[role="menuitem"],[role="option"],[role="switch"],[role="checkbox"],[role="link"],[data-bam]';

  function hien(e) { if (!e || !e.isConnected) return false; if (e.closest("[hidden]")) return false; var s = W.getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function dsMo() {
    var ds = [].slice.call(D.querySelectorAll('[role="dialog"],[role="alertdialog"],[aria-modal="true"],.dlg-back.on,#dlgBack.on'));
    return ds.filter(function (e, i) { return hien(e) && ds.indexOf(e) === i && !ds.some(function (o) { return o !== e && o.contains(e) && hien(o); }); });
  }
  function zCua(e) { var z = 0; for (var x = e; x && x !== D.body; x = x.parentElement) { var v = parseInt(W.getComputedStyle(x).zIndex, 10); if (!isNaN(v) && v > z) z = v; } return z; }
  function tren(ds) { var best = null, bz = -1, bi = -1; ds.forEach(function (e) { var z = zCua(e), i = [].indexOf.call(D.querySelectorAll("*"), e); if (z > bz || (z === bz && i > bi)) { best = e; bz = z; bi = i; } }); return best; }
  function chu(b) { return ((b.getAttribute("aria-label") || "") + "|" + (b.title || "") + "|" + (b.textContent || "")).trim(); }
  function nutDong(k) {
    var ds = [].slice.call(k.querySelectorAll("button, [role=button], a.dong, .x, .dong"));
    ds = ds.filter(function (b) { if (!hien(b) || b.disabled) return false; var t = (b.textContent || "").trim(), a = (b.getAttribute("aria-label") || b.title || "").trim();
      return NUT_DONG.test(t) || /^đóng\b/i.test(a) || /^(✕|×)/.test(t); });
    return ds[0] || null;
  }
  function trongPhongThi(t) { var r = D.getElementById("vRoom"); return !!(r && !r.hidden && hien(r)); }

  /* ---------- ESC ---------- */
  W.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || e.isComposing) return;
    var truoc = dsMo(); if (!truoc.length) return;
    var k = tren(truoc);
    setTimeout(function () {
      if (e.defaultPrevented) return;                 /* phần khác đã lo phím này */
      if (!k || !hien(k)) return;                     /* khung đã tự đóng */
      var sau = dsMo(); if (sau.length < truoc.length) return;
      if (k.id === "dlgBack" && D.getElementById("vRoom")) return; /* hộp của trang thi: thi.js tự lo */
      var b = nutDong(k); if (b) b.click();
    }, 0);
  }, true);

  /* ---------- Enter ---------- */
  D.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.altKey || e.metaKey) return;
    var t = e.target; if (!t || t === D.body || t.isContentEditable) return;
    var mo = dsMo(), k = mo.length ? tren(mo) : null;
    if (trongPhongThi(t) && !(k && k.contains(t))) return; /* phòng thi: không đụng, tránh nộp bài nhầm */
    /* 1) nút giả: Enter (và phím cách) như click chuột */
    if (t.matches && t.matches(GIA_NUT) && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(t.tagName)) {
      if (t.getAttribute("aria-disabled") === "true") return; e.preventDefault(); t.click(); return;
    }
    if (e.key !== "Enter" || e.shiftKey) return;
    /* 2) ô nhập một dòng trong một khung (không nằm trong <form>): bấm nút chính của khung */
    if (t.tagName !== "INPUT" || !MOT_DONG.test(t.type || "text") || t.form) return;
    if (k && k.id === "dlgBack" && D.getElementById("vRoom")) return; /* hộp của trang thi: thi.js tự lo */
    var vung = k && k.contains(t) ? k : t.closest('section, .card, [class*="khung"], [class*="panel"], [class*="hop"]');
    if (!vung) return;
    var nuts = [].slice.call(vung.querySelectorAll("button")).filter(function (b) { return hien(b) && !b.disabled && !NUT_DONG.test((b.textContent || "").trim()) && !/\b(alt|phu|ghost|danger|x)\b/.test(b.className) && !/^đóng/i.test(b.getAttribute("aria-label") || ""); });
    if (t.type === "search") nuts = nuts.filter(function (b) { return /tìm|tim/i.test(chu(b)); });
    if (nuts.length === 1) { e.preventDefault(); nuts[0].click(); }
  });
})();
