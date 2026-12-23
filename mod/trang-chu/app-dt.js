/* Trang chủ trên điện thoại kiểu ứng dụng (đợt J 23/12/2026).
   Thầy Phong: "Tổ chức các chức năng của trang web trên điện thoại giống vậy" (lưới biểu tượng như màn hình chính điện thoại),
   "phần chat hoặc trợ giúp để 1 con mô hình động như vậy cũng hay", "Nên có tính năng tìm kiếm ở các chức năng".
   - Chỉ hiện trên màn hình hẹp (dưới 700px): lưới biểu tượng 4 cột, ô tìm chức năng, thanh 4 nút cố định dưới, nhân vật trợ giúp "Bé Bit".
   - Nhân vật vẽ riêng cho trang (không lấy nhân vật của ai). Bấm vào mở khung Hỗ trợ (nhắn thầy cô, Trợ lý, Facebook, Zalo).
   - Chấm đỏ: số tin nhắn chưa đọc (core/bao-tin.js), số thông báo mới (chuông thông báo).
   Máy tính, iPad ngang vẫn như cũ. Lỗi ở đây không ảnh hưởng phần khác của trang. */
(function () {
  "use strict";
  if (window.__appDT) return; window.__appDT = true;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function boDau(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
  var IC = {
    thi: '<path d="M9 4h6v3H9z"/><path d="M7 5H5v15h14V5h-2"/><path d="m9 13 2 2 4-4"/>',
    lt: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    bg: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
    tc: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18" cy="13.5" r=".8"/>',
    tin: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    tb: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    kq: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    cc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>',
    hd: '<path d="m12 3 2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/>',
    tg: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.2-2.5 3.6"/><path d="M12 17h0"/>',
    lh: '<path d="M4 5h16v12H8l-4 3z"/><path d="M8 9h8M8 13h5"/>',
    tk: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    cai: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    qt: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    chuong: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M2.5 6.5A9 9 0 0 1 5 3M21.5 6.5A9 9 0 0 0 19 3"/>',
    nha: '<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[k] || "") + "</svg>"; }
  function bam(sel) { var e = $(sel); if (e && !e.disabled) { e.click(); return true; } return false; }
  function di(h) { if (location.hash === h) { try { window.dispatchEvent(new HashChangeEvent("hashchange")); } catch (e) {} } else location.hash = h; }
  function moTin() { if (bam("#hsNhanTin")) return; moHoTro(); }
  function moHoTro() { var f = $("#hsBtn"); if (f) f.click(); }
  function laGV() { var n = window.HCTP && window.HCTP.nguoi; return !!(n && (n.vai_tro === "giao_vien" || n.vai_tro === "quan_tri")); }
  function trongApp() { return !!window.HCTPApp || /HocCungThayPhongApp/.test(navigator.userAgent) || (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  var DS = [
    { k: "thi", t: "Thi trắc nghiệm", m: "#1f7a52,#0f5a3c", tu: "thi kiem tra de thi lam bai de cho lam", so: "thi", go: function () { location.href = "thi.html"; } },
    { k: "lt", t: "Luyện tập", m: "#f59e0b,#ea7a0c", tu: "luyen tap on tap de luyen", so: "lt", go: function () { di("#luyen-tap"); } },
    { k: "bg", t: "Bài giảng", m: "#3b82f6,#1d4ed8", tu: "bai giang hoc lieu video tai lieu", go: function () { di("#bai-giang"); } },
    { k: "tc", t: "Trò chơi", m: "#a855f7,#7c3aed", tu: "tro choi game vua hoc vua choi", go: function () { di("#tro-choi"); } },
    { k: "tin", t: "Tin nhắn", m: "#06b6d4,#0e7490", tu: "tin nhan chat nhan thay co hoi giao vien", so: "tin", go: moTin },
    { k: "tb", t: "Thông báo", m: "#ef4444,#b91c1c", tu: "thong bao tin tuc su kien", so: "tb", go: function () { if (!bam("#tbChuong")) di("#trang-chu"); } },
    { k: "kq", t: "Kết quả", m: "#14b8a6,#0f766e", tu: "ket qua diem so diem bai da lam", go: function () { location.href = "thi.html"; } },
    { k: "cc", t: "Công cụ", m: "#64748b,#334155", tu: "cong cu doi he dem nhi phan may tinh", go: function () { di("#cong-cu"); } },
    { k: "hd", t: "Hoạt động", m: "#eab308,#ca8a04", tu: "hoat dong cong dan so cuoc thi ai clb", go: function () { di("#hoat-dong"); } },
    { k: "tg", t: "Trợ giúp", m: "#22c55e,#15803d", tu: "tro giup huong dan cau hoi thuong gap tro ly", go: function () { di("#tro-giup"); } },
    { k: "lh", t: "Hỏi thầy", m: "#f97316,#c2410c", tu: "lien he hoi thay facebook zalo", go: function () { di("#lien-he"); } },
    { k: "tk", t: "Tài khoản", m: "#0ea5e9,#0369a1", tu: "tai khoan dang nhap dang xuat mat khau", go: function () { bam("#authBtn"); } },
    { k: "cai", t: "Cài app", m: "#10b981,#047857", tu: "cai app ung dung tai android iphone", an: trongApp, go: function () { location.href = "cai-app.html"; } },
    { k: "chuong", t: "Bật thông báo", m: "#f43f5e,#be123c", tu: "bat thong bao nhan tin moi", an: function () { var b = window.hctpBaoTin; if (!b) return true; var s = b.trangThai(); return s === "bat" || s === "khong"; }, go: batTB },
    { k: "qt", t: "Quản trị", m: "#475569,#1e293b", tu: "quan tri giao vien soan de", an: function () { return !laGV(); }, go: function () { location.href = "quan-tri.html"; } }
  ];
  var SO = { tin: 0, tb: 0, thi: 0, lt: 0 };
  function batTB() {
    var b = window.hctpBaoTin; if (!b) return;
    var s = b.trangThai();
    if (s === "can-cai") { thongBao("Trên iPhone, iPad: em mở trang bằng Safari, bấm Chia sẻ > Thêm vào MH chính, rồi mở app từ màn hình chính và bấm “Bật thông báo” lần nữa."); return; }
    if (s === "chan") { thongBao("Em đã chặn thông báo. Em mở Cài đặt của trình duyệt hoặc điện thoại, cho phép thông báo cho trang này rồi thử lại."); return; }
    b.xinQuyen().then(function (k) { if (k === "bat") thongBao("Đã bật thông báo. Thầy cô nhắn là máy báo ngay."); veLuoi(); });
  }
  function thongBao(t) { var o = $("#appDT .app-tbao"); if (!o) return; o.textContent = t; o.hidden = false; clearTimeout(o._t); o._t = setTimeout(function () { o.hidden = true; }, 9000); }
  /* ---------- giao diện ---------- */
  function css() {
    if ($("#appDTCss")) return; var s = el("style"); s.id = "appDTCss";
    s.textContent =
      "#appDT,#appThanh,#appLV{display:none}" +
      "@media (max-width:699px){" +
      "#appDT{display:block;margin:4px 0 18px}" +
      "#appDT .app-chao{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin:0 2px 10px}#appDT .app-chao b{font-size:1.2rem;line-height:1.25}#appDT .app-chao small{display:block;color:var(--muted);font-size:.8rem;font-weight:500}" +
      "#appDT .app-timw{position:relative;margin:0 0 14px}#appDT .app-tim{width:100%;box-sizing:border-box;border:1px solid var(--line,#d6e2da);background:var(--surface,#fff);border-radius:14px;padding:11px 14px 11px 40px;font:inherit;font-size:16px;color:inherit;box-shadow:0 2px 10px rgba(15,90,60,.06)}" +
      "#appDT .app-timw svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--muted)}" +
      "#appDT .app-luoi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px 6px;padding:14px 8px;border-radius:22px;background:var(--surface,#fff);box-shadow:0 6px 24px rgba(15,90,60,.08);border:1px solid var(--line,#e3ece6)}" +
      "#appDT .app-o{display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;min-width:0}" +
      "#appDT .app-ic{position:relative;width:58px;height:58px;border-radius:17px;display:grid;place-items:center;color:#fff;box-shadow:0 6px 14px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .12s}" +
      "#appDT .app-o:active .app-ic{transform:scale(.92)}#appDT .app-o:focus-visible{outline:none}#appDT .app-o:focus-visible .app-ic{outline:3px solid var(--brand,#0f5a3c);outline-offset:3px}" +
      "#appDT .app-o span.app-tn{font-size:.74rem;font-weight:600;line-height:1.2;text-align:center;max-width:100%;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}" +
      ".app-so{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#ef1d1d;color:#fff;font:700 .7rem/20px Inter,system-ui,sans-serif;text-align:center;border:2px solid var(--surface,#fff)}" +
      "#appDT .app-rong{grid-column:1/-1;text-align:center;color:var(--muted);padding:6px 0}#appDT .app-tbao{margin:10px 2px 0;padding:10px 12px;border-radius:12px;background:var(--soft,#eef5f1);font-size:.88rem}" +
      "#appThanh{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;justify-content:space-around;align-items:stretch;background:var(--surface,#fff);box-shadow:0 -4px 16px rgba(15,40,28,.08);border-top:1px solid var(--line,#e3ece6);padding:6px 4px calc(6px + env(safe-area-inset-bottom))}" +
      "#appThanh button{position:relative;flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:none;font:600 .7rem Inter,system-ui,sans-serif;color:var(--muted);padding:4px 0;cursor:pointer}#appThanh button svg{width:24px;height:24px}" +
      "#appThanh button[aria-current=page]{color:var(--brand,#0f5a3c)}#appThanh .app-so{top:-2px;right:calc(50% - 22px)}" +
      "body.co-app-thanh{padding-bottom:calc(72px + env(safe-area-inset-bottom))}body.co-app-thanh .hs-fab{display:none!important}" +
      "body.co-app-thanh .hs-pop{bottom:calc(150px + env(safe-area-inset-bottom))!important}" +
      "#appLV{display:block;position:fixed;right:10px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:61;width:70px;height:78px;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 8px 12px rgba(0,0,0,.22))}" +
      "#appLV svg{width:100%;height:100%;overflow:visible}#appLV .lv-than{animation:lvNhun 2.6s ease-in-out infinite;transform-origin:50% 90%}#appLV .lv-tay{animation:lvVay 1.6s ease-in-out infinite;transform-origin:56px 46px}" +
      "#appLV .lv-mat{animation:lvChop 4s infinite;transform-origin:center 30px}#appLV .lv-den{animation:lvDen 1.8s ease-in-out infinite}" +
      "#appLV .app-so{top:2px;right:2px}#appLV .lv-loi{position:absolute;right:66px;bottom:44px;white-space:nowrap;background:var(--surface,#fff);color:inherit;border:1px solid var(--line,#e3ece6);border-radius:14px 14px 4px 14px;padding:7px 11px;font:600 .8rem Inter,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.12);animation:lvHien .3s ease-out}" +
      "@keyframes lvNhun{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes lvVay{0%,60%,100%{transform:rotate(0)}15%,45%{transform:rotate(-28deg)}30%{transform:rotate(8deg)}}" +
      "@keyframes lvChop{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes lvDen{0%,100%{opacity:1}50%{opacity:.35}}@keyframes lvHien{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" +
      "@media (prefers-reduced-motion:reduce){#appLV .lv-than,#appLV .lv-tay,#appLV .lv-mat,#appLV .lv-den{animation:none}}" +
      "}" +
      ":root[data-theme='dark'] #appDT .app-luoi{box-shadow:0 0 0 1px rgba(96,165,250,.35),0 0 22px rgba(96,165,250,.18)}";
    document.head.appendChild(s);
  }
  /* "Bé Bit": nhân vật trợ giúp vẽ riêng cho trang (robot nhỏ màu xanh lá, mặt màn hình, đèn ăng-ten cam, vẫy tay) */
  var LV_SVG = '<svg viewBox="0 0 70 78" aria-hidden="true"><g class="lv-than">' +
    '<line x1="35" y1="9" x2="35" y2="16" stroke="#0f5a3c" stroke-width="3" stroke-linecap="round"/><circle class="lv-den" cx="35" cy="7" r="4.5" fill="#f59e0b"/>' +
    '<rect x="13" y="15" width="44" height="34" rx="14" fill="#1f8a5c"/><rect x="18" y="20" width="34" height="23" rx="9" fill="#e9fff4"/>' +
    '<g class="lv-mat"><circle cx="28" cy="30" r="3.4" fill="#0f3d2a"/><circle cx="42" cy="30" r="3.4" fill="#0f3d2a"/></g>' +
    '<path d="M29 36.5q6 4.5 12 0" fill="none" stroke="#0f3d2a" stroke-width="2.4" stroke-linecap="round"/><circle cx="23" cy="36" r="2.2" fill="#ffb4a2" opacity=".8"/><circle cx="47" cy="36" r="2.2" fill="#ffb4a2" opacity=".8"/>' +
    '<rect x="20" y="50" width="30" height="20" rx="9" fill="#24a06b"/><rect x="28" y="55" width="14" height="8" rx="3" fill="#f59e0b"/><path d="M31 59h8" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' +
    '<rect x="11" y="52" width="9" height="15" rx="4.5" fill="#1f8a5c"/>' +
    '<g class="lv-tay"><rect x="52" y="34" width="9" height="16" rx="4.5" fill="#1f8a5c" transform="rotate(-20 56 46)"/><circle cx="59" cy="33" r="4.6" fill="#24a06b"/></g>' +
    '<rect x="24" y="69" width="8" height="7" rx="3" fill="#0f5a3c"/><rect x="38" y="69" width="8" height="7" rx="3" fill="#0f5a3c"/></g></svg>';
  var luoi = null, timIn = null;
  function veLuoi() {
    if (!luoi) return; luoi.innerHTML = "";
    var q = boDau(timIn ? timIn.value : "").trim(), n = 0;
    /* Đợt M: thứ tự, tên, ẩn hiện theo "Sửa trang chủ" > Ô chức năng trên điện thoại */
    var cf = (window.HCTP && window.HCTP.oDt) || [], vt = {}; cf.forEach(function (x, i) { if (x && x.id) vt[x.id] = { i: i, x: x }; });
    DS.slice().sort(function (a, c) { var p = vt[a.k], r = vt[c.k]; return (p ? p.i : 99) - (r ? r.i : 99); }).forEach(function (o0) {
      var c0 = vt[o0.k] && vt[o0.k].x; if (c0 && c0.hien === false) return;
      var o = c0 && c0.chu ? Object.assign({}, o0, { t: c0.chu }) : o0;
      if (o.an && o.an()) return;
      if (q && boDau(o.t + " " + o.tu).indexOf(q) < 0) return;
      n++;
      var b = el("button", "app-o"); b.type = "button"; b.dataset.k = o.k;
      var ic = el("span", "app-ic"); ic.style.background = "linear-gradient(145deg," + o.m + ")"; ic.innerHTML = svg(o.k);
      var so = o.so ? SO[o.so] : 0; if (so) { var d = el("span", "app-so", so > 99 ? "99+" : String(so)); ic.appendChild(d); }
      b.setAttribute("aria-label", o.t + (so ? ", " + so + " mới" : ""));
      b.append(ic, el("span", "app-tn", o.t)); b.addEventListener("click", o.go); luoi.appendChild(b);
    });
    if (!n) luoi.appendChild(el("p", "app-rong", "Không thấy chức năng nào khớp “" + (timIn.value || "") + "”."));
  }
  function veSo() {
    veLuoi();
    /* Đợt M: chấm đỏ số đề thi đang chờ làm ở nút Thi thanh dưới */
    var tt = $("#appThanh [data-k=thi]"); if (tt) { var dd = $(".app-so", tt); if (dd) dd.remove(); if (SO.thi) tt.appendChild(el("span", "app-so", SO.thi > 99 ? "99+" : String(SO.thi))); }
    var t = $("#appThanh [data-k=tin]"); if (t) { var d = $(".app-so", t); if (d) d.remove(); if (SO.tin) t.appendChild(el("span", "app-so", SO.tin > 99 ? "99+" : String(SO.tin))); }
    var lv = $("#appLV"); if (lv) { var e = $(".app-so", lv); if (e) e.remove(); if (SO.tin) lv.appendChild(el("span", "app-so", SO.tin > 99 ? "99+" : String(SO.tin))); lv.setAttribute("aria-label", "Bé Bit, hỗ trợ" + (SO.tin ? ": " + SO.tin + " tin nhắn mới" : "")); }
  }
  function tenNguoi() { var n = window.HCTP && window.HCTP.nguoi; return n && n.ho_ten ? String(n.ho_ten).trim().split(/\s+/).pop() : ""; }
  function veChao() { var c = $("#appDT .app-chao b"); if (!c) return; var t = tenNguoi(), h = new Date().getHours(); c.textContent = (h < 11 ? "Chào buổi sáng" : h < 14 ? "Chào buổi trưa" : h < 18 ? "Chào buổi chiều" : "Chào buổi tối") + (t ? ", " + t : "") + " 👋"; }
  function dung() {
    var home = $("#v-trang-chu"); if (!home || $("#appDT")) return !!home;
    css();
    var w = el("section", ""); w.id = "appDT"; w.setAttribute("aria-label", "Chức năng");
    var chao = el("div", "app-chao"); var cb = el("div"); cb.append(el("b", "", "Chào em 👋"), el("small", "", new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit" })));
    chao.appendChild(cb); w.appendChild(chao);
    var tw = el("div", "app-timw"); tw.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    timIn = el("input", "app-tim"); timIn.type = "search"; timIn.placeholder = "Tìm chức năng: thi, tin nhắn, trò chơi…"; timIn.setAttribute("aria-label", "Tìm chức năng"); timIn.autocomplete = "off";
    timIn.addEventListener("input", veLuoi);
    timIn.addEventListener("keydown", function (e) { if (e.key === "Enter") { var f = $("#appDT .app-o"); if (f) { e.preventDefault(); f.click(); } } });
    tw.appendChild(timIn); w.appendChild(tw);
    luoi = el("div", "app-luoi"); luoi.setAttribute("role", "list"); w.appendChild(luoi);
    var tb = el("p", "app-tbao"); tb.hidden = true; tb.setAttribute("role", "status"); w.appendChild(tb);
    home.insertBefore(w, home.firstChild);
    /* thanh dưới */
    var th = el("div", ""); th.id = "appThanh"; th.setAttribute("role", "navigation"); th.setAttribute("aria-label", "Thanh chức năng");
    [["nha", "Trang chủ", function () { di("#trang-chu"); try { scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { scrollTo(0, 0); } }], ["thi", "Thi", function () { location.href = "thi.html"; }], ["tin", "Tin nhắn", moTin], ["tk", "Tài khoản", function () { bam("#authBtn"); }]].forEach(function (x) {
      var b = el("button"); b.type = "button"; b.dataset.k = x[0]; b.innerHTML = svg(x[0]); b.appendChild(el("span", "", x[1])); b.addEventListener("click", x[2]); th.appendChild(b);
    });
    document.body.appendChild(th);
    /* nhân vật trợ giúp */
    var lv = el("button"); lv.id = "appLV"; lv.type = "button"; lv.setAttribute("aria-label", "Bé Bit, hỗ trợ"); lv.innerHTML = LV_SVG;
    lv.addEventListener("click", function () { var l = $(".lv-loi", lv); if (l) l.remove(); moHoTro(); });
    document.body.appendChild(lv);
    try { if (!sessionStorage.getItem("hctp_lv_chao")) { sessionStorage.setItem("hctp_lv_chao", "1"); var loi = el("span", "lv-loi", "Em cần giúp gì không? 👋"); lv.appendChild(loi); setTimeout(function () { loi.remove(); }, 6000); } } catch (e) {}
    try { if (window.hctpBaoTin) SO.tin = window.hctpBaoTin.so() || 0; } catch (e) {}
    capNhatThanh(); veChao(); veLuoi(); veSo();
    return true;
  }
  var mq = window.matchMedia ? matchMedia("(max-width:699px)") : null;
  function capNhatThanh() {
    var hep = mq ? mq.matches : (window.innerWidth || 0) < 700; document.body.classList.toggle("co-app-thanh", hep);
    var h = (location.hash || "#trang-chu").replace("#", "") || "trang-chu";
    document.querySelectorAll("#appThanh button").forEach(function (b) { if (b.dataset.k === "nha" && /^trang-chu/.test(h)) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  }
  if (mq && mq.addEventListener) mq.addEventListener("change", capNhatThanh);
  window.addEventListener("hashchange", capNhatThanh);
  document.addEventListener("hctp:o-dt", function () { veLuoi(); });
  document.addEventListener("hctp:de-cho", function (e) { var d = (e && e.detail) || {}; SO.thi = d.thi || 0; SO.lt = d.lt || 0; veSo(); });
  document.addEventListener("hctp:tin-chua-doc", function (e) { SO.tin = (e.detail && e.detail.n) || 0; veSo(); });
  function docSoTB() { var c = $("#tbChuong"), s = c && $(".tb-chuong-so", c); var n = c && !c.hidden && s && !s.hidden ? parseInt(s.textContent, 10) || 0 : 0; if (n !== SO.tb) { SO.tb = n; veLuoi(); } }
  /* Ô tìm trò chơi (mọi cỡ màn hình), hiện khi có từ 5 trò trở lên */
  function timTroChoi() {
    var g = $("#gmGrid"); if (!g || $("#gmTim")) return !!g;
    var cs = el("style"); cs.textContent = ".gm-timw{margin:4px 0 14px}.gm-timw[hidden]{display:none}#gmTim{width:100%;max-width:420px;box-sizing:border-box;border:1px solid var(--line,#d6e2da);background:var(--surface,#fff);color:inherit;border-radius:12px;padding:10px 14px;font:inherit;font-size:16px}#gmGrid>[hidden]{display:none!important}";
    document.head.appendChild(cs);
    var w = el("div", "gm-timw"); var i = el("input"); i.id = "gmTim"; i.type = "search"; i.placeholder = "Tìm trò chơi…"; i.setAttribute("aria-label", "Tìm trò chơi"); i.autocomplete = "off";
    var kq = el("p", "hint", ""); kq.hidden = true; w.append(i, kq); g.parentNode.insertBefore(w, g);
    function loc() {
      var the = [].filter.call(g.children, function (c) { return !c.classList.contains("empty") && !/empty/.test(c.className); });
      w.hidden = the.length < 5; var q = w.hidden ? "" : boDau(i.value).trim(), n = 0;
      the.forEach(function (c) { var ok = !q || boDau(c.textContent).indexOf(q) >= 0; c.hidden = !ok; if (ok) n++; });
      kq.hidden = !q || !!n; kq.textContent = "Không có trò chơi nào khớp “" + i.value.trim() + "”.";
    }
    i.addEventListener("input", loc);
    new MutationObserver(function () { loc(); }).observe(g, { childList: true });
    loc(); return true;
  }
  var lanG = 0; (function choG() { if (timTroChoi()) return; if (++lanG < 80) setTimeout(choG, 200); })();
  var lan = 0; (function cho() { if (dung()) { setInterval(function () { docSoTB(); veChao(); }, 3000); return; } if (++lan < 80) setTimeout(cho, 150); })();
  /* đăng nhập, đăng xuất: vẽ lại lời chào, ô Quản trị */
  var lanN = 0; (function choSb() { var c = window.HCTP && window.HCTP.sb; if (c && c.auth) { try { c.auth.onAuthStateChange(function () { setTimeout(function () { veChao(); veLuoi(); }, 800); }); } catch (e) {} return; } if (++lanN < 80) setTimeout(choSb, 250); })();
})();
/* Trợ lý học các chức năng mới của đợt J (23/12/2026) */
(function () {
  var M = { id: "app-dt", ten: "Điện thoại kiểu app, báo tin, tìm kiếm", faq: [
    { h: "Trên điện thoại, các chức năng nằm ở đâu?",
      tu: "dien thoai app ung dung luoi bieu tuong icon man hinh chinh thanh duoi tim chuc nang be bit nhan vat tro giup",
      a: ["Trên điện thoại, đầu trang chủ có lưới biểu tượng như màn hình chính điện thoại: Thi trắc nghiệm, Luyện tập, Bài giảng, Trò chơi, Tin nhắn, Thông báo, Kết quả, Công cụ, Hoạt động, Trợ giúp, Hỏi thầy, Tài khoản.",
          "Gõ vào ô “Tìm chức năng” để tìm nhanh, không cần gõ dấu, ví dụ “tro choi”. Bấm Enter là mở chức năng đầu tiên.",
          "Thanh dưới cùng có 4 nút: Trang chủ, Thi, Tin nhắn, Tài khoản. Bạn robot nhỏ “Bé Bit” ở góc phải là nút Hỗ trợ: bấm vào để nhắn thầy cô, hỏi Trợ lý hoặc mở Facebook, Zalo.",
          "Chấm đỏ trên biểu tượng là số tin nhắn hoặc thông báo mới. Máy tính và iPad để ngang vẫn giữ giao diện cũ."] },
    { h: "Làm sao để điện thoại báo khi thầy cô nhắn tin?",
      tu: "thong bao tin nhan moi bao so so do tren bieu tuong app badge bat thong bao iphone ipad safari android cho phep",
      a: ["Khi thầy cô hoặc quản trị nhắn, biểu tượng app có số tin chưa đọc và điện thoại hiện thông báo.",
          "App Android (bản 1.1 trở lên): lần đầu máy hỏi “Cho phép thông báo”, em bấm Cho phép. Nếu lỡ chặn, vào Cài đặt > Ứng dụng > Học cùng Thầy Phong > Thông báo.",
          "iPhone, iPad: em cài trang bằng Safari (Chia sẻ > Thêm vào MH chính), mở app từ màn hình chính rồi bấm ô “Bật thông báo” và chọn Cho phép.",
          "Máy tính, Android dùng Chrome: bấm ô “Bật thông báo” trên trang chủ.",
          "Lưu ý: hiện tại máy báo khi trang hoặc app đang mở hay chạy nền. Đóng hẳn app thì lần mở sau mới thấy số tin."] },
    { h: "Tìm đề, thông báo, trò chơi, thầy cô ở đâu?",
      tu: "tim kiem tim de tim thong bao tim tro choi tim thay co o tim khong dau",
      a: ["Trang Thi có ô “Tìm đề” trên danh sách đề: gõ tên đề, môn hoặc lớp.",
          "Khung Thông báo (bấm chuông) có ô tìm khi có từ 4 thông báo. Phần Trò chơi trên trang chủ có ô tìm khi có từ 5 trò. Khung Nhắn tin có ô tìm thầy cô khi danh sách dài.",
          "Ô tìm không cần gõ dấu. Trang quản trị đã có ô tìm ở đề, ngân hàng câu hỏi, lớp, học sinh, người dùng, tin nhắn và thông báo."] }
  ] };
  function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
  function duPhong() {
    try { if (dk()) return; var H = (window.HCTP = window.HCTP || {}); H._faqTam = H._faqTam || {}; if (H._faqTam[M.id]) return; H._faqTam[M.id] = 1;
      H.faqDs = H.faqDs || []; M.faq.forEach(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.module = M.id; H.faqDs.push(y); });
      dispatchEvent(new CustomEvent("hctp:faq", { detail: { id: M.id } })); } catch (e) {}
  }
  try { if (!dk()) { addEventListener("hctp:da-nap", duPhong, { once: true }); setTimeout(duPhong, 3000); } } catch (e) {}
})();
