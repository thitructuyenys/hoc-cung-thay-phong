/* core/phien-dung.js — 22/12/2026: tự đăng xuất khi để yên + báo "Có bản cập nhật". 23/12: nút "Soạn đề" cho HS trợ giúp; mọi vai trò tự đăng xuất sau 15 phút (Phong 19:51).
   Dùng chung cho trang chủ, trang thi, trang quản trị (và app Android, vì app mở đúng các trang này).
   Tệp viết kiểu script thường (không import), nạp bằng thẻ <script defer> hoặc bằng import() đều chạy.

   1) Tự đăng xuất khi không ai dùng (tránh người sau dùng nhầm tài khoản):
      - Học sinh, HS trợ giúp, giáo viên sau 15 phút (PHUT_HS, PHUT_GV); tài khoản quản trị không tự đăng xuất (Phong 19:58). Báo trước 60 giây, bấm "Tôi vẫn đang dùng" là thôi.
      - Hoạt động ở BẤT KỲ thẻ nào của trang (bấm, gõ, cuộn, chạm) đều tính là đang dùng (lưu chung localStorage).
      - KHÔNG đăng xuất khi học sinh đang làm bài thi (màn #vRoom của thi.html đang mở, hoặc HCTP.dangLamBai = true),
        kể cả ở thẻ khác: thẻ đang thi ghi "nhịp" vào localStorage, các thẻ khác thấy nhịp còn mới thì không đăng xuất.
        Bài thi vẫn tự lưu như cũ; nếu em đóng máy giữa chừng thì đăng nhập lại làm tiếp.
      - KHÔNG đăng xuất khi thầy cô đang soạn đề chưa lưu (tránh mất bài soạn); vẫn hiện lời nhắc.
      - Chỉ thẻ đang hiện trên màn hình mới đăng xuất (thẻ ẩn chờ tới lúc được mở lại thì kiểm tra ngay).
   2) Có bản mới của trang: đọc phien.json (không qua bộ nhớ đệm) lúc mở trang, rồi 5 phút/lần và mỗi lần mở lại app;
      thấy khác thì hiện thanh "Có bản cập nhật" + nút "Tải lại". Đang làm bài thi thì chờ nộp xong mới hiện.
      Để luôn báo đúng: mỗi lần tải bản mới lên, đổi số "ban" trong phien.json. */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.__hctpPhienDung) return; W.__hctpPhienDung = true;

  var PHUT_HS = 15, PHUT_GV = 15, BAO_TRUOC = 60; /* phút, phút, giây; đợt P 24/12: quản trị chỉnh số phút ở Phân quyền (cau_hinh "tu_dang_xuat") */
  var K_PHUT = "hctp-tu-dx-phut";
  function soPhut(x, d) { x = Math.round(Number(x)); return x >= 5 && x <= 240 ? x : d; }
  function datPhut(o) { if (!o) return; PHUT_HS = soPhut(o.hs, PHUT_HS); PHUT_GV = soPhut(o.gv, PHUT_GV); }
  try { datPhut(JSON.parse(localStorage.getItem(K_PHUT) || "null")); } catch (e) {}
  var phutLuc = 0;
  function docPhut(ep) { /* đọc số phút quản trị đã cài (tài khoản đăng nhập mới đọc được), nhớ lại cho lần sau */
    var t = Date.now(); if (!ep && t - phutLuc < 10 * 60000) return; var H0 = window.HCTP || {};
    if (!H0.nguoi || !H0.sb || typeof H0.sb.from !== "function") return; phutLuc = t;
    try { phutP = Promise.resolve(H0.sb.from("cau_hinh").select("v").eq("k", "tu_dang_xuat").maybeSingle()).then(function (r) {
      if (!r || r.error || !r.data || !r.data.v) return; datPhut(r.data.v); try { localStorage.setItem(K_PHUT, JSON.stringify({ hs: PHUT_HS, gv: PHUT_GV })); } catch (e) {} }, function () {}); } catch (e) {}
  }
  var phutP = null; /* lần đầu: chờ đọc xong số phút (tối đa 3 giây) rồi mới kiểm, để không đăng xuất theo số phút cũ */
  var KHO = "qoigfrlxvkekimkkzydk";
  var K_HD = "hctp-hoat-dong", K_THI = "hctp-dang-thi", K_VAI = "hctp-vai-cuoi", K_DX = "hctp-da-tu-dx", K_HOAN = "hctp-cap-nhat-de-sau";
  var NHIP_THI_MOI = 3 * 60 * 1000; /* nhịp thi còn mới trong 3 phút (trình duyệt làm chậm hẹn giờ của thẻ ẩn) */
  var H = (W.HCTP = W.HCTP || {});

  function now() { return Date.now(); }
  function napLai() { if (typeof W.__hpdNapLaiThu === "function") return W.__hpdNapLaiThu(); try { location.reload(); } catch (e) {} } /* __hpdNapLaiThu: chỉ dùng khi chạy bộ thử */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function nhanTrang() { var p = location.pathname || ""; return /quan-tri\.html$/.test(p) ? "qt" : /thi\.html$/.test(p) ? "thi" : "chu"; }
  var TRANG = nhanTrang();

  /* ---------- trạng thái ---------- */
  function coPhien() {
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("sb-" + KHO + "-auth-token") === 0 && localStorage.getItem(k)) return true; } } catch (e) {}
    return false;
  }
  function laGV(n) { return !!n && (n.vai_tro === "giao_vien" || n.vai_tro === "quan_tri" || !!n.quan_tri); }
  function laQT(n) { return !!n && (n.quan_tri === true || n.vai_tro === "quan_tri"); } /* quản trị: không tự đăng xuất */
  function vaiCua(n) { return laQT(n) ? "qt" : laGV(n) ? "gv" : "hs"; }
  function vai() {
    var n = H.nguoi; if (n) return vaiCua(n);
    var c = lsGet(K_VAI); if (c === "qt" || c === "gv" || c === "hs") return c;
    return TRANG === "qt" ? "gv" : "hs";
  }
  function gioiHanMs() { var v = vai(); if (v === "qt") return 0; return (v === "gv" ? PHUT_GV : PHUT_HS) * 60 * 1000; }
  function dangThiO_Day() {
    if (H.dangLamBai === true) return true;
    if (TRANG !== "thi") return false;
    var r = D.getElementById("vRoom"); return !!(r && !r.hidden);
  }
  function dangThiDauDo() { var t = +lsGet(K_THI) || 0; return dangThiO_Day() || (t && now() - t < NHIP_THI_MOI); }
  function dangSoanChuaLuu() {
    try { var q = H.qt; var e = D.getElementById("vEdit"); return !!(q && q.dirty && e && !e.hidden); } catch (e2) { return false; }
  }
  function lanCuoi() { var t = +lsGet(K_HD) || 0; return t; }
  var ghiLuc = 0;
  function ghiHoatDong(ep) { var t = now(); if (!ep && t - ghiLuc < 10000) return; ghiLuc = t; lsSet(K_HD, String(t)); if (hop) anHop(); }

  /* ---------- hộp nhắc trước khi đăng xuất ---------- */
  var hop = null, demT = null;
  function css() {
    if (D.getElementById("hctpPdCss")) return;
    var s = D.createElement("style"); s.id = "hctpPdCss";
    s.textContent =
      ".hpd-nen{position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,15,.45);display:grid;place-items:center;padding:16px;box-sizing:border-box}" +
      ".hpd-hop{width:min(420px,100%);background:#fff;color:#14261c;border-radius:18px;padding:22px 20px;box-shadow:0 18px 50px rgba(0,0,0,.3);font:16px/1.55 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:center;box-sizing:border-box}" +
      ".hpd-hop h2{margin:4px 0 6px;font-size:1.15rem;color:#0f5a3c}.hpd-hop p{margin:0 0 14px;color:#41544a}.hpd-so{font-size:2rem;font-weight:800;color:#c2410c;display:block;margin:2px 0 8px}" +
      ".hpd-nut{font:inherit;font-weight:700;border:0;border-radius:999px;padding:11px 20px;min-height:44px;cursor:pointer;background:#0f5a3c;color:#fff;margin:4px}" +
      ".hpd-nut.phu{background:transparent;color:#0f5a3c;border:1.5px solid #0f5a3c}" +
      ".hpd-thanh{position:fixed;left:50%;transform:translateX(-50%);bottom:max(16px,env(safe-area-inset-bottom));z-index:2147482000;width:min(560px,calc(100vw - 24px));box-sizing:border-box;display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#0f5a3c;color:#fff;border-radius:16px;padding:10px 12px 10px 16px;box-shadow:0 12px 34px rgba(0,0,0,.28);font:600 .95rem/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
      ".hpd-thanh span{flex:1 1 200px}.hpd-thanh .hpd-nut{background:#fff;color:#0f5a3c;margin:0;padding:8px 16px;min-height:40px}.hpd-thanh .hpd-nut.phu{background:transparent;color:#fff;border-color:rgba(255,255,255,.7)}" +
      ".hpd-tb{position:fixed;left:50%;transform:translateX(-50%);top:max(16px,env(safe-area-inset-top));z-index:2147482500;width:min(520px,calc(100vw - 24px));box-sizing:border-box;background:#14261c;color:#fff;border-radius:14px;padding:12px 16px;font:600 .95rem/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.28);text-align:center}" +
      "@media (max-width:699px){.hpd-thanh{bottom:max(76px,env(safe-area-inset-bottom))}.hpd-thanh .hpd-nut{flex:1 1 auto}}" +
      "[data-theme=dark] .hpd-hop{background:#13211a;color:#e8f1ec}[data-theme=dark] .hpd-hop h2{color:#4cc38a}[data-theme=dark] .hpd-hop p{color:#a9bdb1}[data-theme=dark] .hpd-nut{background:#4cc38a;color:#08140e}[data-theme=dark] .hpd-nut.phu{background:transparent;color:#4cc38a;border-color:#4cc38a}" +
      "[data-theme=dark] .hpd-thanh{background:#1d3b2d}[data-theme=dark] .hpd-thanh .hpd-nut{background:#4cc38a;color:#08140e}[data-theme=dark] .hpd-thanh .hpd-nut.phu{background:transparent;color:#e8f1ec}";
    (D.head || D.documentElement).appendChild(s);
  }
  function hienHop(conLai) {
    css();
    if (!hop) {
      hop = D.createElement("div"); hop.className = "hpd-nen"; hop.setAttribute("role", "alertdialog"); hop.setAttribute("aria-modal", "true"); hop.setAttribute("aria-labelledby", "hpdT");
      var soan = dangSoanChuaLuu();
      hop.innerHTML = '<div class="hpd-hop"><div style="font-size:2rem" aria-hidden="true">⏳</div><h2 id="hpdT"></h2><p class="hpd-p"></p><span class="hpd-so" aria-live="polite"></span>' +
        '<button type="button" class="hpd-nut hpd-o">Tôi vẫn đang dùng</button><button type="button" class="hpd-nut phu hpd-ra">Đăng xuất ngay</button></div>';
      hop.querySelector("#hpdT").textContent = soan ? "Thầy cô còn đang soạn đề không?" : "Bạn còn đang dùng không?";
      hop.querySelector(".hpd-p").textContent = soan
        ? "Đề đang soạn chưa lưu nên trang chưa tự đăng xuất. Thầy cô nhớ bấm Lưu đề trước khi rời máy."
        : "Trang sẽ tự đăng xuất để người khác không dùng nhầm tài khoản của bạn.";
      if (soan) hop.querySelector(".hpd-so").hidden = true;
      hop.querySelector(".hpd-o").addEventListener("click", function () { ghiHoatDong(true); anHop(); });
      hop.querySelector(".hpd-ra").addEventListener("click", function () { dangXuat(false); });
      D.body.appendChild(hop);
      try { hop.querySelector(".hpd-o").focus(); } catch (e) {}
    }
    var so = hop.querySelector(".hpd-so"); if (so && !so.hidden) so.textContent = "Còn " + Math.max(0, Math.ceil(conLai / 1000)) + " giây";
  }
  function anHop() { if (hop) { hop.remove(); hop = null; } }

  var dangDX = false;
  function dangXuat(tuDong) {
    if (dangDX) return; dangDX = true;
    try { sessionStorage.setItem(K_DX, tuDong ? String(Math.round(gioiHanMs() / 60000)) : "tay"); } catch (e) {}
    var xong = function () {
      try { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("sb-" + KHO + "-auth-token") === 0) ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
      try { localStorage.removeItem(K_HD); } catch (e) {}
      napLai();
    };
    var p = null;
    try { if (H.sb && H.sb.auth && typeof H.sb.auth.signOut === "function") p = H.sb.auth.signOut({ scope: "local" }); } catch (e) {}
    if (p && typeof p.then === "function") { var xongMot = false; var f = function () { if (!xongMot) { xongMot = true; xong(); } }; p.then(f, f); setTimeout(f, 3000); }
    else xong();
  }

  /* kiểm tra mỗi 5 giây (và ngay khi thẻ hiện lại) */
  function kiemTra() {
    if (dangDX) return;
    if (!coPhien()) { anHop(); return; }
    if (dangThiO_Day()) { lsSet(K_THI, String(now())); ghiHoatDong(); anHop(); return; }
    var hd = lanCuoi(); if (!hd) { ghiHoatDong(true); return; }
    var gh = gioiHanMs(); if (!(gh > 0)) { anHop(); return; }
    var yen = now() - hd;
    if (yen < gh - BAO_TRUOC * 1000) { anHop(); return; }
    if (dangThiDauDo()) { anHop(); return; }               /* thẻ khác đang làm bài thi */
    if (D.visibilityState === "hidden") return;           /* thẻ ẩn không tự đăng xuất */
    if (dangSoanChuaLuu()) { hienHop(0); return; }          /* giữ bài soạn, chỉ nhắc */
    if (yen >= gh) { dangXuat(true); return; }
    hienHop(gh - yen);
  }

  /* ---------- báo đã tự đăng xuất (sau khi trang tải lại) ---------- */
  function baoNgan(t) {
    css(); var n = D.createElement("div"); n.className = "hpd-tb"; n.setAttribute("role", "status"); n.textContent = t; D.body.appendChild(n);
    setTimeout(function () { n.remove(); }, 7000);
  }
  function baoDaDX() {
    var v = null; try { v = sessionStorage.getItem(K_DX); sessionStorage.removeItem(K_DX); } catch (e) {}
    if (v && v !== "tay") baoNgan("Đã tự đăng xuất vì không dùng trong " + v + " phút. Bạn đăng nhập lại để tiếp tục.");
  }

  /* ---------- 2) có bản cập nhật ---------- */
  var banDau = null, banMoi = null, thanh = null, kiemLuc = 0;
  function maBan(txt) {
    try { var j = JSON.parse(txt); if (j && j.ban) return "b:" + j.ban; } catch (e) {}
    var h = 0; for (var i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) | 0; return "h:" + h;
  }
  function docBan() {
    if (typeof fetch !== "function") return Promise.resolve(null);
    return fetch("phien.json?khong-luu=1&cap-nhat=1&t=" + now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.text() : null; }).then(function (t) { return t ? maBan(t) : null; }, function () { return null; });
  }
  function kiemCapNhat(ep) {
    var t = now(); if (!ep && t - kiemLuc < 60000) return; kiemLuc = t;
    docBan().then(function (b) {
      if (!b) return;
      if (banDau === null) { banDau = b; return; }
      if (b !== banDau) { banMoi = b; hienThanh(); }
    });
  }
  function hienThanh() {
    if (!banMoi || thanh) return;
    if (dangThiDauDo() && dangThiO_Day()) return;          /* đang làm bài: chờ nộp xong */
    var hoan = lsGet(K_HOAN); if (hoan) { var p = hoan.split("|"); if (p[0] === banMoi && now() - (+p[1] || 0) < 30 * 60000) return; }
    css();
    thanh = D.createElement("div"); thanh.className = "hpd-thanh"; thanh.setAttribute("role", "status");
    thanh.innerHTML = '<span>🔄 Có bản cập nhật mới của trang. Bấm “Tải lại” để dùng bản mới.</span><button type="button" class="hpd-nut hpd-tai">Tải lại</button><button type="button" class="hpd-nut phu hpd-sau">Để sau</button>';
    thanh.querySelector(".hpd-tai").addEventListener("click", taiLai);
    thanh.querySelector(".hpd-sau").addEventListener("click", function () { lsSet(K_HOAN, banMoi + "|" + now()); thanh.remove(); thanh = null; });
    D.body.appendChild(thanh);
  }
  function taiLai() {
    if (dangSoanChuaLuu() && !W.confirm("Đề đang soạn chưa lưu. Tải lại sẽ mất phần chưa lưu. Vẫn tải lại?")) return;
    var b = thanh && thanh.querySelector(".hpd-tai"); if (b) { b.disabled = true; b.textContent = "Đang tải..."; }
    var xong = function () { napLai(); };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration().then(function (r) {
          try { if (r && r.waiting) r.waiting.postMessage({ loai: "SKIP_WAITING" }); if (r && r.update) r.update().catch(function () {}); } catch (e) {}
          setTimeout(xong, 300);
        }, xong);
        return;
      }
    } catch (e) {}
    xong();
  }
  /* service worker mới (đổi sw.js) cũng là dấu hiệu có bản mới */
  function ngheSW() {
    try {
      if (!navigator.serviceWorker || !navigator.serviceWorker.addEventListener) return;
      var coTruoc = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener("controllerchange", function () { if (coTruoc) { banMoi = banMoi || "sw:" + now(); hienThanh(); } coTruoc = true; });
    } catch (e) {}
  }

  /* ---------- mục hỏi đáp ---------- */
  var FAQ = [
    { h: "Vì sao trang tự đăng xuất?", tu: "tu dang xuat bi dang xuat tu thoat tai khoan het phien de yen khong dung dang nhap lai mat dang nhap",
      a: ["Để người sau không dùng nhầm tài khoản, trang tự đăng xuất khi không ai dùng một lúc (mặc định 15 phút, quản trị chỉnh được; học sinh, HS trợ giúp, thầy cô). Tài khoản quản trị không tự đăng xuất. Trước 60 giây trang hỏi “Bạn còn đang dùng không?”, bấm “Tôi vẫn đang dùng” là thôi.",
          "Đang làm bài thi thì trang không tự đăng xuất. Bài làm vẫn tự lưu; lỡ đóng máy giữa chừng thì đăng nhập lại để làm tiếp."] },
    { h: "Thanh “Có bản cập nhật” là gì?", tu: "co ban cap nhat ban moi tai lai cap nhat app cap nhat ung dung phien ban moi",
      a: ["Thầy vừa đưa bản mới của trang lên. Bấm “Tải lại” để dùng bản mới; bấm “Để sau” thì 30 phút sau trang nhắc lại.",
          "App trên điện thoại mở đúng trang web nên cũng tự theo bản mới sau khi tải lại, không cần cài lại app. Đang làm bài thi thì thanh này chờ em nộp bài xong mới hiện."] }
  ];
  var TROLY = [
    { t: "Tự đăng xuất khi để yên", go: "home", k: "tu dang xuat de yen het phien tu thoat dung nham tai khoan bao lau thi dang xuat 15 phut dang thi khong dang xuat giao vien quan tri hs tro giup",
      b: "Trang tự đăng xuất khi không ai dùng để tránh dùng nhầm tài khoản: học sinh, HS trợ giúp và giáo viên sau số phút quản trị cài ở Phân quyền (mặc định 15 phút) không dùng; tài khoản quản trị không tự đăng xuất (tính chung mọi thẻ đang mở của trang).\n• Trước 60 giây có hộp “Bạn còn đang dùng không?”, bấm “Tôi vẫn đang dùng” là thôi.\n• Học sinh đang làm bài thi thì không bị đăng xuất; bài vẫn tự lưu, vào lại làm tiếp.\n• Thầy cô đang soạn đề chưa lưu thì trang chỉ nhắc, không đăng xuất để khỏi mất bài soạn.\n• Muốn đổi số phút: quản trị vào Quản trị → Phân quyền → ô Tự đăng xuất, nhập số phút cho học sinh và cho giáo viên (5–240) rồi bấm Lưu." },
    { t: "Thanh “Có bản cập nhật”", go: "home", k: "co ban cap nhat tai lai ban moi cap nhat app phien ban phien json ban",
      b: "Khi bản mới của trang được tải lên GitHub, trang và app đang mở sẽ hiện thanh “Có bản cập nhật” với nút “Tải lại” (kiểm tra 5 phút/lần và mỗi khi mở lại app).\n• Học sinh đang làm bài thì thanh chờ nộp xong mới hiện.\n• Đang soạn đề chưa lưu mà bấm Tải lại thì trang hỏi lại trước.\n• Người làm trang: mỗi lần tải bản mới, đổi số \"ban\" trong phien.json để trang báo đúng." }
  ];
  function dangKyFaq() {
    try { if (W.TROLY && typeof W.TROLY.them === "function" && !W.__hpdTroLy) { W.__hpdTroLy = true; W.TROLY.them(TROLY); } } catch (e) {}
    try {
      if (typeof H.dangKyModule === "function") { H.dangKyModule({ id: "phien-dung", ten: "Tự đăng xuất, báo bản cập nhật", faq: FAQ }); return true; }
    } catch (e) {}
    return false;
  }

  /* ---------- 3) HS trợ giúp (23/12): hiện nút vào trang soạn đề ở trang chủ và trang thi ---------- */
  var tgLanHoi = 0;
  function tgNut() {
    var n = H.nguoi; if (!n || !n.id || n.vai_tro === "giao_vien" || n.vai_tro === "quan_tri" || TRANG === "qt") return;
    if (!H.sb || typeof H.sb.from !== "function") return;
    var lan = ++tgLanHoi;
    try {
      H.sb.from("tro_giup").select("hs_id").eq("hs_id", n.id).maybeSingle().then(function (r) {
        if (lan !== tgLanHoi || !r || r.error || !r.data || !H.nguoi || H.nguoi.id !== n.id) return;
        var a = D.getElementById(TRANG === "thi" ? "adminLink" : "btnAdmin"); if (!a) return;
        a.hidden = false; a.textContent = TRANG === "thi" ? "Soạn đề trợ giúp" : "🧑‍🎓 Soạn đề (HS trợ giúp)";
        a.title = "Em là HS trợ giúp: soạn đề luyện tập, tải câu lên ngân hàng"; a.setAttribute("data-tg", "1");
      }, function () {});
    } catch (e) {}
  }

  /* ---------- khởi động ---------- */
  function batDau() {
    baoDaDX();
    ["pointerdown", "keydown", "wheel", "touchstart", "scroll", "input"].forEach(function (ev) { addEventListener(ev, function () { ghiHoatDong(); }, { passive: true, capture: true }); });
    var diChuot = 0; addEventListener("mousemove", function () { var t = now(); if (t - diChuot > 20000) { diChuot = t; ghiHoatDong(); } }, { passive: true });
    addEventListener("hctp:nguoi", function () { var n = H.nguoi; if (n) lsSet(K_VAI, vaiCua(n)); });
    addEventListener("hctp:nguoi", function () { setTimeout(tgNut, 50); docPhut(true); });
    addEventListener("hctp:tu-dx-doi", function (e) { datPhut(e && e.detail); });
    addEventListener("storage", function (e) { if (e.key === K_PHUT) { try { datPhut(JSON.parse(e.newValue || "null")); } catch (x) {} } });
    D.addEventListener("visibilitychange", function () { if (D.visibilityState === "visible") { docPhut(false); setTimeout(kiemTra, 1500); kiemCapNhat(false); } });
    addEventListener("pageshow", function (e) { if (e && e.persisted) { setTimeout(kiemTra, 1500); kiemCapNhat(true); } });
    addEventListener("storage", function (e) { if (e.key === K_HD && hop) anHop(); });
    /* lần đầu: chờ biết vai trò (tối đa 6 giây) để không áp nhầm giới hạn học sinh cho thầy cô */
    var daChay = false; var chay = function () { if (daChay) return; daChay = true;
      var cho = phutP ? Promise.race([phutP, new Promise(function (ok) { setTimeout(ok, 3000); })]) : Promise.resolve();
      cho.then(function () { kiemTra(); setInterval(kiemTra, 5000); }); };
    addEventListener("hctp:nguoi", function () { setTimeout(chay, 300); });
    setTimeout(chay, 6000);
    if (!coPhien()) ghiHoatDong(true);
    kiemCapNhat(true); setInterval(function () { if (D.visibilityState !== "hidden") kiemCapNhat(true); }, 5 * 60000);
    setInterval(function () { if (banMoi && !thanh) hienThanh(); }, 15000);
    ngheSW();
    if (!dangKyFaq()) { addEventListener("hctp:da-nap", dangKyFaq); addEventListener("hctp:san-sang", dangKyFaq); setTimeout(dangKyFaq, 4000); }
    else setTimeout(dangKyFaq, 4000); /* Trợ lý quản trị nạp sau */
  }
  W.__hctpPD = { kiemTra: kiemTra, kiemCapNhat: kiemCapNhat, dangXuat: dangXuat, PHUT_HS: PHUT_HS, PHUT_GV: PHUT_GV, _dat: function (o) { if (o.PHUT_HS != null) PHUT_HS = o.PHUT_HS; if (o.PHUT_GV != null) PHUT_GV = o.PHUT_GV; } };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", batDau); else batDau();
})();
