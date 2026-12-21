/* Lớp học và tài khoản học sinh.
   Module quản trị "lop-hoc" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_lop.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  lopDamBao: { get: () => lopDamBao, configurable: true, enumerable: true },
  lopHienDN: { get: () => lopHienDN, configurable: true, enumerable: true },
  lopMoTab: { get: () => lopMoTab, configurable: true, enumerable: true },
});

/* ---------- Lớp học (18/12): tạo tên lớp trước, rồi xếp tài khoản học sinh vào lớp; thêm người dùng; đăng nhập bằng tên đăng nhập ----------
   Bảng lop_hoc + RPC xep_lop, ds_hs_xep_lop, doi_ten_lop, xoa_lop (mig18 của luồng S1); Edge Function "nguoi-dung" (tạo tài khoản).
   Học sinh chưa có lớp (profiles.lop rỗng) là khách vãn lai: vẫn làm bài, xem điểm, nhưng điểm không vào Sổ điểm. */
const LOP_DUOI = "@hs.hoccungthayphong.local", LOP_KHACH = "__", LOP_MK = "123456";
const LOP_CHUA_HAM = "Máy chủ chưa có chức năng thêm người dùng, thầy duyệt thẻ Supabase là dùng được.";
let lopDs = [], lopLoiBang = "", lopHs = [], lopHsLoi = "", lopDangTai = null;
const lopXlChon = new Set(), lopMoCt = new Set();

// "an.nguyen" -> "an.nguyen@hs.hoccungthayphong.local"; có "@" thì giữ nguyên
function lopEmailDN(v) { v = String(v || "").trim(); return !v || v.includes("@") ? v : v.toLowerCase() + LOP_DUOI; }
// tên đăng nhập hiển thị gọn: bỏ đuôi @hs.hoccungthayphong.local
function lopHienDN(e) { e = String(e || ""); return e.endsWith(LOP_DUOI) ? e.slice(0, -LOP_DUOI.length) : e; }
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
  const co = new Set(lopHs.map((x) => x.id)); [...lopXlChon].forEach((id) => { if (!co.has(id)) lopXlChon.delete(id); });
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
  lopDangTai = (async () => { QT.$("#lopTong").textContent = "Đang tải danh sách lớp..."; QT.msg(QT.$("#xlMsg"), "Đang tải...", true);
    await Promise.all([lopTaiDs(), lopTaiHs()]); lopVeDs(); lopVeChon(); lopVeHs(); })().finally(() => { lopDangTai = null; });
  return lopDangTai;
}

/* ---------- Bước 1: tạo lớp, danh sách lớp ---------- */
function lopDemHs() { const m = new Map(); lopHs.forEach((h) => { const l = h.lop || LOP_KHACH; m.set(l, (m.get(l) || 0) + 1); }); return m; }
function lopVeDs() {
  const tb = QT.$("#lopBody"); if (!tb) return; tb.innerHTML = ""; const dem = lopDemHs();
  if (lopLoiBang) { QT.$("#lopTong").textContent = lopLoiBang; QT.emptyRow(tb, 5, "Chưa đọc được danh sách lớp."); return; }
  const khach = dem.get(LOP_KHACH) || 0;
  QT.$("#lopTong").textContent = lopDs.length ? lopDs.length + " lớp · " + (lopHs.length - khach) + " học sinh đã có lớp · " + khach + " em chưa có lớp (khách)" : "Chưa có lớp nào. Thầy cô gõ tên lớp ở trên rồi bấm “Tạo lớp”.";
  if (!lopDs.length) return QT.emptyRow(tb, 5, "Chưa có lớp nào.");
  lopDs.forEach((l, i) => {
    const tr = QT.el("tr"), n = dem.get(l.ten) || 0, mo = lopMoCt.has(l.ten);
    const bm = QT.btn("▾", "fm-mo", () => { mo ? lopMoCt.delete(l.ten) : lopMoCt.add(l.ten); lopVeDs(); }, (mo ? "Đóng" : "Mở") + " chi tiết lớp " + l.ten);
    bm.setAttribute("aria-expanded", mo ? "true" : "false");
    const kn = [l.khoi && l.khoi !== "khac" ? "Khối " + l.khoi : l.khoi === "khac" ? "Khác" : "", l.nam_hoc || ""].filter(Boolean).join(" · ");
    const cuoi = QT.el("td", "fm-cuoi"); cuoi.appendChild(bm);
    tr.append(QT.el("td", "num", String(i + 1)), QT.el("td", "fm-ten", l.ten), QT.el("td", "hint", kn || "–"), QT.el("td", "num", String(n)), cuoi); tb.appendChild(tr);
    if (!mo) return;
    const ct = QT.el("tr", "fm-ct"), td = QT.el("td"); td.colSpan = 5; ct.appendChild(td);
    if (l.ghi_chu) td.appendChild(QT.el("p", "hint", "Ghi chú: " + l.ghi_chu));
    const hs = lopHs.filter((h) => h.lop === l.ten).sort((a, b) => lopSo(tenRiengHS(a), tenRiengHS(b)));
    td.appendChild(QT.el("p", "lop-ds-hs", hs.length ? hs.map((h) => h.ho_ten || lopHienDN(h.email)).join(", ") : "Lớp chưa có học sinh nào. Bấm “Xếp học sinh vào lớp này”."));
    const r = QT.el("div", "row"); r.append(QT.btn("🧑‍🎓 Xếp học sinh vào lớp này", "btn sm", () => lopChonDich(l.ten)), QT.btn("✎ Đổi tên", "btn alt sm", () => lopDoiTen(l)), QT.btn("🗑 Xóa lớp", "btn danger sm", () => lopXoa(l, n)));
    td.appendChild(r); tb.appendChild(ct);
  });
}
const tenRiengHS = (h) => { const t = String(h.ho_ten || "").trim().split(/\s+/); return (t.pop() || "") + " " + t.join(" "); };
function lopVeChon() { // ô chọn lớp ở Bước 2
  const xem = QT.$("#xlXem"), dich = QT.$("#xlDich"); if (!xem || !dich) return; const v1 = xem.value, v2 = dich.value, dem = lopDemHs();
  xem.innerHTML = ""; xem.append(new Option("Tất cả tài khoản học sinh (" + lopHs.length + ")", ""), new Option("Chưa có lớp, khách (" + (dem.get(LOP_KHACH) || 0) + ")", LOP_KHACH));
  const tens = [...new Set([...lopDs.map((l) => l.ten), ...lopHs.map((h) => h.lop).filter(Boolean)])].sort(lopSo);
  tens.forEach((t) => xem.appendChild(new Option("Lớp " + t + " (" + (dem.get(t) || 0) + ")", t)));
  dich.innerHTML = ""; dich.appendChild(new Option(lopDs.length ? "Chọn lớp..." : "Chưa có lớp, tạo ở Bước 1", ""));
  lopDs.forEach((l) => dich.appendChild(new Option("Lớp " + l.ten, l.ten)));
  if ([...xem.options].some((o) => o.value === v1)) xem.value = v1; if ([...dich.options].some((o) => o.value === v2)) dich.value = v2;
}
async function lopTao(ev) {
  ev.preventDefault(); const ten = lopChuanTen(QT.$("#lopTen").value);
  if (!ten) { QT.toast("Chưa có tên lớp."); QT.$("#lopTen").focus(); return; }
  if (lopDs.some((l) => l.ten === ten)) { QT.toast("Lớp " + ten + " đã có rồi."); return; }
  const row = { ten, khoi: QT.$("#lopKhoi").value || lopKhoiTu(ten), nam_hoc: QT.$("#lopNam").value.trim() || null, ghi_chu: QT.$("#lopGhiChu").value.trim() || null };
  const b = QT.$("#lopTao"); b.disabled = true;
  try { const { error } = await QT.sb.from("lop_hoc").insert(row);
    if (error) return QT.toast(/duplicate|unique/i.test(error.message) ? "Lớp " + ten + " đã có rồi." : lopChuaCo(error) ? "Máy chủ chưa có bảng Lớp học. Thầy duyệt thẻ Supabase là dùng được." : /check|length/i.test(error.message) ? "Tên lớp từ 1 đến 30 ký tự." : QT.viErr(error));
    QT.$("#lopTen").value = ""; QT.$("#lopGhiChu").value = ""; QT.$("#lopKhoi").value = "";
    QT.toast("Đã tạo lớp " + ten + ". Ô tạo lớp đã trống lại. Bước tiếp theo: xếp học sinh vào lớp."); await lopMoTab(); lopChonDich(ten, true);
  } finally { b.disabled = false; }
}
async function lopDoiTen(l) {
  const f = QT.el("div", "fm-o"), lb = QT.el("label", "", "Tên mới của lớp " + l.ten), i = QT.el("input", "inp"); i.id = "lopTenMoi"; lb.htmlFor = "lopTenMoi"; i.maxLength = 30; i.value = l.ten; f.append(lb, i);
  f.appendChild(QT.el("small", "", "Tên lớp trong tài khoản học sinh, danh sách lớp và sổ điểm đổi theo."));
  const ok = await QT.dialog("Đổi tên lớp", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đổi tên", v: 1, check: () => { const m = lopChuanTen(i.value);
    if (!m) { QT.toast("Chưa có tên lớp."); return false; } if (m !== l.ten && lopDs.some((x) => x.ten === m)) { QT.toast("Lớp " + m + " đã có rồi."); return false; } return true; } }]);
  const moi = lopChuanTen(i.value); if (!ok || moi === l.ten) return;
  const { error } = await QT.sb.rpc("doi_ten_lop", { p_cu: l.ten, p_moi: moi });
  if (error) return QT.toast(lopChuaCo(error) ? "Máy chủ chưa có chức năng đổi tên lớp. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(error));
  if (lopMoCt.delete(l.ten)) lopMoCt.add(moi); QT.toast("Đã đổi tên lớp " + l.ten + " thành " + moi + "."); lopMoTab();
}
async function lopXoa(l, n) {
  const f = QT.el("div"); f.appendChild(QT.el("p", "", "Chỉ xóa tên lớp " + l.ten + "." + (n ? " " + n + " học sinh trong lớp sẽ thành “chưa có lớp” (khách vãn lai)." : "")));
  f.appendChild(QT.el("p", "hint", "Không xóa tài khoản, không xóa bài làm và điểm của học sinh. Thầy cô có thể xếp các em vào lớp khác sau."));
  if (!(await QT.dialog("Xóa lớp " + l.ten + "?", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa lớp", v: 1, cls: "danger" }]))) return;
  const { error } = await QT.sb.rpc("xoa_lop", { p_ten: l.ten });
  if (error) return QT.toast(lopChuaCo(error) ? "Máy chủ chưa có chức năng xóa lớp. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(error));
  lopMoCt.delete(l.ten); QT.toast("Đã xóa lớp " + l.ten + (n ? ". " + n + " em đã thành chưa có lớp." : ".")); lopMoTab();
}

/* ---------- Bước 2: xếp học sinh vào lớp ---------- */
function lopChonDich(ten, chiDich) {
  const d = QT.$("#xlDich"); if (d && [...d.options].some((o) => o.value === ten)) d.value = ten;
  if (!chiDich) { const x = QT.$("#xlXem"); if (x) x.value = LOP_KHACH; lopVeHs(); }
  lopNut(); const f = QT.$("#xlFm"); if (f && f.scrollIntoView) try { f.scrollIntoView({ behavior: "smooth", block: "start" }); } catch {}
}
function lopLocHs() {
  const xem = QT.$("#xlXem")?.value || "", q = QT.D.boDau((QT.$("#xlTim")?.value || "").trim());
  return lopHs.filter((h) => (!xem || (h.lop || LOP_KHACH) === xem) && (!q || QT.D.boDau((h.ho_ten || "") + " " + (h.email || "")).includes(q)))
    .sort((a, b) => (!a.lop) - (!b.lop) || lopSo(a.lop || "", b.lop || "") || lopSo(tenRiengHS(a), tenRiengHS(b)));
}
function lopNut() {
  const n = lopXlChon.size, dich = QT.$("#xlDich")?.value || "";
  const coLop = lopHs.some((h) => lopXlChon.has(h.id) && h.lop);
  QT.$("#xlDua").disabled = !n || !dich; QT.$("#xlBo").disabled = !n || !coLop;
  QT.$("#xlDua").textContent = "🏫 Đưa " + (n ? n + " em " : "") + "vào " + (dich ? "lớp " + dich : "lớp");
  QT.$("#xlBo").textContent = "Bỏ khỏi lớp" + (n ? " (" + n + ")" : "");
  QT.$("#xlDem").textContent = n ? "Đã chọn " + n + " em." + (dich ? "" : " Thầy cô chọn lớp ở ô “Đưa các em đã chọn vào lớp”.") : "Tích ô vuông để chọn nhiều em, hoặc tích ô ở dòng tiêu đề để chọn tất cả em đang hiện.";
}
function lopVeHs() {
  const tb = QT.$("#xlBody"); if (!tb) return; tb.innerHTML = ""; const rs = lopLocHs(), het = QT.$("#xlHet");
  het.checked = rs.length > 0 && rs.every((h) => lopXlChon.has(h.id)); het.indeterminate = !het.checked && rs.some((h) => lopXlChon.has(h.id)); het.disabled = !rs.length;
  if (lopHsLoi) { QT.emptyRow(tb, 5, "Chưa đọc được danh sách học sinh."); QT.msg(QT.$("#xlMsg"), lopHsLoi); lopNut(); return; }
  if (!rs.length) QT.emptyRow(tb, 5, lopHs.length ? "Không có học sinh nào khớp." : "Chưa có tài khoản học sinh nào. Thêm học sinh ở mục “🔑 Tài khoản học sinh”.");
  rs.slice(0, 600).forEach((h, i) => {
    const tr = QT.el("tr", lopXlChon.has(h.id) ? "chon" : ""), c0 = QT.el("td", "ck"), cb = QT.el("input"); cb.type = "checkbox"; cb.checked = lopXlChon.has(h.id);
    cb.setAttribute("aria-label", "Chọn " + (h.ho_ten || h.email)); cb.addEventListener("change", () => { cb.checked ? lopXlChon.add(h.id) : lopXlChon.delete(h.id); tr.classList.toggle("chon", cb.checked); lopVeHet(); lopNut(); });
    c0.appendChild(cb); const lp = QT.el("td");
    lp.appendChild(h.lop ? QT.el("span", "pill", h.lop) : QT.el("span", "pill m", "Khách"));
    const ten = QT.el("td", "fm-ten", h.ho_ten || "(chưa ghi tên)"); if (h.phai_doi_mk) { ten.append(" "); ten.appendChild(QT.el("span", "pill o", "Chờ đổi mật khẩu")); }
    tr.append(c0, QT.el("td", "num", String(i + 1)), ten, QT.el("td", "hint", lopHienDN(h.email)), lp); tb.appendChild(tr);
  });
  if (rs.length > 600) tb.appendChild(QT.el("tr")).appendChild(Object.assign(QT.el("td", "hint", "Đang hiện 600/" + rs.length + " em. Thầy cô lọc theo lớp hoặc tìm tên để thấy em khác."), { colSpan: 5 }));
  QT.msg(QT.$("#xlMsg"), rs.length + " học sinh đang hiện" + (lopXlChon.size ? " · đã chọn " + lopXlChon.size : ""), true); lopNut();
}
function lopVeHet() { const rs = lopLocHs(), het = QT.$("#xlHet"); het.checked = rs.length > 0 && rs.every((h) => lopXlChon.has(h.id)); het.indeterminate = !het.checked && rs.some((h) => lopXlChon.has(h.id)); }
async function lopXep(lop) {
  const rs = lopHs.filter((h) => lopXlChon.has(h.id)); if (!rs.length) return;
  const ds = rs.slice(0, 6).map((h) => h.ho_ten || lopHienDN(h.email)).join(", ") + (rs.length > 6 ? " và " + (rs.length - 6) + " em nữa" : "");
  if (!lop) { const coLop = rs.filter((h) => h.lop); if (!coLop.length) return;
    if (!(await QT.dialog("Bỏ " + coLop.length + " em khỏi lớp?", coLop.length + " em sẽ thành chưa có lớp (khách vãn lai): vẫn làm bài, xem điểm, nhưng điểm không vào Sổ điểm. Tài khoản, bài làm và điểm cũ vẫn giữ.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Bỏ khỏi lớp", v: 1, cls: "danger" }]))) return; }
  const ids = (lop ? rs : rs.filter((h) => h.lop)).map((h) => h.id); let n = 0;
  for (let i = 0; i < ids.length; i += 500) { const { data, error } = await QT.sb.rpc("xep_lop", { p_ids: ids.slice(i, i + 500), p_lop: lop || null });
    if (error) { QT.toast(lopChuaCo(error) ? "Máy chủ chưa có chức năng xếp lớp. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(error)); break; } n += Number(data ?? ids.slice(i, i + 500).length) || 0; }
  if (n) { ids.forEach((id) => lopXlChon.delete(id)); QT.toast(lop ? "Đã đưa " + n + " em vào lớp " + lop + ": " + ds + ". Điểm của các em sẽ vào Sổ điểm lớp " + lop + "." : "Đã bỏ " + n + " em khỏi lớp. Các em thành khách vãn lai."); }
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
  const ho_ten = String(r.ho_ten || "").trim().replace(/\s+/g, " ").slice(0, 120), dn = String(r.dang_nhap || "").trim(), vai = r.vai_tro === "giao_vien" && laQTr ? "giao_vien" : "hoc_sinh";
  const lop = vai === "hoc_sinh" ? lopChuanTen(r.lop) : ""; const o = { ho_ten, vai_tro: vai };
  if (!ho_ten) return { o, loi: "chưa có họ tên" };
  if (dn.includes("@")) { if (!QT.EMAIL_RE.test(dn)) return { o, loi: "email chưa đúng dạng" }; o.email = dn.toLowerCase(); }
  else { const t = dn.toLowerCase(); if (!/^[a-z0-9._-]{3,30}$/.test(t)) return { o, loi: "tên đăng nhập chỉ gồm chữ không dấu, số, dấu . _ - (3 đến 30 ký tự)" }; o.ten_dn = t; }
  if (lop) { if (!lopDs.some((l) => l.ten === lop)) o._lopMoi = true; o.lop = lop; }
  if (r.mat_khau && r.mat_khau !== LOP_MK) o.mat_khau = r.mat_khau;
  return { o, loi: "" };
}
async function lopGoiTao(ds) { // gọi Edge Function theo từng lượt 200 dòng
  const ket = [];
  for (let i = 0; i < ds.length; i += 200) {
    const phan = ds.slice(i, i + 200).map(({ _lopMoi, ...x }) => x);
    let r; try { r = await QT.sb.functions.invoke("nguoi-dung", { body: { hanh_dong: "tao", ds: phan } }); } catch (e) { r = { error: e }; }
    if (r.error) { const e = r.error, st = e.context && e.context.status; let loi = "";
      if (st && st !== 404 && e.context.json) { try { const j = await e.context.clone().json(); loi = j && (j.loi || j.error || j.message) || ""; } catch {} }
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
  const [wD, iD] = oNhapFm("lopThDn", "Email hoặc tên đăng nhập", "Để trống: trang tự tạo, vd annv10a1"); iD.maxLength = 80; iD.autocapitalize = "none"; iD.spellcheck = false;
  const wV = QT.el("div", "fm-o"), lV = QT.el("label", "", "Vai trò"), sV = QT.el("select", "inp"); sV.id = "lopThVai"; lV.htmlFor = "lopThVai"; sV.appendChild(new Option("🎒 Học sinh", "hoc_sinh"));
  if (qtr) sV.appendChild(new Option("👩‍🏫 Giáo viên", "giao_vien")); wV.append(lV, sV); if (!qtr) { sV.disabled = true; wV.appendChild(QT.el("small", "", "Giáo viên chỉ thêm được tài khoản học sinh.")); }
  const [wL, sL] = oLop("lopThLop", "Lớp", true);
  const [wM, iM] = oNhapFm("lopThMk", "Mật khẩu đầu", "", LOP_MK); iM.maxLength = 72; iM.autocomplete = "new-password"; wM.appendChild(QT.el("small", "", "Mặc định 123456. Lần đầu đăng nhập phải đổi mật khẩu mới."));
  sV.addEventListener("change", () => { sL.disabled = sV.value !== "hoc_sinh"; if (sL.disabled) sL.value = ""; });
  g1.append(wT, wD, wV, wL, wM); mot.appendChild(g1);
  const ch1 = QT.el("div", "fm-chan"), bTao = QT.el("button", "btn", "➕ Tạo tài khoản"); bTao.type = "submit"; ch1.append(bTao, QT.el("p", "hint", "Không có email thì dùng tên đăng nhập: em gõ tên đó ở ô “Email hoặc tên đăng nhập” khi đăng nhập.")); mot.appendChild(ch1);
  mot.addEventListener("submit", async (ev) => { ev.preventDefault();
    if (!iT.value.trim()) { QT.toast("Chưa có họ tên."); iT.focus(); return; }
    if (iM.value.length < 6) { QT.toast("Mật khẩu đầu cần ít nhất 6 ký tự."); iM.focus(); return; }
    const dn = iD.value.trim() || lopTaoTenDN(iT.value, sL.value, new Set());
    await chay([{ ho_ten: iT.value, dang_nhap: dn, vai_tro: sV.value, lop: sL.value, mat_khau: iM.value }], () => { iT.value = ""; iD.value = ""; iT.focus(); }); });
  /* --- nhiều người --- */
  const nhieu = QT.el("div", ""); nhieu.hidden = true;
  const g2 = QT.el("div", "fm-luoi");
  const wDan = QT.el("div", "fm-o fm-rong"), lDan = QT.el("label", "", "Mỗi dòng một em: Họ và tên; email hoặc tên đăng nhập; lớp"), ta = QT.el("textarea", "inp"); ta.id = "lopThDan"; lDan.htmlFor = "lopThDan"; ta.rows = 7;
  ta.placeholder = "Nguyễn Văn An; an.nguyen@gmail.com; 10A1\nTrần Thị Bình; binhtt; 10A1\nLê Minh Châu\n(chỉ có họ tên: trang tự tạo tên đăng nhập, lớp lấy theo ô Lớp bên dưới)"; wDan.append(lDan, ta);
  const [wL2, sL2] = oLop("lopThLop2", "Lớp cho dòng không ghi lớp", true);
  const wV2 = QT.el("div", "fm-o"), lV2 = QT.el("label", "", "Vai trò"), sV2 = QT.el("select", "inp"); sV2.id = "lopThVai2"; lV2.htmlFor = "lopThVai2"; sV2.appendChild(new Option("🎒 Học sinh", "hoc_sinh")); if (qtr) sV2.appendChild(new Option("👩‍🏫 Giáo viên", "giao_vien")); wV2.append(lV2, sV2); if (!qtr) sV2.disabled = true;
  const [wM2, iM2] = oNhapFm("lopThMk2", "Mật khẩu đầu cho cả danh sách", "", LOP_MK); iM2.maxLength = 72;
  g2.append(wDan, wL2, wV2, wM2); nhieu.appendChild(g2);
  const up = QT.nutTaiLen({ accept: ".xlsx,.xls,.csv", ten: "file Excel danh sách tài khoản", small: true, pcText: "Tải lên file Excel/CSV", onFiles: async ([f]) => {
    try { const r = await QT.docFileDanhSach(f); if (!r.ds.length) return QT.toast("File không có học sinh nào bên dưới dòng tiêu đề.");
      ta.value = r.ds.map((x) => [x.ho_ten, x.ten_dn || x.email || "", x.lop || ""].join("; ").replace(/(; )+$/, "")).join("\n"); demDong(); QT.toast("Đã đọc " + r.ds.length + " dòng từ " + f.name + ". Thầy cô xem lại rồi bấm Tạo tài khoản."); }
    catch (e) { QT.toast(QT.viErr(e)); } } });
  up.appendChild(QT.el("p", "upl-hint", "File có cột Họ và tên, Lớp, Email hoặc Tên đăng nhập. Có thể kéo thả file vào đây."));
  const dem = QT.el("p", "hint", "0 dòng");
  const ch2 = QT.el("div", "fm-chan"), bTao2 = QT.btn("➕ Tạo tài khoản", "btn", () => taoNhieu()); ch2.append(bTao2, dem); nhieu.append(up, ch2);
  const docDan = () => ta.value.split(/\r?\n/).map((l) => l.split(/\t|;|,/).map((c) => c.trim())).filter((c) => c[0] && !/^(stt|họ và tên|ho va ten|họ tên|ho ten)$/i.test(c[0]) && !/^\(/.test(c[0]))
    .map((c) => { if (/^\d+$/.test(c[0]) && c[1]) c.shift(); return c; });
  const demDong = () => { dem.textContent = docDan().length + " dòng"; }; ta.addEventListener("input", demDong);
  async function taoNhieu() {
    const dong = docDan(); if (!dong.length) { QT.toast("Chưa có dòng nào. Mỗi dòng gõ một họ tên."); ta.focus(); return; }
    if (dong.length > 1000) { QT.toast("Mỗi lần thêm tối đa 1000 dòng."); return; }
    if (iM2.value.length < 6) { QT.toast("Mật khẩu đầu cần ít nhất 6 ký tự."); return; }
    const dung = new Set(); dong.forEach((c) => { if (c[1] && !c[1].includes("@")) dung.add(c[1].toLowerCase()); });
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
    } catch (e) { kq.innerHTML = ""; kq.appendChild(QT.el("p", "msg err", e.message || String(e))); if (e.chuaCo) QT.toast(LOP_CHUA_HAM); else QT.toast(QT.viErr(e)); }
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
      try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new(), aoa = [["STT", "Họ và tên", "Lớp", "Tên đăng nhập / email", "Mật khẩu đầu"]];
        kiem.filter((k) => k.ok).forEach((k, i) => aoa.push([i + 1, k.o.ho_ten, k.o.lop || "", lopHienDN(k.email), k.o.mat_khau || LOP_MK]));
        const ws = X.utils.aoa_to_sheet(aoa); ws["!cols"] = [{ wch: 5 }, { wch: 26 }, { wch: 8 }, { wch: 30 }, { wch: 12 }]; X.utils.book_append_sheet(wb, ws, "Tai khoan"); X.writeFile(wb, "tai-khoan-moi-" + new Date().toISOString().slice(0, 10) + ".xlsx");
      } catch (e) { QT.toast(QT.viErr(e)); } })); r.appendChild(QT.el("p", "hint", "Phát cho các em: đăng nhập bằng tên đăng nhập (hoặc email) và mật khẩu đầu, rồi đặt mật khẩu mới.")); kq.appendChild(r); }
  }
  setTimeout(() => iT.focus(), 30);
  return fm;
}
function lopDongThem(host) { host.hidden = true; host.innerHTML = ""; const b = host.id === "ndThem" ? QT.$("#ndThemBtn") : QT.$("#tkThemBtn"); if (b) { b.setAttribute("aria-expanded", "false"); b.focus(); } }
async function lopMoThem(host, nut, quanTri, sau) {
  if (!host.hidden) return lopDongThem(host);
  if (!lopDs.length) await lopTaiDs();
  host.hidden = false; nut.setAttribute("aria-expanded", "true"); lopKhungThem(host, { quanTri, sau });
}
QT.$("#tkThemBtn")?.addEventListener("click", () => lopMoThem(QT.$("#tkThem"), QT.$("#tkThemBtn"), false, () => { QT.taiTK(); lopTaiHs(); }));
QT.$("#ndThemBtn")?.addEventListener("click", () => lopMoThem(QT.$("#ndThem"), QT.$("#ndThemBtn"), QT.laQT, () => QT.openUsers()));

/* ---------- gắn sự kiện mục Lớp học ---------- */
QT.$("#lopForm")?.addEventListener("submit", lopTao);
QT.$("#lopTen")?.addEventListener("input", (e) => { const k = lopKhoiTu(lopChuanTen(e.target.value)); const s = QT.$("#lopKhoi"); if (s && !s.dataset.tay) s.value = k || ""; });
QT.$("#lopKhoi")?.addEventListener("change", (e) => { e.target.dataset.tay = e.target.value ? "1" : ""; });
if (QT.$("#lopNam")) QT.$("#lopNam").value = lopNamHoc();
QT.$("#xlXem")?.addEventListener("change", lopVeHs);
QT.$("#xlTim")?.addEventListener("input", lopVeHs);
QT.$("#xlDich")?.addEventListener("change", lopNut);
QT.$("#xlHet")?.addEventListener("change", (e) => { lopLocHs().slice(0, 600).forEach((h) => (e.target.checked ? lopXlChon.add(h.id) : lopXlChon.delete(h.id))); lopVeHs(); });
QT.$("#xlDua")?.addEventListener("click", () => { const l = QT.$("#xlDich").value; if (!l) return QT.toast("Chưa chọn lớp để đưa các em vào."); lopXep(l); });
QT.$("#xlBo")?.addEventListener("click", () => lopXep(null));
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Tạo lớp và xếp học sinh vào lớp", go: "hs",
      k: "tao lop them lop moi lop hoc xep lop xep hoc sinh vao lop dua hoc sinh vao lop phan lop chuyen lop bo khoi lop doi ten lop xoa lop 10a1 khoi nam hoc buoc 1 buoc 2 gan lop",
      b: "Mở “Lớp học & học sinh” (cột trái), thẻ “🏫 Lớp học”:\n1. Bước 1 · Tạo lớp: gõ tên lớp (ví dụ 10A1), khối tự nhận theo tên, năm học điền sẵn; bấm “➕ Tạo lớp”.\n2. Bước 2 · Xếp học sinh vào lớp: chọn lớp đích, tích các em (lọc theo lớp hoặc gõ tên để tìm; ô ở dòng tiêu đề chọn tất cả), bấm “🏫 Đưa … em vào lớp”. Ở một lớp có nút “🧑‍🎓 Xếp học sinh vào lớp này”.\n• “Bỏ khỏi lớp”: em đó thành khách vãn lai (không mất tài khoản, không mất điểm).\n• “✎ Đổi tên”: tên lớp trong tài khoản, danh sách lớp và Sổ điểm đổi theo.\n• “🗑 Xóa lớp”: chỉ xóa tên lớp; học sinh trong lớp thành chưa có lớp.\nXếp vào lớp xong, điểm bài làm của em tự vào Sổ điểm của lớp đó. Giáo viên và quản trị đều làm được." },
    { t: "Khách vãn lai: học sinh chưa có lớp", go: "hs",
      k: "khach vang lai khach hoc sinh chua co lop khong co lop khong can lop nguoi chua dang nhap diem khong vao so diem dong bo diem so diem lop tu do hoc sinh truong khac",
      b: "Học sinh chưa được xếp lớp (hoặc người chưa đăng nhập) là khách vãn lai:\n• Vẫn làm bài, luyện tập, chơi trò chơi và xem điểm của mình.\n• Điểm KHÔNG vào Sổ điểm của lớp nào.\n• Khi thầy cô xếp em vào lớp (Lớp học & học sinh → 🏫 Lớp học → Bước 2), các bài sau tự đồng bộ vào Sổ điểm lớp đó.\nNgười chưa đăng nhập chơi trò chơi vẫn thấy điểm, nhưng điểm không được lưu." }
]); } catch (e) {}
