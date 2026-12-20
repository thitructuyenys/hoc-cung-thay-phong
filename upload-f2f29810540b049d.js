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
/* tách module B3: đăng ký với lõi (core/hctp.js); trang chưa có lõi thì bỏ qua */
try { if (window.HCTP && typeof window.HCTP.dangKyModule === "function") window.HCTP.dangKyModule({ id: "dem-luot", ten: "Bộ đếm lượt ghé" }); } catch (e) {}
