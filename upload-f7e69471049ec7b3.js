/* Mục Luyện tập trang chủ: đề luyện tập thầy cô soạn trong trang quản trị (chế độ "Luyện tập"), đợt I 22/12/2026.
   Thầy Phong: "khi chọn đề luyện thì nó sẽ nhảy ra ngoài mục luyện tập". Dùng window.HCTP.sb (ket-noi.js), rpc danh_sach_de.
   Lỗi ở đây chỉ làm ẩn khung này, phần còn lại của trang vẫn chạy. */
(function () {
  "use strict";
  var MON = { tin_hoc: "Tin học", toan: "Toán" }, dang = false, lanCuoi = "";
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function num(v) { return String(Math.round(Number(v) * 100) / 100).replace(".", ","); }
  function css() { if (document.getElementById("ltDeCss")) return; var s = el("style"); s.id = "ltDeCss"; s.textContent =
    ".lt-de{margin:0 0 18px}.lt-de .ltd-h{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline;justify-content:space-between;margin:0 0 10px}" +
    ".lt-de .ltd-h b{font-size:1.08rem}.lt-de .ltd-ds{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}" +
    ".lt-de a.ltd{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit;border-left:5px solid var(--brand,#0b6e4f)}" +
    ".lt-de a.ltd b{font-size:1rem;line-height:1.35}.lt-de .ltd-m{display:flex;flex-wrap:wrap;gap:6px;font-size:.82rem;color:var(--muted)}" +
    ".lt-de .ltd-m span{background:var(--soft,#eef5f1);border-radius:999px;padding:2px 8px}.lt-de .ltd-ok{color:var(--good,#14804a);font-weight:600;font-size:.86rem}" +
    ".lt-de .ltd-trong{color:var(--muted)}@media (max-width:560px){.lt-de .ltd-ds{grid-template-columns:1fr}}";
    document.head.appendChild(s); }
  function sb() { return window.HCTP && window.HCTP.sb; }
  function khung() { return document.getElementById("ltDe"); }
  function dauKhung(box, chu) { var h = el("div", "ltd-h"); h.append(el("b", "", "🎯 Đề luyện tập của thầy cô"), el("span", "ltd-trong", chu || "")); box.appendChild(h); }
  async function ve() {
    var box = khung(), c = sb(); if (!box || !c || dang) return; dang = true; css();
    try {
      var ss = await c.auth.getSession(), u = ss && ss.data && ss.data.session && ss.data.session.user;
      if (!u) { if (lanCuoi === "khach") return; lanCuoi = "khach"; box.innerHTML = ""; dauKhung(box, "Làm được nhiều lần, nộp xong xem kết quả và lời giải chi tiết.");
        var a = el("a", "card ltd", null); a.href = "thi.html?loai=luyen-tap"; a.append(el("b", "", "Đăng nhập để làm đề luyện tập"), el("span", "ltd-trong", "Em đăng nhập bằng tài khoản thầy cấp hoặc tài khoản khách."));
        a.addEventListener("click", function (e) { if (typeof window.hctpMoDangNhap === "function") { e.preventDefault(); window.hctpMoDangNhap(); } });
        var g0 = el("div", "ltd-ds"); g0.appendChild(a); box.appendChild(g0); return; }
      var r = await c.rpc("danh_sach_de", { p_mon: null });
      if (r.error) { box.innerHTML = ""; lanCuoi = ""; return; }
      var ds = (Array.isArray(r.data) ? r.data : []).filter(function (x) { return x && x.che_do === "luyen_tap"; });
      var key = u.id + "|" + ds.map(function (x) { return x.id + ":" + (x.bai && x.bai.nop_luc || "") + ":" + (x.so_lan || 0); }).join(",");
      if (key === lanCuoi) return; lanCuoi = key; box.innerHTML = "";
      dauKhung(box, ds.length ? ds.length + " đề · làm được nhiều lần, nộp xong xem kết quả và lời giải chi tiết" : "");
      if (!ds.length) { box.appendChild(el("p", "ltd-trong", "Thầy cô chưa mở đề luyện tập nào cho lớp em.")); return; }
      var g = el("div", "ltd-ds");
      ds.forEach(function (x) { var a = el("a", "card ltd"); a.href = "thi.html?de=" + encodeURIComponent(x.id);
        a.append(el("b", "", x.tieu_de || "Đề luyện tập"));
        var m = el("div", "ltd-m"); m.append(el("span", "", MON[x.mon] || x.mon || ""), el("span", "", x.khoi === "chung" || !x.khoi ? "Mọi lớp" : "Lớp " + x.khoi));
        if (x.so_cau) m.appendChild(el("span", "", x.so_cau + " câu")); if (x.thoi_gian_phut) m.appendChild(el("span", "", x.thoi_gian_phut + " phút")); a.appendChild(m);
        var b = x.bai;
        if (b && b.nop_luc) a.appendChild(el("span", "ltd-ok", "✓ Đã làm" + ((x.so_lan || 1) > 1 ? " " + x.so_lan + " lần" : "") + (x.xem_diem === false || b.diem == null ? "" : " · " + num(b.diem) + "/" + num(x.thang_diem) + " điểm") + " · làm lại được"));
        else if (b && !b.nop_luc) a.appendChild(el("span", "ltd-ok", "Đang làm dở, bấm để làm tiếp"));
        g.appendChild(a); });
      box.appendChild(g);
    } catch (e) { /* lỗi mạng: để trống khung */ } finally { dang = false; }
  }
  var lan = 0; (function cho() { if (sb()) { ve(); try { sb().auth.onAuthStateChange(function () { setTimeout(ve, 50); }); } catch (e) {} return; } if (++lan < 100) setTimeout(cho, 150); })();
  window.addEventListener("hashchange", function () { if (/luyen-tap/.test(location.hash)) { lanCuoi = lanCuoi === "khach" ? "khach" : ""; ve(); } });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && /luyen-tap/.test(location.hash)) { if (lanCuoi !== "khach") lanCuoi = ""; ve(); } });
})();
