/* Lớp học và tài khoản học sinh.
   Module quản trị "lop-hoc" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_lop.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  lopDamBao: { get: () => lopDamBao, configurable: true, enumerable: true },
  lopHienDN: { get: () => lopHienDN, configurable: true, enumerable: true },
  lopMoTab: { get: () => lopMoTab, configurable: true, enumerable: true },
  lopMoTao: { get: () => lopMoTao, configurable: true, enumerable: true },
});

/* ---------- Lớp học (18/12): tạo tên lớp trước, rồi xếp tài khoản học sinh vào lớp; thêm người dùng; đăng nhập bằng tên đăng nhập ----------
   Bảng lop_hoc + RPC xep_lop, ds_hs_xep_lop, doi_ten_lop, xoa_lop (mig18 của luồng S1); Edge Function "nguoi-dung" (tạo tài khoản).
   Học sinh chưa có lớp (profiles.lop rỗng) là khách vãn lai: vẫn làm bài, xem điểm, nhưng điểm không vào Sổ điểm. */
const LOP_DUOI = "@hs.hoccungthayphong.local", LOP_KHACH = "__", LOP_MK = "123456";
const lopTT = new Map(); /* đợt U: thông tin thêm theo lớp */
const LOP_CHUA_HAM = "Máy chủ chưa có chức năng thêm người dùng, thầy duyệt thẻ Supabase là dùng được.";
let lopDs = [], lopLoiBang = "", lopHs = [], lopHsLoi = "", lopDangTai = null;
let lopMa = new Map(), lopMaCo = false; // đợt R: mã định danh gắn thêm vào tài khoản email cũ (user_id -> mã)

// "an.nguyen" -> "an.nguyen@hs.hoccungthayphong.local"; có "@" thì giữ nguyên
function lopEmailDN(v) { v = String(v || "").trim(); return !v || v.includes("@") ? v : v.toLowerCase() + LOP_DUOI; }
// tên đăng nhập hiển thị gọn: bỏ đuôi @hs.hoccungthayphong.local
function lopHienDN(e) { e = String(e || ""); return e.endsWith(LOP_DUOI) ? e.slice(0, -LOP_DUOI.length) : e; }
// mã định danh gõ kèm dấu cách, chấm, gạch -> chỉ giữ số
function lopChuanMa(v) { v = String(v || "").trim(); return /^[\d\s.\-]+$/.test(v) && /\d/.test(v) ? v.replace(/\D/g, "") : v; }
function lopChuanTen(s) { return String(s || "").trim().replace(/\s+/g, " ").toUpperCase().slice(0, 30); }
function lopKhoiTu(ten) { const m = /^(\d{1,2})/.exec(ten || ""); return m && +m[1] >= 1 && +m[1] <= 12 ? m[1] : null; }
function lopNamHoc(d) { d = d || new Date(); const y = d.getFullYear(); return d.getMonth() >= 7 ? y + "-" + (y + 1) : y - 1 + "-" + y; }
const lopSo = (a, b) => String(a).localeCompare(String(b), "vi", { numeric: true });
const lopChuaCo = (e) => /does not exist|schema cache|not find|PGRST20[0-9]|42P01|42883/i.test((e && (e.message || e.code)) || "");

/* ---------- tải dữ liệu ---------- */
async function lopTaiDs() {
  const { data, error } = await QT.sb.from("lop_hoc").select("id, ten, khoi, nam_hoc, ghi_chu, tao_luc").order("ten");
  if (error) { lopDs = []; lopLoiBang = lopChuaCo(error) ? "Máy chủ chưa có bảng Lớp học. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(error); return lopDs; }
  lopLoiBang = ""; lopDs = (data || []).sort((a, b) => lopSo(a.ten, b.ten)); return lopDs;
}
async function lopTaiHs() {
  let r = await QT.sb.rpc("ds_hs_xep_lop", { p_lop: null });
  if (r.error && lopChuaCo(r.error)) r = await QT.sb.rpc("ds_tai_khoan_hs"); // máy chủ cũ: vẫn xem được, chưa xếp lớp được
  if (r.error) { lopHs = []; lopHsLoi = lopChuaCo(r.error) ? "Máy chủ chưa có chức năng xếp lớp. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(r.error); return lopHs; }
  lopHsLoi = ""; lopHs = (r.data || []).filter((x) => !x.vai_tro || x.vai_tro === "hoc_sinh");
  try { const m = await QT.sb.rpc("ds_ma_dinh_danh"); lopMaCo = !m.error; lopMa = new Map((m.data || []).map((x) => [x.user_id, x.ma])); } catch (e) { lopMaCo = false; }
  return lopHs;
}
// Đảm bảo các tên lớp có trong lop_hoc (bỏ qua lớp đã có). Không báo lỗi: máy chủ chưa có bảng thì thôi.
async function lopDamBao(tens) {
  const ds = [...new Set((tens || []).map(lopChuanTen).filter(Boolean))]; if (!ds.length) return 0;
  try { const { error } = await QT.sb.from("lop_hoc").upsert(ds.map((ten) => ({ ten, khoi: lopKhoiTu(ten), nam_hoc: lopNamHoc() })), { onConflict: "ten", ignoreDuplicates: true });
    return error ? 0 : ds.length; } catch { return 0; }
}
async function lopMoTab() {
  if (lopDangTai) return lopDangTai;
  lopDangTai = (async () => { const t = QT.$("#lopTong"); if (t && !lopDs.length) t.textContent = "Đang tải danh sách lớp...";
    await Promise.all([lopTaiDs(), lopTaiHs()]); lopVeDs(); })().finally(() => { lopDangTai = null; });
  return lopDangTai;
}

/* ---------- Lớp học dạng thẻ (đợt G 22/12/2026, Phong: “giao diện lớp học khó nhìn quá”) ----------
   Mỗi lớp là một thẻ: tên lớp, khối, năm học, số học sinh; nút “👥 Mở lớp”, “➕ Thêm học sinh”, nút ⋯ (đổi tên, xóa lớp).
   Mở lớp: khung chi tiết bên dưới (tìm tên, chọn nhiều, bỏ khỏi lớp, chuyển lớp). Thẻ “🎒 Chưa có lớp”: các em chưa xếp lớp.
   “➕ Thêm học sinh”: hộp có ô tìm và chọn nhiều em chưa có lớp. “➕ Tạo lớp mới”: hộp nhập theo mẫu form. */
let lopMo = null; // tên lớp đang mở; LOP_KHACH = thẻ “Chưa có lớp”
const lopCtChon = new Map(); // tên lớp -> Set id học sinh đang tích trong lớp đó
let lopTimHs = "";
const tenRiengHS = (h) => { const t = String(h.ho_ten || "").trim().split(/\s+/); return (t.pop() || "") + " " + t.join(" "); };
function lopDemHs() { const m = new Map(); lopHs.forEach((h) => { const l = h.lop || LOP_KHACH; m.set(l, (m.get(l) || 0) + 1); }); return m; }
function lopTenKhoi(k) { return k && k !== "khac" ? "Khối " + k : k === "khac" ? "Khác" : ""; }
function lopKN(l) { return [lopTenKhoi(l.khoi), l.nam_hoc ? "Năm học " + l.nam_hoc : ""].filter(Boolean).join(" · "); }
function lopVeDs() {
  const luoi = QT.$("#lopLuoi"), tong = QT.$("#lopTong"); if (!luoi) return; luoi.innerHTML = ""; const dem = lopDemHs();
  if (lopLoiBang) { tong.textContent = lopLoiBang; luoi.appendChild(QT.el("p", "lop-rong", "Chưa đọc được danh sách lớp.")); lopVeCt(); return; }
  const khach = dem.get(LOP_KHACH) || 0; tong.innerHTML = "";
  [[lopDs.length, "lớp"], [lopHs.length - khach, "học sinh đã có lớp"], [khach, "em chưa có lớp"]].forEach(([n, t]) => { const c = QT.el("span", "lop-so-o"); c.append(QT.el("b", "", String(n)), " " + t); tong.appendChild(c); });
  if (lopMo && lopMo !== LOP_KHACH && !lopDs.some((l) => l.ten === lopMo)) lopMo = null;
  const q = QT.D.boDau((QT.$("#lopTimLop")?.value || "").trim());
  const hsKhop = q ? lopHs.filter((h) => lopKhopDau(q, (h.ho_ten || "") + " " + lopHienDN(h.email))) : [];
  const lopCoHs = new Map(); hsKhop.forEach((h) => { const k = h.lop || LOP_KHACH; lopCoHs.set(k, (lopCoHs.get(k) || 0) + 1); });
  const ds = lopDs.filter((l) => !q || lopCoHs.has(l.ten) || QT.D.boDau(l.ten + " " + (l.ghi_chu || "") + " " + lopKN(l)).includes(q));
  if (!lopDs.length) luoi.appendChild(lopTheRong());
  else if (!ds.length && !hsKhop.length) luoi.appendChild(QT.el("p", "lop-rong", "Không có lớp hay học sinh nào khớp “" + QT.$("#lopTimLop").value.trim() + "”."));
  if (hsKhop.length) luoi.appendChild(lopKqHs(hsKhop, QT.$("#lopTimLop").value.trim()));
  ds.forEach((l) => { const a = lopThe(l, dem.get(l.ten) || 0), k = lopCoHs.get(l.ten); if (k) { const p = a.querySelector(".lop-the-phu"); if (p) p.textContent = "🔎 " + k + " em khớp tên đang tìm"; } luoi.appendChild(a); });
  if (!q || lopCoHs.has(LOP_KHACH) || QT.D.boDau("chua co lop khach van lai").includes(q)) luoi.appendChild(lopTheKhach(khach));
  lopVeCt();
}
function lopThe(l, n) {
  const mo = lopMo === l.ten, a = QT.el("article", "lop-the" + (mo ? " mo" : "")); a.dataset.lop = l.ten;
  const dau = QT.el("div", "lop-the-dau"); dau.appendChild(QT.el("h3", "lop-the-ten", l.ten));
  const kh = lopTenKhoi(l.khoi); if (kh) dau.appendChild(QT.el("span", "lop-the-khoi", kh));
  const bm = QT.btn("⋯", "lop-the-menu", () => QT.moMenu(bm, [["✎ Sửa lớp", () => lopDoiTen(l)], ["🗑 Xóa lớp", () => lopXoa(l, n)]]), "Sửa hoặc xóa lớp " + l.ten);
  bm.setAttribute("aria-haspopup", "menu"); dau.appendChild(bm);
  const so = QT.el("div", "lop-the-so"); so.append(QT.el("b", "", String(n)), QT.el("span", "", " học sinh"));
  const phu = QT.el("p", "lop-the-phu", [l.nam_hoc ? "Năm học " + l.nam_hoc : "", l.ghi_chu || ""].filter(Boolean).join(" · ") || "\u00a0");
  if (l.ghi_chu) phu.title = l.ghi_chu;
  const nut = QT.el("div", "lop-the-nut");
  const bMo = QT.btn(mo ? "✓ Đang mở" : "👥 Mở lớp", "btn sm" + (mo ? " alt" : ""), () => lopMoLop(l.ten), (mo ? "Đóng" : "Xem học sinh") + " lớp " + l.ten);
  bMo.setAttribute("aria-pressed", mo ? "true" : "false");
  nut.append(bMo, QT.btn("➕ Thêm học sinh", "btn alt sm", () => lopThemHS(l.ten), "Thêm học sinh chưa có lớp vào lớp " + l.ten));
  a.append(dau, so, phu, nut); return a;
}
function lopTheKhach(n) {
  const mo = lopMo === LOP_KHACH, a = QT.el("article", "lop-the khach" + (mo ? " mo" : "")); a.dataset.lop = LOP_KHACH;
  const dau = QT.el("div", "lop-the-dau"); dau.appendChild(QT.el("h3", "lop-the-ten", "🎒 Chưa có lớp"));
  const so = QT.el("div", "lop-the-so"); so.append(QT.el("b", "", String(n)), QT.el("span", "", " em"));
  const nut = QT.el("div", "lop-the-nut"), b = QT.btn(mo ? "✓ Đang mở" : "Xem và xếp lớp", "btn sm" + (mo ? "" : " alt"), () => lopMoLop(LOP_KHACH), "Xem các em chưa có lớp và xếp vào lớp");
  b.setAttribute("aria-pressed", mo ? "true" : "false"); nut.appendChild(b);
  a.append(dau, so, QT.el("p", "lop-the-phu", "Khách vãn lai, điểm chưa vào Sổ điểm"), nut); return a;
}
function lopTheRong() {
  const a = QT.el("article", "lop-the rong"); a.append(QT.el("h3", "lop-the-ten", "Chưa có lớp nào"), QT.el("p", "lop-the-phu", "Bấm “➕ Tạo lớp mới”, gõ tên lớp (ví dụ 10A1) là xong. Sau đó thêm học sinh vào lớp."));
  const n = QT.el("div", "lop-the-nut"); n.appendChild(QT.btn("➕ Tạo lớp mới", "btn sm", () => lopMoTao())); a.appendChild(n); return a;
}
// Gõ vài chữ: mỗi từ gõ phải là ĐẦU của một từ trong tên hoặc tên đăng nhập (gõ "an" ra An, không ra Trần). 23/12/2026
function lopKhopDau(q, chu) { const tu = QT.D.boDau(chu).split(/[\s.@_\-\/,]+/).filter(Boolean); return QT.D.boDau(q).split(/\s+/).filter(Boolean).every((w) => tu.some((t) => t.startsWith(w))); }
// Kết quả tìm học sinh ở lưới lớp: mỗi em một nút, bấm là mở lớp của em với ô tìm điền sẵn tên (23/12/2026)
function lopKqHs(ds, q) {
  const box = QT.el("div", "lop-kq-hs"); box.setAttribute("role", "region"); box.setAttribute("aria-label", "Học sinh khớp “" + q + "”");
  box.appendChild(QT.el("p", "lop-kq-t", "👤 " + ds.length + " học sinh khớp “" + q + "”" + (ds.length > 30 ? ", đang hiện 30 em đầu" : "") + ". Bấm tên để mở lớp của em."));
  const l = QT.el("div", "lop-kq-ds");
  ds.slice().sort((a, b) => lopSo(tenRiengHS(a), tenRiengHS(b))).slice(0, 30).forEach((h) => { const b = QT.btn("", "lop-kq-em", () => lopMoLop(h.lop || LOP_KHACH, h.ho_ten || lopHienDN(h.email)), "Mở " + (h.lop ? "lớp " + h.lop : "nhóm chưa có lớp") + " và tìm em này");
    b.append(QT.el("b", "", h.ho_ten || "(chưa ghi tên)"), QT.el("span", "", (h.lop ? "Lớp " + h.lop : "Chưa có lớp") + " · " + lopHienDN(h.email))); l.appendChild(b); });
  box.appendChild(l); return box;
}
function lopMoLop(ten, timHs) {
  if (lopMo === ten && timHs == null) { lopMo = null; lopVeDs(); return; }
  lopMo = ten; lopTimHs = timHs || ""; lopVeDs();
  const h = QT.$("#lopCt"); if (h && !h.hidden) { try { h.scrollIntoView({ behavior: "smooth", block: "start" }); } catch {} const t = QT.$("#lopCtTen"); if (t) t.focus({ preventScroll: true }); }
}
// Khung chi tiết của lớp đang mở (hoặc của các em chưa có lớp)
/* đợt R 24/12: mã định danh của một em. Tài khoản tạo bằng mã: mã là tên đăng nhập. Tài khoản email cũ: mã gắn thêm (bảng ma_dinh_danh). */
function lopMaCua(h) { const e = String(h.email || ""), dn = lopHienDN(e); if (e.endsWith(LOP_DUOI) && /^\d{6,20}$/.test(dn)) return { ma: dn, ten_dn: true }; const m = lopMa.get(h.id); return m ? { ma: m, ten_dn: false } : null; }
const lopCachDN = (h) => (String(h.email || "").endsWith(LOP_DUOI) ? "tên đăng nhập " : "email ") + lopHienDN(h.email);
async function lopSuaMa(h) {
  if (!lopMaCo) return QT.toast("Máy chủ chưa có chức năng mã định danh. Thầy duyệt thẻ Supabase là dùng được.");
  const cu = lopMa.get(h.id) || "", ten = h.ho_ten || "em này";
  const box = QT.el("div"), w = QT.el("div", "field"), lb = QT.el("label", "", "Mã định danh"), i = QT.el("input", "inp");
  i.id = "lopMaIn"; lb.htmlFor = "lopMaIn"; i.inputMode = "numeric"; i.autocomplete = "off"; i.maxLength = 24; i.value = cu; i.placeholder = "Ví dụ: 079210012345";
  i.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); const b = [...document.querySelectorAll("#dlgBtns .btn")].pop(); if (b) b.click(); } });
  w.append(lb, i);
  box.append(QT.el("p", "", ten + " đang đăng nhập bằng " + lopCachDN(h) + ". Gắn mã định danh thì em đăng nhập được bằng mã hoặc bằng " + lopCachDN(h) + ", cùng một mật khẩu, giữ nguyên điểm và bài làm."), w);
  const nut = [{ t: "Thôi", v: 0, cls: "alt" }]; if (cu) nut.push({ t: "🗑 Xóa mã", v: 2, cls: "alt" });
  nut.push({ t: "Lưu", v: 1, check: () => { const s = i.value.replace(/\D/g, ""); if (s.length < 6 || s.length > 20) { QT.toast("Mã định danh phải có từ 6 đến 20 chữ số."); i.focus(); return false; } return true; } });
  setTimeout(() => i.focus(), 60);
  const v = await QT.dialog(cu ? "Sửa mã định danh · " + ten : "Thêm mã định danh · " + ten, box, nut);
  if (v === 1) {
    const r = await QT.sb.rpc("gan_ma_dinh_danh", { p_user: h.id, p_ma: i.value }); if (r.error) return QT.toast(QT.viErr(r.error));
    lopMa.set(h.id, r.data); QT.toast("Đã lưu mã định danh " + r.data + " cho " + ten + ". Em đăng nhập được bằng mã ngay."); lopVeCt();
  } else if (v === 2) {
    const ok = await QT.dialog("Xóa mã định danh?", "Xóa mã " + cu + " của " + ten + ". Em vẫn đăng nhập bằng " + lopCachDN(h) + " như trước, điểm và bài làm giữ nguyên.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa mã", v: 1, cls: "danger" }]);
    if (!ok) return; const r = await QT.sb.rpc("xoa_ma_dinh_danh", { p_user: h.id }); if (r.error) return QT.toast(QT.viErr(r.error));
    lopMa.delete(h.id); QT.toast("Đã xóa mã định danh của " + ten + "."); lopVeCt();
  }
}
/* nhập file: em đã có tài khoản (trùng họ tên và lớp) mà chưa đăng nhập được bằng mã thì hỏi gắn mã */
async function lopHoiGanMa(r) {
  if (!lopMaCo || !r.ganMa || !r.ganMa.length) return;
  const box = QT.el("div"), l = QT.el("div"); l.style.cssText = "max-height:46vh;overflow:auto;margin:8px 0;display:grid;gap:2px";
  box.appendChild(QT.el("p", "", r.ganMa.length + " em trong file đã có tài khoản trên web (trùng họ tên và lớp) nhưng chưa đăng nhập được bằng mã định danh. Gắn mã thì các em đăng nhập được bằng mã hoặc bằng email cũ, cùng mật khẩu, giữ nguyên điểm và bài làm."));
  const cbs = r.ganMa.map((g) => { const lb = QT.el("label"), c = QT.el("input"); c.type = "checkbox"; c.checked = !g.cu;
    lb.style.cssText = "display:flex;gap:8px;align-items:center;min-height:36px;cursor:pointer"; c.style.cssText = "width:18px;height:18px;flex:none;accent-color:var(--brand)";
    lb.append(c, QT.el("span", "", (g.h.ho_ten || "") + " · " + g.h.lop + " · " + g.ma + (g.cu ? " (đang có mã " + g.cu + ", tích nếu muốn đổi)" : ""))); l.appendChild(lb); return c; });
  const dem = QT.el("p", "hint"), capNhat = () => { dem.textContent = "Đã tích " + cbs.filter((c) => c.checked).length + "/" + cbs.length + " em."; };
  cbs.forEach((c) => c.addEventListener("change", capNhat)); capNhat();
  box.append(l, dem);
  if (r.ganMaBo) box.appendChild(QT.el("p", "hint", r.ganMaBo + " em trùng tên với hơn một tài khoản trong cùng lớp nên trang không tự gắn. Thầy cô gắn tay ở Lớp học → mở lớp → cột Mã định danh."));
  const v = await QT.dialog("Gắn mã định danh cho em đã có tài khoản", box, [{ t: "Để sau", v: 0, cls: "alt" }, { t: "Gắn mã cho các em đã tích", v: 1, check: () => { if (!cbs.some((c) => c.checked)) { QT.toast("Chưa tích em nào."); return false; } return true; } }], true);
  if (!v) return;
  const ds = r.ganMa.filter((_, i) => cbs[i].checked).map((g) => ({ user_id: g.h.id, ma: g.ma }));
  const q = await QT.sb.rpc("gan_ma_hang_loat", { p_ds: ds }); if (q.error) return QT.toast(QT.viErr(q.error));
  const kq = q.data || [], loi = kq.filter((x) => x.loi); kq.forEach((x) => { if (!x.loi && x.user_id) lopMa.set(x.user_id, x.ma); });
  const xong = kq.length - loi.length;
  if (loi.length) await QT.dialog("Đã gắn mã cho " + xong + " em, " + loi.length + " em chưa gắn được", lopHop(...loi.map((x) => { const g = r.ganMa.find((y) => y.h.id === x.user_id); return (g ? g.h.ho_ten + " · " + g.h.lop + " · " : "") + x.ma + ": " + x.loi; })), [{ t: "Đã hiểu", v: 1 }]);
  else QT.toast("Đã gắn mã định danh cho " + xong + " em. Các em đăng nhập được bằng mã ngay.");
  if (lopMo) lopVeCt();
}
function lopVeCt() {
  const host = QT.$("#lopCt"); if (!host) return; host.innerHTML = "";
  if (!lopMo) { host.hidden = true; return; }
  const khach = lopMo === LOP_KHACH, l = khach ? null : lopDs.find((x) => x.ten === lopMo); if (!khach && !l) { host.hidden = true; return; }
  host.hidden = false;
  const hs = lopHs.filter((h) => (khach ? !h.lop : h.lop === lopMo)).sort((a, b) => lopSo(tenRiengHS(a), tenRiengHS(b)));
  const ttL = lopTT.get(lopMo); if (ttL === undefined) { lopTT.set(lopMo, null); const mo = lopMo; lopTaiTT(mo).then(() => { if (lopMo === mo) lopVeCt(); }); }
  const ttM = ttL || new Map(), cotTT = [...new Set([...ttM.values()].flatMap((x) => Object.keys(x.du_lieu || {})))].slice(0, 14);
  const coNs = [...ttM.values()].some((x) => x.ngay_sinh), coGt = [...ttM.values()].some((x) => x.gioi_tinh);
  const chon = lopCtChon.get(lopMo) || new Set(); [...chon].forEach((id) => { if (!hs.some((h) => h.id === id)) chon.delete(id); }); lopCtChon.set(lopMo, chon);
  const hd = QT.el("div", "fm-hd"); { const ic = QT.el("span", "fm-ic", khach ? "🎒" : "👥"); ic.setAttribute("aria-hidden", "true"); hd.appendChild(ic); }
  const tt = QT.el("div", "lop-ct-tt"), h2 = QT.el("h2", "", khach ? "Khách vãng lai (chưa có lớp)" : "Lớp " + l.ten); h2.id = "lopCtTen"; h2.tabIndex = -1;
  tt.append(h2, QT.el("small", "", hs.length + " em" + (khach ? " · tự đăng ký trên trang, không thuộc lớp nào, điểm không vào Sổ điểm" : lopKN(l) ? " · " + lopKN(l) : ""))); hd.appendChild(tt);
  hd.appendChild(QT.btn("✕", "fm-x", () => { lopMo = null; lopVeDs(); const k = khach ? LOP_KHACH : l.ten, th = [...document.querySelectorAll("#lopLuoi .lop-the")].find((x) => x.dataset.lop === k), t = th && th.querySelector(".lop-the-nut .btn"); if (t) t.focus(); }, "Đóng khung " + (khach ? "học sinh chưa có lớp" : "lớp " + l.ten)));
  host.appendChild(hd);
  const than = QT.el("div", "fm-than"); host.appendChild(than);
  if (l && l.ghi_chu) than.appendChild(QT.el("p", "hint", "Ghi chú: " + l.ghi_chu));
  const cong = QT.el("div", "lop-ct-cong");
  const tim = QT.el("input", "inp"); tim.type = "search"; tim.id = "lopCtTim"; tim.value = lopTimHs; tim.placeholder = khach ? "Tìm tên em chưa có lớp" : "Tìm tên học sinh trong lớp"; tim.setAttribute("aria-label", tim.placeholder);
  cong.appendChild(tim);
  if (!khach) cong.append(QT.btn("➕ Thêm học sinh", "btn sm", () => lopThemHS(l.ten), "Thêm học sinh chưa có lớp vào lớp " + l.ten),
    QT.btn("✎ Sửa lớp", "btn alt sm", () => lopDoiTen(l), "Sửa tên, khối, năm học, ghi chú của lớp " + l.ten), QT.btn("🗑 Xóa lớp", "btn danger sm", () => lopXoa(l, hs.length), "Xóa lớp " + l.ten));
  than.appendChild(cong);
  if (!hs.length) {
    const p = QT.el("div", "lop-ct-rong");
    if (khach) p.appendChild(QT.el("p", "", lopHs.length ? "Em nào cũng đã có lớp." : "Chưa có tài khoản học sinh nào. Bấm “➕ Thêm học sinh mới” ở khung Các lớp để tạo tài khoản."));
    else { p.appendChild(QT.el("p", "", "Lớp chưa có học sinh nào.")); p.appendChild(QT.btn("➕ Thêm học sinh vào lớp", "btn", () => lopThemHS(l.ten))); }
    than.appendChild(p); return;
  }
  const w = QT.el("div", "tblwrap lop-ct-bang"), t = QT.el("table"), th = QT.el("thead"), hr = QT.el("tr"), tbd = QT.el("tbody");
  const c0 = QT.el("th", "ck"), het = QT.el("input"); het.type = "checkbox"; het.setAttribute("aria-label", "Chọn tất cả em đang hiện"); c0.appendChild(het);
  hr.append(c0, QT.el("th", "num", "STT"), QT.el("th", "", "Họ và tên"), QT.el("th", "", "Tên đăng nhập"), QT.el("th", "", "Mã định danh"));
  if (coNs) hr.appendChild(QT.el("th", "", "Ngày sinh")); if (coGt) hr.appendChild(QT.el("th", "", "Giới tính")); cotTT.forEach((c) => hr.appendChild(QT.el("th", "", c))); th.appendChild(hr); t.append(th, tbd); w.appendChild(t);
  const dong = hs.map((h, i) => {
    const tr = QT.el("tr", chon.has(h.id) ? "chon" : ""), ck = QT.el("td", "ck"), cb = QT.el("input"); cb.type = "checkbox"; cb.checked = chon.has(h.id);
    cb.setAttribute("aria-label", "Chọn " + (h.ho_ten || lopHienDN(h.email)));
    cb.addEventListener("change", () => { cb.checked ? chon.add(h.id) : chon.delete(h.id); tr.classList.toggle("chon", cb.checked); veHet(); veNut(); });
    ck.appendChild(cb); const ten = QT.el("td", "fm-ten", h.ho_ten || "(chưa ghi tên)"); ten.dataset.ol = h.id;
    if (h.phai_doi_mk) { ten.append(" "); ten.appendChild(QT.el("span", "pill o", "Chờ đổi mật khẩu")); }
    const ma = lopMaCua(h), mc = QT.el("td", "lop-ma"); mc.style.whiteSpace = "nowrap";
    if (ma && ma.ten_dn) mc.appendChild(QT.el("span", "hint", "là tên đăng nhập"));
    else { if (ma) { const so = QT.el("span", "", ma.ma + " "); so.style.fontVariantNumeric = "tabular-nums"; mc.appendChild(so); }
      mc.appendChild(QT.btn(ma ? "✎ Sửa" : "➕ Thêm mã", "btn alt sm", () => lopSuaMa(h), (ma ? "Sửa hoặc xóa mã định danh của " : "Thêm mã định danh cho ") + (h.ho_ten || lopHienDN(h.email)))); }
    tr.append(ck, QT.el("td", "num", String(i + 1)), ten, QT.el("td", "hint", lopHienDN(h.email)), mc);
    const x = ttM.get(h.id) || {}; if (coNs) tr.appendChild(QT.el("td", "", x.ngay_sinh ? String(x.ngay_sinh).slice(0, 10).split("-").reverse().join("/") : ""));
    if (coGt) tr.appendChild(QT.el("td", "", x.gioi_tinh === "nam" ? "Nam" : x.gioi_tinh === "nu" ? "Nữ" : "")); cotTT.forEach((c) => tr.appendChild(QT.el("td", "", (x.du_lieu || {})[c] || ""))); tbd.appendChild(tr);
    return { h, tr, cb, k: QT.D.boDau((h.ho_ten || "") + " " + lopHienDN(h.email) + " " + (ma ? ma.ma : "")) };
  });
  const hien = () => dong.filter((x) => !x.tr.hidden);
  const veHet = () => { const v = hien(); het.disabled = !v.length; het.checked = v.length > 0 && v.every((x) => chon.has(x.h.id)); het.indeterminate = !het.checked && v.some((x) => chon.has(x.h.id)); };
  const loc = () => { lopTimHs = tim.value; const q = QT.D.boDau(tim.value.trim()); dong.forEach((x) => (x.tr.hidden = !!q && !x.k.includes(q))); khop.hidden = !q || hien().length > 0; veHet(); };
  const khop = QT.el("p", "hint", "Không có em nào khớp."); khop.hidden = true;
  het.addEventListener("change", () => { hien().forEach((x) => { het.checked ? chon.add(x.h.id) : chon.delete(x.h.id); x.cb.checked = het.checked; x.tr.classList.toggle("chon", het.checked); }); veHet(); veNut(); });
  tim.addEventListener("input", loc);
  than.append(w, khop); if (lopTimHs) loc();
  // thanh thao tác: hiện số em đã chọn và việc làm được
  const thao = QT.el("div", "lop-ct-thao"), dem = QT.el("span", "lop-ct-dem");
  const sel = QT.el("select", "inp"); sel.setAttribute("aria-label", khach ? "Lớp để đưa các em đã chọn vào" : "Lớp để chuyển các em đã chọn sang");
  sel.appendChild(new Option(khach ? "Đưa vào lớp..." : "Chuyển sang lớp...", "")); lopDs.filter((x) => khach || x.ten !== l.ten).forEach((x) => sel.appendChild(new Option("Lớp " + x.ten, x.ten)));
  const bBo = khach ? null : QT.btn("➖ Bỏ khỏi lớp", "btn alt sm", () => lopXep(null, [...chon], l.ten));
  const bDi = QT.btn(khach ? "🏫 Đưa vào lớp" : "↪ Chuyển lớp", "btn sm", () => { if (!sel.value) { QT.toast(khach ? "Chưa chọn lớp để đưa các em vào." : "Chưa chọn lớp để chuyển các em sang."); sel.focus(); return; } lopXep(sel.value, [...chon], khach ? null : l.ten); });
  var veNut = () => { const k = chon.size; thao.classList.toggle("co", k > 0); if (bBo) { bBo.disabled = !k; bBo.textContent = "➖ Bỏ khỏi lớp" + (k ? " (" + k + ")" : ""); }
    sel.disabled = !k || sel.options.length < 2; bDi.disabled = !k || !sel.value;
    dem.textContent = k ? "Đã chọn " + k + " em" : khach ? "Tích ô vuông để chọn các em, rồi chọn lớp để đưa vào." : "Tích ô vuông để chọn em cần bỏ khỏi lớp hoặc chuyển lớp."; };
  sel.addEventListener("change", veNut);
  thao.append(dem); if (bBo) thao.appendChild(bBo); thao.append(sel, bDi); than.appendChild(thao);
  if (lopTimHs) loc(); else veHet(); veNut();
}
// Hộp “Thêm học sinh vào lớp”: ô tìm + chọn nhiều em chưa có lớp
async function lopThemHS(ten) {
  if (!lopHs.length && !lopHsLoi) await lopTaiHs();
  const ds = lopHs.filter((h) => !h.lop).sort((a, b) => lopSo(tenRiengHS(a), tenRiengHS(b)));
  if (!ds.length) { await QT.dialog("Thêm học sinh vào lớp " + ten, lopHop("Không còn em nào chưa có lớp.", "Tạo tài khoản mới: bấm “➕ Thêm học sinh mới” ở khung Các lớp. Muốn đưa em từ lớp khác sang: mở lớp đó, tích em, chọn “Chuyển sang lớp”."), [{ t: "Đã hiểu", v: 0 }]); return; }
  const chon = new Set(), box = QT.el("div", "lop-them-hs");
  const tim = QT.el("input", "inp"); tim.type = "search"; tim.placeholder = "Gõ vài chữ của tên hoặc tên đăng nhập"; tim.setAttribute("aria-label", "Tìm học sinh chưa có lớp");
  const cong = QT.el("div", "lop-them-cong"), hl = QT.el("label", "lop-them-het"), het = QT.el("input"); het.type = "checkbox"; hl.append(het, " Chọn tất cả em đang hiện");
  const dem = QT.el("span", "hint"); cong.append(hl, dem);
  const list = QT.el("div", "lop-them-ds"); list.setAttribute("role", "group"); list.setAttribute("aria-label", "Học sinh chưa có lớp");
  const dong = ds.map((h) => { const lb = QT.el("label", "lop-them-dong"), cb = QT.el("input"); cb.type = "checkbox";
    lb.append(cb, QT.el("b", "", h.ho_ten || "(chưa ghi tên)"), QT.el("small", "", lopHienDN(h.email))); list.appendChild(lb);
    cb.addEventListener("change", () => { cb.checked ? chon.add(h.id) : chon.delete(h.id); lb.classList.toggle("chon", cb.checked); ve(); });
    return { h, lb, cb, k: QT.D.boDau((h.ho_ten || "") + " " + lopHienDN(h.email)) }; });
  const khop = QT.el("p", "hint", "Không có em nào khớp."); khop.hidden = true;
  box.append(QT.el("p", "", ds.length + " em chưa có lớp. Tích các em cần thêm vào lớp " + ten + ", chọn được nhiều em một lúc."), tim, cong, list, khop);
  const hien = () => dong.filter((x) => !x.lb.hidden);
  let bt = null;
  const ve = () => { const v = hien(); het.checked = v.length > 0 && v.every((x) => chon.has(x.h.id)); het.indeterminate = !het.checked && v.some((x) => chon.has(x.h.id)); het.disabled = !v.length;
    dem.textContent = chon.size ? "Đã chọn " + chon.size + " em" : "Chưa chọn em nào"; if (bt) bt.textContent = chon.size ? "Thêm " + chon.size + " em vào lớp " + ten : "Thêm vào lớp " + ten; };
  tim.addEventListener("input", () => { const q = QT.D.boDau(tim.value.trim()); dong.forEach((x) => (x.lb.hidden = !!q && !x.k.includes(q))); khop.hidden = !q || hien().length > 0; ve(); });
  het.addEventListener("change", () => { hien().forEach((x) => { x.cb.checked = het.checked; het.checked ? chon.add(x.h.id) : chon.delete(x.h.id); x.lb.classList.toggle("chon", het.checked); }); ve(); });
  const p = QT.dialog("Thêm học sinh vào lớp " + ten, box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thêm vào lớp " + ten, v: 1, check: () => { if (!chon.size) { QT.toast("Chưa chọn em nào. Tích ô vuông cạnh tên em cần thêm."); return false; } return true; } }], true);
  bt = QT.$("#dlgBtns")?.lastChild || null; ve(); setTimeout(() => tim.focus(), 60);
  if (await p) await lopXep(ten, [...chon]);
}
// Hộp “Tạo lớp mới” theo mẫu form
async function lopMoTao() {
  const f = QT.el("div", "fm-luoi lop-tao");
  const o = (nhan, inp, bb) => { const w = QT.el("div", "fm-o"), lb = QT.el("label", "", nhan); if (bb) lb.appendChild(QT.el("i", "fm-bb", " *")); inp.id = "lopTao" + nhan.replace(/\W/g, "").slice(0, 6) + Math.random().toString(36).slice(2, 6); lb.htmlFor = inp.id; w.append(lb, inp); return w; };
  const ten = QT.el("input", "inp"); ten.maxLength = 30; ten.placeholder = "Ví dụ: 10A1"; ten.autocomplete = "off";
  const khoi = QT.el("select", "inp"); khoi.appendChild(new Option("Tự nhận theo tên lớp", "")); ["6", "7", "8", "9", "10", "11", "12"].forEach((k) => khoi.appendChild(new Option("Khối " + k, k))); khoi.appendChild(new Option("Khác", "khac"));
  const nam = QT.el("input", "inp"); nam.maxLength = 20; nam.value = lopNamHoc(); nam.placeholder = "Ví dụ: 2026-2027";
  const gc = QT.el("input", "inp"); gc.maxLength = 200; gc.placeholder = "Không bắt buộc, ví dụ: lớp chuyên Tin";
  const oGc = o("Ghi chú", gc); oGc.classList.add("fm-rong");
  f.append(o("Tên lớp", ten, true), o("Khối", khoi), o("Năm học", nam), oGc);
  const box = QT.el("div"); box.append(f, QT.el("p", "hint", "Chỉ cần tên lớp. Tạo xong, thầy cô thêm học sinh vào lớp."));
  let tay = false; khoi.addEventListener("change", () => (tay = !!khoi.value)); ten.addEventListener("input", () => { if (!tay) khoi.value = lopKhoiTu(lopChuanTen(ten.value)) || ""; });
  let moi = "";
  const p = QT.dialog("Tạo lớp mới", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "➕ Tạo lớp", v: 1, check: async () => {
    const t = lopChuanTen(ten.value); if (!t) { QT.toast("Chưa có tên lớp."); ten.focus(); return false; }
    if (lopDs.some((l) => l.ten === t)) { QT.toast("Lớp " + t + " đã có rồi."); return false; }
    const { error } = await QT.sb.from("lop_hoc").insert({ ten: t, khoi: khoi.value || lopKhoiTu(t), nam_hoc: nam.value.trim() || null, ghi_chu: gc.value.trim() || null });
    if (error) { QT.toast(/duplicate|unique/i.test(error.message) ? "Lớp " + t + " đã có rồi." : lopChuaCo(error) ? "Máy chủ chưa có bảng Lớp học. Thầy duyệt thẻ Supabase là dùng được." : /check|length/i.test(error.message) ? "Tên lớp từ 1 đến 30 ký tự." : QT.viErr(error)); return false; }
    moi = t; return true; } }]);
  setTimeout(() => ten.focus(), 60);
  if (!(await p) || !moi) return;
  lopMo = moi; lopTimHs = ""; await lopMoTab();
  QT.toast("Đã tạo lớp " + moi + ". Lớp đã mở bên dưới, thầy cô bấm “➕ Thêm học sinh” để xếp các em vào lớp.");
}
async function lopDoiTen(l) {
  /* Đợt M (thầy Phong 23/12 "tất cả các tính năng đều có đáp ứng thêm xóa sửa"): sửa đủ tên, khối, năm học, ghi chú */
  const f = QT.el("div", "fm-luoi lop-tao");
  const o = (nhan, inp, bb) => { const w = QT.el("div", "fm-o"), lb = QT.el("label", "", nhan); if (bb) lb.appendChild(QT.el("i", "fm-bb", " *")); inp.id = "lopSua" + nhan.replace(/\W/g, "").slice(0, 6); lb.htmlFor = inp.id; w.append(lb, inp); return w; };
  const i = QT.el("input", "inp"); i.maxLength = 30; i.value = l.ten; i.autocomplete = "off";
  const khoi = QT.el("select", "inp"); khoi.appendChild(new Option("Tự nhận theo tên lớp", "")); ["6", "7", "8", "9", "10", "11", "12"].forEach((k) => khoi.appendChild(new Option("Khối " + k, k))); khoi.appendChild(new Option("Khác", "khac")); khoi.value = l.khoi || "";
  const nam = QT.el("input", "inp"); nam.maxLength = 20; nam.value = l.nam_hoc || ""; nam.placeholder = "Ví dụ: 2026-2027";
  const gc = QT.el("input", "inp"); gc.maxLength = 200; gc.value = l.ghi_chu || ""; gc.placeholder = "Không bắt buộc";
  const oGc = o("Ghi chú", gc); oGc.classList.add("fm-rong");
  f.append(o("Tên lớp", i, true), o("Khối", khoi), o("Năm học", nam), oGc);
  const box = QT.el("div"); box.append(f, QT.el("small", "", "Đổi tên thì tên lớp trong tài khoản học sinh, danh sách lớp và sổ điểm đổi theo."));
  const ok = await QT.dialog("✎ Sửa lớp " + l.ten, box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "💾 Lưu", v: 1, check: () => { const m = lopChuanTen(i.value);
    if (!m) { QT.toast("Chưa có tên lớp."); return false; } if (m !== l.ten && lopDs.some((x) => x.ten === m)) { QT.toast("Lớp " + m + " đã có rồi."); return false; } return true; } }]);
  if (!ok) return;
  const moi = lopChuanTen(i.value);
  if (moi !== l.ten) {
    const { error } = await QT.sb.rpc("doi_ten_lop", { p_cu: l.ten, p_moi: moi });
    if (error) return QT.toast(lopChuaCo(error) ? "Máy chủ chưa có chức năng đổi tên lớp. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(error));
    if (lopMo === l.ten) lopMo = moi;
  }
  const kh = khoi.value || lopKhoiTu(moi) || null, nh = nam.value.trim() || null, g = gc.value.trim() || null;
  if (kh !== (l.khoi || null) || nh !== (l.nam_hoc || null) || g !== (l.ghi_chu || null)) {
    const { error } = await QT.sb.from("lop_hoc").update({ khoi: kh, nam_hoc: nh, ghi_chu: g }).eq("ten", moi);
    if (error) { QT.toast(QT.viErr(error)); return lopMoTab(); }
  }
  QT.toast("Đã lưu lớp " + moi + "."); lopMoTab();
}
async function lopXoa(l, n) {
  const f = QT.el("div"); f.appendChild(QT.el("p", "", "Chỉ xóa tên lớp " + l.ten + "." + (n ? " " + n + " học sinh trong lớp sẽ thành “chưa có lớp” (khách vãn lai)." : "")));
  f.appendChild(QT.el("p", "hint", "Không xóa tài khoản, không xóa bài làm và điểm của học sinh. Thầy cô có thể xếp các em vào lớp khác sau."));
  if (!(await QT.dialog("Xóa lớp " + l.ten + "?", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa lớp", v: 1, cls: "danger" }]))) return;
  const { error } = await QT.sb.rpc("xoa_lop", { p_ten: l.ten });
  if (error) return QT.toast(lopChuaCo(error) ? "Máy chủ chưa có chức năng xóa lớp. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(error));
  if (lopMo === l.ten) lopMo = null; QT.toast("Đã xóa lớp " + l.ten + (n ? ". " + n + " em đã thành chưa có lớp." : ".")); lopMoTab();
}
const lopHop = (...ds) => { const d = QT.el("div"); ds.forEach((t) => d.appendChild(QT.el("p", "", t))); return d; };
// Xếp các em vào lớp (lop), bỏ khỏi lớp (lop = null) hoặc chuyển lớp (tuLop = lớp cũ)
async function lopXep(lop, chiIds, tuLop) {
  const nguon = new Set(chiIds || []), rs = lopHs.filter((h) => nguon.has(h.id)); if (!rs.length) return;
  const ds = rs.slice(0, 6).map((h) => h.ho_ten || lopHienDN(h.email)).join(", ") + (rs.length > 6 ? " và " + (rs.length - 6) + " em nữa" : "");
  if (!lop) { const coLop = rs.filter((h) => h.lop); if (!coLop.length) return;
    if (!(await QT.dialog("Bỏ " + coLop.length + " em khỏi lớp" + (tuLop ? " " + tuLop : "") + "?", lopHop(ds + ".", coLop.length + " em về thẻ “Chưa có lớp” (khách vãn lai): vẫn đăng nhập, làm bài, xem điểm, nhưng điểm không vào Sổ điểm. Không xóa tài khoản, bài làm và điểm cũ vẫn giữ."), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Bỏ khỏi lớp", v: 1, cls: "danger" }]))) return; }
  else if (tuLop && !(await QT.dialog("Chuyển " + rs.length + " em sang lớp " + lop + "?", lopHop(ds + ".", "Các em rời lớp " + tuLop + " và vào lớp " + lop + ". Bài sau sẽ vào Sổ điểm lớp " + lop + "; điểm cũ vẫn giữ."), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Chuyển lớp", v: 1 }]))) return;
  const ids = (lop ? rs : rs.filter((h) => h.lop)).map((h) => h.id); let n = 0;
  for (let i = 0; i < ids.length; i += 500) { const { data, error } = await QT.sb.rpc("xep_lop", { p_ids: ids.slice(i, i + 500), p_lop: lop || null });
    if (error) { QT.toast(lopChuaCo(error) ? "Máy chủ chưa có chức năng xếp lớp. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(error)); break; } n += Number(data ?? ids.slice(i, i + 500).length) || 0; }
  if (n) { ids.forEach((id) => lopCtChon.forEach((s) => s.delete(id)));
    QT.toast(!lop ? "Đã bỏ " + n + " em khỏi lớp" + (tuLop ? " " + tuLop : "") + ". Các em đã về thẻ “Chưa có lớp”, tài khoản vẫn giữ."
      : tuLop ? "Đã chuyển " + n + " em từ lớp " + tuLop + " sang lớp " + lop + "."
      : "Đã đưa " + n + " em vào lớp " + lop + ": " + ds + ". Điểm của các em sẽ vào Sổ điểm lớp " + lop + ".");
    if (lop && !tuLop) { lopMo = lop; lopTimHs = ""; } }
  await lopMoTab();
}

/* ---------- Thêm người dùng (dùng ở Tài khoản học sinh và Người dùng) ---------- */
// tên đăng nhập tự tạo: tên + chữ đầu họ đệm + lớp, vd "Nguyễn Văn An", 10A1 -> annv10a1
function lopTaoTenDN(hoTen, lop, daDung) {
  const t = QT.D.boDau(hoTen || "").replace(/đ/g, "d").replace(/[^a-z\s]/g, " ").trim().split(/\s+/).filter(Boolean); if (!t.length) return "";
  let g = (t.pop() + t.map((x) => x[0]).join("") + QT.D.boDau(lop || "").replace(/[^a-z0-9]/g, "")).slice(0, 26); if (g.length < 3) g = (g + "hs1").slice(0, 26);
  let k = g, i = 2; while (daDung && daDung.has(k)) k = g + i++; if (daDung) daDung.add(k); return k;
}
// kiểm tra một dòng, trả về { dong gửi máy chủ, loi }
function lopKiemDong(r, laQTr) {
  const ho_ten = String(r.ho_ten || "").trim().replace(/\s+/g, " ").slice(0, 120), dn = lopChuanMa(r.dang_nhap), vai = r.vai_tro === "giao_vien" && laQTr ? "giao_vien" : "hoc_sinh";
  const lop = vai === "hoc_sinh" ? lopChuanTen(r.lop) : ""; const o = { ho_ten, vai_tro: vai };
  if (!ho_ten) return { o, loi: "chưa có họ tên" };
  if (r.trong_truong && !/^\d{6,20}$/.test(dn)) return { o, loi: "mã định danh chỉ gồm số (6 đến 20 chữ số)" };
  if (dn.includes("@")) { if (!QT.EMAIL_RE.test(dn)) return { o, loi: "email chưa đúng dạng" }; o.email = dn.toLowerCase(); }
  else { const t = dn.toLowerCase(); if (!/^[a-z0-9._-]{3,30}$/.test(t)) return { o, loi: "tên đăng nhập chỉ gồm chữ không dấu, số, dấu . _ - (3 đến 30 ký tự)" }; o.ten_dn = t; }
  if (lop) { if (!lopDs.some((l) => l.ten === lop)) o._lopMoi = true; o.lop = lop; }
  if (r.mat_khau && r.mat_khau !== LOP_MK) o.mat_khau = r.mat_khau;
  return { o, loi: "" };
}
/* đợt U 24/12: lỗi "chua_dang_nhap" (Phong 16:50) là phiên đăng nhập trên máy này đã bị xóa (ví dụ đăng xuất ở máy khác).
   Kiểm phiên trước khi gửi; hết phiên thì đăng xuất máy này để trang hiện ô đăng nhập lại. */
const LOP_HET_PHIEN = "Phiên đăng nhập của thầy cô trên máy này đã hết (thường do vừa đăng xuất ở máy khác). Thầy cô đăng nhập lại rồi bấm Tạo tài khoản lần nữa, danh sách vẫn giữ trong ô.";
async function lopKiemPhien() {
  let ok = false; try { const r = await QT.sb.auth.getUser(); ok = !r.error && !!(r.data && r.data.user); } catch (e) { ok = true; /* mất mạng: để lỗi mạng báo sau */ }
  if (!ok) { const er = new Error(LOP_HET_PHIEN); er.hetPhien = true; setTimeout(() => { try { QT.sb.auth.signOut({ scope: "local" }); } catch (e) {} }, 4000); throw er; }
}
async function lopGoiTao(ds) { // gọi Edge Function theo từng lượt 200 dòng
  const ket = []; await lopKiemPhien();
  for (let i = 0; i < ds.length; i += 200) {
    const phan = ds.slice(i, i + 200).map(({ _lopMoi, ...x }) => x);
    let r; try { r = await QT.sb.functions.invoke("nguoi-dung", { body: { hanh_dong: "tao", ds: phan } }); } catch (e) { r = { error: e }; }
    if (r.error) { const e = r.error, st = e.context && e.context.status; let loi = "";
      if (st && st !== 404 && e.context.json) { try { const j = await e.context.clone().json(); loi = j && (j.loi || j.error || j.message) || ""; } catch {} }
      if (st === 401 || loi === "chua_dang_nhap") { const er = new Error(LOP_HET_PHIEN); er.hetPhien = true; er.ket = ket; throw er; }
      if (!loi || st === 404) { const er = new Error(i ? "Đã tạo " + ket.filter((k) => k.ok).length + " tài khoản đầu. " + LOP_CHUA_HAM : LOP_CHUA_HAM); er.ket = ket; er.chuaCo = !i; throw er; }
      phan.forEach((_, k) => ket.push({ i: i + k, ok: false, loi })); continue; }
    const kq = (r.data && r.data.ket_qua) || [];
    phan.forEach((_, k) => { const x = kq.find((y) => y.i === k) || kq[k] || { ok: false, loi: "máy chủ không trả kết quả" }; ket.push({ ...x, i: i + k }); });
  }
  return ket;
}
function lopViLoi(t) { t = String(t || "");
  if (/already|registered|exists|đã có|da_co|duplicate/i.test(t)) return "tài khoản (email hoặc tên đăng nhập) này đã có";
  if (/lop|class/i.test(t) && /khong|không|not/i.test(t)) return "lớp chưa có trong mục Lớp học";
  if (/permission|quyen|quyền|forbidden/i.test(t)) return "không có quyền tạo tài khoản này";
  return t || "chưa tạo được"; }
// dựng khung "Thêm người dùng" (mẫu form .fm) trong host; o = { quanTri: bool, sau: fn sau khi tạo xong }
function lopKhungThem(host, o) {
  host.innerHTML = ""; const qtr = !!o.quanTri;
  const fm = QT.el("div", "fm lop-them"); host.appendChild(fm);
  const hd = QT.el("div", "fm-hd"); hd.innerHTML = '<span class="fm-ic" aria-hidden="true">🧑‍🎓</span>';
  hd.appendChild(QT.el("h2", "", qtr ? "Thêm người dùng" : "Thêm tài khoản học sinh"));
  const x = QT.btn("✕", "fm-x", () => lopDongThem(host), "Đóng khung thêm người dùng"); hd.appendChild(x); fm.appendChild(hd);
  const than = QT.el("div", "fm-than"); fm.appendChild(than);
  const seg = QT.el("div", "fm-seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Cách thêm");
  const b1 = QT.btn(qtr ? "Thêm một người" : "Thêm một em", "", () => kieu(1)), b2 = QT.btn("Thêm nhiều (dán hoặc Excel)", "", () => kieu(2)); seg.append(b1, b2); than.appendChild(seg);
  const kq = QT.el("div", "fm-kq"); fm.appendChild(kq);
  const oLop = (id, nhan, coKhach) => { const s = QT.el("select", "inp"); s.id = id; if (coKhach) s.appendChild(new Option("Chưa có lớp (khách vãn lai)", ""));
    lopDs.forEach((l) => s.appendChild(new Option("Lớp " + l.ten, l.ten))); const w = QT.el("div", "fm-o"), lb = QT.el("label", "", nhan); lb.htmlFor = id; w.append(lb, s); return [w, s]; };
  const oNhapFm = (id, nhan, ph, giaTri) => { const w = QT.el("div", "fm-o"), lb = QT.el("label", "", nhan), i = QT.el("input", "inp"); i.id = id; lb.htmlFor = id; if (ph) i.placeholder = ph; if (giaTri != null) i.value = giaTri; w.append(lb, i); return [w, i]; };
  /* --- một người --- */
  const mot = QT.el("form", ""); mot.noValidate = true; mot.autocomplete = "off";
  const g1 = QT.el("div", "fm-luoi");
  const [wT, iT] = oNhapFm("lopThTen", "Họ và tên *", "Ví dụ: Nguyễn Văn An"); iT.maxLength = 120;
  const wK = QT.el("div", "fm-o"), lK = QT.el("label", "", "Học sinh"), sK = QT.el("select", "inp"); sK.id = "lopThKieu"; lK.htmlFor = "lopThKieu";
  sK.append(new Option("🏫 Trong trường: đăng nhập bằng mã định danh", "trong"), new Option("🌐 Ngoài trường: đăng nhập bằng tên", "ngoai")); wK.append(lK, sK);
  const [wD, iD] = oNhapFm("lopThDn", "Mã định danh *", "Ví dụ: 079210012345"); iD.maxLength = 80; iD.autocapitalize = "none"; iD.spellcheck = false;
  const gD = QT.el("small", "", "Mã định danh của học sinh (chỉ gồm số). Em đăng nhập bằng mã này."); wD.appendChild(gD);
  const doiKieu = () => { const tr = sK.value === "trong" && sV.value === "hoc_sinh"; wD.querySelector("label").textContent = tr ? "Mã định danh *" : "Tên đăng nhập hoặc email";
    iD.placeholder = tr ? "Ví dụ: 079210012345" : "Để trống: trang tự tạo từ họ tên, vd annv"; iD.inputMode = tr ? "numeric" : "text";
    gD.textContent = tr ? "Mã định danh của học sinh (chỉ gồm số). Em đăng nhập bằng mã này." : "Học sinh ngoài trường đăng nhập bằng tên đăng nhập này."; wK.hidden = sV.value !== "hoc_sinh"; };
  const wV = QT.el("div", "fm-o"), lV = QT.el("label", "", "Vai trò"), sV = QT.el("select", "inp"); sV.id = "lopThVai"; lV.htmlFor = "lopThVai"; sV.appendChild(new Option("🎒 Học sinh", "hoc_sinh"));
  if (qtr) sV.appendChild(new Option("👩‍🏫 Giáo viên", "giao_vien")); wV.append(lV, sV); if (!qtr) { sV.disabled = true; wV.appendChild(QT.el("small", "", "Giáo viên chỉ thêm được tài khoản học sinh.")); }
  const [wL, sL] = oLop("lopThLop", "Lớp", true);
  const [wM, iM] = oNhapFm("lopThMk", "Mật khẩu đầu", "", LOP_MK); iM.maxLength = 72; iM.autocomplete = "new-password"; wM.appendChild(QT.el("small", "", "Mặc định 123456. Lần đầu đăng nhập phải đổi mật khẩu mới."));
  sV.addEventListener("change", () => { sL.disabled = sV.value !== "hoc_sinh"; if (sL.disabled) sL.value = ""; doiKieu(); }); sK.addEventListener("change", doiKieu);
  g1.append(wT, wV, wK, wD, wL, wM); mot.appendChild(g1); doiKieu();
  const ch1 = QT.el("div", "fm-chan"), bTao = QT.el("button", "btn", "➕ Tạo tài khoản"); bTao.type = "submit"; ch1.append(bTao, QT.el("p", "hint", "Học sinh gõ mã định danh (trong trường) hoặc tên đăng nhập (ngoài trường) ở ô “Mã định danh hoặc tên đăng nhập” khi đăng nhập.")); mot.appendChild(ch1);
  mot.addEventListener("submit", async (ev) => { ev.preventDefault();
    if (!iT.value.trim()) { QT.toast("Chưa có họ tên."); iT.focus(); return; }
    if (iM.value.length < 6) { QT.toast("Mật khẩu đầu cần ít nhất 6 ký tự."); iM.focus(); return; }
    const tr = sK.value === "trong" && sV.value === "hoc_sinh";
    if (tr && !/^\d{6,20}$/.test(lopChuanMa(iD.value))) { QT.toast("Học sinh trong trường cần mã định danh (chỉ gồm số, 6 đến 20 chữ số)."); iD.focus(); return; }
    const dn = iD.value.trim() || lopTaoTenDN(iT.value, sL.value, new Set());
    await chay([{ ho_ten: iT.value, dang_nhap: dn, vai_tro: sV.value, lop: sL.value, mat_khau: iM.value, trong_truong: tr }], () => { iT.value = ""; iD.value = ""; iT.focus(); }); });
  /* --- nhiều người --- */
  const nhieu = QT.el("div", ""); nhieu.hidden = true;
  const g2 = QT.el("div", "fm-luoi");
  const wDan = QT.el("div", "fm-o fm-rong"), lDan = QT.el("label", "", "Mỗi dòng một em: Họ và tên; mã định danh (HS trong trường) hoặc tên đăng nhập; lớp"), ta = QT.el("textarea", "inp"); ta.id = "lopThDan"; lDan.htmlFor = "lopThDan"; ta.rows = 7;
  ta.placeholder = "Nguyễn Văn An; 079210012345; 10A1\nTrần Thị Bình; 079210012346; 10A1\nLê Minh Châu\n(HS ngoài trường chỉ ghi họ tên: trang tự tạo tên đăng nhập từ họ tên; lớp lấy theo ô Lớp bên dưới)"; wDan.append(lDan, ta);
  const [wL2, sL2] = oLop("lopThLop2", "Lớp cho dòng không ghi lớp", true);
  const wV2 = QT.el("div", "fm-o"), lV2 = QT.el("label", "", "Vai trò"), sV2 = QT.el("select", "inp"); sV2.id = "lopThVai2"; lV2.htmlFor = "lopThVai2"; sV2.appendChild(new Option("🎒 Học sinh", "hoc_sinh")); if (qtr) sV2.appendChild(new Option("👩‍🏫 Giáo viên", "giao_vien")); wV2.append(lV2, sV2); if (!qtr) sV2.disabled = true;
  const [wM2, iM2] = oNhapFm("lopThMk2", "Mật khẩu đầu cho cả danh sách", "", LOP_MK); iM2.maxLength = 72;
  g2.append(wDan, wL2, wV2, wM2); nhieu.appendChild(g2);
  const up = QT.nutTaiLen({ accept: ".xlsx,.xls,.csv", ten: "file Excel danh sách tài khoản", small: true, pcText: "Tải lên file Excel/CSV", onFiles: async ([f]) => {
    if (QT.laQT && !/\.csv$/i.test(f.name)) return lopNhapTruong(f); /* đợt U: quản trị nhập file của trường: xem trước, khớp em đã có, ghi đủ thông tin */
    try { const r = await lopDocTheoTrang(f); if (!r) return; await lopHoiGanMa(r); if (!r.ds.length) return QT.toast(r.daCo ? "Cả " + r.daCo + " em trong các lớp đã chọn đều đã có tài khoản, không cần tạo thêm." : "File không có học sinh nào bên dưới dòng tiêu đề.");
      ta.value = r.ds.map((x) => [x.ho_ten, x.ten_dn || x.email || (/^[\d\s.\-]{6,}$/.test(String(x.ma_hs || "")) ? lopChuanMa(x.ma_hs) : ""), x.lop || ""].join("; ").replace(/(; )+$/, "")).join("\n"); demDong();
      QT.toast("Đã đọc " + r.ds.length + " dòng" + (r.lop.length ? " của " + r.lop.length + " lớp" : "") + " từ " + f.name + (r.them0 ? ", thêm số 0 ở đầu cho " + r.them0 + " mã định danh" : "") + (r.bo ? ", bỏ " + r.bo + " dòng không có mã (thường là dòng ký tên cuối trang)" : "") + (r.daCo ? ", bỏ qua " + r.daCo + " em đã có tài khoản" : "") + (r.doiTen && r.doiTen.length ? ", dùng lớp đã có: " + r.doiTen.join(", ") : "") + ". Thầy cô xem lại rồi bấm Tạo tài khoản."); }
    catch (e) { QT.toast(QT.viErr(e)); } } });
  up.appendChild(QT.el("p", "upl-hint", "File có cột Họ và tên, Lớp, Mã định danh (HS trong trường) hoặc Tên đăng nhập. Có thể kéo thả file vào đây. Cột Mã định danh để kiểu Văn bản (Text) cho khỏi mất số 0 ở đầu."));
  /* đợt P 24/12: tệp mẫu nhập tài khoản theo lô (cột Mã định danh để kiểu chữ, giữ số 0 ở đầu) */
  up.appendChild(QT.btn("⬇ Tải tệp mẫu Excel", "btn alt sm", async () => { try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new();
    const aoa = [["STT", "Họ và tên", "Mã định danh", "Lớp", "Tên đăng nhập (HS ngoài trường)"], [1, "Nguyễn Văn An", "079210012345", "10A1", ""], [2, "Trần Thị Bình", "079210012346", "10A1", ""], [3, "Lê Minh Châu", "", "", "chaulm"]];
    const ws = X.utils.aoa_to_sheet(aoa); for (let r = 1; r <= 400; r++) { const k = X.utils.encode_cell({ r, c: 2 }); if (ws[k]) { ws[k].t = "s"; ws[k].z = "@"; } else ws[k] = { t: "s", v: "", z: "@" }; }
    ws["!ref"] = "A1:E401"; ws["!cols"] = [{ wch: 5 }, { wch: 26 }, { wch: 16 }, { wch: 8 }, { wch: 30 }];
    X.utils.book_append_sheet(wb, ws, "Tai khoan"); X.writeFile(wb, "mau-nhap-tai-khoan-hoc-sinh.xlsx"); QT.toast("Đã tải tệp mẫu. Thầy cô điền rồi tải lên lại ở đây.");
  } catch (e) { QT.toast(QT.viErr(e)); } }, "Tải tệp mẫu Excel để nhập tài khoản học sinh theo lô"));
  const dem = QT.el("p", "hint", "0 dòng");
  const ch2 = QT.el("div", "fm-chan"), bTao2 = QT.btn("➕ Tạo tài khoản", "btn", () => taoNhieu()); ch2.append(bTao2, dem); nhieu.append(up, ch2);
  const laTieuDe = (c) => /^(stt|tt|ho va ten|ho ten|ho va lot|ho lot|ho dem|ho va ten dem|ten)( (ten|lot|hoc sinh))*$/.test(QT.D.boDau(String(c || "")).replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim());
  const docDan = () => ta.value.split(/\r?\n/).map((l) => l.split(/\t|;|,/).map((c) => c.trim())).filter((c) => c[0] && !laTieuDe(c[0]) && !(c[1] && laTieuDe(c[0] + " " + c[1]) ) && !/^(ma dinh danh|ma hs|ma hoc sinh)$/.test(QT.D.boDau(String(c[1] || ""))) && !/^\(/.test(c[0]))
    .map((c) => { if (/^\d+$/.test(c[0]) && c[1]) c.shift(); return c; });
  const demDong = () => { dem.textContent = docDan().length + " dòng"; }; ta.addEventListener("input", demDong);
  async function taoNhieu() {
    const dong = docDan(); if (!dong.length) { QT.toast("Chưa có dòng nào. Mỗi dòng gõ một họ tên."); ta.focus(); return; }
    if (dong.length > 1000) { QT.toast("Mỗi lần thêm tối đa 1000 dòng."); return; }
    if (iM2.value.length < 6) { QT.toast("Mật khẩu đầu cần ít nhất 6 ký tự."); return; }
    const dung = new Set(); dong.forEach((c) => { if (c[1] && !c[1].includes("@")) dung.add(lopChuanMa(c[1]).toLowerCase()); });
    await chay(dong.map((c) => { const lop = c[2] || sL2.value; return { ho_ten: c[0], dang_nhap: c[1] || lopTaoTenDN(c[0], lop, dung), lop, vai_tro: sV2.value, mat_khau: iM2.value }; }), () => { ta.value = ""; demDong(); });
  }
  than.append(mot, nhieu);
  function kieu(k) { b1.setAttribute("aria-pressed", k === 1 ? "true" : "false"); b2.setAttribute("aria-pressed", k === 2 ? "true" : "false"); mot.hidden = k !== 1; nhieu.hidden = k !== 2; (k === 1 ? iT : ta).focus(); }
  b1.setAttribute("aria-pressed", "true"); b2.setAttribute("aria-pressed", "false");
  /* --- gửi và hiện kết quả --- */
  let dang = false;
  async function chay(dong, xong) {
    if (dang) return; dang = true; [bTao, bTao2].forEach((b) => (b.disabled = true));
    try {
      const kiem = dong.map((r) => lopKiemDong(r, qtr)), gui = kiem.filter((k) => !k.loi);
      // trùng trong cùng danh sách
      const thay = new Set(); gui.forEach((k) => { const key = k.o.email || k.o.ten_dn; if (thay.has(key)) k.loi = "trùng với dòng phía trên"; else thay.add(key); });
      const di = kiem.filter((k) => !k.loi);
      const lopMoi = [...new Set(di.filter((k) => k.o._lopMoi).map((k) => k.o.lop))];
      if (lopMoi.length) { await lopDamBao(lopMoi); await lopTaiDs(); }
      let ket = [];
      if (di.length) { kq.innerHTML = ""; kq.appendChild(QT.el("p", "fm-nguon", "Đang tạo " + di.length + " tài khoản...")); ket = await lopGoiTao(di.map((k) => k.o)); }
      let j = 0; kiem.forEach((k) => { if (!k.loi) { const r = ket[j++] || {}; k.ok = !!r.ok; k.loi = r.ok ? "" : lopViLoi(r.loi); k.email = r.email || k.o.email || (k.o.ten_dn ? k.o.ten_dn + LOP_DUOI : ""); } });
      veKetQua(kiem, lopMoi); const nOk = kiem.filter((k) => k.ok).length;
      if (nOk === kiem.length) { // tạo đủ: đóng phần nhập, chỉ để lại kết quả và nút tải danh sách
        xong && xong(); o.sau && o.sau(); than.hidden = true;
        const r = QT.el("div", "fm-chan lop-xong"); r.append(QT.btn("➕ Thêm tiếp", "btn sm", () => { than.hidden = false; kq.innerHTML = ""; (mot.hidden ? ta : iT).focus(); }), QT.btn("Đóng khung này", "btn alt sm", () => lopDongThem(host))); kq.appendChild(r);
        QT.xongLuu("Đã tạo đủ " + nOk + " tài khoản. Khung nhập đã đóng lại; danh sách tài khoản và nút tải Excel ở ngay bên dưới.", { cuon: kq }); }
      else if (nOk) { QT.toast("Đã tạo " + nOk + "/" + kiem.length + " tài khoản. Các dòng chưa tạo được ghi lý do ở cột Kết quả, khung nhập vẫn mở để thầy cô sửa."); xong && xong(); o.sau && o.sau(); }
      else QT.toast("Chưa tạo được tài khoản nào. Thầy cô xem cột Kết quả.");
    } catch (e) { kq.innerHTML = ""; kq.appendChild(QT.el("p", "msg err", e.message || String(e))); if (e.chuaCo) QT.toast(LOP_CHUA_HAM); else QT.toast(QT.viErr(e));
      if (e.hetPhien) setTimeout(() => { try { QT.sb.auth.signOut({ scope: "local" }); } catch (x) {} }, 4000); }
    finally { dang = false; [bTao, bTao2].forEach((b) => (b.disabled = false)); }
  }
  function veKetQua(kiem, lopMoi) {
    kq.innerHTML = ""; const nOk = kiem.filter((k) => k.ok).length;
    kq.appendChild(QT.el("p", "fm-nguon", "Kết quả: tạo được " + nOk + "/" + kiem.length + " tài khoản" + (lopMoi.length ? " · đã tạo thêm lớp " + lopMoi.join(", ") : "") + ". Mật khẩu đầu như đã nhập (mặc định 123456)."));
    const w = QT.el("div", "tblwrap fm-bang"), t = QT.el("table"), hr = QT.el("tr"); ["STT", "Họ và tên", "Đăng nhập bằng", "Lớp", "Kết quả"].forEach((h, i) => hr.appendChild(QT.el("th", i ? "" : "num", h)));
    t.appendChild(QT.el("thead")).appendChild(hr); const tb = t.appendChild(QT.el("tbody"));
    kiem.forEach((k, i) => { const tr = QT.el("tr"), kt = QT.el("td"); kt.appendChild(QT.el("span", k.ok ? "fm-ok" : "fm-loi", k.ok ? "✓ Đã tạo" : "✗ " + k.loi));
      tr.append(QT.el("td", "num", String(i + 1)), QT.el("td", "fm-ten", k.o.ho_ten || "(trống)"), QT.el("td", "hint", lopHienDN(k.email || k.o.email || k.o.ten_dn || "")), QT.el("td", "", k.o.vai_tro === "giao_vien" ? "Giáo viên" : k.o.lop || "Khách"), kt); tb.appendChild(tr); });
    w.appendChild(t); kq.appendChild(w);
    if (nOk) { const r = QT.el("div", "fm-chan"); r.appendChild(QT.btn("⬇ Tải danh sách tài khoản (Excel)", "btn alt sm", async () => {
      try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new(), aoa = [["STT", "Họ và tên", "Lớp", "Mã định danh / tên đăng nhập", "Mật khẩu đầu"]];
        kiem.filter((k) => k.ok).forEach((k, i) => aoa.push([i + 1, k.o.ho_ten, k.o.lop || "", lopHienDN(k.email), k.o.mat_khau || LOP_MK]));
        const ws = X.utils.aoa_to_sheet(aoa); ws["!cols"] = [{ wch: 5 }, { wch: 26 }, { wch: 8 }, { wch: 30 }, { wch: 12 }]; X.utils.book_append_sheet(wb, ws, "Tai khoan"); X.writeFile(wb, "tai-khoan-moi-" + new Date().toISOString().slice(0, 10) + ".xlsx");
      } catch (e) { QT.toast(QT.viErr(e)); } })); r.appendChild(QT.el("p", "hint", "Phát cho các em: HS trong trường đăng nhập bằng mã định danh, HS ngoài trường bằng tên đăng nhập, cùng mật khẩu đầu, rồi đặt mật khẩu mới.")); kq.appendChild(r); }
  }
  setTimeout(() => iT.focus(), 30);
  return fm;
}
/* đợt P 24/12: tệp có nhiều trang tính (mỗi lớp một trang, như danh sách học sinh của trường): hỏi lấy những trang nào.
   Mặc định tick các trang tên lớp khối 10, 11, 12 (vd 10H1, 11B2, 12C5); trang tên có chữ thêm (vd "12C4 (Địa)") không tick.
   Lớp = tên trang. Mã định danh mất số 0 đầu (Excel lưu kiểu số) thì thêm lại cho đủ 12 số. Trang có mã thì bỏ các dòng không có mã nằm sau em cuối cùng (dòng ký tên). */
const LOP_TEN_TRANG = /^\s*(\d{1,2}[a-z][a-z0-9]{0,3})\s*$/i;
async function lopDocTheoTrang(f, giuHet) {
  if (/\.csv$/i.test(f.name) || typeof QT.docDanhSach !== "function") { const r = await QT.docFileDanhSach(f); return lopBoDaCo({ ds: r.ds, lop: [], them0: 0, bo: 0 }, true); }
  if (!window.XLSX) await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.read(await f.arrayBuffer(), { type: "array", cellDates: true });
  const trang = [];
  for (const ten of wb.SheetNames) { const rows = X.utils.sheet_to_json(wb.Sheets[ten], { header: 1, raw: false, defval: "", dateNF: "dd/mm/yyyy" }); if (!rows.length) continue;
    try { const k = QT.docDanhSach(rows, ten); if (k.ds.length) trang.push({ ten, ds: k.ds }); } catch (e) {} }
  if (!trang.length) throw new Error("File không có trang nào có cột “Họ và tên”. Thầy xem lại file hoặc tải tệp mẫu.");
  let chon = trang;
  if (trang.length > 1) {
    const box = QT.el("div"), l = QT.el("div", "lop-trang"); l.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px 14px;max-height:50vh;overflow:auto;margin:8px 0";
    box.appendChild(QT.el("p", "", "File có " + trang.length + " trang tính. Thầy cô chọn các lớp cần tạo tài khoản (mỗi trang là một lớp, lớp lấy theo tên trang):"));
    const cbs = trang.map((t) => { const lb = QT.el("label"), c = QT.el("input"); c.type = "checkbox"; const m = t.ten.match(LOP_TEN_TRANG);
      c.checked = !!m && /^1[0-2]/.test(m[1]); lb.style.cssText = "display:flex;gap:8px;align-items:center;min-height:36px;cursor:pointer"; c.style.cssText = "width:18px;height:18px;accent-color:var(--brand)";
      lb.append(c, QT.el("span", "", t.ten + " (" + t.ds.length + ")")); l.appendChild(lb); return c; });
    const dem = QT.el("p", "hint"), capNhat = () => { const n = trang.filter((_, i) => cbs[i].checked); dem.textContent = "Đã chọn " + n.length + " trang, " + n.reduce((s, t) => s + t.ds.length, 0) + " dòng."; };
    cbs.forEach((c) => c.addEventListener("change", capNhat));
    const hang = QT.el("div", "row"); hang.append(QT.btn("Chọn khối 10, 11, 12", "btn alt sm", () => { trang.forEach((t, i) => { const m = t.ten.match(LOP_TEN_TRANG); cbs[i].checked = !!m && /^1[0-2]/.test(m[1]); }); capNhat(); }),
      QT.btn("Chọn hết", "btn alt sm", () => { cbs.forEach((c) => (c.checked = true)); capNhat(); }), QT.btn("Bỏ chọn hết", "btn alt sm", () => { cbs.forEach((c) => (c.checked = false)); capNhat(); }));
    const boLb = QT.el("label"), boC = QT.el("input"); boC.type = "checkbox"; boC.checked = true; boC.style.cssText = "width:18px;height:18px;accent-color:var(--brand)"; boLb.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:6px;cursor:pointer";
    boLb.append(boC, QT.el("span", "", "Bỏ qua em đã có tài khoản trên web (trùng họ tên và lớp), để mỗi em chỉ có một tài khoản")); lopDocTheoTrang._bo = boC;
    box.append(hang, l, dem); if (!giuHet) box.appendChild(boLb); capNhat();
    const ok = await QT.dialog("Chọn lớp trong file " + f.name, box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Lấy các lớp đã chọn", v: 1, check: () => { if (!cbs.some((c) => c.checked)) { QT.toast("Chưa chọn lớp nào."); return false; } return true; } }], true);
    if (!ok) return null; chon = trang.filter((_, i) => cbs[i].checked);
  }
  let them0 = 0, bo = 0; const ds = [], lop = [], doiTen = [];
  if (!lopDs.length) await lopTaiDs().catch(() => {});
  chon.forEach((t) => { const m = t.ten.match(LOP_TEN_TRANG); let L = m ? m[1].toUpperCase() : "";
    /* trang "11H" mà web chỉ có lớp "11H1" thì dùng lớp đã có */
    if (L && !lopDs.some((x) => x.ten === L) && lopDs.filter((x) => x.ten === L + "1").length === 1) { doiTen.push(L + " → " + L + "1"); L = L + "1"; }
    const so = (x) => String(x.ma_hs || "").replace(/\D/g, ""); let cuoi = -1; t.ds.forEach((x, i) => { if (so(x).length >= 6) cuoi = i; });
    t.ds.forEach((x, i) => { let s = so(x);
      if (cuoi >= 0 && i > cuoi && s.length < 6 && !x.ten_dn && !x.email) { bo++; return; } /* dòng không mã sau em cuối cùng: dòng ký tên */
      if (s.length >= 9 && s.length < 12) { s = s.padStart(12, "0"); them0++; }
      ds.push(Object.assign({}, x, { ma_hs: s || x.ma_hs, lop: L || x.lop })); });
    if (L && !lop.includes(L)) lop.push(L); });
  const boC = lopDocTheoTrang._bo; lopDocTheoTrang._bo = null; if (giuHet) return { ds, lop, them0, bo, doiTen };
  return lopBoDaCo({ ds, lop, them0, bo, doiTen }, trang.length > 1 ? !!(boC && boC.checked) : true);
}

/* ---------- đợt U 24/12: nhập danh sách học sinh của trường (chỉ quản trị) ----------
   Phong 16:59: "upload toàn bộ thông tin trong file danh sách lên web", "những em nào đã có trong csdl thì giữ nguyên và đổi Họ tên thành chữ Hoa cho nó khớp";
   17:01 "Không sử dụng sdt". Đọc mọi trang lớp, khớp em đã có theo mã định danh (rồi họ tên + lớp), hiện số em trước khi ghi.
   Em mới: tạo tài khoản đăng nhập bằng mã định danh, mật khẩu 123456. Em đã có: giữ tài khoản, bài làm, điểm; họ tên, lớp, ngày sinh, giới tính, thông tin theo file. */
const lopNgayISO = (v) => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(v || "").trim()); return m ? m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0") : ""; };
async function lopNhapTruong(f) {
  const r = await lopDocTheoTrang(f, true); if (!r) return;
  if (!r.ds.length) return QT.toast("File không có học sinh nào bên dưới dòng tiêu đề.");
  await Promise.all([lopTaiHs(), lopTaiDs()]);
  const byMa = new Map(), byTen = new Map(), k = (t, l) => QT.D.boDau(String(t || "")).replace(/\s+/g, " ").trim() + "|" + String(l || "").trim().toUpperCase();
  lopHs.forEach((h) => { const m = lopMaCua(h); if (m) byMa.set(m.ma, h); if (h.ho_ten && h.lop) { const kk = k(h.ho_ten, h.lop); byTen.set(kk, byTen.has(kk) ? null : h); } });
  const moi = [], cu = [], thieuMa = [], trung = new Set(); let doiTen = 0;
  r.ds.forEach((x) => { const so = String(x.ma_hs || "").replace(/\D/g, ""); if (so && trung.has(so)) return; if (so) trung.add(so);
    const h = (so && byMa.get(so)) || byTen.get(k(x.ho_ten, x.lop)) || null;
    if (h) { cu.push({ x, h, so }); if (QT.D.boDau(h.ho_ten || "") !== QT.D.boDau(x.ho_ten) || (h.ho_ten || "") !== x.ho_ten) doiTen++; }
    else if (so.length >= 6 && so.length <= 20) moi.push({ x, so }); else thieuMa.push(x); });
  const lopMoi = [...new Set(r.ds.map((x) => x.lop).filter((l) => l && !lopDs.some((d) => d.ten === l)))];
  const cot = [...new Set(r.ds.flatMap((x) => Object.keys(x.thong_tin || {})))];
  const box = QT.el("div");
  box.appendChild(QT.el("p", "", "Đọc được " + r.ds.length + " học sinh của " + r.lop.length + " lớp: " + r.lop.join(", ") + "."));
  const ul = QT.el("ul"); ul.style.cssText = "margin:6px 0 10px;padding-left:20px;line-height:1.6";
  [["🆕 Tạo tài khoản mới: " + moi.length + " em", "đăng nhập bằng mã định danh, mật khẩu đầu 123456"],
   ["✓ Đã có trên web: " + cu.length + " em", "giữ tài khoản, bài làm và điểm; cập nhật họ tên theo file (" + doiTen + " em đổi tên), lớp, ngày sinh, giới tính"],
   ...(thieuMa.length ? [["⚠ Không có mã định danh: " + thieuMa.length + " em", "bỏ qua, thầy thêm tay sau"]] : []),
   ...(lopMoi.length ? [["🏫 Lớp chưa có, sẽ tạo: " + lopMoi.length, lopMoi.join(", ")]] : [])].forEach(([a, b]) => { const li = QT.el("li"); li.append(QT.el("b", "", a), QT.el("span", "hint", " · " + b)); ul.appendChild(li); });
  box.appendChild(ul);
  box.appendChild(QT.el("p", "hint", cot.length ? "Thông tin khác lưu theo file: " + cot.join(", ") + ". Cột số điện thoại không lưu." : "File không có cột thông tin nào khác. Cột số điện thoại không lưu."));
  if (r.daCoBo) box.appendChild(QT.el("p", "hint", r.daCoBo));
  const ok = await QT.dialog("Nhập danh sách của trường?", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Ghi " + (moi.length + cu.length) + " em vào web", v: 1 }], true);
  if (!ok) return;
  QT.toast("Đang ghi " + (moi.length + cu.length) + " em, thầy chờ chút nhé...");
  if (lopMoi.length) { await lopDamBao(lopMoi); await lopTaiDs(); }
  let taoOk = 0, taoLoi = [];
  const capNhat = cu.map(({ x, h, so }) => ({ user_id: h.id, ho_ten: x.ho_ten, lop: x.lop, ma: so, ngay_sinh: lopNgayISO(x.ngay_sinh), gioi_tinh: x.gioi_tinh || "", thong_tin: x.thong_tin || {} }));
  try {
    if (moi.length) { const ket = await lopGoiTao(moi.map(({ x, so }) => ({ ho_ten: x.ho_ten, ten_dn: so, vai_tro: "hoc_sinh", lop: x.lop })));
      ket.forEach((t, i) => { const { x, so } = moi[i]; if (t.ok && t.id) { taoOk++; capNhat.push({ user_id: t.id, ho_ten: x.ho_ten, lop: x.lop, ma: "", ngay_sinh: lopNgayISO(x.ngay_sinh), gioi_tinh: x.gioi_tinh || "", thong_tin: x.thong_tin || {} }); }
        else taoLoi.push(x.ho_ten + " (" + so + "): " + lopViLoi(t.loi)); }); }
    let capOk = 0; const capLoi = [];
    for (let i = 0; i < capNhat.length; i += 300) { const q = await QT.sb.rpc("cap_nhat_hs_theo_file", { p_ds: capNhat.slice(i, i + 300) });
      if (q.error) { if (lopChuaCo(q.error)) { capLoi.push("Máy chủ chưa có chức năng cập nhật theo file (thẻ mig38)."); break; } throw q.error; }
      capOk += q.data.ok || 0; (q.data.loi || []).forEach((e) => { const d = capNhat[i + e.i]; capLoi.push((d && d.ho_ten) + ": " + e.loi); }); }
    lopTT.clear(); await lopMoTab();
    const kq = QT.el("div"); kq.appendChild(QT.el("p", "", "Đã tạo " + taoOk + "/" + moi.length + " tài khoản mới, cập nhật " + capOk + " em theo file."));
    const loi = taoLoi.concat(capLoi); if (loi.length) { const p = QT.el("p", "hint", "Chưa xong " + loi.length + " em:\n" + loi.slice(0, 30).join("\n") + (loi.length > 30 ? "\n…" : "")); p.style.whiteSpace = "pre-line"; kq.appendChild(p); }
    kq.appendChild(QT.el("p", "hint", "Mở từng lớp ở Lớp học để xem đủ thông tin. Các em đăng nhập bằng mã định danh."));
    await QT.dialog(loi.length ? "Đã nhập, còn " + loi.length + " em chưa xong" : "✓ Đã nhập xong danh sách", kq, [{ t: "Đóng", v: 1 }]);
  } catch (e) { QT.toast(e.hetPhien ? e.message : QT.viErr(e)); if (e.hetPhien) setTimeout(() => { try { QT.sb.auth.signOut({ scope: "local" }); } catch (x) {} }, 4000); }
}
/* thông tin thêm của từng lớp (ngày sinh, giới tính, các cột của file): lopTT khai báo ở đầu tệp */
async function lopTaiTT(lop) {
  try { const r = await QT.sb.rpc("ds_thong_tin_lop", { p_lop: lop }); lopTT.set(lop, r.error ? new Map() : new Map((r.data || []).map((x) => [x.user_id, x]))); } catch (e) { lopTT.set(lop, new Map()); }
}
/* bỏ em đã có tài khoản học sinh trên web (trùng họ tên và lớp) */
async function lopBoDaCo(r, bat) {
  r.daCo = 0; if (!bat) return r;
  if (!lopHs.length) await lopTaiHs().catch(() => {});
  const k = (t, l) => QT.D.boDau(String(t || "")).replace(/\s+/g, " ").trim() + "|" + String(l || "").trim().toUpperCase();
  const nhom = new Map(); lopHs.filter((x) => x.ho_ten && x.lop).forEach((x) => { const kk = k(x.ho_ten, x.lop); nhom.set(kk, (nhom.get(kk) || []).concat([x])); });
  r.ganMa = []; r.ganMaBo = 0; /* đợt R: em đã có tài khoản mà file có mã định danh thì gom lại để hỏi gắn mã */
  r.ds = r.ds.filter((x) => { const g = x.lop ? nhom.get(k(x.ho_ten, x.lop)) : null; if (!g) return true; r.daCo++;
    const so = String(x.ma_hs || "").replace(/\D/g, "");
    if (so.length >= 6 && so.length <= 20) { if (g.length === 1) { const c = lopMaCua(g[0]); if (!c || (!c.ten_dn && c.ma !== so)) r.ganMa.push({ h: g[0], ma: so, cu: c ? c.ma : "" }); } else r.ganMaBo++; }
    return false; });
  return r;
}
function lopDongThem(host) { host.hidden = true; host.innerHTML = ""; const b = host._nut || (host.id === "ndThem" ? QT.$("#ndThemBtn") : QT.$("#tkThemBtn")); if (b) { b.setAttribute("aria-expanded", "false"); b.focus(); } }
async function lopMoThem(host, nut, quanTri, sau) {
  if (!host.hidden) return lopDongThem(host);
  if (!lopDs.length) await lopTaiDs();
  host._nut = nut; host.hidden = false; nut.setAttribute("aria-expanded", "true"); lopKhungThem(host, { quanTri, sau });
}
QT.$("#tkThemBtn")?.addEventListener("click", () => lopMoThem(QT.$("#tkThem"), QT.$("#tkThemBtn"), false, () => { QT.taiTK(); lopTaiHs(); }));
QT.$("#ndThemBtn")?.addEventListener("click", () => lopMoThem(QT.$("#ndThem"), QT.$("#ndThemBtn"), QT.laQT, () => QT.openUsers()));

/* ---------- 24/12 sắp xếp lại Lớp học, Người dùng, Sổ điểm ----------
   Thầy Phong 24/12 12:14: "Phần đặt lại mật khẩu chỉ nằm bên người dùng không nằm bên lớp học, Bên lớp học chỉ có thêm xóa sửa học sinh,
   danh sách học sinh, bên chức năng người dùng có thể lọc theo danh sách lớp, toàn bộ chức năng sổ điểm cũng nằm bên nút lớp học".
   • Lớp học: bỏ thẻ “🔑 Tài khoản học sinh”; thêm “➕ Thêm học sinh mới” (tạo tài khoản) ngay khung Các lớp; thêm thẻ “📒 Sổ điểm”.
   • Sổ điểm: không còn nút riêng ở cột trái; mở từ Lớp học, đầu màn Sổ điểm có thanh thẻ quay về Lớp học, nút Lớp học sáng khi đang ở Sổ điểm.
   • Giáo viên: nút “Người dùng” (tài khoản học sinh: lọc theo lớp, tìm, đặt lại mật khẩu, thêm). Quản trị dùng “Người dùng & phân quyền” sẵn có. */
const LOP_TK_V = "tkhs";
function lopTabSD(t) { /* t: lop | ds | sd */
  if (t === "sd") { location.hash = "sd"; return; }
  const sang = () => { const b = QT.$('#hsTabs button[data-t="' + t + '"]'); if (b) b.click(); };
  if ((location.hash.slice(1).split("/")[0] || "home") === "hs") sang(); else { location.hash = "hs"; setTimeout(sang, 0); }
}
function lopThanhSD() { /* thanh thẻ đầu màn Sổ điểm, để Sổ điểm nằm trong Lớp học */
  const v = QT.$("#vSD"); if (!v || v.querySelector(":scope > .lop-sd-the")) return;
  const r = QT.el("div", "row lop-sd-the"); r.setAttribute("role", "group"); r.setAttribute("aria-label", "Các phần của Lớp học");
  [["lop", "🏫 Lớp học"], ["ds", "📋 Danh sách lớp"], ["sd", "📒 Sổ điểm"]].forEach(([t, nhan]) => { const b = QT.el("button", "btn sm" + (t === "sd" ? "" : " alt"), nhan); b.type = "button";
    b.setAttribute("aria-pressed", t === "sd" ? "true" : "false"); b.addEventListener("click", () => lopTabSD(t)); r.appendChild(b); });
  v.prepend(r);
}
function lopAnChoQT() { /* nút Người dùng của giáo viên: quản trị đã có “Người dùng & phân quyền” */
  const an = !!QT.laQT || !!QT.laTG;
  const bS = QT.$('#hsTabs button[data-t="sd"]'); if (bS) bS.hidden = typeof QT.pqCam === "function" && !QT.laQT && !!QT.pqCam("sd");
  QT.$$('.side button[data-v="' + LOP_TK_V + '"], a.hd-the[href="#' + LOP_TK_V + '"]').forEach((b) => (b.hidden = an));
}
async function lopMoTK() {
  if (QT.laQT) { location.hash = "users"; return; }
  const sec = QT.$("#vTKHS"), tk = QT.$("#hsTK"); if (!sec || !tk) return;
  if (tk.parentNode !== sec) sec.appendChild(tk);
  QT.show("vTKHS"); tk.hidden = false; lopAnChoQT();
  if (typeof QT.taiTK === "function") await QT.taiTK();
}
(function lopSapXep() {
  const tabs = QT.$("#hsTabs"); if (!tabs) return;
  QT.$('#hsTabs button[data-t="tk"]')?.remove();
  if (!QT.$('#hsTabs button[data-t="sd"]')) { const b = QT.el("button", "btn alt sm", "📒 Sổ điểm"); b.type = "button"; b.dataset.t = "sd"; b.setAttribute("aria-pressed", "false");
    b.title = "Sổ điểm theo Thông tư 22 của các lớp"; b.addEventListener("click", () => lopTabSD("sd")); tabs.appendChild(b); }
  /* nút tạo tài khoản học sinh ngay trong Lớp học */
  const hd = QT.$("#lopFm .fm-hd");
  if (hd && !QT.$("#lopThemMoiBtn")) {
    const nut = QT.el("button", "btn alt sm", "➕ Thêm học sinh mới"); nut.type = "button"; nut.id = "lopThemMoiBtn"; nut.setAttribute("aria-expanded", "false"); nut.setAttribute("aria-controls", "lopThemMoi");
    nut.title = "Tạo tài khoản học sinh: một em, dán danh sách hoặc tải file Excel"; hd.appendChild(nut);
    const host = QT.el("div", "fm-than"); host.id = "lopThemMoi"; host.hidden = true; QT.$("#lopFm").after(host);
    nut.addEventListener("click", () => lopMoThem(host, nut, false, () => { if (typeof QT.taiTK === "function") QT.taiTK(); lopTaiHs(); QT.lopMoTab && QT.lopMoTab(); }));
  }
  /* Sổ điểm vào trong Lớp học */
  const st = document.createElement("style"); st.id = "lop-sx-css";
  st.textContent = '.side button[data-v="sd"],a.hd-the[href="#sd"]{display:none!important}.lop-sd-the{margin:0 0 12px;gap:8px;flex-wrap:wrap}#lopThemMoi{margin:0 0 14px}'
    + '@media (max-width:699px){.lop-sd-the .btn{flex:1 1 30%;min-width:0;padding-left:6px;padding-right:6px}#hsTabs .btn{flex:1 1 30%;min-width:0}}';
  document.head.appendChild(st);
  const bSD = QT.$('.side button[data-v="sd"]'), bHS = QT.$('.side button[data-v="hs"]');
  if (bSD && bHS) new MutationObserver(() => { if (bSD.getAttribute("aria-current") === "page") bHS.setAttribute("aria-current", "page"); }).observe(bSD, { attributes: true, attributeFilter: ["aria-current"] });
  const vSD = QT.$("#vSD"); if (vSD) { new MutationObserver(() => { if (!vSD.hidden) lopThanhSD(); }).observe(vSD, { childList: true, attributes: true, attributeFilter: ["hidden"] }); }
  if (bHS) { bHS.title = "Lớp học, danh sách lớp và Sổ điểm"; }
  /* Người dùng của giáo viên */
  const svg = QT.$('.side button[data-v="users"] svg')?.outerHTML || "";
  const sec = QT.dangKyTab({ v: LOP_TK_V, id: "vTKHS", title: "Người dùng", nhan: "Người dùng", svg, sau: "hs", nhom: "ql", mau: "kv",
    mo: "Tài khoản học sinh: lọc theo lớp, tìm tên, đặt lại mật khẩu", mo_tab: () => lopMoTK() });
  sec.innerHTML = '<div class="head"><div><span class="eyebrow">Người dùng</span><h1>Tài khoản học sinh</h1><p class="mini">Lọc theo lớp, tìm tên, đặt lại mật khẩu về 123456. Xếp lớp và thêm, bỏ học sinh khỏi lớp ở mục Lớp học.</p></div></div>';
  const tk = QT.$("#hsTK"); if (tk) sec.appendChild(tk);
  lopAnChoQT(); let n = 0; const hen = setInterval(() => { lopAnChoQT(); if (++n > 40) clearInterval(hen); }, 500);
  addEventListener("hashchange", lopAnChoQT); addEventListener("hctp:nguoi", () => setTimeout(lopAnChoQT, 0));
})();

/* ---------- gắn sự kiện mục Lớp học ---------- */
QT.$("#lopMoTao")?.addEventListener("click", () => lopMoTao());
QT.$("#lopTimLop")?.addEventListener("input", () => lopVeDs());
{ const o = QT.$("#lopTimLop"); if (o) { o.placeholder = "Tìm lớp hoặc tên học sinh"; o.setAttribute("aria-label", "Tìm lớp hoặc tên học sinh"); } }
(() => { if (document.getElementById("lop-kq-css")) return; const st = document.createElement("style"); st.id = "lop-kq-css"; st.textContent =
  ".lop-kq-hs{grid-column:1/-1;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--surface);min-width:0}"
  + ".lop-kq-t{margin:0 0 8px;font-weight:600;color:var(--muted);font-size:.9rem}"
  + ".lop-kq-ds{display:flex;flex-wrap:wrap;gap:8px}"
  + ".lop-kq-em{display:flex;flex-direction:column;align-items:flex-start;gap:2px;border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:10px;padding:7px 11px;font:inherit;cursor:pointer;text-align:left;max-width:100%;min-height:44px}"
  + ".lop-kq-em b{font-weight:600;overflow:hidden;text-overflow:ellipsis;max-width:100%}.lop-kq-em span{font-size:.78rem;color:var(--muted)}"
  + ".lop-kq-em:hover,.lop-kq-em:focus-visible{border-color:var(--brand);outline:none}"
  + "@media (max-width:699px){.lop-kq-em{flex:1 1 100%}}"; document.head.appendChild(st); })();
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
  { t: "Sổ điểm nằm ở đâu? Lớp học gồm những gì", go: "hs",
    k: "so diem o dau khong thay so diem nut so diem tt22 thong tu 22 lop hoc gom nhung gi danh sach lop tai khoan hoc sinh dat lai mat khau o dau nguoi dung",
    b: "Nút “Lớp học” ở cột trái gồm 3 thẻ: “🏫 Lớp học” (tạo, sửa, xóa lớp; thêm, bỏ, chuyển học sinh; “➕ Thêm học sinh mới” để tạo tài khoản), “📋 Danh sách lớp” và “📒 Sổ điểm”.\n• Sổ điểm không còn nút riêng ở cột trái: bấm Lớp học → “📒 Sổ điểm”. Ở đầu Sổ điểm có thanh thẻ để quay về Lớp học.\n• Đặt lại mật khẩu, lọc tài khoản theo lớp: nút “Người dùng” (quản trị: “Người dùng & phân quyền”)." },
  { t: "Thêm học sinh mới (tạo tài khoản) trong Lớp học", go: "hs",
    k: "them hoc sinh moi tao tai khoan hoc sinh them tai khoan cho ca lop them mot em lop hoc them hoc sinh",
    b: "Lớp học → khung “Các lớp” → “➕ Thêm học sinh mới”. Thêm một em, dán danh sách hoặc tải file Excel; mật khẩu đầu là 123456. Thêm em đã có tài khoản vào lớp: mở lớp → “➕ Thêm học sinh”." },
  { t: "Nhập tài khoản học sinh theo lô (Excel)", go: "hs",
    k: "nhap danh sach hoc sinh theo lo nhieu trang tinh moi lop mot trang chon lop khoi 10 11 12 danh sach truong nhap nhieu tai khoan tao hang loat tai khoan excel csv tep mau file mau ma dinh danh tao tai khoan ca lop upload danh sach",
    b: "Lớp học → “➕ Thêm học sinh mới” (ở Người dùng & phân quyền là “Thêm người dùng”) → chọn “Thêm nhiều (dán hoặc Excel)”.\n1. Bấm “⬇ Tải tệp mẫu Excel”, điền mỗi dòng một em: Họ và tên, Mã định danh (HS trong trường), Lớp; HS ngoài trường thì ghi Tên đăng nhập hoặc để trống (trang tự tạo).\n2. Tải tệp lên (hoặc kéo thả). Tệp nhiều trang tính (mỗi lớp một trang, như danh sách của trường) thì trang hỏi lấy lớp nào: mặc định tick các lớp khối 10, 11, 12, lớp lấy theo tên trang; mã định danh mất số 0 đầu được thêm lại, dòng ký tên cuối trang được bỏ. Xem lại các dòng, gõ mật khẩu đầu (mặc định 123456) rồi bấm “➕ Tạo tài khoản”.\n3. Bảng Kết quả ghi từng dòng: ✓ Đã tạo, hoặc lý do chưa tạo (trùng, sai mã, đã có tài khoản). Lớp chưa có thì trang tự tạo lớp. Bấm “⬇ Tải danh sách tài khoản (Excel)” để phát cho các em.\nMỗi lần tối đa 1000 dòng. Cột Mã định danh để kiểu Văn bản cho khỏi mất số 0 ở đầu." },
  { t: "Nhập danh sách của trường (file DSHS của nhà trường)", go: "hs",
    k: "nhap danh sach cua truong file dshs danh sach hoc sinh truong upload danh sach truong nhap ca truong cap nhat ho ten ngay sinh gioi tinh hoc sinh da co tai khoan giu nguyen ma dinh danh dang nhap ma dinh danh khong dung so dien thoai khach vang lai",
    b: "Chỉ tài khoản quản trị. Lớp học → “➕ Thêm học sinh mới” → “Thêm nhiều (dán hoặc Excel)” → tải file Excel của trường (mỗi lớp một trang tính).\n1. Trang đọc file rồi cho xem trước: bao nhiêu em mới (tạo tài khoản, đăng nhập bằng mã định danh, mật khẩu đầu 123456), bao nhiêu em đã có trên web, em nào không có mã, lớp nào sẽ tạo thêm.\n2. Bấm “Ghi … em vào web”. Em đã có giữ nguyên tài khoản, bài làm và điểm; họ tên, lớp, ngày sinh, giới tính cập nhật theo file. Các cột khác lưu vào hồ sơ; cột số điện thoại không lưu.\n3. Lớp học hiện đủ các cột như trong file (mở lớp → bảng học sinh).\nHọc sinh có mã định danh phải đăng nhập bằng mã, gõ email sẽ được nhắc dùng mã. Khách vãng lai tự đăng ký trên trang không thuộc lớp nào và không vào Sổ điểm." },
  { t: "Sửa lớp: tên, khối, năm học, ghi chú", go: "hs",
    k: "sua lop doi ten lop sua khoi lop sua nam hoc ghi chu lop chinh sua lop cap nhat lop",
    b: "Lớp học > 🏫 Lớp học, bấm “⋯” ở thẻ lớp (hoặc nút “✎ Sửa lớp” khi đang mở lớp) > “✎ Sửa lớp”. Sửa tên, khối, năm học, ghi chú rồi bấm 💾 Lưu. Đổi tên thì tài khoản học sinh, danh sách lớp và sổ điểm đổi theo. Xóa lớp ở cùng chỗ (học sinh thành chưa có lớp, không mất bài, mất điểm)." },
    { t: "Tìm học sinh: em này học lớp nào", go: "hs",
      k: "tim hoc sinh tim ten hoc sinh em nay hoc lop nao tim kiem hoc sinh tim trong danh sach lop tim tai khoan tim email ten dang nhap o tim",
      b: "Ở “Lớp học & học sinh”:\n• Thẻ “🏫 Lớp học”: gõ tên học sinh vào ô “Tìm lớp hoặc tên học sinh”. Trang hiện các em khớp kèm lớp; bấm tên em là mở lớp của em, ô tìm trong lớp đã điền sẵn tên. Thẻ lớp có em khớp ghi “🔎 n em khớp”.\n• Trong một lớp đang mở: ô “Tìm tên học sinh trong lớp”.\n• Thẻ “📋 Danh sách lớp”: ô tìm theo tên, lớp, email, ngày sinh. Khi đang tìm, “Chọn tất cả” và Xóa chỉ áp cho các em đang hiện.\n• Thẻ “🔑 Tài khoản học sinh”: ô “Tìm tên hoặc email”.\nGõ không dấu vẫn ra, ví dụ “nguyen an”." },
    { t: "Tạo lớp và xếp học sinh vào lớp", go: "hs",
      k: "tao lop them lop moi lop hoc xep lop xep hoc sinh vao lop dua hoc sinh vao lop phan lop chuyen lop bo khoi lop doi ten lop xoa lop 10a1 khoi nam hoc buoc 1 buoc 2 gan lop",
      b: "Mở “Lớp học & học sinh” (cột trái), thẻ “🏫 Lớp học”. Mỗi lớp là một ô thẻ: tên lớp, khối, năm học, số học sinh.\n1. Tạo lớp: bấm “➕ Tạo lớp mới”, gõ tên lớp (ví dụ 10A1; khối tự nhận theo tên, năm học điền sẵn), bấm “➕ Tạo lớp” hoặc phím Enter. Lớp mới tự mở bên dưới.\n2. Thêm học sinh: bấm “➕ Thêm học sinh” trên thẻ lớp. Hộp hiện các em chưa có lớp: gõ tên để tìm, tích nhiều em (hoặc “Chọn tất cả em đang hiện”), bấm “Thêm … em vào lớp”.\n3. Xem học sinh của lớp: bấm “👥 Mở lớp” trên thẻ. Trong lớp có ô tìm tên, “➖ Bỏ khỏi lớp”, “↪ Chuyển lớp”, “✎ Đổi tên”, “🗑 Xóa lớp”.\n4. Đổi tên, xóa lớp nhanh: bấm nút ⋯ ở góc thẻ lớp. Xóa lớp chỉ xóa tên lớp; học sinh về thẻ “🎒 Chưa có lớp”, không mất tài khoản, không mất điểm.\n5. Ô “Tìm lớp” lọc nhanh khi có nhiều lớp.\nXếp vào lớp xong, điểm bài làm của em tự vào Sổ điểm của lớp đó. Giáo viên và quản trị đều làm được." },
    { t: "Học sinh đã xếp lớp nằm ở đâu? Bỏ em khỏi lớp, chuyển lớp", go: "hs",
      k: "hoc sinh da xep lop nam o dau khong thay hoc sinh danh sach chung danh sach lop bo hoc sinh khoi lop xoa hoc sinh khoi lop chuyen lop doi lop hoc sinh vao nham lop them hoc sinh vao lop",
      b: "Học sinh đã xếp lớp chỉ nằm trong lớp đó, không còn ở thẻ “🎒 Chưa có lớp”.\nXem: “Lớp học & học sinh” → “🏫 Lớp học” → bấm “👥 Mở lớp” trên thẻ lớp (có ô tìm tên).\n• Bỏ khỏi lớp: tích em → “➖ Bỏ khỏi lớp”. Em về thẻ “🎒 Chưa có lớp”; tài khoản, bài làm và điểm cũ vẫn giữ. Muốn xóa hẳn tài khoản thì vào thẻ “🔑 Tài khoản học sinh” (chỉ quản trị).\n• Chuyển lớp: tích em → chọn lớp ở ô “Chuyển sang lớp...” → “↪ Chuyển lớp”.\n• Các em chưa có lớp: bấm “Xem và xếp lớp” trên thẻ “🎒 Chưa có lớp”, tích em, chọn lớp ở ô “Đưa vào lớp...” → “🏫 Đưa vào lớp”." },
    { t: "Khách vãn lai: học sinh chưa có lớp", go: "hs",
      k: "khach vang lai khach hoc sinh chua co lop khong co lop khong can lop nguoi chua dang nhap diem khong vao so diem dong bo diem so diem lop tu do hoc sinh truong khac",
      b: "Học sinh chưa được xếp lớp (hoặc người chưa đăng nhập) là khách vãn lai:\n• Vẫn làm bài, luyện tập, chơi trò chơi và xem điểm của mình.\n• Điểm KHÔNG vào Sổ điểm của lớp nào.\n• Khi thầy cô xếp em vào lớp (Lớp học & học sinh → 🏫 Lớp học → “➕ Thêm học sinh” trên thẻ lớp), các bài sau tự đồng bộ vào Sổ điểm lớp đó.\nNgười chưa đăng nhập chơi trò chơi vẫn thấy điểm, nhưng điểm không được lưu." }
]); } catch (e) {}
