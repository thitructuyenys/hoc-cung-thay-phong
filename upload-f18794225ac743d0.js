/* Người dùng và phân quyền.
   Module quản trị "nguoi-dung" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_nd.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  openUsers: { get: () => openUsers, configurable: true, enumerable: true },
});

/* ---------- người dùng & phân quyền (chỉ quản trị) ---------- */
const VAI = { quan_tri: ["🛡 Quản trị", "pill qt"], giao_vien: ["👩‍🏫 Giáo viên", "pill o"], hoc_sinh: ["🎒 Học sinh", "pill m"] };
let ndCoMon = false, ndRows = [], ndChon = new Set(), ndCfg = { bat: false, so_ngay: 365, gom_gv: false }, ndXemSap = false;
const NGAY_MS = 86400000;
const ngayGio = (t) => (t ? new Date(t).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Chưa đăng nhập");
const soNgayNghi = (r) => (r.hoat_dong ? Math.floor((Date.now() - new Date(r.hoat_dong).getTime()) / NGAY_MS) : 0);
const ndXoaDuoc = (r) => !r.la_toi && r.vai_tro !== "quan_tri";
// người bị tự xóa (theo cấu hình) trong vòng `them` ngày tới
const ndSapXoa = (cfg, them) => ndRows.filter((r) => r.vai_tro !== "quan_tri" && (r.vai_tro !== "giao_vien" || cfg.gom_gv)
  && r.hoat_dong && new Date(r.hoat_dong).getTime() + Math.max(30, cfg.so_ngay) * NGAY_MS < Date.now() + them * NGAY_MS);
function hoatDongText(r) { if (!r.hoat_dong) return "Chưa có"; const n = soNgayNghi(r);
  return n <= 0 ? "Hôm nay" : n === 1 ? "Hôm qua" : n + " ngày trước"; }

let ndTG = null;
async function openUsers() {
  QT.show("vUsers"); QT.setNav("users"); QT.msg(QT.$("#ndMsg"), "Đang tải...", true);
  const [{ data, error }, cf, md, tg] = await Promise.all([QT.sb.rpc("ds_nguoi_dung"), QT.sb.from("cau_hinh").select("v").eq("k", "tu_xoa").maybeSingle(),
    QT.sb.from("profiles").select("id, mon_day").eq("vai_tro", "giao_vien"), QT.sb.rpc("ds_tro_giup").then((x) => x, () => ({ error: 1 }))]);
  ndTG = tg && !tg.error && Array.isArray(tg.data) ? new Set(tg.data.map((x) => x.hs_id)) : null; /* 23/12: HS trợ giúp (null = máy chủ chưa có) */
  if (error) { ndRows = []; renderND(); return QT.msg(QT.$("#ndMsg"), /does not exist|ds_nguoi_dung/.test(error.message) ? "Máy chủ chưa có chức năng phân quyền." : QT.viErr(error)); }
  ndRows = data || []; ndCoMon = !md?.error;
  if (ndCoMon) { const m = new Map((md.data || []).map((x) => [x.id, x.mon_day || []])); ndRows.forEach((r) => (r.mon_day = m.get(r.id) || [])); }
  if (cf.data?.v) ndCfg = { bat: !!cf.data.v.bat, so_ngay: Number(cf.data.v.so_ngay) || 365, gom_gv: !!cf.data.v.gom_gv };
  const con = new Set(ndRows.map((r) => r.id)); [...ndChon].forEach((id) => { if (!con.has(id)) ndChon.delete(id); });
  ndVeLop(); renderND(); renderTuXoa(); taiNhatKy(); donTepCho();
}
/* 24/12 (thầy Phong 12:14: "bên chức năng người dùng có thể lọc theo danh sách lớp"): ô chọn lớp cạnh ô lọc vai trò. */
const ND_KHACH = "__khach__", ND_SAI = "__sai__"; /* đợt U (Phong 16:39 "Đồng ý"): lọc học sinh có lớp không có trong Lớp học */
let ndLopHoc = null; async function ndTaiLopHoc() { try { const r = await QT.sb.from("lop_hoc").select("ten"); ndLopHoc = r.error ? null : new Set((r.data || []).map((x) => x.ten)); } catch (e) { ndLopHoc = null; } return ndLopHoc; }
const ndLopSai = (r) => !!(ndLopHoc && r.vai_tro === "hoc_sinh" && r.lop && !ndLopHoc.has(r.lop));
function ndKhopLop(r) { const o = QT.$("#ndLop"), v = o ? o.value : ""; if (!v) return true; if (v === ND_KHACH) return r.vai_tro === "hoc_sinh" && !r.lop; if (v === ND_SAI) return ndLopSai(r); return (r.lop || "") === v; }
function ndVeLop() {
  let o = QT.$("#ndLop");
  if (!o) { const loc = QT.$("#ndLoc"); if (!loc) return; o = QT.el("select", loc.className || "inp"); o.id = "ndLop"; o.setAttribute("aria-label", "Lọc theo lớp"); o.style.width = "auto"; loc.after(o);
    o.addEventListener("change", () => { ndChon.clear(); renderND(); }); }
  const cu = o.value, ds = [...new Set(ndRows.map((r) => r.lop).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  o.textContent = ""; o.appendChild(new Option("Mọi lớp", ""));
  ds.forEach((l) => o.appendChild(new Option("Lớp " + l + " (" + ndRows.filter((r) => r.lop === l).length + ")", l)));
  if (ndRows.some((r) => r.vai_tro === "hoc_sinh" && !r.lop)) o.appendChild(new Option("Khách vãng lai (chưa có lớp)", ND_KHACH));
  if (!ndLopHoc) ndTaiLopHoc().then((s) => { if (s && ndRows.some(ndLopSai)) ndVeLop(); });
  else { const n = ndRows.filter(ndLopSai).length; if (n) o.appendChild(new Option("⚠ Lớp chưa đúng (" + n + ")", ND_SAI)); }
  o.value = [...o.options].some((x) => x.value === cu) ? cu : "";
}
function ndLocRows() {
  const q = (QT.$("#ndTim").value || "").trim().toLowerCase(), loc = QT.$("#ndLoc").value, nn = parseInt(QT.$("#ndNgay").value, 10);
  const sap = ndXemSap ? new Set(ndSapXoa(ndCfg, 30).map((r) => r.id)) : null;
  return ndRows.filter((r) => (!q || [r.ho_ten, r.email, r.lop].some((x) => (x || "").toLowerCase().includes(q)))
    && (!loc || (loc === "khoa" ? r.bi_khoa : r.vai_tro === loc)) && ndKhopLop(r)
    && (!(nn > 0) || soNgayNghi(r) > nn) && (!sap || sap.has(r.id)));
}
function renderND() {
  const tb = QT.$("#ndBody"); tb.innerHTML = "";
  const rs = ndLocRows(), xd = rs.filter(ndXoaDuoc);
  const all = QT.$("#ndChonHet"); all.checked = xd.length > 0 && xd.every((r) => ndChon.has(r.id)); all.indeterminate = !all.checked && xd.some((r) => ndChon.has(r.id)); all.disabled = !xd.length;
  if (!rs.length) { QT.emptyRow(tb, 9, ndRows.length ? "Không có ai khớp với bộ lọc." : "Chưa có người dùng."); }
  rs.forEach((r) => {
    const tr = QT.el("tr", r.bi_khoa ? "nd-khoa" : ""), [nh, lp] = VAI[r.vai_tro] || VAI.hoc_sinh, vt = QT.el("td");
    const c0 = QT.el("td"), cb = QT.el("input"); cb.type = "checkbox"; cb.checked = ndChon.has(r.id);
    if (ndXoaDuoc(r)) { cb.setAttribute("aria-label", "Chọn " + (r.ho_ten || r.email)); cb.addEventListener("change", () => { cb.checked ? ndChon.add(r.id) : ndChon.delete(r.id); renderND(); }); }
    else { cb.disabled = true; cb.title = r.la_toi ? "Không xóa được tài khoản của chính mình." : "Không xóa được tài khoản Quản trị."; cb.setAttribute("aria-label", cb.title); }
    c0.appendChild(cb);
    vt.appendChild(QT.el("span", lp, nh)); if (ndTG && ndTG.has(r.id) && r.vai_tro === "hoc_sinh") { vt.appendChild(document.createTextNode(" ")); vt.appendChild(QT.el("span", "pill o", "⭐ HS trợ giúp")); } if (r.bi_khoa) { vt.appendChild(document.createTextNode(" ")); vt.appendChild(QT.el("span", "pill r", "🔒 Đã khóa")); }
    if (ndCoMon && r.vai_tro !== "hoc_sinh") vt.appendChild(QT.el("div", "nd-mon", r.vai_tro === "quan_tri" ? "📚 Mọi môn" : r.mon_day?.length ? "📚 " + r.mon_day.map((m) => QT.MON[m] || m).join(", ") : "📚 Chưa gán môn"));
    const ten = QT.el("td", "", r.ho_ten || "(chưa ghi tên)"); if (r.la_toi) ten.appendChild(QT.el("div", "hint", "Tài khoản của thầy"));
    const act = QT.el("td"), ar = QT.el("div", "row"); ar.style.flexWrap = "nowrap";
    ar.append(QT.btn("✎ Tên", "btn alt sm", () => suaTen(r), "Sửa họ tên của " + (r.ho_ten || r.email)), QT.btn("👤 Hồ sơ", "btn alt sm", () => xemHoSo(r), "Xem, sửa hồ sơ và lịch sử thay đổi của " + (r.ho_ten || r.email)));
    /* đợt X (thầy Phong 25/12 "chữ còn bị chèn lên nhau… không sử dụng 2 scrollbar"): thao tác phụ gom vào nút ⋯ cho mỗi dòng một hàng */
    const phu = [];
    if (!r.la_toi && ndCoMon && r.vai_tro === "giao_vien") phu.push(["📚 Môn dạy", () => ganMon(r)]);
    if (!r.la_toi && r.vai_tro === "hoc_sinh") phu.push(["🔑 Đặt lại mật khẩu (về 123456)", () => QT.datLaiMK([r], openUsers)]);
    if (!r.la_toi) phu.push(["🎓 Đổi vai trò", () => doiVai(r)], r.bi_khoa ? ["🔓 Mở khóa tài khoản", () => khoaND(r, false)] : ["🔒 Khóa tài khoản", () => khoaND(r, true)]);
    { const chinh = [["✎ Sửa tên", () => suaTen(r)], ["👤 Hồ sơ", () => xemHoSo(r)]]; const bm = QT.btn("⋯", "btn alt sm act more", () => QT.moMenu(bm, matchMedia("(max-width:1100px)").matches ? chinh.concat(phu) : phu), "Thao tác khác với " + (r.ho_ten || r.email) + ": " + phu.map((x) => x[0].replace(/^\S+\s/, "")).join(", ")); if (!phu.length) bm.classList.add("chi-hep"); ar.append(bm); tr._acts = chinh.concat(phu); }
    act.appendChild(ar);
    const hd = QT.el("td", "hint", hoatDongText(r)); hd.title = "Lần cuối: " + ngayGio(r.hoat_dong) + " · Đăng nhập gần nhất: " + ngayGio(r.dang_nhap);
    if (soNgayNghi(r) >= 180) hd.classList.add("nd-lau");
    tr.append(c0, ten, QT.el("td", "hint", QT.lopHienDN(r.email)), QT.el("td", "", r.lop || (r.vai_tro === "hoc_sinh" ? "Khách" : "")), vt, QT.el("td", "num", r.so_de || ""), QT.el("td", "num", r.so_bai || ""), hd, act);
    tb.appendChild(tr);
  });
  const nHs = ndRows.filter((r) => ndChon.has(r.id) && r.vai_tro === "hoc_sinh").length, nD = QT.$("#ndDatLai");
  if (nD) { nD.disabled = !nHs; nD.textContent = "🔑 Đặt lại mật khẩu" + (nHs ? " (" + nHs + " học sinh)" : ""); }
  const nX = QT.$("#ndXoa"); nX.disabled = !ndChon.size; nX.textContent = "🗑 Xóa người dùng" + (ndChon.size ? " (" + ndChon.size + ")" : "");
  const dem = (v) => ndRows.filter((r) => r.vai_tro === v).length;
  QT.msg(QT.$("#ndMsg"), ndRows.length + " tài khoản · " + dem("quan_tri") + " quản trị · " + dem("giao_vien") + " giáo viên · " + dem("hoc_sinh") + " học sinh" + (ndRows.some((r) => r.bi_khoa) ? " · " + ndRows.filter((r) => r.bi_khoa).length + " đang khóa" : "") + (rs.length !== ndRows.length ? " · đang hiện " + rs.length : "") + (ndChon.size ? " · đã chọn " + ndChon.size : ""), true);
}
/* Đợt M (thầy Phong 23/12 "tất cả các tính năng đều có đáp ứng thêm xóa sửa"): sửa họ tên tài khoản (RPC sua_ho_ten, mig33) */
async function suaTen(r) {
  const f = QT.el("div", "fm-o"), lb = QT.el("label", "", "Họ và tên"), i = QT.el("input", "inp"); i.id = "ndSuaTen"; lb.htmlFor = i.id; i.maxLength = 80; i.value = r.ho_ten || ""; i.autocomplete = "off"; f.append(lb, i);
  setTimeout(() => { i.focus(); i.select(); }, 60);
  const ok = await QT.dialog("✎ Sửa họ tên · " + (r.ho_ten || r.email), f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "💾 Lưu", v: 1, check: () => { if (!i.value.trim()) { QT.toast("Chưa có họ tên."); return false; } return true; } }]);
  const v = i.value.trim().replace(/\s+/g, " "); if (!ok || v === (r.ho_ten || "")) return;
  const { error } = await QT.sb.rpc("sua_ho_ten", { p_id: r.id, p_ten: v });
  if (error) return QT.toast(/does not exist|schema cache|PGRST20[0-9]|42883/i.test(error.message || error.code || "") ? "Máy chủ chưa có chức năng sửa họ tên. Thầy duyệt thẻ Supabase là dùng được." : QT.viErr(error));
  QT.toast("Đã đổi họ tên thành " + v + "."); openUsers();
}
/* Đợt S (24/12): hồ sơ người dùng (học sinh tự sửa ở trang chủ; thầy cô xem, sửa và xem lịch sử ở đây). RPC sua_ho_so, bảng lich_su_ho_so (mig35) */
const HS_TRUONG = { ho_ten: "Họ tên", lop: "Lớp", ngay_sinh: "Ngày sinh", gioi_tinh: "Giới tính", email_lien_he: "Email liên hệ", sdt_lien_he: "Số điện thoại", anh_dai_dien: "Ảnh đại diện" };
const HS_GT = { nam: "Nam", nu: "Nữ", khac: "Khác" };
const hsNgay = (v) => { if (!v) return ""; const p = String(v).slice(0, 10).split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : v; };
const hsGT = (k, v) => (v == null || v === "" ? "(trống)" : k === "ngay_sinh" ? hsNgay(v) : k === "gioi_tinh" ? HS_GT[v] || v : v);
async function xemHoSo(r) {
  const chuaCo = (e) => /does not exist|schema cache|PGRST20[0-9]|42703|42883|column/i.test((e && (e.message || e.code)) || "");
  const [p, ls] = await Promise.all([QT.sb.from("profiles").select("ho_ten, lop, ngay_sinh, gioi_tinh, email_lien_he, sdt_lien_he, anh_dai_dien").eq("id", r.id).maybeSingle(),
    QT.sb.from("lich_su_ho_so").select("truong, gia_tri_cu, gia_tri_moi, nguoi_sua, luc").eq("nguoi_dung", r.id).order("luc", { ascending: false }).limit(50)]);
  if (p.error) return QT.toast(chuaCo(p.error) ? "Máy chủ chưa có chức năng hồ sơ. Thầy duyệt thẻ Supabase (mig35) là dùng được." : QT.viErr(p.error));
  const d = p.data || {}, f = QT.el("div", "fm-luoi");
  const o = (nhan, inp, rong) => { const w = QT.el("div", "fm-o"), l = QT.el("label", "", nhan); inp.id = "ndHs" + Math.random().toString(36).slice(2, 8); l.htmlFor = inp.id; inp.classList.add("inp"); if (rong) w.style.gridColumn = "1/-1"; w.append(l, inp); f.appendChild(w); return inp; };
  const iTen = o("Họ và tên", QT.el("input"), true); iTen.maxLength = 80; iTen.value = d.ho_ten || "";
  const iNs = o("Ngày sinh", QT.el("input")); iNs.type = "date"; iNs.value = d.ngay_sinh || "";
  const iGt = o("Giới tính", QT.el("select")); [["", "Chưa chọn"], ["nam", "Nam"], ["nu", "Nữ"], ["khac", "Khác"]].forEach(([v, t]) => { const op = QT.el("option", "", t); op.value = v; iGt.appendChild(op); }); iGt.value = d.gioi_tinh || "";
  const iEm = o("Email liên hệ", QT.el("input")); iEm.type = "email"; iEm.maxLength = 120; iEm.value = d.email_lien_he || "";
  const iSd = o("Số điện thoại liên hệ", QT.el("input")); iSd.type = "tel"; iSd.maxLength = 15; iSd.value = d.sdt_lien_he || "";
  /* đợt U 24/12: quản trị đổi lớp ngay trong hộp Hồ sơ (Phong 15:27–15:28); máy chủ kiểm quyền (mig38) */
  const laHSr = r.vai_tro === "hoc_sinh"; let iLop;
  if (laHSr && QT.laQT) { if (!ndLopHoc) await ndTaiLopHoc(); iLop = o("Lớp", QT.el("select")); iLop.appendChild(new Option("Khách vãng lai (chưa có lớp)", ""));
    [...(ndLopHoc || [])].sort((a, b) => a.localeCompare(b, "vi", { numeric: true })).forEach((t) => iLop.appendChild(new Option("Lớp " + t, t)));
    if (d.lop && !(ndLopHoc && ndLopHoc.has(d.lop))) { const op = new Option("Lớp " + d.lop + " (chưa có trong Lớp học)", d.lop); op.disabled = true; iLop.appendChild(op); }
    iLop.value = d.lop || ""; }
  else if (laHSr) { iLop = o("Lớp (đổi ở Lớp học)", QT.el("input")); iLop.readOnly = true; iLop.value = d.lop || ""; }
  let xoaAnh = false;
  if (d.anh_dai_dien) { const w = QT.el("div", "fm-o"), row = QT.el("div", "row"), im = QT.el("img"); im.alt = "Ảnh đại diện"; im.style.cssText = "width:72px;height:72px;border-radius:50%;object-fit:cover;border:2px solid var(--line)";
    QT.sb.storage.from("anh-dai-dien").createSignedUrl(d.anh_dai_dien, 600).then((x) => { if (x && x.data) im.src = x.data.signedUrl; }, () => {});
    const bx = QT.btn("🗑 Xóa ảnh", "btn alt sm danger", () => { xoaAnh = true; im.style.opacity = ".3"; bx.disabled = true; bx.textContent = "Sẽ xóa khi Lưu"; }, "Xóa ảnh đại diện");
    w.style.gridColumn = "1/-1"; w.append(QT.el("label", "", "Ảnh đại diện")); row.append(im, bx); w.appendChild(row); f.appendChild(w); }
  const lsW = QT.el("details", "fm-o"), sm = QT.el("summary", "", "🕘 Lịch sử thay đổi (" + ((ls.data || []).length) + ")"), ol = QT.el("ol"); ol.style.cssText = "margin:8px 0 0;padding-left:18px;max-height:220px;overflow:auto;font-size:.9rem";
  if (ls.error) ol.appendChild(QT.el("li", "", chuaCo(ls.error) ? "Máy chủ chưa có lịch sử hồ sơ." : QT.viErr(ls.error)));
  else if (!(ls.data || []).length) ol.appendChild(QT.el("li", "", "Chưa có thay đổi nào."));
  else ls.data.forEach((x) => { const li = QT.el("li", "", (HS_TRUONG[x.truong] || x.truong) + ": " + hsGT(x.truong, x.gia_tri_cu) + " → " + hsGT(x.truong, x.gia_tri_moi)); li.appendChild(QT.el("div", "hint", ngayGio(x.luc) + (x.nguoi_sua === r.id ? " · em tự sửa" : x.nguoi_sua ? " · thầy cô sửa" : ""))); ol.appendChild(li); });
  lsW.style.gridColumn = "1/-1"; lsW.append(sm, ol); f.appendChild(lsW);
  setTimeout(() => iTen.focus(), 60);
  const ok = await QT.dialog("👤 Hồ sơ · " + (r.ho_ten || r.email), f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "💾 Lưu", v: 1, check: () => { if (iTen.value.trim().length < 2) { QT.toast("Họ tên cần ít nhất 2 ký tự."); return false; } return true; } }]);
  if (!ok) return;
  const moi = { ho_ten: iTen.value.trim().replace(/\s+/g, " "), ngay_sinh: iNs.value || "", gioi_tinh: iGt.value || "", email_lien_he: iEm.value.trim(), sdt_lien_he: iSd.value.trim() };
  if (xoaAnh) moi.anh_dai_dien = "";
  if (iLop && iLop.tagName === "SELECT" && iLop.value !== (d.lop || "")) moi.lop = iLop.value;
  const { error } = await QT.sb.rpc("sua_ho_so", { p_id: r.id, p: moi });
  if (error) return QT.toast(chuaCo(error) ? "Máy chủ chưa có chức năng hồ sơ. Thầy duyệt thẻ Supabase (mig35) là dùng được." : QT.viErr(error));
  if (xoaAnh) { try { await QT.sb.storage.from("anh-dai-dien").remove([d.anh_dai_dien]); } catch (e) {} }
  QT.toast("Đã lưu hồ sơ của " + moi.ho_ten + "." + ("lop" in moi ? (moi.lop ? " Em đã vào lớp " + moi.lop + "." : " Em về danh sách khách vãng lai.") : "")); openUsers();
}
async function doiVai(r) {
  const ten = r.ho_ten || r.email, f = QT.el("div");
  f.appendChild(QT.el("p", "hint", "Chọn vai trò mới cho " + ten + ":"));
  const laTGr = !!(ndTG && ndTG.has(r.id) && r.vai_tro === "hoc_sinh"), hienTai = laTGr ? "tro_giup" : r.vai_tro;
  const ops = [["hoc_sinh", "🎒 Học sinh", "Chỉ làm bài thi."], ...(ndTG ? [["tro_giup", "⭐ HS trợ giúp", "Học sinh được vào trang quản trị để soạn đề luyện tập và đưa câu vào ngân hàng đề chung. Không xem đề thi của thầy cô, không xem điểm của bạn khác. Em tự bật Hiện đề cho học sinh khi soạn xong."]] : []), ["giao_vien", "👩‍🏫 Giáo viên", "Vào trang quản trị, chỉ thấy đề và lớp của mình (gán môn ở nút Môn dạy)."], ["quan_tri", "🛡 Quản trị", "Toàn quyền như thầy, kể cả phân quyền và dọn dữ liệu."]];
  ops.forEach(([v, t, g]) => { const l = QT.el("label", "fld"); l.style.cssText = "display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer";
    const i = QT.el("input"); i.type = "radio"; i.name = "ndVai"; i.value = v; i.checked = v === hienTai; const b = QT.el("div"); b.append(QT.el("b", "", t), QT.el("div", "hint", g)); l.append(i, b); f.appendChild(l); });
  const k = await QT.dialog("Đổi vai trò", f, [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Lưu", v: 1 }]); if (!k) return;
  const v = f.querySelector("input[name=ndVai]:checked")?.value; if (!v || v === hienTai) return;
  if (v === "tro_giup" || laTGr) { /* HS trợ giúp: vẫn là học sinh, cấp hoặc bỏ quyền trợ giúp */
    if (v === "tro_giup" && r.vai_tro !== "hoc_sinh") { const e1 = (await QT.sb.rpc("dat_vai_tro", { p_id: r.id, p_vai: "hoc_sinh" })).error; if (e1) return QT.toast(QT.viErr(e1)); }
    const e2 = (await QT.sb.rpc("dat_tro_giup", { p_ids: [r.id], p_bat: v === "tro_giup" })).error; if (e2) return QT.toast(QT.viErr(e2));
    if (v !== "tro_giup" && v !== "hoc_sinh") { if (v === "quan_tri" && !(await QT.dialog("Cấp quyền quản trị?", ten + " sẽ có toàn quyền như thầy: thấy mọi đề, mọi lớp, đổi vai trò và khóa người khác, dọn dữ liệu.", [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Cấp quyền", v: 1 }]))) { openUsers(); return; }
      const e3 = (await QT.sb.rpc("dat_vai_tro", { p_id: r.id, p_vai: v })).error; if (e3) return QT.toast(QT.viErr(e3)); }
    QT.toast(v === "tro_giup" ? "Đã cấp quyền HS trợ giúp cho " + ten + ". Em đăng nhập trang Quản trị bằng tài khoản học sinh của mình." : "Đã bỏ quyền HS trợ giúp của " + ten + (v === "hoc_sinh" ? "." : ", đổi thành " + VAI[v][0].replace(/^\S+ /, "") + "."));
    try { window.dispatchEvent(new CustomEvent("hctp:tro-giup-doi")); } catch (x) {} openUsers(); return; }
  if (v === "quan_tri" && !(await QT.dialog("Cấp quyền quản trị?", ten + " sẽ có toàn quyền như thầy: thấy mọi đề, mọi lớp, đổi vai trò và khóa người khác, dọn dữ liệu.", [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Cấp quyền", v: 1 }]))) return;
  const { error } = await QT.sb.rpc("dat_vai_tro", { p_id: r.id, p_vai: v });
  if (error) return QT.toast(QT.viErr(error));
  QT.toast("Đã đổi " + ten + " thành " + VAI[v][0].replace(/^\S+ /, "") + "."); openUsers();
}
async function ganMon(r) {
  const ten = r.ho_ten || r.email, f = QT.el("div"), co = new Set(r.mon_day || []);
  f.appendChild(QT.el("p", "hint", "Tích các môn " + ten + " dạy. Giáo viên chỉ soạn đề, ngân hàng câu hỏi ở các môn này; xem được đề và điểm của mọi giáo viên cùng môn, nhưng chỉ sửa, xóa đề của mình. Không tích môn nào thì như cũ: soạn mọi môn, chỉ thấy đề của mình."));
  const ls = QT.el("div", "nd-monds");
  Object.entries(QT.MON).forEach(([k, t]) => { const l = QT.el("label", "nd-monchk"), i = QT.el("input"); i.type = "checkbox"; i.value = k; i.checked = co.has(k); l.append(i, document.createTextNode(" " + t)); ls.appendChild(l); });
  f.appendChild(ls);
  const k = await QT.dialog("Môn dạy của " + ten, f, [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Lưu", v: 1 }]); if (!k) return;
  const ds = QT.$$("input:checked", f).map((i) => i.value);
  const { data, error } = await QT.sb.rpc("dat_mon_gv", { p_id: r.id, p_mon: ds });
  if (error) return QT.toast(/dat_mon_gv|does not exist/.test(error.message) ? "Máy chủ chưa có chức năng gán môn." : QT.viErr(error));
  const v = Array.isArray(data) ? data : ds;
  QT.toast("Đã lưu môn dạy của " + ten + ": " + (v.length ? v.map((m) => QT.MON[m] || m).join(", ") : "chưa gán môn (soạn mọi môn)") + "."); openUsers();
}
async function khoaND(r, khoa) {
  const ten = r.ho_ten || r.email;
  const k = await QT.dialog(khoa ? "Khóa tài khoản?" : "Mở khóa tài khoản?", khoa ? ten + " sẽ bị đăng xuất ngay và không đăng nhập được nữa cho tới khi thầy mở khóa. Đề, bài làm và điểm vẫn giữ nguyên." : ten + " sẽ đăng nhập lại được như cũ.",
    [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: khoa ? "Khóa" : "Mở khóa", v: 1, cls: khoa ? "danger" : "" }]); if (!k) return;
  const { error } = await QT.sb.rpc("khoa_nguoi_dung", { p_id: r.id, p_khoa: khoa });
  if (error) return QT.toast(QT.viErr(error));
  QT.toast((khoa ? "Đã khóa " : "Đã mở khóa ") + ten + "."); openUsers();
}

/* ---------- xuất Excel trước khi xóa ---------- */
async function xuatND(rs, tenFile) {
  try {
    await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new();
    const vaiTen = (v) => (VAI[v] || VAI.hoc_sinh)[0].replace(/^\S+ /, "");
    const a1 = [["Họ và tên", "Email", "Lớp", "Vai trò", "Số đề", "Bài đã nộp", "Hoạt động lần cuối", "Tạo tài khoản"]]
      .concat(rs.map((r) => [r.ho_ten || "", r.email || "", r.lop || "", vaiTen(r.vai_tro), r.so_de || 0, r.so_bai || 0, r.hoat_dong ? new Date(r.hoat_dong).toLocaleString("vi-VN") : "", r.tao_luc ? new Date(r.tao_luc).toLocaleString("vi-VN") : ""]));
    const w1 = X.utils.aoa_to_sheet(a1); w1["!cols"] = [{ wch: 26 }, { wch: 28 }, { wch: 8 }, { wch: 11 }, { wch: 7 }, { wch: 9 }, { wch: 18 }, { wch: 18 }];
    X.utils.book_append_sheet(wb, w1, "Nguoi dung");
    const ids = rs.filter((r) => r.so_bai).map((r) => r.id), ten = new Map(rs.map((r) => [r.id, r])), a2 = [["Họ và tên", "Lớp", "Email", "Đề", "Lần", "Điểm", "Thang điểm", "Nộp lúc"]];
    for (let i = 0; i < ids.length; i += 100) {
      const { data, error } = await QT.sb.from("bai_lam").select("hoc_sinh,lan,diem,nop_luc,de_thi(tieu_de,thang_diem)").in("hoc_sinh", ids.slice(i, i + 100)).not("nop_luc", "is", null).order("nop_luc").limit(20000);
      if (error) throw error;
      (data || []).forEach((b) => { const r = ten.get(b.hoc_sinh) || {}; a2.push([r.ho_ten || "", r.lop || "", r.email || "", b.de_thi?.tieu_de || "", b.lan || 1, b.diem == null ? "" : Number(b.diem), b.de_thi?.thang_diem ?? "", b.nop_luc ? new Date(b.nop_luc).toLocaleString("vi-VN") : ""]); });
    }
    const w2 = X.utils.aoa_to_sheet(a2); w2["!cols"] = [{ wch: 26 }, { wch: 8 }, { wch: 28 }, { wch: 32 }, { wch: 5 }, { wch: 7 }, { wch: 9 }, { wch: 18 }];
    X.utils.book_append_sheet(wb, w2, "Bai lam");
    X.writeFile(wb, tenFile || "nguoi-dung.xlsx"); return true;
  } catch (e) { QT.toast(QT.viErr(e)); return false; }
}
function nutXuat(rs, tenFile) {
  const p = QT.el("p"), b = QT.btn("⬇ Xuất Excel trước (tên, lớp, điểm các bài)", "btn alt sm", async () => { b.disabled = true; if (await xuatND(rs, tenFile)) b.textContent = "✓ Đã xuất, thầy mở file kiểm tra"; b.disabled = false; });
  p.appendChild(b); return p;
}
function dsTenND(rs) { const t = rs.slice(0, 6).map((r) => (r.ho_ten || r.email) + (r.lop ? " (" + r.lop + ")" : "")).join(", "); return t + (rs.length > 6 ? " và " + (rs.length - 6) + " người nữa" : ""); }

/* ---------- xóa tay ---------- */
async function xoaND(rs) {
  rs = rs.filter(ndXoaDuoc); if (!rs.length) return;
  const bai = rs.reduce((s, r) => s + (r.so_bai || 0), 0), gv = rs.filter((r) => r.vai_tro === "giao_vien"), de = gv.reduce((s, r) => s + (r.so_de || 0), 0), f = QT.el("div");
  f.appendChild(QT.el("p", "", "Xóa " + (rs.length === 1 ? "tài khoản " : rs.length + " tài khoản: ") + dsTenND(rs) + "."));
  f.appendChild(QT.el("p", "", "Tài khoản và dữ liệu đi kèm sẽ bị xóa theo: " + (bai ? bai + " bài đã nộp cùng điểm, ảnh và tệp đính kèm" : "không có bài đã nộp") + ", tin nhắn hỏi giáo viên khi thi, lịch sử thi. Không khôi phục được."));
  if (gv.length) f.appendChild(QT.el("p", "", "Có " + gv.length + " giáo viên" + (de ? ": " + de + " đề họ soạn vẫn giữ lại và chỉ Quản trị còn quản lý được." : ".")));
  f.appendChild(nutXuat(rs, "truoc-khi-xoa-" + new Date().toISOString().slice(0, 10) + ".xlsx"));
  f.appendChild(QT.el("p", "hint", "Tên trong Danh sách lớp vẫn giữ; ai muốn học tiếp thì đăng ký lại bằng email."));
  const [w, o] = QT.oNhap("Gõ chữ XÓA để xác nhận", "", "XÓA"); f.appendChild(w);
  if (!(await QT.dialog("Xóa " + rs.length + " người dùng?", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa vĩnh viễn", v: 1, cls: "danger", check: () => { if (QT.D.boDau(o.value.trim()) !== "xoa") { QT.toast("Chưa gõ đúng chữ XÓA."); return false; } return true; } }]))) return;
  const { data, error } = await QT.sb.rpc("xoa_nguoi_dung", { p_ids: rs.map((r) => r.id) });
  if (error) return QT.toast(/does not exist|xoa_nguoi_dung/.test(error.message) ? "Máy chủ chưa có chức năng xóa người dùng." : QT.viErr(error));
  rs.forEach((r) => ndChon.delete(r.id)); QT.toast("Đã xóa " + (data || 0) + " người dùng."); await donTepCho(); openUsers();
}
// ảnh, tệp bài làm của người đã xóa: máy chủ ghi tên vào tep_cho_xoa, trang quản trị dọn khỏi kho
async function donTepCho() {
  try {
    const { data } = await QT.sb.from("tep_cho_xoa").select("ten").limit(1000); const ten = (data || []).map((t) => t.ten); if (!ten.length) return;
    for (let i = 0; i < ten.length; i += 100) { const p = ten.slice(i, i + 100); const { error } = await QT.sb.storage.from("bai-lam").remove(p); if (error) return; await QT.sb.from("tep_cho_xoa").delete().in("ten", p); }
  } catch { /* lần sau dọn tiếp */ }
}

/* ---------- tự xóa tài khoản không hoạt động ---------- */
function renderTuXoa() {
  const bx = QT.$("#ndTuXoa"); bx.innerHTML = "";
  const h = QT.el("div", "row"); h.style.cssText = "justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap";
  const sw = QT.el("label", "nd-sw"), cb = QT.el("input"); cb.type = "checkbox"; cb.checked = ndCfg.bat; cb.id = "ndBat";
  sw.append(cb, QT.el("span", "", "Tự xóa tài khoản không hoạt động quá"));
  const so = QT.el("input", "inp"); so.type = "number"; so.min = 30; so.max = 3650; so.value = ndCfg.so_ngay; so.id = "ndSoNgay"; so.style.cssText = "width:90px;display:inline-block"; so.setAttribute("aria-label", "Số ngày không hoạt động");
  sw.append(so, QT.el("span", "", "ngày"));
  const gvl = QT.el("label", "nd-sw"), gvc = QT.el("input"); gvc.type = "checkbox"; gvc.checked = ndCfg.gom_gv; gvc.id = "ndGomGV"; gvl.append(gvc, QT.el("span", "", "Gồm cả giáo viên"));
  const luu = QT.btn("Lưu", "btn sm", () => luuTuXoa(cb.checked, parseInt(so.value, 10), gvc.checked)); luu.id = "ndLuuTX";
  const l = QT.el("div", "row"); l.style.cssText = "gap:12px;align-items:center;flex-wrap:wrap"; l.append(sw, gvl, luu);
  h.appendChild(l); h.appendChild(QT.el("span", ndCfg.bat ? "pill g" : "pill m", ndCfg.bat ? "Đang bật" : "Đang tắt")); bx.appendChild(h);
  bx.appendChild(QT.el("p", "hint", "Chạy mỗi ngày lúc 2 giờ sáng. Không bao giờ xóa tài khoản Quản trị" + (ndCfg.gom_gv ? "." : " và Giáo viên (trừ khi thầy tích “Gồm cả giáo viên”).") + " Hoạt động tính cả đăng nhập, làm bài, nhắn tin, soạn đề. Ít nhất 30 ngày."));
  const sap = ndSapXoa(ndCfg, 30), p = QT.el("p");
  if (ndCfg.bat) {
    p.append(QT.el("b", "", sap.length ? "⏳ " + sap.length + " tài khoản sắp bị xóa trong 30 ngày tới." : "Không có tài khoản nào sắp bị xóa trong 30 ngày tới."));
    if (sap.length) { p.append(" "); const xb = QT.btn(ndXemSap ? "Hiện tất cả" : "Xem danh sách", "btn alt sm", () => { ndXemSap = !ndXemSap; renderTuXoa(); renderND(); }); p.appendChild(xb);
      p.append(" "); p.appendChild(QT.btn("⬇ Xuất Excel", "btn alt sm", () => xuatND(sap, "sap-bi-xoa-" + new Date().toISOString().slice(0, 10) + ".xlsx"))); }
  } else { ndXemSap = false; p.appendChild(QT.el("span", "hint", "Đang tắt: không tài khoản nào bị xóa tự động.")); }
  bx.appendChild(p);
}
async function luuTuXoa(bat, soNgay, gomGv) {
  if (!(soNgay >= 30 && soNgay <= 3650)) return QT.toast("Số ngày từ 30 đến 3650.");
  const moi = { bat, so_ngay: soNgay, gom_gv: gomGv };
  if (bat) {
    const ngay = ndSapXoa(moi, 0), sap = ndSapXoa(moi, 30), f = QT.el("div");
    f.appendChild(QT.el("p", "", "Mỗi ngày lúc 2 giờ sáng, tài khoản không hoạt động quá " + soNgay + " ngày sẽ bị xóa cùng bài làm, điểm, ảnh, tệp và tin nhắn" + (gomGv ? ", kể cả giáo viên." : ". Không xóa Quản trị và Giáo viên.")));
    f.appendChild(QT.el("p", "", ngay.length ? "⚠ Lần chạy tới sẽ xóa ngay " + ngay.length + " tài khoản: " + dsTenND(ngay) + "." : "Lần chạy tới chưa xóa ai." + (sap.length ? " Trong 30 ngày tới có " + sap.length + " tài khoản sẽ tới hạn." : "")));
    if (ngay.length || sap.length) f.appendChild(nutXuat(ngay.length ? ngay : sap, "sap-bi-xoa-" + new Date().toISOString().slice(0, 10) + ".xlsx"));
    if (!(await QT.dialog("Bật tự xóa tài khoản?", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Bật tự xóa", v: 1, cls: "danger" }]))) return;
  }
  const { data, error } = await QT.sb.from("cau_hinh").upsert({ k: "tu_xoa", v: moi, cap_nhat: new Date().toISOString() }).select("k");
  if (error || !data?.length) return QT.toast(error ? QT.viErr(error) : "Chỉ quản trị được đổi cài đặt này.");
  ndCfg = moi; QT.toast(bat ? "Đã bật tự xóa sau " + soNgay + " ngày không hoạt động." : "Đã lưu: tự xóa đang tắt."); renderTuXoa(); renderND();
}
async function taiNhatKy() {
  const bx = QT.$("#ndNhatKy"); bx.innerHTML = "";
  const { data, error } = await QT.sb.from("nhat_ky_xoa").select("*").order("luc", { ascending: false }).limit(20);
  if (error) return;
  if (!data?.length) { bx.appendChild(QT.el("p", "hint", "Chưa xóa ai.")); return; }
  const ul = QT.el("ul", "nd-nky");
  data.forEach((x) => { const ai = [x.so_hs ? x.so_hs + " học sinh" : "", x.so_gv ? x.so_gv + " giáo viên" : ""].filter(Boolean).join(", ") || "0 tài khoản";
    ul.appendChild(QT.el("li", "", ngayGio(x.luc) + " · " + (x.kieu === "tu_dong" ? "Tự xóa (quá " + x.so_ngay + " ngày)" : (x.boi_ten || "Quản trị") + " xóa tay") + " · " + ai + (x.so_bai ? " · " + x.so_bai + " bài làm" : ""))); });
  bx.appendChild(ul);
}

QT.$("#ndTim").addEventListener("input", renderND); QT.$("#ndLoc").addEventListener("change", renderND); QT.$("#ndNgay").addEventListener("input", renderND);
QT.$("#ndChonHet").addEventListener("change", (e) => { ndLocRows().filter(ndXoaDuoc).forEach((r) => (e.target.checked ? ndChon.add(r.id) : ndChon.delete(r.id))); renderND(); });
QT.$("#ndXoa").addEventListener("click", () => xoaND(ndRows.filter((r) => ndChon.has(r.id))));
QT.$("#ndDatLai")?.addEventListener("click", () => QT.datLaiMK(ndRows.filter((r) => ndChon.has(r.id) && r.vai_tro === "hoc_sinh"), openUsers));
QT.$("#ndXuat").addEventListener("click", () => xuatND(ndLocRows(), "nguoi-dung-" + new Date().toISOString().slice(0, 10) + ".xlsx"));
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
  { t: "Lọc người dùng theo lớp, đặt lại mật khẩu học sinh", go: "users",
    k: "loc theo lop loc lop danh sach lop nguoi dung lop dat lai mat khau reset mat khau quen mat khau 123456 hoc sinh chua co lop tai khoan hoc sinh o dau",
    b: "Đặt lại mật khẩu chỉ nằm ở Người dùng (Lớp học chỉ còn thêm, xóa, sửa học sinh và danh sách lớp).\n• Quản trị: “Người dùng & phân quyền” → ô “Mọi lớp” chọn lớp (hoặc “Học sinh chưa có lớp”) → tích các em → “🔑 Đặt lại MK”, hoặc nút “⋯” trên từng dòng → “Đặt lại mật khẩu”.\n• Giáo viên: nút “Người dùng” ở cột trái → ô “Mọi lớp” chọn lớp, ô tìm tên → tích các em → “🔑 Đặt lại mật khẩu”.\nMật khẩu về 123456, lần đăng nhập sau em phải đặt mật khẩu mới." },
  { t: "Xem, sửa hồ sơ học sinh và lịch sử thay đổi", go: "users",
    k: "ho so hoc sinh xem ho so sua ho so ngay sinh gioi tinh anh dai dien email lien he so dien thoai lich su doi ten lich su thay doi hoc sinh tu sua ten ai doi ten",
    b: "Người dùng > bấm “👤 Hồ sơ” ở dòng tài khoản: xem và sửa họ tên, ngày sinh, giới tính, email, số điện thoại liên hệ, xóa ảnh đại diện, rồi 💾 Lưu.\n• “🕘 Lịch sử thay đổi” ghi mọi lần đổi (cả học sinh tự sửa), kèm giờ và ai sửa.\n• Học sinh tự sửa hồ sơ ở trang chủ: nút tài khoản > “👤 Hồ sơ của em”. Học sinh tự chọn lớp của mình trong hồ sơ (bấm Lưu là vào lớp đó, mỗi ngày đổi tối đa 3 lần); mã định danh học sinh không tự sửa được.\n• Giáo viên xem, sửa hồ sơ học sinh; quản trị sửa được mọi tài khoản." },
  { t: "Sửa họ tên tài khoản", go: "users",
    k: "sua ho ten doi ten tai khoan sai ten go nham ten sua ten giao vien sua ten hoc sinh chinh sua nguoi dung",
    b: "Người dùng > bấm “✎ Tên” ở dòng tài khoản > gõ họ tên mới > 💾 Lưu. Quản trị sửa được mọi tài khoản; giáo viên sửa được họ tên học sinh." },
    { t: "Thêm người dùng: từng người hoặc nhiều người", go: "hs",
      k: "them nguoi dung them hoc sinh tao tai khoan tao tai khoan hang loat tao nhieu tai khoan cap tai khoan nhap excel csv dan danh sach them mot em them giao vien ten dang nhap khong can email khong co email mat khau dau 123456 tai khoan cho ca lop",
      b: "Giáo viên: “Lớp học” → “➕ Thêm học sinh mới” (ở khung Các lớp), hoặc “Người dùng” → “➕ Thêm học sinh”. Quản trị: “Người dùng & phân quyền” → “➕ Thêm người dùng” (thêm được cả giáo viên).\n• Thêm một em: điền Họ và tên, Email hoặc tên đăng nhập, Lớp, bấm Tạo tài khoản.\n• Thêm nhiều em: dán danh sách, mỗi dòng “Họ và tên; email hoặc tên đăng nhập; lớp”, hoặc bấm “Tải lên file Excel/CSV” (cột Họ và tên, Lớp, Email hoặc Tên đăng nhập; kéo thả file vào được).\n• Không cần email: chỉ cần tên đăng nhập (chữ thường không dấu, số, dấu chấm, gạch; 3–30 ký tự), ví dụ an.nguyen. Học sinh đăng nhập bằng đúng tên đó.\n• Mật khẩu đầu mặc định 123456; lần đầu đăng nhập các em phải đổi mật khẩu mới.\n• Cột Kết quả báo dòng nào tạo được, dòng nào lỗi (trùng tên đăng nhập, lớp chưa có…). Lớp phải được tạo trước ở thẻ 🏫 Lớp học.\nGiáo viên chỉ tạo được tài khoản học sinh." }
]); } catch (e) {}
