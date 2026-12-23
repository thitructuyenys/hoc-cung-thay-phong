/* idx_tb.js: trang chủ — khung thông báo bên phải (máy tính ≥ 1100px), chuông thông báo (điện thoại, iPad),
   mục "Bài viết mới" (thẻ ảnh trái + XEM CHI TIẾT) và khung đọc bài.
   Dùng window.HCTP.sb; bảng thong_bao, bai_dang, cau_hinh 'khung_thong_bao'. Thiếu bảng thì tự ẩn, không báo lỗi. */
(function () {
  "use strict";
  if (window.__idxTb) return; window.__idxTb = true;
  var LS = "hctp_tb_da_xem", NGAY = 864e5, TOI_DA_KHUNG = 8, BUOC_BAI = 4;
  var S = { tb: [], bai: [], conBai: false, soBai: BUOC_BAI, bat: true, coTB: false, coBai: false, luot: 0, luc: 0, xem: null, henXem: null };
  var THE = /^(b|i|u|strong|em|p|br|ul|ol|li|a|h3|blockquote)$/;

  /* ---------- tiện ích ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sb() { return window.HCTP && window.HCTP.sb; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  // giống tbaLoc ở quản trị: chỉ giữ thẻ định dạng an toàn, còn lại hiện thành chữ
  function loc(s) {
    s = String(s == null ? "" : s); var out = "", i = 0, m;
    var chu = function (t) { return t.replace(/&(?!(#\d{1,7}|#x[0-9a-fA-F]{1,6}|[a-zA-Z][a-zA-Z0-9]{1,31});)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
    var re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^<>]*?)?)\s*(\/?)>/g;
    while ((m = re.exec(s))) {
      out += chu(s.slice(i, m.index)); i = re.lastIndex;
      var ten = m[2].toLowerCase();
      if (!THE.test(ten)) { out += chu(m[0]); continue; }
      if (ten === "br") { out += m[1] ? "" : "<br>"; continue; }
      if (m[1]) { out += "</" + ten + ">"; continue; }
      if (ten === "a") {
        var h = /(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(m[3] || "");
        var u = (h ? (h[1] != null ? h[1] : h[2] != null ? h[2] : h[3]) : "").replace(/&amp;/gi, "&").trim();
        out += /^https?:\/\/[^\s<>"']+$/i.test(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' : "<a>"; continue;
      }
      out += "<" + ten + ">";
    }
    return out + chu(s.slice(i));
  }
  function urlAnh(u) { return /^https:\/\/[^\s<>"']+$/i.test(String(u || "")) ? String(u) : ""; }
  function ngay(t) { var d = new Date(t); return isNaN(d) ? "" : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }); }
  function truoc(t) {
    var d = Date.parse(t); if (isNaN(d)) return ""; var s = Math.max(0, (Date.now() - d) / 1000);
    if (s < 60) return "vừa xong"; if (s < 3600) return Math.floor(s / 60) + " phút trước"; if (s < 86400) return Math.floor(s / 3600) + " giờ trước";
    if (s < 2 * 86400) return "hôm qua"; if (s < 7 * 86400) return Math.floor(s / 86400) + " ngày trước"; return ngay(t);
  }
  // nội dung thông báo là chữ thường: giữ xuống dòng, link http(s) bấm được
  function chuCoLink(node, t) {
    String(t || "").split(/(https?:\/\/[^\s<>"']+)/g).forEach(function (p, i) {
      if (i % 2) { var u = p.replace(/[.,;:!?)\]]+$/, ""), du = p.slice(u.length); var a = el("a", "", u); a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; node.appendChild(a); if (du) node.appendChild(document.createTextNode(du)); }
      else if (p) node.appendChild(document.createTextNode(p));
    });
    return node;
  }
  // nhớ mã các thông báo em đã xem (tối đa 300), thông báo quá 14 ngày coi như đã cũ
  function daXem() { var a = []; try { a = JSON.parse(localStorage.getItem(LS) || "[]"); } catch (e) {} return new Set(Array.isArray(a) ? a : []); }
  function ghiXem(ds) { if (!S.xem) S.xem = daXem(); (ds || S.tb).forEach(function (r) { S.xem.delete(r.id); S.xem.add(r.id); });
    try { localStorage.setItem(LS, JSON.stringify([].concat(Array.from(S.xem)).slice(-300))); } catch (e) {} }
  function moi(r) { return !(S.xem && S.xem.has(r.id)) && Date.parse(r.tao_luc) > Date.now() - 14 * NGAY; }
  function rong() { return window.matchMedia ? window.matchMedia("(min-width:1100px)").matches : (window.innerWidth || 0) >= 1100; }

  /* ---------- khung bên phải ---------- */
  var khung = el("aside", "tbk"); khung.setAttribute("aria-labelledby", "tbkH"); khung.hidden = true;
  khung.innerHTML = '<div class="tbk-hd"><span class="tbk-ic" aria-hidden="true">📢</span><h2 id="tbkH">Thông báo</h2><span class="tbk-so" aria-hidden="true"></span></div><ul class="tbk-ds" role="list"></ul>';
  var nutTatCa = el("button", "tbk-all", "Xem tất cả"); nutTatCa.type = "button"; khung.appendChild(nutTatCa);
  nutTatCa.addEventListener("click", function () { moSheet(nutTatCa); });

  /* ---------- chuông (điện thoại, iPad) ---------- */
  var chuong = el("button", "hbtn tb-chuong"); chuong.type = "button"; chuong.id = "tbChuong"; chuong.hidden = true; chuong.setAttribute("aria-label", "Thông báo"); chuong.setAttribute("aria-haspopup", "dialog");
  chuong.innerHTML = '<svg class="ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg><span class="tb-chuong-so" hidden></span>';
  chuong.addEventListener("click", function () { moSheet(chuong); });

  /* ---------- tấm trượt danh sách đầy đủ ---------- */
  var sheetBack = el("div", "tbs-back"); sheetBack.hidden = true;
  sheetBack.innerHTML = '<section class="tbs" role="dialog" aria-modal="true" aria-labelledby="tbsH"><div class="tbs-hd"><span class="tbk-ic" aria-hidden="true">📢</span><h2 id="tbsH">Thông báo</h2><button type="button" class="tbs-dong" aria-label="Đóng">×</button></div><div class="tbs-timw"><input type="search" class="tbs-tim" placeholder="Tìm thông báo…" aria-label="Tìm thông báo" autocomplete="off"></div><ul class="tbs-ds" role="list"></ul></section>';
  var sheet = $(".tbs", sheetBack), sheetDs = $(".tbs-ds", sheetBack);
  /* Đợt J: ô tìm thông báo (không cần gõ dấu) */
  var sheetTim = $(".tbs-tim", sheetBack);
  function boDauJ(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
  sheetTim.addEventListener("input", function () { veSheet(); });
  $(".tbs-dong", sheetBack).addEventListener("click", function () { dongSheet(); });
  sheetBack.addEventListener("click", function (e) { if (e.target === sheetBack) dongSheet(); });

  /* ---------- mục Bài viết mới ---------- */
  var khu = el("section", "tbb-khu"); khu.id = "tbbKhu"; khu.hidden = true; khu.setAttribute("aria-labelledby", "tbbH");
  khu.innerHTML = '<div class="sec-head tbb-dau"><span class="eyebrow">Tin tức</span><h2 id="tbbH">Bài viết mới</h2><p>Tin hoạt động và thông tin học tập thầy cô đăng.</p></div><div class="tbb-ds"></div>';
  var khuDs = $(".tbb-ds", khu); var nutThem = el("button", "btn alt tbb-them", "Xem thêm bài viết"); nutThem.type = "button"; nutThem.hidden = true; khu.appendChild(nutThem);
  nutThem.addEventListener("click", function () { S.soBai += BUOC_BAI; taiBai(); });

  /* ---------- khung đọc bài ---------- */
  var docBack = el("div", "tbd-back"); docBack.hidden = true;
  docBack.innerHTML = '<article class="tbd" role="dialog" aria-modal="true" aria-labelledby="tbdH"><button type="button" class="tbs-dong tbd-dong" aria-label="Đóng bài viết">×</button><div class="tbd-anh"></div><div class="tbd-than"><p class="tbd-meta"></p><h2 id="tbdH"></h2><p class="tbd-tom"></p><div class="tbd-nd tbb-doc"></div><div class="tbd-chan"><button type="button" class="btn tbd-ve">Đóng</button></div></div></article>';
  var docBox = $(".tbd", docBack);
  $(".tbd-dong", docBack).addEventListener("click", function () { dongDoc(); });
  $(".tbd-ve", docBack).addEventListener("click", function () { dongDoc(); });
  docBack.addEventListener("click", function (e) { if (e.target === docBack) dongDoc(); });

  /* ---------- mở/đóng lớp phủ: giữ tiêu điểm bên trong, Esc để đóng ---------- */
  var phu = [];
  function moPhu(back, box, tu) { back.hidden = false; phu.push({ back: back, box: box, tu: tu || document.activeElement }); document.documentElement.classList.add("tb-khoa");
    setTimeout(function () { var b = $(".tbs-dong", back); if (b) try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }, 30); }
  function dongPhu(back) {
    var i = -1; phu.forEach(function (p, k) { if (p.back === back) i = k; }); if (i < 0) return; var p = phu.splice(i, 1)[0];
    back.hidden = true; if (!phu.length) document.documentElement.classList.remove("tb-khoa");
    if (p.tu && p.tu.focus && document.contains(p.tu)) try { p.tu.focus({ preventScroll: true }); } catch (e) {}
  }
  document.addEventListener("keydown", function (e) {
    if (!phu.length) return; var p = phu[phu.length - 1];
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (p.back === docBack) dongDoc(); else dongSheet(); return; }
    if (e.key !== "Tab") return;
    var f = [].slice.call(p.box.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function (x) { return x.offsetParent !== null || x === document.activeElement; });
    if (!f.length) return; var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    else if (!p.box.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
  }, true);
  function moSheet(tu) { veSheet(); moPhu(sheetBack, sheet, tu); ghiXem(); veChuong(); }
  function dongSheet() { dongPhu(sheetBack); veKhung(); }
  function dongDoc() { dongPhu(docBack); }

  /* ---------- vẽ thông báo ---------- */
  function mucTB(r, day) {
    var li = el("li", "tbk-i" + (r.ghim ? " ghim" : "") + (moi(r) ? " moi" : ""));
    var nut = el(day ? "div" : "button", "tbk-mo"); if (!day) { nut.type = "button"; nut.setAttribute("aria-expanded", "false"); }
    var dong1 = el("span", "tbk-dong1"); if (r.ghim) { var g = el("span", "tbk-ghim", "📌"); g.title = "Đã ghim"; dong1.appendChild(g); }
    dong1.appendChild(el(day ? "h3" : "b", "tbk-tt", r.tieu_de)); if (moi(r)) dong1.appendChild(el("span", "tbk-moi", "Mới"));
    var meta = el("span", "tbk-meta"); meta.appendChild(el("span", "tbk-pv" + (r.lop ? " lop" : ""), r.lop ? "Lớp " + r.lop : "Chung")); meta.appendChild(document.createTextNode(" · " + truoc(r.tao_luc)));
    if (r.het_han) meta.appendChild(document.createTextNode(" · đến " + ngay(r.het_han)));
    nut.append(dong1, meta); li.appendChild(nut);
    if (r.noi_dung) {
      if (day) li.appendChild(chuCoLink(el("p", "tbk-nd"), r.noi_dung));
      else {
        var tom = el("span", "tbk-tom", r.noi_dung); nut.appendChild(tom);
        var nd = chuCoLink(el("p", "tbk-nd"), r.noi_dung); nd.hidden = true; li.appendChild(nd);
        nut.addEventListener("click", function () { var mo = nd.hidden; nd.hidden = !mo; tom.hidden = mo; nut.setAttribute("aria-expanded", mo ? "true" : "false"); });
      }
    } else if (!day) nut.disabled = true;
    return li;
  }
  function veKhung() {
    var ds = $(".tbk-ds", khung); ds.innerHTML = "";
    var co = S.bat && S.coTB && S.tb.length > 0;
    khung.hidden = !co; document.documentElement.classList.toggle("tbk-co", co);
    if (!co) return;
    S.tb.slice(0, TOI_DA_KHUNG).forEach(function (r) { ds.appendChild(mucTB(r, false)); });
    $(".tbk-so", khung).textContent = S.tb.length;
    nutTatCa.textContent = S.tb.length > TOI_DA_KHUNG ? "Xem tất cả (" + S.tb.length + ")" : "Xem tất cả";
    // máy tính: khung đang hiện thì coi như đã xem
    clearTimeout(S.henXem); if (rong() && S.tb.some(moi)) { var hien = S.tb.slice(0, TOI_DA_KHUNG); S.henXem = setTimeout(function () { if (rong() && !khung.hidden) { ghiXem(hien); veChuong(); } }, 5000); }
  }
  function veSheet() {
    sheetDs.innerHTML = "";
    if (!S.tb.length) { var li = el("li", "tbs-trong"); li.appendChild(el("span", "tbs-trong-ic", "🔔")); li.appendChild(el("p", "", "Chưa có thông báo nào.")); sheetDs.appendChild(li); return; }
    $(".tbs-timw", sheetBack).hidden = S.tb.length < 4;
    var q = S.tb.length < 4 ? "" : boDauJ(sheetTim.value).trim(), n = 0;
    S.tb.forEach(function (r) { if (q && boDauJ([r.tieu_de, r.noi_dung, r.lop ? "lop " + r.lop : "chung"].join(" ")).indexOf(q) < 0) return; n++; sheetDs.appendChild(mucTB(r, true)); });
    if (q && !n) { var k = el("li", "tbs-trong"); k.appendChild(el("p", "", "Không có thông báo nào khớp “" + sheetTim.value.trim() + "”.")); sheetDs.appendChild(k); }
  }
  function veChuong() {
    var co = S.bat && S.coTB; chuong.hidden = !co;
    if (co && !chuong.parentNode) gan();
    var n = co ? S.tb.filter(moi).length : 0, so = $(".tb-chuong-so", chuong);
    so.hidden = !n; so.textContent = n > 9 ? "9+" : String(n);
    chuong.setAttribute("aria-label", n ? "Thông báo, " + n + " thông báo mới" : "Thông báo");
    if (typeof window.fitHeader === "function") try { window.fitHeader(); } catch (e) {}
  }

  /* ---------- vẽ bài đăng ---------- */
  function theBai(r) {
    var anh = urlAnh(r.anh), a = el("article", "tbb-the" + (anh ? "" : " khong-anh"));
    var h = el("div", "tbb-anh"); if (anh) { var im = el("img"); im.src = anh; im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.addEventListener("error", function () { im.remove(); a.classList.add("khong-anh"); h.appendChild(el("span", "tbb-anh-chu", "📰")); }); h.appendChild(im); }
    else { h.appendChild(el("span", "tbb-anh-chu", "📰")); h.setAttribute("aria-hidden", "true"); }
    var nd = el("div", "tbb-nd"), meta = el("div", "tbb-meta");
    if (r.ghim) meta.appendChild(el("span", "tbb-ghim", "📌 Ghim")); meta.appendChild(el("span", "", ngay(r.tao_luc)));
    nd.append(meta, el("h3", "tbb-tt", r.tieu_de)); if (r.tom_tat) nd.appendChild(el("p", "tbb-tom", r.tom_tat));
    var b = el("button", "tbb-nut"); b.type = "button"; b.append(el("span", "", "XEM CHI TIẾT"), el("span", "tbb-mui", "→")); b.setAttribute("aria-label", "Xem chi tiết: " + r.tieu_de);
    b.addEventListener("click", function () { moBai(r, b); }); nd.appendChild(b);
    // bấm vào ảnh hoặc tiêu đề cũng mở bài
    [h, $(".tbb-tt", nd)].forEach(function (x) { x.style.cursor = "pointer"; x.addEventListener("click", function () { moBai(r, b); }); });
    a.append(h, nd); return a;
  }
  function veBai() {
    khuDs.innerHTML = ""; var co = S.coBai && S.bai.length > 0; khu.hidden = !co; if (!co) return;
    if (!khu.parentNode) datKhu();
    S.bai.forEach(function (r) { khuDs.appendChild(theBai(r)); });
    nutThem.hidden = !S.conBai;
  }
  async function moBai(r, tu) {
    var anh = urlAnh(r.anh), w = $(".tbd-anh", docBack); w.innerHTML = ""; w.hidden = !anh;
    if (anh) { var im = el("img"); im.src = anh; im.alt = ""; w.appendChild(im); }
    $(".tbd-meta", docBack).textContent = (r.ghim ? "📌 Ghim · " : "") + ngay(r.tao_luc);
    $("#tbdH", docBack).textContent = r.tieu_de; var tom = $(".tbd-tom", docBack); tom.textContent = r.tom_tat || ""; tom.hidden = !r.tom_tat;
    var nd = $(".tbd-nd", docBack); nd.innerHTML = ""; nd.appendChild(el("p", "tbd-cho", "Đang tải bài viết..."));
    docBox.scrollTop = 0; moPhu(docBack, docBox, tu);
    var noi = r.noi_dung;
    if (noi == null) {
      try { var x = await sb().from("bai_dang").select("noi_dung").eq("id", r.id).maybeSingle(); if (!x.error && x.data) { noi = x.data.noi_dung || ""; r.noi_dung = noi; } } catch (e) {}
    }
    if (docBack.hidden || $("#tbdH", docBack).textContent !== r.tieu_de) return;
    if (noi == null) { nd.innerHTML = ""; nd.appendChild(el("p", "tbd-cho", "Chưa tải được nội dung. Em kiểm tra mạng rồi mở lại nhé.")); return; }
    nd.innerHTML = loc(noi); if (!nd.textContent.trim()) { nd.innerHTML = ""; nd.appendChild(el("p", "tbd-cho", "Bài viết chỉ có phần tóm tắt.")); }
  }

  /* ---------- gắn vào trang ---------- */
  function datKhu() {
    var home = document.getElementById("v-trang-chu"); if (!home) return;
    var moc = home.querySelector('[data-khoi="the"]') || home.querySelector('[data-khoi="hero"]');
    if (moc && moc.parentNode === home) { if (moc.nextElementSibling !== khu) moc.after(khu); }
    else if (khu.parentNode !== home) home.appendChild(khu);
  }
  function gan() {
    var main = document.querySelector("main"); if (main && khung.parentNode !== main) main.appendChild(khung);
    var top = document.querySelector("#top .top-in"), theme = document.getElementById("themeBtn");
    if (top && chuong.parentNode !== top) { if (theme && theme.parentNode === top) top.insertBefore(chuong, theme); else top.appendChild(chuong); }
    if (!sheetBack.parentNode) document.body.appendChild(sheetBack);
    if (!docBack.parentNode) document.body.appendChild(docBack);
    datKhu();
    // bố cục trang chủ (Sửa trang chủ) có thể xếp lại các khối: giữ mục bài viết ngay sau 4 thẻ
    var home = document.getElementById("v-trang-chu");
    if (home && window.MutationObserver && !gan.mo) { gan.mo = new MutationObserver(function () { if (khu.parentNode) datKhu(); }); gan.mo.observe(home, { childList: true }); }
  }

  /* ---------- tải dữ liệu ---------- */
  async function taiKhung() {
    try { var r = await sb().from("cau_hinh").select("v").eq("k", "khung_thong_bao").maybeSingle(); S.bat = !(r && !r.error && r.data && r.data.v && r.data.v.bat === false); }
    catch (e) { S.bat = true; }
  }
  async function taiTB(luot) {
    try {
      var nay = new Date().toISOString();
      var r = await sb().from("thong_bao").select("id, tieu_de, noi_dung, lop, ghim, het_han, tao_luc").or("het_han.is.null,het_han.gt." + nay)
        .order("ghim", { ascending: false }).order("tao_luc", { ascending: false }).limit(50);
      if (luot !== S.luot) return;
      if (r.error) { S.coTB = false; S.tb = []; return; }
      var t = Date.now(); S.coTB = true; S.tb = (r.data || []).filter(function (x) { return x && x.tieu_de && (!x.het_han || Date.parse(x.het_han) > t); });
    } catch (e) { if (luot === S.luot) { S.coTB = false; S.tb = []; } }
  }
  async function taiBai(luot) {
    luot = luot || S.luot;
    try {
      var r = await sb().from("bai_dang").select("id, tieu_de, tom_tat, anh, ghim, tao_luc").eq("cong_khai", true)
        .order("ghim", { ascending: false }).order("tao_luc", { ascending: false }).limit(S.soBai + 1);
      if (luot !== S.luot) return;
      if (r.error) { S.coBai = false; S.bai = []; }
      else { var ds = (r.data || []).filter(function (x) { return x && x.tieu_de; }); S.coBai = true; S.conBai = ds.length > S.soBai; S.bai = ds.slice(0, S.soBai); }
    } catch (e) { if (luot === S.luot) { S.coBai = false; S.bai = []; } }
    if (luot === S.luot) veBai();
  }
  async function taiHet() {
    if (!sb()) return; var luot = ++S.luot; S.luc = Date.now(); S.xem = daXem();
    try { gan(); } catch (e) {}
    await Promise.all([taiKhung(), taiTB(luot), taiBai(luot)]);
    if (luot !== S.luot) return;
    try { veKhung(); veChuong(); if (!sheetBack.hidden) veSheet(); } catch (e) {}
  }
  var hen = null; function taiSau(ms) { clearTimeout(hen); hen = setTimeout(function () { taiHet().catch(function () {}); }, ms || 0); }

  /* ---------- khởi động: chờ HCTP (khởi tạo trong script module) ---------- */
  var cho = 0;
  function batDau() { if (sb()) { taiSau(0); return; } if (++cho < 150) setTimeout(batDau, 100); }
  window.addEventListener("hctp:nguoi", function () { S.soBai = Math.max(S.soBai, BUOC_BAI); taiSau(250); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && sb() && Date.now() - S.luc > 120000) taiSau(0); });
  window.hctpThongBao = { taiLai: function () { taiSau(0); }, loc: loc };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", batDau); else batDau();
})();
/* Đăng ký với lõi (core/hctp.js) kèm mục hỏi đáp của module này (đợt C 21/12/2026, chuyển từ idx_faq18.js).
   Sửa chức năng module này thì sửa luôn mục hỏi đáp ở đây; Trung tâm trợ giúp và Trợ lý tự học lại.
   Lõi chưa sẵn (tệp nạp trước lõi) thì chờ sự kiện "hctp:da-nap" của nap.js rồi đăng ký. */
(function () {
  var M = { id: "thong-bao", ten: "Thông báo & bài đăng", faq: [
    { h: "Em xem thông báo của thầy cô ở đâu?",
      tu: "thong bao xem thong bao chuong khung thong bao ben phai thong bao lop thong bao chung ghim thong bao moi tin moi",
      a: ["Trên máy tính, thông báo hiện ở khung bên phải trang chủ. Trên điện thoại, em bấm nút chuông 🔔 ở trên cùng (có số đỏ khi có thông báo mới).",
          "Em thấy thông báo chung cho mọi người và thông báo riêng cho lớp của em. Thông báo được ghim 📌 luôn nằm trên cùng; thông báo hết hạn tự ẩn."] },
    { h: "Em đọc bài đăng của thầy cô như thế nào?",
      tu: "bai dang bai viet tin tuc xem chi tiet doc bai doc tiep anh bai viet",
      a: ["Ở trang chủ, mỗi bài đăng là một thẻ có ảnh, tiêu đề và vài dòng tóm tắt.",
          "Em bấm “XEM CHI TIẾT” để đọc toàn bài. Trên điện thoại, ảnh nằm trên, chữ nằm dưới."] },
    { vai: "gv", h: "Thầy cô: đăng thông báo, ghim, gửi theo lớp?",
      tu: "dang thong bao gui thong bao thong bao lop thong bao chung ghim het han bat tat khung thong bao",
      a: ["Quản trị → “Thông báo & bài đăng”: gõ tiêu đề, nội dung; “Gửi cho” chọn Chung (mọi người) hoặc một lớp; tích Ghim nếu cần; chọn ngày hết hạn nếu muốn tự ẩn.",
          "Học sinh thấy ở khung bên phải trang chủ (máy tính) hoặc nút chuông 🔔 (điện thoại). Quản trị bật tắt khung bằng ô “Hiện khung thông báo”."] },
    { vai: "gv", h: "Thầy cô: đăng bài viết có ảnh lên trang chủ?",
      tu: "dang bai viet bai bai dang anh tom tat xem chi tiet",
      a: ["Quản trị → “Thông báo & bài đăng”, chọn loại Bài viết: gõ tiêu đề, tóm tắt, nội dung; chọn hoặc chụp ảnh (ảnh tự nén); bấm Đăng.",
          "Trang chủ hiện thẻ ảnh bên trái, chữ bên phải với nút “XEM CHI TIẾT”."] }
  ] };
  function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
  function duPhong() {
    try { if (dk()) return; var H = (window.HCTP = window.HCTP || {}); H._faqTam = H._faqTam || {}; if (H._faqTam[M.id]) return; H._faqTam[M.id] = 1;
      H.faqDs = H.faqDs || []; M.faq.forEach(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.module = M.id; H.faqDs.push(y); });
      dispatchEvent(new CustomEvent("hctp:faq", { detail: { id: M.id } })); } catch (e) {}
  }
  try { if (!dk()) addEventListener("hctp:da-nap", duPhong, { once: true }); } catch (e) {}
})();
