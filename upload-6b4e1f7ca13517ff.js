/* Mục Luyện tập trang chủ: đề luyện tập thầy cô soạn trong trang quản trị (chế độ "Luyện tập"), đợt I 22/12/2026.
   Thầy Phong: "khi chọn đề luyện thì nó sẽ nhảy ra ngoài mục luyện tập". Dùng window.HCTP.sb (ket-noi.js), rpc danh_sach_de.
   23/12: lọc theo môn + khối. Thầy Phong (khung menu "Toán": Trắc nghiệm Toán, Lớp 10/11/12 với nút Bài giảng / Luyện tập):
   "phần đề luyện tập sẽ nhảy vào đây theo từng khối". Bấm Lớp 10 → Luyện tập thì khung này chỉ hiện đề luyện tập Toán lớp 10
   (kèm đề "Mọi lớp" của môn đó). Bộ lọc lấy từ chính bộ lọc Luyện tập của trang chủ (dòng "Đang xem: Toán · Lớp 10"),
   hoặc sự kiện "hctp:loc-luyen-tap" {mon:"toan"|"tin", lop:10} nếu trang chủ phát. "Xem tất cả" thì hiện mọi đề.
   Điện thoại: danh sách gọn từng dòng. Lỗi ở đây chỉ làm ẩn khung này, phần còn lại của trang vẫn chạy. */
(function () {
  "use strict";
  var MON = { tin_hoc: "Tin học", toan: "Toán" }, dang = false, lanCuoi = "", duLieu = null, nguoi = null;
  var loc = { mon: null, lop: null }; /* mon: "toan" | "tin_hoc" | null; lop: "10" | "11" | "12" | null */
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function num(v) { return String(Math.round(Number(v) * 100) / 100).replace(".", ","); }
  function css() { if (document.getElementById("ltDeCss")) return; var s = el("style"); s.id = "ltDeCss"; s.textContent =
    ".lt-de{margin:0 0 18px}.lt-de .ltd-h{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline;justify-content:space-between;margin:0 0 10px}" +
    ".lt-de .ltd-h b{font-size:1.08rem}.lt-de .ltd-ds{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}" +
    ".lt-de a.ltd{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit;border-left:5px solid var(--brand,#0b6e4f)}" +
    ".lt-de a.ltd b{font-size:1rem;line-height:1.35}.lt-de .ltd-m{display:flex;flex-wrap:wrap;gap:6px;font-size:.82rem;color:var(--muted)}" +
    ".lt-de .ltd-ma{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;border:2px dashed var(--accent,#e9801a);border-radius:10px;padding:3px 10px;font-size:.86rem;color:var(--ink)}.lt-de .ltd-ma b{font-family:var(--mono,monospace);font-size:1.05rem;letter-spacing:.12em;color:var(--accent,#c2410c)}.lt-de .ltd-ma.chua{border-style:dotted;color:var(--muted)}" +
    ".lt-de .ltd-m span{background:var(--soft,#eef5f1);border-radius:999px;padding:2px 8px}.lt-de .ltd-ok{color:var(--good,#14804a);font-weight:600;font-size:.86rem}" +
    ".lt-de .ltd-trong{color:var(--muted)}" +
    ".lt-de .ltd-loc{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}" +
    ".lt-de .ltd-loc .chip{cursor:pointer}.lt-de .ltd-loc .chip[aria-pressed=true]{background:var(--brand,#0b6e4f);color:#fff;border-color:var(--brand,#0b6e4f)}" +
    /* điện thoại: bố cục riêng, gọn — mỗi đề một dòng, chữ nhỏ hơn, thanh lọc trượt ngang */
    "@media (max-width:699px){.lt-de .ltd-ds{grid-template-columns:1fr;gap:8px}" +
    ".lt-de a.ltd{padding:10px 12px;gap:3px;border-left-width:4px}.lt-de a.ltd b{font-size:.95rem}" +
    ".lt-de .ltd-m{font-size:.76rem;gap:4px}.lt-de .ltd-m span{padding:1px 7px}.lt-de .ltd-ok{font-size:.8rem}" +
    ".lt-de .ltd-h{margin:0 0 6px}.lt-de .ltd-h b{font-size:1rem}.lt-de .ltd-h .ltd-trong{font-size:.8rem}" +
    ".lt-de .ltd-loc{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:4px;margin:0 0 8px}.lt-de .ltd-loc .chip{flex:0 0 auto}}";
    document.head.appendChild(s); }
  function sb() { return window.HCTP && window.HCTP.sb; }
  function khung() { return document.getElementById("ltDe"); }
  function tenLoc() { return (loc.mon ? MON[loc.mon] : "") + (loc.lop ? (loc.mon ? " · " : "") + "Lớp " + loc.lop : ""); }
  function dauKhung(box, chu) { var h = el("div", "ltd-h"); h.append(el("b", "", "🎯 Đề luyện tập" + (tenLoc() ? " " + tenLoc() : " của thầy cô")), el("span", "ltd-trong", chu || "")); box.appendChild(h); }
  function hop(x) {
    if (loc.mon && x.mon !== loc.mon) return false;
    if (loc.lop) { var k = String(x.khoi == null ? "" : x.khoi); if (k && k !== "chung" && k !== loc.lop) return false; }
    return true;
  }
  /* thanh lọc nhanh: Tất cả · Lớp 10 · Lớp 11 · Lớp 12 (giữ môn đang chọn) */
  function thanhLoc(box) {
    var t = el("div", "ltd-loc"); t.setAttribute("role", "group"); t.setAttribute("aria-label", "Lọc đề luyện tập theo khối");
    [["", "Tất cả khối"], ["10", "Lớp 10"], ["11", "Lớp 11"], ["12", "Lớp 12"]].forEach(function (o) {
      var b = el("button", "chip", o[1]); b.type = "button"; b.setAttribute("aria-pressed", (loc.lop || "") === o[0] ? "true" : "false");
      b.addEventListener("click", function () { datLoc(loc.mon, o[0] || null, true); }); t.appendChild(b); });
    if (loc.mon || loc.lop) { var x = el("button", "chip", "Xem tất cả đề"); x.type = "button"; x.addEventListener("click", function () { datLoc(null, null, true); }); t.appendChild(x); }
    box.appendChild(t);
  }
  function veDs() {
    var box = khung(); if (!box) return; css(); box.innerHTML = "";
    if (!nguoi) { dauKhung(box, "Làm được nhiều lần, nộp xong xem kết quả và lời giải chi tiết.");
      var a = el("a", "card ltd", null); a.href = "thi.html?loai=luyen-tap"; a.append(el("b", "", "Đăng nhập để làm đề luyện tập"), el("span", "ltd-trong", "Em đăng nhập bằng tài khoản thầy cấp hoặc tài khoản khách."));
      a.addEventListener("click", function (e) { if (typeof window.hctpMoDangNhap === "function") { e.preventDefault(); window.hctpMoDangNhap(); } });
      var g0 = el("div", "ltd-ds"); g0.appendChild(a); box.appendChild(g0); return; }
    var tat = duLieu || [], ds = tat.filter(hop);
    dauKhung(box, ds.length ? ds.length + " đề · làm được nhiều lần, nộp xong xem kết quả và lời giải chi tiết" : "");
    if (tat.length) thanhLoc(box);
    if (!ds.length) { box.appendChild(el("p", "ltd-trong", tat.length && (loc.mon || loc.lop) ? "Chưa có đề luyện tập " + tenLoc() + ". Bấm “Xem tất cả đề” để xem đề của môn, khối khác." : "Thầy cô chưa mở đề luyện tập nào cho lớp em.")); return; }
    var g = el("div", "ltd-ds");
    ds.forEach(function (x) { var a = el("a", "card ltd"); a.href = "thi.html?de=" + encodeURIComponent(x.id);
      var tde = el("b", "", x.tieu_de || "Đề luyện tập"); a.append(tde);
      /* 24/12 (thầy Phong): đề luyện tập cần mã phòng thì hiện mã trong giờ mở; bấm thẻ là trang thi tự điền mã */
      if (x.ma_phong) { var mp = el("span", "ltd-ma"); mp.append(el("span", "", "🔑 Mã phòng"), el("b", "", String(x.ma_phong))); a.appendChild(mp);
        a.addEventListener("click", function () { try { sessionStorage.setItem("hctp-ma-" + x.id, String(x.ma_phong)); } catch (e) {} }); }
      else if (x.can_ma) a.appendChild(el("span", "ltd-ma chua", "🔑 Cần mã phòng (hiện khi tới giờ mở)"));
      /* Đợt M: nhãn Mới / Chưa làm / hạn nộp (core/de-cho.js) */
      try { var nh = window.hctpDeCho && window.hctpDeCho.nhan(x.id); if (nh) { if (nh.moi) tde.appendChild(el("span", "dc-nhan moi", "🆕 Mới")); else if (!nh.dangLam) tde.appendChild(el("span", "dc-nhan cho", "Chưa làm")); if (nh.han) tde.appendChild(el("span", "dc-nhan han", "⏳ " + nh.han)); } } catch (e) {}
      var m = el("div", "ltd-m"); m.append(el("span", "", MON[x.mon] || x.mon || ""), el("span", "", x.khoi === "chung" || !x.khoi ? "Mọi lớp" : "Lớp " + x.khoi));
      if (x.so_cau) m.appendChild(el("span", "", x.so_cau + " câu")); if (x.thoi_gian_phut) m.appendChild(el("span", "", x.thoi_gian_phut + " phút")); a.appendChild(m);
      var b = x.bai;
      if (b && b.nop_luc) a.appendChild(el("span", "ltd-ok", "✓ Đã làm" + ((x.so_lan || 1) > 1 ? " " + x.so_lan + " lần" : "") + (x.xem_diem === false || b.diem == null ? "" : " · " + num(b.diem) + "/" + num(x.thang_diem) + " điểm") + " · làm lại được"));
      else if (b && !b.nop_luc) a.appendChild(el("span", "ltd-ok", "Đang làm dở, bấm để làm tiếp"));
      g.appendChild(a); });
    box.appendChild(g);
  }
  async function ve() {
    var box = khung(), c = sb(); if (!box || !c || dang) return; dang = true; css();
    try {
      var ss = await c.auth.getSession(), u = ss && ss.data && ss.data.session && ss.data.session.user;
      if (!u) { nguoi = null; duLieu = null; if (lanCuoi === "khach") return; lanCuoi = "khach"; veDs(); return; }
      var r = await c.rpc("danh_sach_de", { p_mon: null });
      if (r.error) { box.innerHTML = ""; lanCuoi = ""; return; }
      var ds = (Array.isArray(r.data) ? r.data : []).filter(function (x) { return x && x.che_do === "luyen_tap"; });
      var key = u.id + "|" + ds.map(function (x) { return x.id + ":" + (x.bai && x.bai.nop_luc || "") + ":" + (x.so_lan || 0); }).join(",");
      if (key === lanCuoi) return; lanCuoi = key; nguoi = u; duLieu = ds; veDs();
    } catch (e) { /* lỗi mạng: để trống khung */ } finally { dang = false; }
  }
  /* đặt bộ lọc; tuTay = bấm thanh lọc của khung này (đồng bộ luôn bộ lọc bộ trắc nghiệm có sẵn qua window.hctpLocLuyenTap nếu trang chủ có) */
  function datLoc(mon, lop, tuTay) {
    mon = mon === "tin" ? "tin_hoc" : mon || null; lop = lop ? String(lop) : null;
    if (mon === loc.mon && lop === loc.lop) return;
    loc = { mon: mon, lop: lop };
    if (tuTay && typeof window.hctpLocLuyenTap === "function") { try { window.hctpLocLuyenTap(mon === "tin_hoc" ? "tin" : mon, lop ? +lop : null); } catch (e) {} }
    if (khung() && (duLieu || lanCuoi === "khach")) veDs();
  }
  /* đọc bộ lọc từ dòng "Đang xem: Toán · Lớp 10 · 3 bộ" của trang chủ (do menu Tin học/Toán → Lớp → Luyện tập đặt) */
  function docLocTrang() {
    var f = document.getElementById("quizFilter"); if (!f) return;
    var t = (f.textContent || "").split("·").slice(0, 2).join("·");
    var mon = /Tin học/.test(t) ? "tin_hoc" : /Toán/.test(t) ? "toan" : null, m = /Lớp\s*(\d{1,2})/.exec(t);
    if (!/Đang xem/.test(f.textContent || "")) return;
    datLoc(mon, m ? m[1] : null, false);
  }
  document.addEventListener("hctp:de-cho", function () { if (khung() && duLieu) veDs(); });
  window.hctpLtDeLoc = function () { return { mon: loc.mon, lop: loc.lop }; };
  window.addEventListener("hctp:loc-luyen-tap", function (e) { var d = (e && e.detail) || {}; datLoc(d.mon || null, d.lop || null, false); });
  (function ngheLoc() {
    var f = document.getElementById("quizFilter");
    if (f && typeof MutationObserver === "function") { new MutationObserver(docLocTrang).observe(f, { childList: true, subtree: true, characterData: true }); docLocTrang(); }
    else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ngheLoc);
  })();
  /* mục hỏi đáp (Trung tâm trợ giúp + Trợ lý trang chủ) */
  (function faq() {
    var M = { id: "luyen-tap-de", ten: "Đề luyện tập theo khối", faq: [
      { h: "Đề luyện tập của thầy cô ở đâu? Xem đề theo lớp thế nào?", tu: "de luyen tap o dau luyen tap theo lop luyen tap toan lop 10 lop 11 lop 12 trac nghiem toan luyen tap tin hoc de cua thay co",
        a: ["Vào menu Toán (hoặc Tin học), chọn dòng Lớp 10, 11 hay 12 rồi bấm “Luyện tập”. Trang mở mục Luyện tập và chỉ hiện đề luyện tập của môn, lớp đó (kèm đề dành cho mọi lớp).",
            "Trong khung “Đề luyện tập” có nút Lớp 10, Lớp 11, Lớp 12 để đổi lớp nhanh, và nút “Xem tất cả đề”. Đề luyện tập làm được nhiều lần, nộp xong xem kết quả và lời giải."] },
      { vai: "gv", h: "Thầy cô: đề luyện tập hiện ở lớp nào trên trang chủ?", tu: "de luyen tap hien o dau trang chu khoi lop mon de luyen tap toan lop 10 che do luyen tap",
        a: ["Đề soạn ở chế độ “Luyện tập” và đang Công khai sẽ hiện ở mục Luyện tập trang chủ, theo môn và ô “Lớp” của đề. Chọn Lớp “Chung” thì đề hiện ở mọi lớp.",
            "Học sinh bấm menu Toán/Tin học → Lớp → Luyện tập là thấy đúng đề của lớp đó."] }] };
    function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
    if (!dk()) { var lan2 = 0; (function thu() { if (dk() || ++lan2 > 40) return; setTimeout(thu, 250); })(); }
  })();
  var lan = 0; (function cho() { if (sb()) { ve(); try { sb().auth.onAuthStateChange(function () { setTimeout(ve, 50); }); } catch (e) {} return; } if (++lan < 100) setTimeout(cho, 150); })();
  window.addEventListener("hashchange", function () { if (/luyen-tap/.test(location.hash)) { lanCuoi = lanCuoi === "khach" ? "khach" : ""; ve(); } });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && /luyen-tap/.test(location.hash)) { if (lanCuoi !== "khach") lanCuoi = ""; ve(); } });
})();
