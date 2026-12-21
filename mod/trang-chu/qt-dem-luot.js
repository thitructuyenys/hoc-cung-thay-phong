/* Bộ đếm lượt ghé.
   Module quản trị "dem-luot-qt" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_dem.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  demGan: { get: () => demGan, configurable: true, enumerable: true },
});
/* ===================== BỘ ĐẾM LƯỢT GHÉ THĂM (19/12) — chỉ quản trị =====================
   Thẻ nằm ngay dưới "Khung thông báo trên trang chủ" ở tab Thông báo. Lưu ở cau_hinh 'dem_luot'. */
const DEM = { v: { bat: true, hom_nay: true, cong_them: 0 }, so: null };
function demDung() {
  const k = QT.tbaFm("👁", "Bộ đếm lượt ghé thăm trên trang chủ"); k.classList.add("chi-qt", "tba-khung"); k.id = "demKhung";
  const than = QT.el("div", "fm-than tba-khung-nd");
  const sw = QT.el("label", "tba-sw"); const c = QT.el("input"); c.type = "checkbox"; c.id = "demBat"; c.setAttribute("role", "switch");
  sw.append(c, QT.el("span", "tba-sw-nut"), QT.el("span", "tba-sw-chu", "Hiện bộ đếm ở chân trang chủ"));
  const hn = QT.tbaHop("demHomNay", "Hiện cả số lượt hôm nay");
  const luoi = QT.el("div", "fm-luoi");
  const ct = QT.el("input", "inp"); ct.type = "number"; ct.id = "demCongThem"; ct.step = "1"; ct.min = "-1000000"; ct.max = "100000000"; ct.inputMode = "numeric";
  luoi.appendChild(QT.tbaO("Cộng thêm số lượt (ví dụ lượt cũ trước khi có bộ đếm; số âm để bớt)", ct, "fm-rong"));
  const tk = QT.el("p", "hint"); tk.id = "demThongKe"; tk.textContent = "Đang tải số liệu...";
  const chan = QT.el("div", "fm-chan"); const m = QT.el("span", "msg"); m.id = "demMsg";
  const bL = QT.btn("💾 Lưu bộ đếm", "btn", () => demLuu()); bL.id = "demLuu";
  chan.append(m, QT.el("span", "sp"), bL);
  than.append(sw, hn, luoi, tk, QT.el("p", "hint", "Mỗi trình duyệt được đếm một lượt mỗi ngày. Máy chủ chỉ lưu tổng theo ngày, không lưu ai ghé thăm."), chan);
  k.appendChild(than);
  return k;
}
async function demGan() {
  const goc = QT.$("#tbaKhung"); if (!goc) return;
  let k = QT.$("#demKhung");
  if (!QT.laQT) { if (k) k.hidden = true; return; }
  if (!k) { k = demDung(); goc.after(k); }
  k.hidden = false;
  const { data, error } = await QT.sb.from("cau_hinh").select("v").eq("k", "dem_luot").maybeSingle();
  if (!error && data && data.v) DEM.v = { bat: data.v.bat !== false, hom_nay: data.v.hom_nay !== false, cong_them: parseInt(data.v.cong_them, 10) || 0 };
  QT.$("#demBat").checked = DEM.v.bat; QT.$("#demHomNay").checked = DEM.v.hom_nay; QT.$("#demCongThem").value = String(DEM.v.cong_them);
  const tk = QT.$("#demThongKe");
  try {
    const r = await QT.sb.rpc("xem_luot_ghe");
    if (r.error) { tk.textContent = QT.tbaThieuBang(r.error) || /function|PGRST202/i.test(String(r.error.message || r.error.code)) ? "Bộ đếm chưa sẵn sàng trên máy chủ." : QT.viErr(r.error); return; }
    DEM.so = r.data || {}; const f = (n) => Number(n || 0).toLocaleString("vi-VN");
    tk.textContent = "Đã đếm thật: " + f(DEM.so.tong) + " lượt · 7 ngày qua: " + f(DEM.so.bay_ngay) + " · hôm nay: " + f(DEM.so.hom_nay) + ". Trang chủ hiện: " + f(Math.max(0, Number(DEM.so.tong || 0) + DEM.v.cong_them)) + " lượt.";
  } catch (e) { tk.textContent = "Chưa tải được số liệu."; }
}
async function demLuu() {
  if (!QT.laQT) return; const b = QT.$("#demLuu"), m = QT.$("#demMsg");
  const ct = parseInt(QT.$("#demCongThem").value, 10);
  if (Number.isNaN(ct) || ct < -1000000 || ct > 100000000) return QT.msg(m, "Số cộng thêm phải là số nguyên từ -1.000.000 đến 100.000.000.");
  const v = { bat: QT.$("#demBat").checked, hom_nay: QT.$("#demHomNay").checked, cong_them: ct };
  b.disabled = true; QT.msg(m, "Đang lưu...", true);
  const { error } = await QT.sb.from("cau_hinh").upsert({ k: "dem_luot", v, cap_nhat: new Date().toISOString() });
  b.disabled = false;
  if (error) return QT.msg(m, QT.viErr(error));
  DEM.v = v; QT.msg(m, ""); QT.toast(v.bat ? "Đã lưu. Bộ đếm hiện ở chân trang chủ." : "Đã lưu. Bộ đếm đang ẩn trên trang chủ.");
  demGan();
}
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Bộ đếm lượt ghé thăm trên trang chủ", go: "tb",
      k: "bo dem luot ghe tham luot xem luot truy cap dem luot bat tat bo dem an bo dem cong them luot cu chinh so luot hom nay so nguoi vao trang",
      b: "Chỉ quản trị: mở “Thông báo & bài đăng”, thẻ “Bộ đếm lượt ghé thăm trên trang chủ”:\n1. Gạt “Hiện bộ đếm ở chân trang chủ” để bật hoặc tắt.\n2. Tích “Hiện cả số lượt hôm nay” nếu muốn hiện thêm số hôm nay.\n3. Ô “Cộng thêm số lượt”: thêm lượt cũ trước khi có bộ đếm, số âm để bớt.\n4. Bấm “Lưu bộ đếm”.\nMỗi trình duyệt được đếm một lượt mỗi ngày. Máy chủ chỉ lưu tổng theo ngày, không lưu ai ghé thăm." }
]); } catch (e) {}
