/* Giao diện quản trị: tài khoản, chế độ sáng/tối, tổng quan.
   Module quản trị "qt-giao-dien" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_ui.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  TK: { get: () => TK, set: (v) => { TK = v; }, configurable: true, enumerable: true },
  capNhatTK: { get: () => capNhatTK, configurable: true, enumerable: true },
  openHome: { get: () => openHome, configurable: true, enumerable: true },
});

var TK; if (!TK) TK = { user: null, prof: null, ok: false }; // var, không ghi đè: refresh() ở qt_c.js có thể gọi capNhatTK trước khi tới dòng này
var TK = { user: null, prof: null, ok: false }; // var: refresh() ở qt_c.js có thể gọi capNhatTK trước khi tới dòng này
function capNhatTK(u, prof, ok) {
  TK = { user: u, prof, ok };
  const b = QT.$("#accBtn"), c = QT.$("#chuongBtn");
  if (!b || !c) return;
  if (!u) { b.hidden = true; c.hidden = true; return; }
  const ten = String(prof?.ho_ten || u.email || "").trim();
  QT.$("#accAv").textContent = (ten.split(/\s+/).pop() || "?").charAt(0).toUpperCase();
  QT.$("#accTen").textContent = ten;
  QT.$("#accVt").textContent = !ok ? "Chưa có quyền giáo viên" : prof?.quan_tri ? "Quản trị" : "Giáo viên";
  b.title = ten + " · " + QT.$("#accVt").textContent;
  b.hidden = false; c.hidden = !ok;
  if (ok) { chuongTai(); if (!capNhatTK.t) capNhatTK.t = setInterval(() => { if (!document.hidden && TK.ok) chuongTai(); }, 90000); }
}
function laCheDoToi() { const r = document.documentElement.getAttribute("data-theme"); return r === "dark" || (!r && !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches)); }
function doiCheDo() { const n = laCheDoToi() ? "light" : "dark"; document.documentElement.setAttribute("data-theme", n); try { localStorage.setItem("hctp-theme", n); } catch (e) {} nutCheDo(); }
/* nút trăng/mặt trời trên thẻ đăng nhập */
function nutCheDo() { const b = QT.$("#gateTheme"); if (!b) return; const t = laCheDoToi() ? "Bật chế độ sáng" : "Bật chế độ tối"; b.setAttribute("aria-label", t); b.title = t; }
nutCheDo();
QT.$("#gateTheme")?.addEventListener("click", doiCheDo);
/* thẻ đăng nhập: nút mắt hiện/ẩn mật khẩu */
QT.$("#gateMat")?.addEventListener("click", (e) => {
  const i = QT.$("#inPass"), b = e.currentTarget, hien = i.type === "password";
  i.type = hien ? "text" : "password"; b.setAttribute("aria-pressed", hien ? "true" : "false");
  const t = hien ? "Ẩn mật khẩu" : "Hiện mật khẩu"; b.setAttribute("aria-label", t); b.title = t;
  try { i.focus({ preventScroll: true }); } catch (er) {}
});
QT.$("#fIn")?.addEventListener("submit", () => { const i = QT.$("#inPass"), b = QT.$("#gateMat"); if (i.type !== "password") { i.type = "password"; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Hiện mật khẩu"); b.title = "Hiện mật khẩu"; } }, true);
/* Quên mật khẩu: gửi thư đặt lại; link mở trang chủ, trang chủ hiện ô đặt mật khẩu mới */
QT.$("#gateQuen")?.addEventListener("click", async (e) => {
  e.preventDefault();
  const box = QT.el("div", "tk-mk"), f = QT.el("div", "field"), l = QT.el("label", "", "Email tài khoản của thầy cô"), i = QT.el("input", "inp"), tb = QT.el("p", "msg");
  i.type = "email"; i.id = "quenEmail"; i.autocomplete = "email"; i.inputMode = "email"; i.value = (QT.$("#inEmail")?.value || "").trim(); l.htmlFor = i.id;
  f.append(l, i); box.append(QT.el("p", "hint", "Trang sẽ gửi một thư có đường dẫn đặt mật khẩu mới đến email này."), f, tb);
  setTimeout(() => i.focus(), 60);
  let gui = "";
  const k = await QT.dialog("Quên mật khẩu?", box, [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Gửi thư đặt lại", v: 1, check: async () => {
    const em = i.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { QT.msg(tb, "Email chưa đúng. Thầy cô kiểm tra lại."); return false; }
    QT.msg(tb, "Đang gửi...", true);
    try {
      const { error } = await QT.sb.auth.resetPasswordForEmail(em, { redirectTo: new URL("./", location.href).href });
      if (error) throw error;
    } catch (er) { const m = String(er?.message || er); QT.msg(tb, /rate limit|security purposes|too many/i.test(m) ? "Thầy cô vừa gửi yêu cầu. Chờ vài phút rồi thử lại." : QT.viErr(er)); return false; }
    gui = em; return true; } }]);
  if (k === 1 && gui) QT.toast("Đã gửi thư đặt lại mật khẩu đến " + gui + ". Thầy cô mở thư và bấm đường dẫn trong thư (xem cả mục Thư rác).");
});
QT.$("#gateOut")?.addEventListener("click", () => QT.sb.auth.signOut({ scope: "local" }));
async function roiKhiDangSoan(viec) {
  if (QT.$("#vEdit").hidden || !QT.dirty) return true;
  const k = await QT.dialog("Đề đang có thay đổi chưa lưu", "Thầy muốn " + viec + " luôn không? Thay đổi chưa lưu sẽ mất.", [{ t: "Ở lại", v: 0, cls: "alt", esc: 1 }, { t: "Vẫn " + viec, v: 1, cls: "danger" }]);
  if (k) QT.dirty = false; return !!k;
}
QT.$("#accBtn").addEventListener("click", (e) => {
  QT.moMenu(e.currentTarget, [
    ["👤 Tài khoản", moTaiKhoan],
    ["🎓 Vào màn học sinh", async () => { if (await roiKhiDangSoan("rời trang")) location.href = "thi.html"; }],
    ["🗂️ Quản trị đề thi", () => (location.hash = "home")],
    ["🔑 Đổi mật khẩu", doiMatKhau],
    [laCheDoToi() ? "☀️ Chế độ sáng" : "🌙 Chế độ tối", doiCheDo],
    ["🔄 Làm mới", async () => { if (await roiKhiDangSoan("làm mới")) location.reload(); }],
    ["🚪 Đăng xuất", async () => { if (await roiKhiDangSoan("đăng xuất")) QT.sb.auth.signOut({ scope: "local" }); }],
  ]);
});
async function moTaiKhoan() {
  const p = TK.prof || {}, u = TK.user || {}, box = QT.el("div", "tk-info");
  const mon = Array.isArray(p.mon_day) && p.mon_day.length ? p.mon_day.map((m) => QT.MON[m] || m).join(", ") : "Tất cả các môn";
  [["Họ và tên", p.ho_ten || "Chưa có"], ["Email", u.email || ""], ["Vai trò", p.quan_tri ? "Giáo viên, quản trị trang" : "Giáo viên"], ["Môn dạy", mon]].forEach(([k, v]) => {
    const r = QT.el("div", "tk-dong"); r.append(QT.el("span", "", k), QT.el("b", "", v)); box.appendChild(r); });
  const k = await QT.dialog("Tài khoản của thầy cô", box, [{ t: "Đóng", v: 0, cls: "alt", esc: 1 }, { t: "Đổi mật khẩu", v: 1 }]);
  if (k === 1) doiMatKhau();
}
async function doiMatKhau() {
  const box = QT.el("div", "tk-mk"), m1 = QT.el("input", "inp"), m2 = QT.el("input", "inp"), tb = QT.el("p", "msg");
  [m1, m2].forEach((x, i) => { x.type = "password"; x.autocomplete = "new-password"; x.minLength = 6; x.id = "tkMk" + (i + 1); });
  const f = (lab, inp) => { const d = QT.el("div", "field"); const l = QT.el("label", "", lab); l.htmlFor = inp.id; d.append(l, inp); return d; };
  box.append(f("Mật khẩu mới (ít nhất 6 ký tự)", m1), f("Nhập lại mật khẩu mới", m2), tb);
  setTimeout(() => m1.focus(), 60);
  const k = await QT.dialog("Đổi mật khẩu", box, [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Lưu mật khẩu", v: 1, check: async () => {
    if (m1.value.length < 6) { QT.msg(tb, "Mật khẩu cần ít nhất 6 ký tự."); return false; }
    if (m1.value !== m2.value) { QT.msg(tb, "Hai lần nhập chưa giống nhau."); return false; }
    QT.msg(tb, "Đang lưu...", true);
    const { error } = await QT.sb.auth.updateUser({ password: m1.value });
    if (error) { QT.msg(tb, QT.viErr(error)); return false; }
    return true; } }]);
  m1.value = m2.value = "";
  if (k === 1) QT.toast("Đã đổi mật khẩu");
}

/* chuông: tin nhắn mới của học sinh trong 3 ngày gần nhất */
async function chuongTai() {
  try {
    const tu = new Date(Date.now() - 3 * 864e5).toISOString();
    const { data, error } = await QT.sb.from("tin_nhan_thi").select("de_id, tao_luc").eq("tu_gv", false).gt("tao_luc", tu).order("tao_luc", { ascending: false }).limit(300);
    if (error) throw error;
    let xem = 0; try { xem = +(localStorage.getItem("hctp-chuong") || 0); } catch (e) {}
    const g = new Map(); (data || []).forEach((x) => { if (+new Date(x.tao_luc) > xem) g.set(x.de_id, (g.get(x.de_id) || 0) + 1); });
    chuongTai.ds = g; let n = 0; g.forEach((v) => (n += v));
    const c = QT.$("#chuongN"); c.textContent = n > 99 ? "99+" : String(n); c.hidden = !n;
    QT.$("#chuongBtn").setAttribute("aria-label", n ? "Thông báo: " + n + " tin nhắn mới của học sinh" : "Thông báo");
  } catch (e) { chuongTai.ds = chuongTai.ds || new Map(); }
}
QT.$("#chuongBtn").addEventListener("click", async (e) => {
  const nut = e.currentTarget; if (QT.menuMo && QT.menuMo._nut === nut) return QT.dongMenu();
  const g = chuongTai.ds || new Map(), ten = new Map((typeof QT.des !== "undefined" ? QT.des : []).map((d) => [d.id, d.tieu_de]));
  const thieu = [...g.keys()].filter((id) => !ten.has(id));
  if (thieu.length) { try { const { data } = await QT.sb.from("de_thi").select("id, tieu_de").in("id", thieu); (data || []).forEach((d) => ten.set(d.id, d.tieu_de)); } catch (er) {} }
  const items = [];
  g.forEach((n, id) => items.push(["💬 " + n + " tin nhắn mới · " + (ten.get(id) || "Đề " + id), () => (location.hash = "live/" + id)]));
  if (!items.length) items.push(["✅ Chưa có tin nhắn mới của học sinh", () => {}]);
  items.push(["📡 Mở Giám sát phòng thi", () => (location.hash = "live")]);
  QT.moMenu(nut, items);
  try { localStorage.setItem("hctp-chuong", String(Date.now())); } catch (er) {}
  chuongTai.ds = new Map(); QT.$("#chuongN").hidden = true; QT.$("#chuongBtn").setAttribute("aria-label", "Thông báo");
});

/* màn Tổng quan */
async function openHome() {
  QT.show("vHome");
  const ten = String(TK.prof?.ho_ten || "").trim().split(/\s+/).pop();
  QT.$("#hdChao").textContent = ten ? "Xin chào, " + ten : "Xin chào";
  const d = new Date(), T = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  QT.$("#hdNgay").textContent = T[d.getDay()] + ", " + d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear() + " · Chọn một việc bên dưới để bắt đầu.";
  const box = QT.$("#hdSo"), dem = async (f) => { try { const r = await f(); return r && !r.error && typeof r.count === "number" ? r.count : null; } catch (e) { return null; } };
  const [a, b, c] = await Promise.all([
    dem(() => QT.sb.from("de_thi").select("id", { count: "exact", head: true })),
    dem(() => QT.sb.from("bai_lam").select("id", { count: "exact", head: true }).not("nop_luc", "is", null)),
    dem(() => QT.sb.from("danh_sach_hs").select("id", { count: "exact", head: true })),
  ]);
  box.innerHTML = "";
  [[a, "đề thi"], [b, "bài đã nộp"], [c, "học sinh trong danh sách lớp"]].forEach(([n, t]) => {
    if (n == null) return; const s = QT.el("div", "hd-so1"); s.append(QT.el("b", "", n.toLocaleString("vi-VN")), QT.el("span", "", t)); box.appendChild(s); });
}
