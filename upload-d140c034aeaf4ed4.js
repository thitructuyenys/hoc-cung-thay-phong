/* online.js: báo "ai đang online, đang làm gì" qua Supabase Realtime presence (kênh "online"), miễn phí, không lưu CSDL.
   - Tự vào kênh khi trang có window.HCTP.sb; đổi đăng nhập (sự kiện hctp:nguoi) thì vào lại với khóa mới.
   - window.hctpOnline.bao("Đang làm: Kiểm tra 15 phút") cập nhật việc đang làm (gửi tối đa 15 giây một lần).
   - window.hctpOnline.nghe(cb) (dùng ở quản trị): cb([{ id, ten, vai, lop, dang_lam, luc, khach }]) mỗi khi danh sách đổi; trả về hàm hủy nghe.
   Riêng tư: gói tin chỉ có mã tài khoản, vai trò, việc đang làm và thời điểm. Tên, lớp của học sinh được trang quản trị tự tra
   trong bảng profiles (chỉ giáo viên, quản trị đọc được), nên người ngoài nghe kênh không thấy tên học sinh. */
(function () {
  "use strict";
  if (window.hctpOnline) return;
  var KENH = "online", GIAN_CACH = 15000, AN_LAU = 5 * 60000;
  var MAC_DINH = { chu: "Đang xem trang chủ", thi: "Đang ở trang làm bài", qt: "Đang ở trang quản trị" };
  var ch = null, sbDung = null, khoa = null, daVao = false, daTrack = false, anTu = null, henAn = null;
  var dangLam = "", luc = 0, lanGui = 0, henGui = null, nghe = [], ds = [], hoSo = new Map(), dangTra = new Set();

  function idKhach() {
    var k = null; try { k = sessionStorage.getItem("hctp_khach_id"); } catch (e) {}
    if (!k) { k = "khach-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); try { sessionStorage.setItem("hctp_khach_id", k); } catch (e) {} }
    return k;
  }
  function nguoi() { var h = window.HCTP; return h && h.nguoi ? h.nguoi : null; }
  function vaiCua(n) { if (!n) return "khach"; if (n.quan_tri) return "quan_tri"; return n.vai_tro === "giao_vien" ? "giao_vien" : (n.lop ? "hoc_sinh" : "khach_tk"); }
  function goi() {
    var n = nguoi(), v = vaiCua(n), p = { id: n ? n.id : khoa, vai: v, dang_lam: (dangLam || MAC_DINH[(window.HCTP && window.HCTP.trang) || ""] || "Đang xem trang").slice(0, 120), luc: luc || Date.now(), khach: !n };
    // tên giáo viên không riêng tư; tên học sinh để trang quản trị tự tra
    if (n && (v === "giao_vien" || v === "quan_tri")) p.ten = String(n.ho_ten || "").slice(0, 80);
    return p;
  }
  function gui() {
    clearTimeout(henGui); henGui = null;
    if (!ch || !daVao || document.hidden && anTu && Date.now() - anTu > AN_LAU) return;
    lanGui = Date.now(); daTrack = true;
    try { var r = ch.track(goi()); if (r && r.catch) r.catch(function () {}); } catch (e) {}
  }
  function henGuiLai() {
    if (henGui) return;
    var con = GIAN_CACH - (Date.now() - lanGui);
    if (con <= 0) gui(); else henGui = setTimeout(gui, con);
  }
  function roi() {
    clearTimeout(henGui); henGui = null;
    if (ch) { var c = ch, s = sbDung; ch = null; daVao = false; daTrack = false;
      try { c.untrack && c.untrack(); } catch (e) {}
      try { s && s.removeChannel ? s.removeChannel(c) : c.unsubscribe && c.unsubscribe(); } catch (e) {} }
  }
  function vao() {
    var h = window.HCTP; if (!h || !h.sb || typeof h.sb.channel !== "function") return;
    var n = nguoi(), k = n ? n.id : idKhach();
    if (ch && sbDung === h.sb && khoa === k) { henGuiLai(); return; }
    roi(); sbDung = h.sb; khoa = k;
    var c;
    try { c = h.sb.channel(KENH, { config: { presence: { key: k } } }); } catch (e) { return; }
    ch = c;
    try {
      c.on("presence", { event: "sync" }, function () { if (c === ch) capNhat(); });
      c.subscribe(function (st) { if (c !== ch) return; if (st === "SUBSCRIBED") { daVao = true; lanGui = 0; gui(); } else if (st === "CLOSED" || st === "CHANNEL_ERROR" || st === "TIMED_OUT") { daVao = false; } });
    } catch (e) {}
  }
  /* ---------- danh sách cho quản trị ---------- */
  function docTrangThai() {
    var st = {}; try { st = ch && ch.presenceState ? ch.presenceState() || {} : {}; } catch (e) {}
    var out = [];
    Object.keys(st).forEach(function (k) {
      var metas = Array.isArray(st[k]) ? st[k] : []; if (!metas.length) return;
      var m = metas.reduce(function (a, b) { return (Number(b.luc) || 0) > (Number(a.luc) || 0) ? b : a; });
      out.push({ id: m.id || k, vai: m.vai || "khach", dang_lam: String(m.dang_lam || ""), luc: Number(m.luc) || Date.now(), khach: !!m.khach || /^khach-/.test(k), ten: m.ten || "", lop: null, so_tab: metas.length });
    });
    return out;
  }
  function lamGiau(x) {
    if (x.khach) { x.ten = "Khách"; return x; }
    var p = hoSo.get(x.id);
    if (p) { if (p.ho_ten) x.ten = p.ho_ten; x.lop = p.lop || null; if (p.vai_tro === "giao_vien" && x.vai === "khach_tk") x.vai = "giao_vien"; }
    if (!x.ten) x.ten = x.vai === "giao_vien" || x.vai === "quan_tri" ? "Giáo viên" : "Học sinh";
    if (x.vai === "khach_tk") x.vai = x.lop ? "hoc_sinh" : "khach";
    return x;
  }
  function phat() {
    var kq = ds.map(function (x) { return lamGiau(Object.assign({}, x)); }).sort(function (a, b) { return b.luc - a.luc; });
    nghe.slice().forEach(function (cb) { try { cb(kq); } catch (e) {} });
  }
  function traHoSo() {
    var h = window.HCTP; if (!h || !h.sb || !nghe.length) return;
    var can = ds.filter(function (x) { return !x.khach && !hoSo.has(x.id) && !dangTra.has(x.id) && /^[0-9a-f-]{36}$/i.test(x.id); }).map(function (x) { return x.id; });
    if (!can.length) return;
    can.forEach(function (id) { dangTra.add(id); });
    var xong = function () { can.forEach(function (id) { dangTra.delete(id); if (!hoSo.has(id)) hoSo.set(id, {}); }); phat(); };
    try {
      var q = h.sb.from("profiles").select("id, ho_ten, lop, vai_tro").in("id", can.slice(0, 150));
      Promise.resolve(q).then(function (r) { (r && r.data || []).forEach(function (p) { hoSo.set(p.id, p); }); xong(); }, xong);
    } catch (e) { xong(); }
  }
  function capNhat() { ds = docTrangThai(); phat(); traHoSo(); }

  /* ---------- tab ẩn lâu thì tạm rời kênh ---------- */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { anTu = Date.now(); clearTimeout(henAn); henAn = setTimeout(function () { if (document.hidden && ch && daTrack && !nghe.length) { try { ch.untrack(); } catch (e) {} daTrack = false; } }, AN_LAU); }
    else { anTu = null; clearTimeout(henAn); if (ch && daVao && !daTrack) { lanGui = 0; gui(); } }
  });

  window.hctpOnline = {
    bao: function (t) {
      t = String(t == null ? "" : t).replace(/\s+/g, " ").trim().slice(0, 120);
      if (t === dangLam) return; dangLam = t; luc = Date.now();
      if (!ch) vao(); else henGuiLai();
    },
    nghe: function (cb) {
      if (typeof cb !== "function") return function () {};
      nghe.push(cb); if (!ch) vao();
      setTimeout(function () { if (nghe.indexOf(cb) >= 0) { ds = docTrangThai(); traHoSo(); try { cb(ds.map(function (x) { return lamGiau(Object.assign({}, x)); }).sort(function (a, b) { return b.luc - a.luc; })); } catch (e) {} } }, 0);
      return function () { var i = nghe.indexOf(cb); if (i >= 0) nghe.splice(i, 1); };
    },
    vao: vao, roi: roi,
    _trangThai: function () { return { khoa: khoa, daVao: daVao, dangLam: dangLam, kenh: !!ch }; }
  };
  window.addEventListener("hctp:nguoi", function () { luc = luc || Date.now(); vao(); });
  // chờ trang xác định đăng nhập một chút để khỏi vào kênh hai lần (Khách rồi mới tới tài khoản)
  setTimeout(function () { if (!ch) vao(); }, 1500);
  window.addEventListener("pagehide", roi);
})();
/* Đăng ký với lõi (core/hctp.js) kèm mục hỏi đáp của module này (đợt C 21/12/2026, chuyển từ idx_faq18.js).
   Sửa chức năng module này thì sửa luôn mục hỏi đáp ở đây; Trung tâm trợ giúp và Trợ lý tự học lại.
   Lõi chưa sẵn (tệp nạp trước lõi) thì chờ sự kiện "hctp:da-nap" của nap.js rồi đăng ký. */
(function () {
  var M = { id: "dich-vu", ten: "Nén ảnh, người online", faq: [
    { h: "Gửi ảnh lên trang có tốn nhiều dung lượng không?",
      tu: "nen anh tu dong anh nhe anh qua lon anh mo gui anh chup anh dien thoai dung luong",
      a: ["Không. Ảnh em gửi (bài tự luận, tin nhắn) được nén ngay trên máy trước khi tải lên, thường chỉ còn vài trăm KB mà vẫn rõ chữ.",
          "Em chụp thẳng, đủ sáng, không cần tự thu nhỏ ảnh."] },
    { h: "Thầy cô có biết em đang online không?",
      tu: "dang online ai dang online truc tuyen dang lam gi rieng tu",
      a: ["Có. Thầy cô thấy danh sách người đang mở trang và việc đang làm (ví dụ đang làm một đề, đang chơi trò chơi) để hỗ trợ kịp lúc. Trang không lưu lại lịch sử này."] }
  ] };
  function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
  function duPhong() {
    try { if (dk()) return; var H = (window.HCTP = window.HCTP || {}); H._faqTam = H._faqTam || {}; if (H._faqTam[M.id]) return; H._faqTam[M.id] = 1;
      H.faqDs = H.faqDs || []; M.faq.forEach(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.module = M.id; H.faqDs.push(y); });
      dispatchEvent(new CustomEvent("hctp:faq", { detail: { id: M.id } })); } catch (e) {}
  }
  try { if (!dk()) addEventListener("hctp:da-nap", duPhong, { once: true }); } catch (e) {}
})();
