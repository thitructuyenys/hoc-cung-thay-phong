/* dem_luot.js (19/12): bộ đếm lượt ghé thăm ở chân trang chủ.
   Mỗi trình duyệt đếm 1 lượt/ngày (nhớ bằng localStorage). Máy chủ chỉ cộng dồn theo ngày, không lưu ai ghé.
   Cấu hình cau_hinh 'dem_luot': { bat, hom_nay, cong_them } do quản trị chỉnh. Thiếu hàm/bảng thì tự ẩn. */
(function () {
  "use strict";
  var KHOA = "hctp_ghe_ngay";
  function sb() { return window.HCTP && window.HCTP.sb; }
  function homNay() { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function so(n) { try { return Number(n).toLocaleString("vi-VN"); } catch (e) { return String(n); } }

  var css = ".dl-o{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.28);font-size:.86rem;font-weight:600;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}" +
    ".dl-o b{font-weight:800;font-variant-numeric:tabular-nums}.dl-o .dl-hn{opacity:.85;font-weight:600}.dl-o[hidden]{display:none}" +
    "@media (max-width:520px){.dl-o{font-size:.8rem;padding:3px 10px}}";

  function oHien() {
    var bot = document.querySelector(".ft .ft-bot"); if (!bot) return null;
    var o = document.getElementById("demLuot");
    if (!o) {
      if (!document.getElementById("demLuotCss")) { var st = document.createElement("style"); st.id = "demLuotCss"; st.textContent = css; document.head.appendChild(st); }
      o = document.createElement("span"); o.id = "demLuot"; o.className = "dl-o"; o.hidden = true; o.setAttribute("aria-live", "polite");
      var soc = bot.querySelector(".ft-soc"); if (soc) bot.insertBefore(o, soc); else bot.appendChild(o);
    }
    return o;
  }

  async function chay() {
    var c = sb(); if (!c) return;
    var ch = { bat: true, hom_nay: true, cong_them: 0 };
    try { var r = await c.from("cau_hinh").select("v").eq("k", "dem_luot").maybeSingle(); if (r && !r.error && r.data && r.data.v) { var v = r.data.v; ch.bat = v.bat !== false; ch.hom_nay = v.hom_nay !== false; ch.cong_them = parseInt(v.cong_them, 10) || 0; } } catch (e) {}
    var ngay = homNay(), daDem = false;
    try { daDem = localStorage.getItem(KHOA) === ngay; } catch (e) {}
    var kq = null;
    try {
      var x = await c.rpc(daDem ? "xem_luot_ghe" : "ghi_luot_ghe");
      if (x && !x.error && x.data) { kq = x.data; if (!daDem) try { localStorage.setItem(KHOA, ngay); } catch (e) {} }
    } catch (e) {}
    var o = oHien(); if (!o) return;
    if (!kq || !ch.bat) { o.hidden = true; return; }
    var tong = Math.max(0, (Number(kq.tong) || 0) + ch.cong_them), hn = Number(kq.hom_nay) || 0;
    o.innerHTML = '<span aria-hidden="true">👁</span><span><b>' + so(tong) + "</b> lượt ghé thăm" + (ch.hom_nay ? '<span class="dl-hn"> · hôm nay ' + so(hn) + "</span>" : "") + "</span>";
    o.title = "Mỗi trình duyệt được đếm một lượt mỗi ngày";
    o.hidden = false;
  }

  var cho = 0;
  function batDau() { if (sb()) { chay().catch(function () {}); return; } if (++cho < 150) setTimeout(batDau, 100); }
  window.hctpDemLuot = { taiLai: function () { chay().catch(function () {}); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", batDau); else batDau();
})();
/* Đăng ký với lõi (core/hctp.js) kèm mục hỏi đáp của module này (đợt C 21/12/2026, chuyển từ idx_faq18.js).
   Sửa chức năng module này thì sửa luôn mục hỏi đáp ở đây; Trung tâm trợ giúp và Trợ lý tự học lại.
   Lõi chưa sẵn (tệp nạp trước lõi) thì chờ sự kiện "hctp:da-nap" của nap.js rồi đăng ký. */
(function () {
  var M = { id: "dem-luot", ten: "Bộ đếm lượt ghé", faq: [
    { h: "Số lượt ghé thăm ở chân trang chủ đếm thế nào?",
      tu: "luot ghe tham luot xem bo dem dem luot truy cap so nguoi vao trang luot truy cap hom nay",
      a: ["Số ở chân trang chủ là tổng lượt ghé thăm. Mỗi trình duyệt được đếm một lượt mỗi ngày, nên tải lại trang không làm tăng số.",
          "Trang chỉ lưu tổng số theo ngày, không lưu ai ghé thăm."] },
    { vai: "gv", h: "Quản trị: bật tắt, chỉnh bộ đếm lượt ghé thăm?",
      tu: "bat tat bo dem an bo dem chinh luot ghe tham cong them luot cu dat lai bo dem luot truy cap",
      a: ["Quản trị → “Thông báo & bài đăng” → thẻ “Bộ đếm lượt ghé thăm trên trang chủ”.",
          "Gạt “Hiện bộ đếm ở chân trang chủ” để bật tắt; tích “Hiện cả số lượt hôm nay” nếu muốn; ô “Cộng thêm số lượt” dùng để thêm lượt cũ (số âm để bớt). Bấm “Lưu bộ đếm”."] }
  ] };
  function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
  function duPhong() {
    try { if (dk()) return; var H = (window.HCTP = window.HCTP || {}); H._faqTam = H._faqTam || {}; if (H._faqTam[M.id]) return; H._faqTam[M.id] = 1;
      H.faqDs = H.faqDs || []; M.faq.forEach(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.module = M.id; H.faqDs.push(y); });
      dispatchEvent(new CustomEvent("hctp:faq", { detail: { id: M.id } })); } catch (e) {}
  }
  try { if (!dk()) addEventListener("hctp:da-nap", duPhong, { once: true }); } catch (e) {}
})();
