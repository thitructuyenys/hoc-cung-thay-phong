/* core/de-cho.js — báo học sinh có đề đang chờ làm (đợt M, 23/12/2026).
   Thầy Phong 18:15: "Phải có báo hiệu như thế nào để học sinh biết có đề đang chờ mình làm".
   - Đọc danh_sach_de (RPC có sẵn, không cần thẻ Supabase mới); đề đang mở mà em chưa nộp là "chờ làm".
   - Chấm đỏ đếm số đề chờ ở ô Thi trắc nghiệm / Luyện tập và thanh dưới (điện thoại), dải báo trên trang chủ (máy tính và điện thoại).
   - Đề mới (em chưa thấy lần nào) có nhãn "🆕 Mới"; đề có hạn nộp thì đếm ngược. Làm xong là hết báo.
   - Cập nhật khi mở trang, khi quay lại trang, khi đăng nhập/đăng xuất và mỗi 60 giây.
   - Chỉ cho học sinh (giáo viên không báo). Lỗi ở đây không làm hỏng phần khác. */
(function () {
  "use strict";
  if (window.hctpDeCho) return;
  var KEY_THAY = "hctp_de_da_thay", KEY_AN = "hctp_de_cho_an";
  var D = { ds: [], thi: 0, lt: 0, moi: 0 };
  function sb() { return window.HCTP && window.HCTP.sb; }
  function laGV() { var n = window.HCTP && window.HCTP.nguoi; return !!(n && (n.vai_tro === "giao_vien" || n.quan_tri)); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function docThay() { try { return JSON.parse(localStorage.getItem(KEY_THAY) || "[]"); } catch (e) { return []; } }
  function ghiThay(a) { try { localStorage.setItem(KEY_THAY, JSON.stringify(a.slice(-400))); } catch (e) {} }
  function dangMo(x, now) { var mo = x.mo_tu ? Date.parse(x.mo_tu) : 0, dong = x.dong_luc ? Date.parse(x.dong_luc) : 0; return (!mo || mo <= now) && (!dong || dong > now); }
  function choLam(x) { if (!x || x.cong_khai === false) return false; var b = x.bai; if (!b) return true; if (!b.nop_luc) return true; return false; }
  function conLai(iso) {
    var ms = Date.parse(iso) - Date.now(); if (!(ms > 0)) return "";
    var p = Math.round(ms / 60000); if (p < 60) return "còn " + p + " phút";
    var g = Math.floor(p / 60); if (g < 48) return "còn " + g + " giờ"; return "còn " + Math.floor(g / 24) + " ngày";
  }
  window.hctpDeCho = {
    lay: function () { return D; },
    /* nhãn cho thẻ đề: "🆕 Mới", "Chưa làm", "⏳ còn 3 giờ" */
    nhan: function (id) { var x = D.ds.filter(function (y) { return y.id === id; })[0]; if (!x) return null; return { moi: !!x._moi, han: x.dong_luc ? conLai(x.dong_luc) : "", dangLam: !!(x.bai && !x.bai.nop_luc) }; },
    daThay: function () { var a = docThay(); D.ds.forEach(function (x) { if (a.indexOf(x.id) < 0) a.push(x.id); x._moi = false; }); ghiThay(a); D.moi = 0; phat(); }
  };
  function phat() {
    try { document.dispatchEvent(new CustomEvent("hctp:de-cho", { detail: { thi: D.thi, lt: D.lt, moi: D.moi, tong: D.thi + D.lt } })); } catch (e) {}
    veDai();
  }
  var dang = false, khoaCu = "";
  async function tai() {
    var c = sb(); if (!c || dang) return; dang = true;
    try {
      var ss = await c.auth.getSession(), u = ss && ss.data && ss.data.session && ss.data.session.user;
      if (!u || laGV()) { D = { ds: [], thi: 0, lt: 0, moi: 0 }; if (khoaCu !== "") { khoaCu = ""; phat(); } return; }
      var r = await c.rpc("danh_sach_de", { p_mon: null }); if (r.error) return;
      var now = Date.now(), thay = docThay(), lanDau = !localStorage.getItem(KEY_THAY);
      var ds = (Array.isArray(r.data) ? r.data : []).filter(function (x) { return dangMo(x, now) && choLam(x); });
      ds.forEach(function (x) { x._moi = !lanDau && thay.indexOf(x.id) < 0; });
      if (lanDau) ghiThay(ds.map(function (x) { return x.id; }));
      D = { ds: ds, thi: ds.filter(function (x) { return x.che_do !== "luyen_tap"; }).length, lt: ds.filter(function (x) { return x.che_do === "luyen_tap"; }).length, moi: ds.filter(function (x) { return x._moi; }).length };
      var k = u.id + "|" + ds.map(function (x) { return x.id + (x._moi ? "*" : "") + (x.bai ? "b" : ""); }).join(",");
      if (k !== khoaCu) { khoaCu = k; phat(); }
    } catch (e) { /* lỗi mạng: giữ báo cũ */ } finally { dang = false; }
  }
  /* dải báo trên trang chủ: "📝 Em có 2 đề thi đang chờ làm" + nút Làm ngay */
  function css() {
    if (document.getElementById("de-cho-css")) return; var s = el("style"); s.id = "de-cho-css";
    s.textContent = "#deChoDai{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:10px auto 6px;max-width:1100px;padding:10px 14px;border-radius:14px;" +
      "background:linear-gradient(135deg,#fff7e6,#ffe9c2);border:1px solid #f3c46b;color:#5a3a00;font-weight:600;box-shadow:0 4px 14px rgba(234,128,26,.15)}" +
      "#deChoDai[hidden]{display:none}#deChoDai .dc-tx{flex:1 1 220px}#deChoDai .dc-moi{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#e11d48;color:#fff;font-size:.78rem}" +
      "#deChoDai button{border:0;border-radius:999px;padding:7px 14px;font:inherit;font-size:.9rem;cursor:pointer}#deChoDai .dc-lam{background:#0f5a3c;color:#fff}#deChoDai .dc-an{background:transparent;color:#7a5200;padding:7px 8px}" +
      ":root[data-theme='dark'] #deChoDai{background:linear-gradient(135deg,#3a2a08,#4a3307);border-color:#a8741d;color:#ffe2a8}:root[data-theme='dark'] #deChoDai .dc-an{color:#ffd78a}" +
      ".dc-nhan{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;font-size:.76rem;font-weight:700;vertical-align:middle}.dc-nhan.moi{background:#e11d48;color:#fff}.dc-nhan.cho{background:#fde68a;color:#7a4b00}.dc-nhan.han{background:#fee2e2;color:#b91c1c}" +
      "@media (max-width:699px){#deChoDai{margin:8px 12px 4px;font-size:.92rem}}";
    document.head.appendChild(s);
  }
  function veDai() {
    var home = document.getElementById("v-trang-chu"); if (!home) return; css();
    var d = document.getElementById("deChoDai");
    var tong = D.thi + D.lt, an = false; try { an = sessionStorage.getItem(KEY_AN) === String(tong) + ":" + D.moi; } catch (e) {}
    if (!tong || an) { if (d) d.hidden = true; return; }
    if (!d) {
      d = el("div"); d.id = "deChoDai"; d.setAttribute("role", "status");
      var tx = el("span", "dc-tx"), lam = el("button", "dc-lam", "Làm ngay"), x = el("button", "dc-an", "Để sau");
      lam.type = x.type = "button"; x.setAttribute("aria-label", "Ẩn báo đề chờ làm");
      lam.addEventListener("click", function () { window.hctpDeCho.daThay(); if (D.thi) location.href = "thi.html"; else { location.hash = "#luyen-tap"; } });
      x.addEventListener("click", function () { try { sessionStorage.setItem(KEY_AN, String(D.thi + D.lt) + ":" + D.moi); } catch (e) {} d.hidden = true; });
      d.append(tx, lam, x); var app = document.getElementById("appDT"); home.insertBefore(d, app ? app.nextSibling : home.firstChild);
    }
    var phan = []; if (D.thi) phan.push(D.thi + " đề thi"); if (D.lt) phan.push(D.lt + " đề luyện tập");
    var t = d.querySelector(".dc-tx"); t.textContent = "📝 Em có " + phan.join(" và ") + " đang chờ làm";
    if (D.moi) t.appendChild(el("span", "dc-moi", D.moi + " mới"));
    var han = D.ds.filter(function (x) { return x.dong_luc; }).sort(function (a, b) { return Date.parse(a.dong_luc) - Date.parse(b.dong_luc); })[0];
    if (han) { var c = conLai(han.dong_luc); if (c) t.appendChild(el("small", "", " · gần hạn nhất: " + (han.tieu_de || "đề") + ", " + c)); }
    d.hidden = false;
  }
  function batDau() {
    tai();
    try { sb().auth.onAuthStateChange(function () { khoaCu = "x"; setTimeout(tai, 300); }); } catch (e) {}
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tai(); });
    document.addEventListener("hctp:nguoi", function () { setTimeout(tai, 200); });
    setInterval(function () { if (!document.hidden) tai(); }, 60000);
  }
  var lan = 0; (function cho() { if (sb()) return batDau(); if (++lan < 120) setTimeout(cho, 150); })();
  /* Trợ lý / Trung tâm trợ giúp học mục mới */
  (function faq() {
    var M = { id: "de-cho", ten: "Báo đề đang chờ làm", faq: [
      { h: "Làm sao biết có đề đang chờ em làm?", tu: "de cho lam co de moi bao de chua lam de chua nop han nop dem nguoc cham do thong bao de moi",
        a: ["Khi có đề thầy cô mở mà em chưa nộp, trang chủ hiện dải vàng “📝 Em có … đang chờ làm”, bấm “Làm ngay” để vào làm. Trên điện thoại, ô Thi trắc nghiệm, Luyện tập và nút Thi ở thanh dưới có chấm đỏ đếm số đề.",
            "Đề em chưa thấy lần nào có nhãn “🆕 Mới”, đề có hạn nộp thì hiện còn bao lâu. Em nộp bài xong là báo tự hết. Trang tự cập nhật mỗi phút và mỗi lần em mở lại trang."] }] };
    function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
    if (!dk()) { var l2 = 0; (function thu() { if (dk() || ++l2 > 40) return; setTimeout(thu, 250); })(); }
  })();
})();
