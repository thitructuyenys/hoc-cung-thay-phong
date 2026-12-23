/* Bộ nạp trang quản trị (đợt B, 21/12/2026).
   Nạp lần lượt từng phần (tab) của trang quản trị; phần nào lỗi chỉ báo lỗi phần đó, các phần khác vẫn chạy.
   Sửa một tab: tải tệp của tab đó + phien.json (đổi số phiên bản ở mục "quan_tri"), không phải tải lại quan-tri.html.
   Danh sách dự phòng bên dưới dùng khi không đọc được phien.json. "tat" trong phien.json: tắt khẩn cấp một phần theo id. */
const H = (window.HCTP = window.HCTP || {});
const QT = H.qt || (H.qt = {});
const MAC_DINH = [
 {
  "id": "qt-khung",
  "ten": "Khung quản trị: đăng nhập, danh sách đề, điều hướng tab, hộp thoại",
  "tep": "core/qt-khung.js",
  "v": "20261223m"
 },
 {
  "id": "thi-soan-de",
  "ten": "Soạn đề: trình soạn, nhập Word/Excel, mã phòng",
  "tep": "mod/thi/qt-soan-de.js",
  "v": "20261223l"
 },
 {
  "id": "chat-qt",
  "ten": "Tin nhắn của giáo viên",
  "tep": "mod/chat/qt.js",
  "v": "20261223m"
 },
 {
  "id": "thi-quan-ly",
  "ten": "Ngân hàng câu hỏi, giám sát, chấm, thống kê, học sinh, dung lượng",
  "tep": "mod/thi/qt-quan-ly.js",
  "v": "20261223l"
 },
 {
  "id": "thi-thu-muc",
  "ten": "Thư mục gom đề thi",
  "tep": "mod/thi/qt-thu-muc.js",
  "v": "20261223m"
 },
 {
  "id": "ngan-hang",
  "ten": "Ngân hàng câu hỏi theo khối, chủ đề, bài",
  "tep": "mod/ngan-hang/qt.js",
  "v": "20261223m"
 },
 {
  "id": "nguoi-dung",
  "ten": "Người dùng và phân quyền",
  "tep": "mod/he-thong/qt-nguoi-dung.js",
  "v": "20261223m"
 },
 {
  "id": "mon-hoc",
  "ten": "Môn học",
  "tep": "mod/he-thong/qt-mon.js",
  "v": "20261221b"
 },
 {
  "id": "trang-chu-qt",
  "ten": "Soạn trang chủ",
  "tep": "mod/trang-chu/qt.js",
  "v": "20261223m"
 },
 {
  "id": "qt-giao-dien",
  "ten": "Giao diện quản trị: tài khoản, chế độ sáng/tối, tổng quan",
  "tep": "core/qt-giao-dien.js",
  "v": "20261221b"
 },
 {
  "id": "so-diem",
  "ten": "Sổ điểm",
  "tep": "mod/so-diem/qt.js",
  "v": "20261223m"
 },
 {
  "id": "lop-hoc",
  "ten": "Lớp học và tài khoản học sinh",
  "tep": "mod/lop-hoc/qt.js",
  "v": "20261223m"
 },
 {
  "id": "hs-tro-giup",
  "ten": "HS trợ giúp: cấp quyền, soạn đề luyện tập, ngân hàng",
  "tep": "mod/lop-hoc/tro-giup.js",
  "v": "20261223l"
 },
 {
  "id": "dung-luong",
  "ten": "Dung lượng và lưu trữ",
  "tep": "mod/he-thong/qt-dung-luong.js",
  "v": "20261221c"
 },
 {
  "id": "sao-luu",
  "ten": "Sao lưu và khôi phục dữ liệu lên Google Drive",
  "tep": "mod/he-thong/qt-sao-luu.js",
  "v": "20261221e"
 },
 {
  "id": "thong-bao-qt",
  "ten": "Thông báo và bài đăng",
  "tep": "mod/thong-bao/qt.js",
  "v": "20261221d"
 },
 {
  "id": "dem-luot-qt",
  "ten": "Bộ đếm lượt ghé",
  "tep": "mod/trang-chu/qt-dem-luot.js",
  "v": "20261221c"
 },
 {
  "id": "bo-hinh-qt",
  "ten": "Hình thẻ trò chơi trang chủ",
  "tep": "mod/trang-chu/qt-bo-hinh.js",
  "v": "20261222h"
 },
 {
  "id": "phien-dung",
  "ten": "Tự đăng xuất khi để yên, báo có bản cập nhật",
  "tep": "core/phien-dung.js",
  "v": "20261223tg"
 }
];
const KHOA_NHO = "hctp-phien";
async function docPhien() {
  try {
    const r = await fetch("phien.json?khong-luu=1&t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json(); try { localStorage.setItem(KHOA_NHO, JSON.stringify(j)); } catch (e) {}
    return j;
  } catch (e) { try { return JSON.parse(localStorage.getItem(KHOA_NHO) || "null"); } catch (x) { return null; } }
}
const hopLe = (p) => typeof p === "string" && /^[a-z0-9_\-./]+\.js$/i.test(p) && p.indexOf("..") < 0 && p[0] !== "/";
function oLoi(ten) {
  try {
    let o = document.getElementById("qtLoiModule");
    if (!o) {
      o = document.createElement("div"); o.id = "qtLoiModule"; o.setAttribute("role", "status");
      o.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;padding:10px 14px;border-radius:12px;background:#b45309;color:#fff;font-weight:600;box-shadow:0 6px 18px rgba(0,0,0,.2)";
      (document.body || document.documentElement).appendChild(o);
    }
    QT.__loi = (QT.__loi || []).concat(ten);
    o.textContent = "Phần " + QT.__loi.join(", ") + " đang tạm lỗi. Các phần khác vẫn dùng được. Thầy cô tải lại trang sau ít phút.";
  } catch (e) {}
}
function baoLoi(m, e) {
  try { console.error("[quản trị: " + m.id + "]", e); } catch (x) {}
  try { if (typeof H.loi === "function") H.loi(m.id, e); } catch (x) {}
  oLoi(m.ten || m.id);
}
/* đợt C: tải trước ngay theo bản phien.json đã nhớ (hoặc danh sách dự phòng), không chờ đọc phien.json mới */
const daTai = new Set();
function taiTruoc(ds, tat) {
  try { for (const m of ds || []) { if (!m || !hopLe(m.tep) || ((tat || []).indexOf(m.id) >= 0 && m.id !== "qt-khung")) continue;
    const href = m.tep + "?v=" + encodeURIComponent(m.v || "1"); if (daTai.has(href)) continue; daTai.add(href);
    const l = document.createElement("link"); l.rel = "modulepreload"; l.href = href; document.head.appendChild(l); } } catch (e) {}
}
let nho = null; try { nho = JSON.parse(localStorage.getItem(KHOA_NHO) || "null"); } catch (e) {}
taiTruoc(nho && Array.isArray(nho.quan_tri) && nho.quan_tri.length ? nho.quan_tri : MAC_DINH, nho && nho.tat);
function sanSang() {
  try { window.__qtSan = true;
    const b = document.querySelector("#fIn .gate-nut"); if (b && b.getAttribute("data-cho")) { b.disabled = false; b.removeAttribute("data-cho"); b.textContent = "Đăng nhập"; }
    const c = document.getElementById("qtCho"); if (c) c.hidden = true;
    if (window.__qtHang) { window.__qtHang = false; const f = document.getElementById("fIn"); if (f && typeof f.requestSubmit === "function") f.requestSubmit(); } /* đợt P: thầy cô bấm Đăng nhập lúc trang chưa xong thì đăng nhập luôn khi xong */
    const g = document.getElementById("gate"), a = document.getElementById("app"); if (g && a && g.hidden && a.hidden) g.hidden = false;
  } catch (e) {}
}
const phien = await docPhien();
let ds = MAC_DINH, tat = [];
if (phien && Array.isArray(phien.quan_tri) && phien.quan_tri.length) ds = phien.quan_tri;
if (phien && Array.isArray(phien.tat)) tat = phien.tat;
QT.__ds = ds;
/* tải trước song song mọi tệp (chưa chạy), rồi mới chạy lần lượt theo thứ tự */
taiTruoc(ds, tat);
for (const m of ds) {
  if (!m || !hopLe(m.tep)) continue;
  if (tat.indexOf(m.id) >= 0 && m.id !== "qt-khung") continue;
  try { await import("../" + m.tep + "?v=" + encodeURIComponent(m.v || "1")); }
  catch (e) { baoLoi(m, e); }
}
try {
  const { data: { session } } = await QT.sb.auth.getSession();
  await QT.refresh(session);
} catch (e) { baoLoi({ id: "qt-khung", ten: "Đăng nhập quản trị" }, e); }
sanSang();
