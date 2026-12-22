/* Báo ai đang online (đợt G 22/12/2026, Phong: “cho thêm chức năng báo ai đang online”).
   Dùng kênh online có sẵn (online.js: Supabase Realtime presence, miễn phí, không ghi gì vào CSDL).
   - Chấm xanh: phần tử nào có data-ol="<mã tài khoản>" (tên học sinh trong lớp, tin nhắn, tên thầy cô ở khung nhắn tin
     của học sinh) được thêm lớp "ol-on" khi người đó đang mở trang.
   - Trang quản trị (giáo viên, quản trị): nút “🟢 N đang online” trên thanh đầu trang; bấm để xem ai đang online,
     đang làm gì; bấm tên học sinh để mở tin nhắn với em đó.
   Lỗi trong tệp này chỉ làm mất chấm xanh, các phần khác vẫn chạy. */
(function () {
  if (window.__olCham) return; window.__olCham = true;
  var dang = new Map(), ds = [], huy = null, nut = null, hen = null, quanTri = /quan-tri\.html/i.test(location.pathname);
  var VAI = { hoc_sinh: "Học sinh", giao_vien: "Giáo viên", quan_tri: "Quản trị", khach: "Khách" };
  function nguoi() { var h = window.HCTP; return h && h.nguoi ? h.nguoi : null; }
  function laGV(n) { return !!n && (n.vai_tro === "giao_vien" || n.quan_tri); }
  function css() {
    if (document.getElementById("olChamCss")) return;
    var st = document.createElement("style"); st.id = "olChamCss";
    st.textContent = "[data-ol].ol-on::before{content:'';display:inline-block;width:8px;height:8px;margin:0 6px 1px 0;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px rgba(34,197,94,.25);vertical-align:middle}" +
      ".ol-nut{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:inherit;font:inherit;font-size:.85rem;font-weight:600;cursor:pointer;white-space:nowrap}" +
      ".ol-nut:hover,.ol-nut:focus-visible{background:rgba(255,255,255,.26)}" +
      ".ol-nut i{display:inline-block;width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px rgba(34,197,94,.3)}" +
      ".ol-nut.rong i{background:#9ca3af;box-shadow:none}" +
      "@media (max-width:600px){.ol-nut .ol-chu{display:none}.ol-nut{padding:0 10px}}";
    (document.head || document.documentElement).appendChild(st);
  }
  function to() {
    var els = document.querySelectorAll("[data-ol]");
    for (var i = 0; i < els.length; i++) { var e = els[i], on = dang.has(e.getAttribute("data-ol"));
      if (on !== e.classList.contains("ol-on")) { e.classList.toggle("ol-on", on); if (on) e.setAttribute("title", "Đang online"); else if (e.getAttribute("title") === "Đang online") e.removeAttribute("title"); } }
  }
  function veNut() {
    if (!nut) return; var toi = (nguoi() || {}).id, khac = ds.filter(function (x) { return x && x.id !== toi; });
    nut.classList.toggle("rong", !khac.length);
    nut.querySelector(".ol-so").textContent = String(khac.length);
    nut.title = khac.length ? khac.length + " người khác đang mở trang. Bấm để xem." : "Chưa có ai khác đang mở trang.";
  }
  function nhan(list) { ds = (list || []).slice(); dang = new Map(); ds.forEach(function (x) { if (x && x.id) dang.set(String(x.id), x); }); to(); veNut(); }
  function batNghe() { if (huy || !window.hctpOnline || typeof window.hctpOnline.nghe !== "function") return; try { huy = window.hctpOnline.nghe(nhan); } catch (e) {} }
  function tatNghe() { if (huy) { try { huy(); } catch (e) {} huy = null; } nhan([]); }
  function moDs() {
    var QT = window.HCTP && window.HCTP.qt, toi = (nguoi() || {}).id;
    var khac = ds.filter(function (x) { return x && x.id !== toi; });
    if (!QT || typeof QT.moMenu !== "function") return;
    if (!khac.length) { QT.moMenu(nut, [["Chưa có ai khác đang mở trang", function () {}]]); return; }
    QT.moMenu(nut, khac.slice(0, 40).map(function (x) {
      var vai = x.khach ? "Khách" : VAI[x.vai] || "Học sinh", t = "🟢 " + (x.ten || vai) + " · " + vai + (x.lop ? " " + x.lop : "") + " · " + (x.dang_lam || "Đang xem trang");
      var hs = !x.khach && x.vai === "hoc_sinh" && !/^khach-/.test(String(x.id));
      return [hs ? t + " · bấm để nhắn" : t, function () { if (hs) location.hash = "tin/" + x.id; else location.hash = "home"; }];
    }).concat(khac.length > 40 ? [["… và " + (khac.length - 40) + " người nữa (xem ở Tổng quan)", function () { location.hash = "home"; }]] : []));
  }
  function dungNut() {
    if (nut || !quanTri) return; var sp = document.querySelector("header.top .top-in .sp"); if (!sp) return;
    nut = document.createElement("button"); nut.type = "button"; nut.className = "ol-nut rong"; nut.id = "olNut"; nut.hidden = true;
    nut.setAttribute("aria-haspopup", "menu"); nut.setAttribute("aria-label", "Ai đang online");
    nut.innerHTML = '<i aria-hidden="true"></i><b class="ol-so">0</b><span class="ol-chu">đang online</span>';
    nut.addEventListener("click", moDs); sp.after(nut); veNut();
  }
  function capNhatNguoi() {
    var n = nguoi();
    if (quanTri) { dungNut(); if (nut) nut.hidden = !laGV(n); if (laGV(n)) batNghe(); else tatNghe(); return; }
    // trang khác: chỉ nghe khi có tên cần chấm (ví dụ danh sách thầy cô trong khung nhắn tin)
    if (n && document.querySelector("[data-ol]")) batNghe();
  }
  css();
  addEventListener("hctp:nguoi", function () { setTimeout(capNhatNguoi, 50); });
  // danh sách vẽ lại thì tô lại chấm (gom các lần đổi trong 250 ms)
  try { new MutationObserver(function () { if (hen) return; hen = setTimeout(function () { hen = null; if (!huy) capNhatNguoi(); to(); }, 250); })
    .observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", capNhatNguoi); else capNhatNguoi();
  window.hctpOlCham = { to: to, ds: function () { return ds.slice(); } };
})();
