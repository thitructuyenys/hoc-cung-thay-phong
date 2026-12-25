/* Ngân hàng câu hỏi, giám sát, chấm, thống kê, học sinh, dung lượng.
   Module quản trị "thi-quan-ly" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_c.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  EMAIL_RE: { get: () => EMAIL_RE, configurable: true, enumerable: true },
  KHO_CHINH_QT: { get: () => KHO_CHINH_QT, configurable: true, enumerable: true },
  MB: { get: () => MB, configurable: true, enumerable: true },
  boGiamSat: { get: () => boGiamSat, configurable: true, enumerable: true },
  datLaiMK: { get: () => datLaiMK, configurable: true, enumerable: true },
  dlCuoi: { get: () => dlCuoi, set: (v) => { dlCuoi = v; }, configurable: true, enumerable: true },
  docFileDanhSach: { get: () => docFileDanhSach, configurable: true, enumerable: true },
  docDanhSach: { get: () => docDanhSach, configurable: true, enumerable: true },
  lRows: { get: () => lRows, set: (v) => { lRows = v; }, configurable: true, enumerable: true },
  mBocChoDeMoi: { get: () => mBocChoDeMoi, configurable: true, enumerable: true },
  moDungLuong: { get: () => moDungLuong, configurable: true, enumerable: true },
  nhapDanhSachFile: { get: () => nhapDanhSachFile, configurable: true, enumerable: true },
  oNhap: { get: () => oNhap, configurable: true, enumerable: true },
  openBank: { get: () => openBank, configurable: true, enumerable: true },
  openGrade: { get: () => openGrade, configurable: true, enumerable: true },
  openHS: { get: () => openHS, configurable: true, enumerable: true },
  openLive: { get: () => openLive, configurable: true, enumerable: true },
  openStats: { get: () => openStats, configurable: true, enumerable: true },
  qCache: { get: () => qCache, set: (v) => { qCache = v; }, configurable: true, enumerable: true },
  renderLive: { get: () => renderLive, configurable: true, enumerable: true },
  taiDungLuong: { get: () => taiDungLuong, configurable: true, enumerable: true },
  taiTK: { get: () => taiTK, configurable: true, enumerable: true },
  thanhDL: { get: () => thanhDL, configurable: true, enumerable: true },
});

/* ---------- ngân hàng câu hỏi ---------- */
let bank = [];
(() => { const l = QT.$("#bLoai"); l.appendChild(new Option("Mọi loại câu", "")); Object.entries(QT.LOAI).forEach(([k, v]) => l.appendChild(new Option(v, k)));
  const m = QT.$("#bMuc"); m.appendChild(new Option("Mọi mức độ", "")); Object.entries(QT.MUC).forEach(([k, v]) => m.appendChild(new Option(v, k))); })();
["#bMon", "#bKhoi", "#bLoai", "#bMuc", "#bChuDe"].forEach((s) => QT.$(s).addEventListener("change", renderBank)); QT.$("#bSearch").addEventListener("input", renderBank);
QT.$("#btnBankNew").addEventListener("click", () => suaBank(null));
let bankDung = new Map(), bSel = new Set();
const coCotTroChoi = () => !bank.length || bank.some((c) => "cho_tro_choi" in c);
const choiDuoc = (c) => ["tn", "ds", "tln"].includes(c.loai);
async function datTroChoi(ds, bat) { // bật/tắt "Dùng cho trò chơi" cho các câu trong ds
  const ids = ds.filter((c) => choiDuoc(c) && !!c.cho_tro_choi !== bat).map((c) => c.id);
  const boQua = ds.filter((c) => !choiDuoc(c)).length;
  if (!ids.length) { QT.toast(bat ? "Các câu này đã dùng cho trò chơi rồi" + (boQua ? " (câu tự luận không dùng được)" : "") : "Các câu này đang không dùng cho trò chơi"); return false; }
  if (bat && !(await QT.dialog("Cho trò chơi dùng " + ids.length + " câu?", "Học sinh và khách sẽ tự luyện được các câu này trong trang Trò chơi (đáp án không gửi về máy, máy chủ chấm từng câu). Câu dành cho đề kiểm tra thì thầy cô đừng bật." + (boQua ? " " + boQua + " câu tự luận được bỏ qua." : ""), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Cho dùng", v: 1 }]))) return false;
  for (let i = 0; i < ids.length; i += 200) { const { error } = await QT.sb.from("ngan_hang").update({ cho_tro_choi: bat }).in("id", ids.slice(i, i + 200)); if (error) { QT.toast(QT.viErr(error)); return false; } }
  const set = new Set(ids); bank.forEach((c) => { if (set.has(c.id)) c.cho_tro_choi = bat; });
  QT.toast((bat ? "Đã cho trò chơi dùng " : "Đã tắt trò chơi cho ") + ids.length + " câu"); return true;
}
async function openBank() {
  QT.show("vBank"); QT.setNav("bank"); QT.msg(QT.$("#bMsg"), "Đang tải...", true);
  const [a, b] = await Promise.all([QT.sb.from("ngan_hang").select("*").order("created_at", { ascending: false }).limit(5000), QT.sb.rpc("lich_su_ngan_hang")]);
  if (a.error) { bank = []; QT.msg(QT.$("#bMsg"), QT.viErr(a.error)); } else { bank = a.data || []; QT.msg(QT.$("#bMsg"), ""); }
  bankDung = new Map(); (Array.isArray(b.data) ? b.data : []).forEach((r) => { if (!bankDung.has(r.nh_id)) bankDung.set(r.nh_id, []); bankDung.get(r.nh_id).push(r); });
  const ids = new Set(bank.map((c) => c.id)); bSel.forEach((id) => { if (!ids.has(id)) bSel.delete(id); });
  const s = QT.$("#bChuDe"), v = s.value; s.innerHTML = ""; s.appendChild(new Option("Mọi chủ đề", "")); s.appendChild(new Option("(Chưa có chủ đề)", "__"));
  [...new Set(bank.map((c) => c.chu_de).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi")).forEach((c) => s.appendChild(new Option(c, c))); s.value = [...s.options].some((o) => o.value === v) ? v : "";
  renderBank();
}
function locBank(boQuaChuDe) {
  const kw = QT.D.boDau(QT.$("#bSearch").value), f = { mon: QT.$("#bMon").value, khoi: QT.$("#bKhoi").value, loai: QT.$("#bLoai").value, muc_do: QT.$("#bMuc").value }, cd = QT.$("#bChuDe").value;
  return bank.filter((c) => Object.entries(f).every(([k, v]) => !v || c[k] === v) && (boQuaChuDe || !cd || (cd === "__" ? !c.chu_de : c.chu_de === cd)) && (!kw || QT.D.boDau(QT.HT.vanBan(c.noi_dung)).includes(kw)));
}
function veCay() {
  const cay = QT.$("#bCay"); if (!cay) return; cay.innerHTML = ""; const cd = QT.$("#bChuDe").value, ds = locBank(true), nhom = new Map();
  ds.forEach((c) => { const k = c.chu_de || "__"; if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(c); });
  cay.appendChild(QT.el("div", "nh-cay-t", "📁 Chủ đề"));
  const muc = (arr) => Object.entries(QT.MUC_NGAN).map(([k, v]) => [v, arr.filter((c) => c.muc_do === k).length]).filter(([, n]) => n).map(([v, n]) => v + " " + n).join(" · ");
  const item = (val, ten, arr) => { const b = QT.btn("", "nh-cd" + (cd === val ? " on" : "")); b.append(QT.el("b", "", ten), QT.el("span", "n", String(arr.length)), QT.el("small", "", muc(arr) || "trống"));
    const ntc = arr.filter((c) => c.cho_tro_choi).length; if (ntc) { b.title = ntc + " câu dùng cho trò chơi"; b.querySelector("small").append(" · 🎮 " + ntc); }
    b.addEventListener("click", () => { QT.$("#bChuDe").value = val; renderBank(); }); cay.appendChild(b); };
  item("", "Tất cả", ds);
  [...nhom.keys()].filter((k) => k !== "__").sort((a, b) => a.localeCompare(b, "vi")).forEach((k) => item(k, k, nhom.get(k)));
  if (nhom.has("__")) item("__", "Chưa có chủ đề", nhom.get("__"));
  if (cd && cd !== "__") { const r = QT.el("div", "nh-cay-act");
    r.append(QT.btn("✎ Đổi tên chủ đề", "btn alt sm", () => doiTenChuDe(cd)), QT.btn("📝 Tạo đề từ chủ đề này", "btn sm", () => taoDeTuChuDe(cd)));
    if (coCotTroChoi()) { const tc = (nhom.get(cd) || []).filter(choiDuoc), het = tc.length && tc.every((c) => c.cho_tro_choi);
      if (tc.length) r.append(QT.btn(het ? "🎮 Tắt trò chơi cho chủ đề này" : "🎮 Cho trò chơi dùng chủ đề này", het ? "btn alt sm" : "btn alt sm", async () => { if (await datTroChoi(nhom.get(cd) || [], !het)) renderBank(); },
        het ? "Học sinh không tự luyện chủ đề này trong trang Trò chơi nữa" : "Học sinh và khách tự luyện được chủ đề này trong trang Trò chơi")); }
    cay.appendChild(r); }
}
function renderBank() {
  const list = locBank(false);
  const k = QT.$("#bKpi"); k.innerHTML = "";
  [["Câu trong ngân hàng", bank.length], ...Object.entries(QT.LOAI_NGAN).map(([lo, t]) => [t, bank.filter((c) => c.loai === lo).length]), ...(coCotTroChoi() ? [["Dùng cho trò chơi", bank.filter((c) => c.cho_tro_choi).length]] : []), ["Đang lọc", list.length]]
    .forEach(([a, b]) => { const c = QT.el("div", "card kpi"); c.style.marginTop = "0"; c.append(QT.el("b", "", String(b)), QT.el("span", "", a)); k.appendChild(c); });
  veCay(); veChon();
  const tb = QT.$("#bBody"); tb.innerHTML = ""; const all = QT.$("#bAll"); if (all) { all.checked = list.length > 0 && list.slice(0, 400).every((c) => bSel.has(c.id)); all.onchange = () => { list.slice(0, 400).forEach((c) => (all.checked ? bSel.add(c.id) : bSel.delete(c.id))); renderBank(); }; }
  if (!list.length) return QT.emptyRow(tb, 8, bank.length ? "Không có câu nào khớp bộ lọc." : "Ngân hàng đang trống. Thầy bấm “⬆ Nhập câu hỏi theo chủ đề” để nhập cả file Word/Excel, bấm “+ Thêm câu”, hoặc mở một đề đã soạn rồi bấm “Đưa vào ngân hàng”.");
  list.slice(0, 400).forEach((c) => { const tr = QT.el("tr"); const nd = QT.el("td"); const v = QT.el("div"); QT.HT.vao(v, c.noi_dung); v.style.cssText = "max-height:5.5em;overflow:hidden"; nd.appendChild(v);
    if (c.hinh?.length) nd.appendChild(QT.el("span", "pill m", c.hinh.length + " hình"));
    if (c.cho_tro_choi) { const p = QT.el("span", "pill g", "🎮 Trò chơi"); p.title = "Câu này dùng cho trò chơi (học sinh tự luyện được)"; nd.appendChild(p); }
    const ck = QT.el("td"); const cb = QT.el("input"); cb.type = "checkbox"; cb.checked = bSel.has(c.id); cb.setAttribute("aria-label", "Chọn câu"); cb.addEventListener("change", () => { cb.checked ? bSel.add(c.id) : bSel.delete(c.id); veChon(); }); ck.appendChild(cb);
    const du = bankDung.get(c.id) || [], dt = QT.el("td", "hint");
    if (du.length) { dt.textContent = du.length + " đề"; dt.title = du.map((r) => r.tieu_de + " (" + new Date(r.ngay).toLocaleDateString("vi-VN") + ")").join("\n"); dt.appendChild(QT.el("small", "", " · gần nhất " + new Date(du[0].ngay).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }))); }
    else dt.textContent = "Chưa dùng";
    const act = QT.el("td"); const r = QT.el("div", "row"); r.style.flexWrap = "nowrap";
    r.append(QT.btn("Sửa", "btn alt sm", () => suaBank(c)), QT.btn("Xóa", "btn danger sm", async () => {
      if (!(await QT.dialog("Xóa câu khỏi ngân hàng?", "Câu đã rút vào các đề vẫn giữ nguyên trong đề.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa", v: 1, cls: "danger" }]))) return;
      const { error } = await QT.sb.from("ngan_hang").delete().eq("id", c.id); if (error) return QT.toast(QT.viErr(error)); bank = bank.filter((x) => x !== c); bSel.delete(c.id); QT.donHinh(c.hinh || []); renderBank(); QT.toast("Đã xóa"); }));
    act.appendChild(r);
    tr.append(ck, QT.el("td", "", QT.LOAI_NGAN[c.loai]), QT.el("td", "", QT.MUC_NGAN[c.muc_do] || ""), QT.el("td", "", c.chu_de || ""), nd, dt, QT.el("td", "hint", (QT.MON[c.mon] || c.mon) + " · " + (c.khoi === "chung" ? "chung" : "lớp " + c.khoi)), act); tb.appendChild(tr); });
  if (list.length > 400) QT.msg(QT.$("#bMsg"), "Đang hiện 400/" + list.length + " câu. Thầy lọc thêm để thấy câu khác.", true);
}
function veChon() {
  const bar = QT.$("#bChon"); if (!bar) return; bar.hidden = !bSel.size; bar.innerHTML = ""; if (!bSel.size) return;
  bar.append(QT.el("b", "", "Đã chọn " + bSel.size + " câu"), QT.btn("📁 Chuyển chủ đề", "btn alt sm", chuyenChuDe), QT.btn("🎚 Đổi mức độ", "btn alt sm", doiMucDo), ...(coCotTroChoi() ? [QT.btn("🎮 Cho trò chơi dùng", "btn alt sm", async () => { if (await datTroChoi(bank.filter((c) => bSel.has(c.id)), true)) renderBank(); }), QT.btn("Tắt trò chơi", "btn alt sm", async () => { if (await datTroChoi(bank.filter((c) => bSel.has(c.id)), false)) renderBank(); })] : []), QT.btn("🗑 Xóa các câu đã chọn", "btn danger sm", xoaNhieuCau), QT.btn("Bỏ chọn", "btn alt sm", () => { bSel.clear(); renderBank(); }));
}
async function capNhatNhieu(patch, loiMsg) {
  const ids = [...bSel]; for (let i = 0; i < ids.length; i += 200) { const { error } = await QT.sb.from("ngan_hang").update(patch).in("id", ids.slice(i, i + 200)); if (error) { QT.toast(QT.viErr(error)); return false; } }
  return true;
}
async function chuyenChuDe() {
  if (!QT.$("#dsChuDe")) await QT.taiChuDe();
  const box = QT.el("div"); box.appendChild(QT.el("p", "hint", "Chuyển " + bSel.size + " câu sang chủ đề (gõ tên mới hoặc chọn tên có sẵn, để trống là bỏ chủ đề):"));
  const i = QT.el("input", "inp"); i.maxLength = 120; i.setAttribute("list", "dsChuDe"); i.setAttribute("aria-label", "Chủ đề mới"); box.appendChild(i);
  const ok = await QT.dialog("Chuyển chủ đề", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Chuyển", v: 1 }]); if (!ok) return;
  const cd = i.value.trim() || null; if (await capNhatNhieu({ chu_de: cd })) { QT.toast("Đã chuyển " + bSel.size + " câu"); bSel.clear(); openBank(); }
}
async function doiMucDo() {
  const box = QT.el("div"); box.appendChild(QT.el("p", "hint", "Đặt mức độ cho " + bSel.size + " câu đã chọn:"));
  const s = QT.el("select", "inp"); Object.entries(QT.MUC).forEach(([k, v]) => s.appendChild(new Option(v, k))); s.setAttribute("aria-label", "Mức độ"); box.appendChild(s);
  const ok = await QT.dialog("Đổi mức độ", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đổi", v: 1 }]); if (!ok) return;
  if (await capNhatNhieu({ muc_do: s.value })) { QT.toast("Đã đổi mức độ"); bSel.clear(); openBank(); }
}
async function xoaNhieuCau() {
  const ds = bank.filter((c) => bSel.has(c.id)), dung = ds.filter((c) => bankDung.has(c.id)).length;
  const ok = await QT.dialog("Xóa " + ds.length + " câu khỏi ngân hàng?", "Câu đã đưa vào các đề vẫn giữ nguyên trong đề" + (dung ? " (" + dung + " câu trong số này đã dùng ở đề)" : "") + ". Không khôi phục được.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa " + ds.length + " câu", v: 1, cls: "danger" }]); if (!ok) return;
  const ids = ds.map((c) => c.id); for (let i = 0; i < ids.length; i += 200) { const { error } = await QT.sb.from("ngan_hang").delete().in("id", ids.slice(i, i + 200)); if (error) return QT.toast(QT.viErr(error)); }
  QT.donHinh(ds.flatMap((c) => c.hinh || [])); QT.toast("Đã xóa " + ds.length + " câu"); bSel.clear(); openBank();
}
async function doiTenChuDe(cu) {
  const box = QT.el("div"); const n = bank.filter((c) => c.chu_de === cu).length; box.appendChild(QT.el("p", "hint", "Đổi tên chủ đề “" + cu + "” (" + n + " câu). Nếu gõ trùng tên chủ đề khác, hai chủ đề gộp làm một."));
  const i = QT.el("input", "inp"); i.value = cu; i.maxLength = 120; i.setAttribute("aria-label", "Tên mới"); box.appendChild(i);
  const ok = await QT.dialog("Đổi tên chủ đề", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đổi tên", v: 1 }]); if (!ok) return;
  const moi = i.value.trim(); if (!moi || moi === cu) return;
  const { error } = await QT.sb.from("ngan_hang").update({ chu_de: moi }).eq("chu_de", cu); if (error) return QT.toast(QT.viErr(error));
  QT.$("#bChuDe").value = moi; QT.toast("Đã đổi tên chủ đề"); openBank();
}
async function taoDeTuChuDe(cd) {
  sessionStorage.setItem("hctp_boc_cd", cd); location.hash = "new";
}
async function mBocChoDeMoi() { // gọi sau khi mở trình soạn đề mới
  const cd = sessionStorage.getItem("hctp_boc_cd"); if (!cd) return; sessionStorage.removeItem("hctp_boc_cd");
  const c = bank.find((x) => x.chu_de === cd); if (c) { if (QT.$("#fMon") && QT.monDuoc().some(([k]) => k === c.mon)) QT.$("#fMon").value = c.mon; if (c.khoi !== "chung" && QT.$("#fKhoi")) QT.$("#fKhoi").value = c.khoi; }
  if (QT.$("#fTieuDe") && !QT.$("#fTieuDe").value) QT.$("#fTieuDe").value = "Kiểm tra: " + cd;
  setTimeout(() => window.layTuNganHang && window.layTuNganHang({ chu_de: cd }), 50);
}
async function suaBank(c) {
  const q = c ? { ...QT.tuDong(c), mon: c.mon, khoi: c.khoi, loai: c.loai } : { ...QT.blankQ(1, QT.$("#bLoai").value || "tn"), mon: QT.$("#bMon").value || QT.monDau(), khoi: QT.$("#bKhoi").value || "chung", loai: QT.$("#bLoai").value || "tn", chu_de: QT.$("#bChuDe").value || "" };
  const goc = QT.urlsCua([q]); const box = QT.el("div"); const loi = QT.el("p", "msg");
  const ve = () => { QT.dongEditors(); box.innerHTML = ""; const m = QT.el("div", "qmeta");
    const lo = QT.el("select", "inp"); Object.entries(QT.LOAI).forEach(([k, v]) => lo.appendChild(new Option(v, k))); lo.value = q.loai; lo.setAttribute("aria-label", "Loại câu");
    lo.addEventListener("change", () => { q.loai = lo.value; q.dap_an = q.loai === "ds" ? "----" : null; ve(); });
    const mo = QT.el("select", "inp"); QT.monDuoc().forEach(([k, v]) => mo.appendChild(new Option(v, k))); if (q.mon && !QT.monDuoc().some(([k]) => k === q.mon)) mo.appendChild(new Option(QT.MON[q.mon] || q.mon, q.mon)); mo.value = q.mon; mo.addEventListener("change", () => (q.mon = mo.value)); mo.setAttribute("aria-label", "Môn");
    const kh = QT.el("select", "inp"); [["10", "Lớp 10"], ["11", "Lớp 11"], ["12", "Lớp 12"], ["chung", "Chung"]].forEach(([k, v]) => kh.appendChild(new Option(v, k))); kh.value = q.khoi; kh.addEventListener("change", () => (q.khoi = kh.value)); kh.setAttribute("aria-label", "Lớp");
    m.append(lo, mo, kh, QT.selMuc(q, "câu"), QT.oChuDe(q, "câu")); box.appendChild(m);
    const tam = [{ loai: q.loai, diem: 1 }]; box.appendChild(QT.noiDungCau(q, QT.loaiOf({ phan: 1 }, tam), "câu", ve)); box.appendChild(loi); };
  ve(); if (!QT.$("#dsChuDe")) QT.taiChuDe();
  const goc0 = JSON.stringify(q); let hoiHuy = false;
  const ok = await QT.dialog(c ? "Sửa câu trong ngân hàng" : "Thêm câu vào ngân hàng", box, [{ t: "✕ Hủy soạn", v: 0, cls: "alt", esc: 1, check: () => {
    if (JSON.stringify(q) === goc0 || hoiHuy) return true; hoiHuy = true; QT.msg(loi, "Câu đang có thay đổi chưa lưu. Bấm “✕ Hủy soạn” (hoặc Esc) lần nữa để bỏ thay đổi, hoặc bấm “Lưu câu”."); return false; } }, { t: "Lưu câu", v: 1, check: async () => {
    const e = QT.kiemCau(q, q.loai); if (e.length) { QT.msg(loi, "Cần sửa: " + e.join("; ")); return false; }
    try { await QT.taiHinhLen([q], "ngan-hang", loi); } catch (er) { QT.msg(loi, QT.viErr(er)); return false; }
    const cop = q.loai === "tn" || q.loai === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
    const row = { mon: q.mon, khoi: q.khoi, loai: q.loai, muc_do: q.muc_do, chu_de: (q.chu_de || "").trim() || null, noi_dung: q.noi_dung, pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null,
      dap_an: q.loai === "tl" && QT.HT.rong(q.dap_an) ? null : q.dap_an ?? null, hinh: u.length ? u : null };
    const r = c ? await QT.sb.from("ngan_hang").update(row).eq("id", c.id) : await QT.sb.from("ngan_hang").insert(row);
    if (r.error) { QT.msg(loi, QT.viErr(r.error)); return false; } return true; } }], true);
  QT.dongEditors();
  if (ok) { const con = QT.urlsCua([q]); QT.donHinh([...goc].filter((x) => !con.has(x))); QT.toast("Đã lưu câu"); openBank(); }
}

/* ---------- nhập câu hỏi vào ngân hàng theo chủ đề ---------- */
QT.$("#btnBankImp").addEventListener("click", nhapNganHang);
async function docWordFile(f, md) {
  if (!/\.docx$/i.test(f.name)) throw new Error("Trang chỉ đọc được file .docx. Thầy mở file bằng Word rồi lưu thành .docx.");
  let buf = await f.arrayBuffer();
  try { const m = await QT.taiSoanThao(); const r = await m.docxDoiCongThuc(buf); buf = r.buf; } catch {}
  try { await QT.loadScript(QT.JSZIP_URL); const r2 = await QT.D.docxDanhDau(buf, window.JSZip); buf = r2.buf; } catch {}
  await QT.loadScript(QT.MAMMOTH_URL); const r = await window.mammoth.convertToHtml({ arrayBuffer: buf }, { styleMap: ["u => u", "highlight => mark"] });
  const imgs = []; return QT.D.parseText(QT.D.htmlToText(r.value, imgs), { mucDoMacDinh: md, imgs }); }
async function docExcelFile(f, md) {
  await QT.loadScript(QT.XLSX_URL); const X = window.XLSX;
  const wb = /\.csv$/i.test(f.name) ? X.read(await f.text(), { type: "string" }) : X.read(await f.arrayBuffer(), { type: "array" });
  return QT.D.parseRows(X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" }), { mucDoMacDinh: md }); }
async function nhapNganHang() {
  if (!QT.$("#dsChuDe")) QT.taiChuDe().catch(() => {});
  let data = null, nguon = "", dang = false;
  const box = QT.el("div");
  box.appendChild(QT.el("p", "hint", "Bước 1: chọn hoặc gõ chủ đề. Bước 2: bấm “Tải lên từ máy tính” chọn file Word hoặc Excel/CSV, hoặc dán chữ. Trang đọc theo cùng mẫu với phần Tạo đề, kể cả mẫu Azota (đáp án gạch chân, tô đỏ hoặc tô nền vàng)."));
  const g = QT.el("div", "qmeta");
  const cd = QT.el("input", "inp"); cd.placeholder = "Chủ đề, ví dụ: Mạng máy tính"; cd.setAttribute("list", "dsChuDe"); cd.maxLength = 120; cd.style.minWidth = "230px"; cd.value = QT.$("#bChuDe").value || ""; cd.setAttribute("aria-label", "Chủ đề");
  const mo = QT.el("select", "inp"); QT.monDuoc().forEach(([k, v]) => mo.appendChild(new Option(v, k))); mo.value = QT.$("#bMon").value || QT.monDau(); if (!mo.value) mo.value = QT.monDau(); mo.setAttribute("aria-label", "Môn");
  const kh = QT.el("select", "inp"); [["10", "Lớp 10"], ["11", "Lớp 11"], ["12", "Lớp 12"], ["chung", "Chung"]].forEach(([k, v]) => kh.appendChild(new Option(v, k))); kh.value = QT.$("#bKhoi").value || "chung"; kh.setAttribute("aria-label", "Lớp");
  const md = QT.el("select", "inp"); Object.entries(QT.MUC).forEach(([k, v]) => md.appendChild(new Option("Câu không ghi mức độ: " + v, k))); md.value = "biet"; md.setAttribute("aria-label", "Mức độ cho câu không ghi mức độ");
  g.append(cd, mo, kh, md); box.appendChild(g);
  const giuL = QT.el("label", "hint"); giuL.style.display = "flex"; giuL.style.gap = "6px"; giuL.style.alignItems = "center"; giuL.style.margin = "6px 0";
  const giu = QT.el("input"); giu.type = "checkbox"; giuL.append(giu, document.createTextNode("Câu nào trong file đã ghi chủ đề riêng (cột Chủ đề trong Excel) thì giữ chủ đề đó"));
  box.appendChild(giuL);
  const src = QT.el("div", "row"); src.style.margin = "8px 0";
  const mkFile = (t, acc, fn) => { const l = QT.el("label", "btn alt sm", t); l.style.cursor = "pointer"; const i = QT.el("input"); i.type = "file"; i.accept = acc; i.hidden = true;
    i.addEventListener("change", async () => { const f = i.files[0]; i.value = ""; if (!f) return; QT.msg(loi, "Đang đọc " + f.name + "...", true);
      try { xem(await fn(f, md.value), f.name); } catch (e) { data = null; kq.innerHTML = ""; QT.msg(loi, QT.viErr(e)); } }); l.appendChild(i); return l; };
  const bDan = QT.btn("Dán chữ", "btn alt sm", () => { pa.hidden = !pa.hidden; if (!pa.hidden) dan.focus(); });
  const up = QT.nutTaiLen({ accept: ".docx,.xlsx,.xls,.csv", ten: "file Word hoặc Excel câu hỏi", onFiles: async ([f]) => { QT.msg(loi, "Đang đọc " + f.name + "...", true);
      try { xem(await (/\.(xlsx|xls|csv)$/i.test(f.name) ? docExcelFile : docWordFile)(f, md.value), f.name); } catch (e) { data = null; kq.innerHTML = ""; QT.msg(loi, QT.viErr(e)); } } });
  up.appendChild(QT.el("p", "upl-hint", "File Word .docx hoặc Excel .xlsx, .xls, .csv. Có thể kéo thả file vào đây."));
  src.append(bDan, QT.btn("Tải file Excel mẫu", "btn alt sm", () => QT.$("#btnTplXlsx").click()));
  box.append(up, src);
  const pa = QT.el("div"); pa.hidden = true;
  const dan = QT.el("div", "paste"); dan.contentEditable = "true"; dan.setAttribute("role", "textbox"); dan.setAttribute("aria-multiline", "true"); dan.setAttribute("aria-label", "Ô dán câu hỏi"); dan.dataset.ph = "Dán (Ctrl+V) các câu hỏi vào đây, mỗi câu bắt đầu bằng “Câu 1:”...";
  const bDoc = QT.btn("Đọc chữ đã dán", "btn sm", () => { if (!dan.textContent.trim()) return QT.msg(loi, "Ô dán đang trống."); const imgs = []; xem(QT.D.parseText(QT.D.htmlToText(dan.innerHTML, imgs), { mucDoMacDinh: md.value, imgs }), "chữ đã dán"); });
  bDoc.style.marginTop = "6px"; pa.append(dan, bDoc); box.appendChild(pa);
  const kq = QT.el("div"); kq.style.marginTop = "8px"; const loi = QT.el("p", "msg"); box.append(kq, loi);
  const khoa = (q) => q.lo + "|" + QT.HT.vanBan(q.q.noi_dung).trim();
  function phanLoai(daCo) { const ph = QT.phanNhap(data), seen = new Set(daCo), moi = [], trung = [], thieu = [];
    data.cau.forEach((q) => { const lo = QT.loaiOf(q, ph), it = { q, lo, e: QT.kiemCau(q, lo) };
      if (it.e.length) thieu.push(it); else if (seen.has(khoa(it))) trung.push(it); else { seen.add(khoa(it)); moi.push(it); } });
    return { moi, trung, thieu }; }
  function xem(r, ten) { data = r; nguon = ten; kq.innerHTML = ""; QT.msg(loi, "");
    if (!r.cau.length) { data = null; return QT.msg(loi, "Không tìm thấy câu nào trong " + ten + ". Mỗi câu cần bắt đầu bằng “Câu 1:” (hoặc dùng file Excel mẫu)."); }
    const { moi, trung, thieu } = phanLoai(bank.map((c) => c.loai + "|" + QT.HT.vanBan(c.noi_dung).trim()));
    const dem = Object.entries(QT.LOAI_NGAN).map(([k, t]) => [t, moi.filter((x) => x.lo === k).length]).filter(([, n]) => n).map(([t, n]) => n + " " + t).join(", ");
    const nh = moi.reduce((a, x) => a + (x.q.hinh?.length || 0), 0);
    kq.appendChild(QT.el("p", "", "Đọc được " + r.cau.length + " câu từ " + ten + ". Sẽ thêm " + moi.length + " câu mới" + (dem ? " (" + dem + ")" : "") + (nh ? ", " + nh + " hình" : "") + "."));
    if (trung.length) kq.appendChild(QT.el("p", "hint", "Bỏ qua " + trung.length + " câu đã có trong ngân hàng hoặc lặp lại trong file."));
    if (thieu.length) { kq.appendChild(QT.el("p", "hint", "Bỏ qua " + thieu.length + " câu còn thiếu, thầy sửa trong file rồi nhập lại:")); const ul = QT.el("ul", "hint");
      thieu.slice(0, 12).forEach((x) => ul.appendChild(QT.el("li", "", "Phần " + QT.LA[(x.q.phan || 1) - 1] + " câu " + x.q.so + ": " + x.e.join("; ")))); if (thieu.length > 12) ul.appendChild(QT.el("li", "", "... và " + (thieu.length - 12) + " câu khác")); kq.appendChild(ul); } }
  const ok = await QT.dialog("Nhập câu hỏi vào ngân hàng", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thêm vào ngân hàng", v: 1, check: async () => {
    if (dang) return false;
    if (!data) { QT.msg(loi, "Thầy chọn file hoặc dán chữ trước để trang đọc câu hỏi."); return false; }
    const chuDe = cd.value.trim(); if (!chuDe && !giu.checked) { QT.msg(loi, "Thầy gõ hoặc chọn chủ đề cho các câu này."); cd.focus(); return false; }
    dang = true;
    try { QT.msg(loi, "Đang kiểm tra câu trùng...", true);
      const ex = await QT.sb.from("ngan_hang").select("noi_dung, loai").limit(20000); if (ex.error) throw ex.error;
      const { moi } = phanLoai((ex.data || []).map((c) => c.loai + "|" + QT.HT.vanBan(c.noi_dung).trim()));
      if (!moi.length) { QT.msg(loi, "Không có câu mới nào để thêm: các câu đều đã có trong ngân hàng hoặc còn thiếu."); return false; }
      const bad = [], ds = [];
      for (const x of moi) { const q = { ...x.q }; if ((x.q.hinh || []).length) QT.msg(loi, "Đang nén hình câu " + x.q.so + "...", true); q.hinh = await QT.hinhTuNguon(x.q.hinh, bad, "Phần " + QT.LA[(x.q.phan || 1) - 1] + " câu " + x.q.so); ds.push({ q, lo: x.lo }); }
      await QT.taiHinhLen(ds.map((x) => x.q), "ngan-hang", loi);
      const rows = ds.map(({ q, lo }) => { const cop = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean), rieng = (q.chu_de || "").trim();
        return { mon: mo.value, khoi: kh.value, loai: lo, muc_do: q.muc_do || md.value, chu_de: (giu.checked && rieng ? rieng : chuDe || rieng) || null, noi_dung: q.noi_dung,
          pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null, dap_an: lo === "tl" && QT.HT.rong(q.dap_an) ? null : q.dap_an ?? null, hinh: u.length ? u : null }; });
      let n = 0;
      for (let i = 0; i < rows.length; i += 200) { QT.msg(loi, "Đang lưu " + Math.min(i + 200, rows.length) + "/" + rows.length + " câu...", true);
        const r = await QT.sb.from("ngan_hang").insert(rows.slice(i, i + 200)); if (r.error) { QT.msg(loi, (n ? "Đã lưu " + n + " câu, phần còn lại bị lỗi: " : "") + QT.viErr(r.error)); return false; } n += Math.min(200, rows.length - i); }
      nhapNganHang.kq = { n, chuDe: giu.checked ? "" : chuDe, bad }; return true;
    } catch (e) { QT.msg(loi, QT.viErr(e)); return false; } finally { dang = false; } } }], true);
  if (!ok) return;
  const { n, chuDe, bad } = nhapNganHang.kq; nhapNganHang.kq = null;
  await openBank(); const s = QT.$("#bChuDe"); if (chuDe && [...s.options].some((o) => o.value === chuDe)) { s.value = chuDe; renderBank(); }
  QT.taiChuDe().catch(() => {});
  if (bad.length) QT.dialog("Đã thêm " + n + " câu, có hình chưa đưa vào được", bad.join("\n"), [{ t: "Đã hiểu", v: 1 }]);
  else QT.dialog("Đã nhập xong", "Đã thêm " + n + " câu vào ngân hàng" + (chuDe ? ", chủ đề “" + chuDe + "”" : "") + ". Khi soạn đề, thầy bấm “Rút từ ngân hàng” để lấy câu theo chủ đề" + (chuDe ? " này" : "") + ".", [{ t: "Đã hiểu", v: 1 }]);
}

/* ---------- chọn đề, tải bài làm ---------- */
async function fillDeSelect(sel, id, mon) {
  if (!QT.des.length) { try { await QT.loadDes(); } catch {} }
  const ds = mon ? QT.des.filter((d) => d.mon === mon) : QT.des;
  sel.innerHTML = ""; if (!ds.length) sel.appendChild(new Option(QT.des.length ? "Môn này chưa có đề" : "Chưa có đề", ""));
  ds.forEach((d) => sel.appendChild(new Option(d.tieu_de + " (" + (d.bai_lam?.[0]?.count ?? 0) + " bài)", d.id)));
  if (id && ds.some((d) => d.id === id)) sel.value = String(id);
  return sel.value ? +sel.value : null;
}
const COT_BAI = "id, de_id, hoc_sinh, bat_dau, han_nop, nop_luc, tra_loi, so_cau_dung, tong_so_cau, diem, diem_tu_dong, ghi_chu, so_lan_roi, nhat_ky_roi, tu_dong_nop, he_thong_nop, ban_chup, diem_tay, ghi_chu_cau, diem_phan, cho_cham, lan, ma_de, thu_tu, cap_nhat";
async function loadBai(deId) {
  let { data, error } = await QT.sb.from("bai_lam").select(COT_BAI + ", tn_nop_luc, profiles(ho_ten, lop)").eq("de_id", deId);
  if (error && /tn_nop_luc/.test(error.message || "")) ({ data, error } = await QT.sb.from("bai_lam").select(COT_BAI + ", profiles(ho_ten, lop)").eq("de_id", deId));
  if (error) throw error;
  return (data || []).sort((a, b) => (a.profiles?.lop || "").localeCompare(b.profiles?.lop || "", "vi") || tenRieng(a).localeCompare(tenRieng(b), "vi") || (a.lan || 1) - (b.lan || 1));
}
function tenRieng(b) { const t = (b.profiles?.ho_ten || "").trim().split(/\s+/); return (t.pop() || "") + " " + t.join(" "); }
function fillLop(sel, rows) { const v = sel.value; sel.innerHTML = ""; sel.appendChild(new Option("Mọi lớp", "")); [...new Set(rows.map((r) => r.profiles?.lop || "").filter(Boolean))].sort().forEach((l) => sel.appendChild(new Option("Lớp " + l, l))); if ([...sel.options].some((o) => o.value === v)) sel.value = v; }
let qCache = {};
async function cauOf(deId) { if (qCache[deId]) return qCache[deId]; const { data, error } = await QT.sb.from("cau_hoi").select("*").eq("de_id", deId).order("phan").order("thu_tu").order("id"); if (error) throw error; return (qCache[deId] = data); }
function daLam(lo, v) { if (v == null || v === "") return false; if (lo === "ds") return /[DS]/i.test(String(v)); if (lo === "tl") return typeof v === "object" ? !!((v.text || "").trim() || (v.hinh || []).length || (v.tep || []).length) : !!String(v).trim(); return !!String(v).trim(); }
/* đợt V (Phong 31n: "cộng giờ là cộng giờ cho trắc nghiệm"): đề chia 2 phần thì số phút cộng vào phần trắc nghiệm,
   phần tự luận lùi theo và vẫn giữ đủ số phút; cộng xong báo máy học sinh đang làm cập nhật đồng hồ ngay, không cần tải lại trang. */
function deCua(r) { return (QT.des || []).find((d) => d.id === r.de_id) || null; }
function laHaiPhan(r) { const d = deCua(r); return !!d && d.che_do !== "luyen_tap" && Number(d.phut_tn) > 0 && Number(d.phut_tl) > 0; }
function ghiHaiPhan(rows) { const hp = rows.filter((r) => !r.nop_luc && laHaiPhan(r)); if (!hp.length) return null;
  const conTN = hp.filter((r) => !r.tn_nop_luc).length, xongTN = hp.length - conTN, d = deCua(hp[0]);
  return (conTN ? (rows.length > 1 ? conTN + " em đang làm phần trắc nghiệm: " : "") + "số phút cộng vào phần trắc nghiệm; phần tự luận lùi theo, vẫn đủ " + Number(d.phut_tl) + " phút. " : "")
    + (xongTN ? (rows.length > 1 ? xongTN + " em đã nộp phần trắc nghiệm" : "Em đã nộp phần trắc nghiệm (phần này đã khóa)") + ": số phút cộng vào phần tự luận." : ""); }
function baoCongGio(deIds) { [...new Set(deIds.filter(Boolean))].forEach((id) => { if (!QT.sb || !QT.sb.channel) return;
  try { const ch = QT.sb.channel("de-" + id, { config: { broadcast: { ack: false, self: false } } }); let xong = false;
    const bo = () => { if (xong) return; xong = true; try { QT.sb.removeChannel(ch); } catch (x) {} };
    ch.subscribe((st) => { if (st === "SUBSCRIBED") { ch.send({ type: "broadcast", event: "cong-gio", payload: { id, luc: Date.now() } }).catch(() => {}).finally(() => setTimeout(bo, 1500)); }
      else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT" || st === "CLOSED") bo(); });
    setTimeout(bo, 12000); } catch (x) {} }); }
async function themGio(r, after) {
  const ten = r.profiles?.ho_ten || "học sinh", daNop = !!r.nop_luc, box = QT.el("div");
  box.appendChild(QT.el("p", "", daNop ? "Bài đã nộp lúc " + QT.fmt(r.nop_luc) + ". Mở lại thì em vào lại trang thi, làm tiếp từ các câu đã làm. Điểm hiện tại bị xóa cho đến khi em nộp lại." : "Hạn nộp hiện tại: " + QT.fmt(r.han_nop) + ". Số phút cộng thêm tính từ hạn này, hoặc từ bây giờ nếu đã quá hạn."));
  { const g = ghiHaiPhan([r]); if (g) box.appendChild(QT.el("p", "hint", g)); }
  const lb = QT.el("label", "", "Số phút cho thêm "); const inp = QT.el("input", "inp"); inp.type = "number"; inp.min = "1"; inp.max = "180"; inp.value = "5"; inp.style.width = "90px"; lb.appendChild(inp); box.appendChild(lb);
  const ok = await QT.dialog((daNop ? "Mở lại bài cho " : "Cộng giờ cho ") + ten + "?", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: daNop ? "Mở lại bài" : "Cộng giờ", v: 1, cls: daNop ? "orange" : "" }]);
  if (!ok) return; const p = parseInt(inp.value, 10); if (!(p >= 1 && p <= 180)) return QT.toast("Số phút từ 1 đến 180");
  const { data, error } = await QT.sb.rpc("them_gio", { p_bai: r.id, p_phut: p }); if (error) return QT.toast(QT.viErr(error));
  if (!daNop) baoCongGio([r.de_id]);
  QT.toast(daNop ? "Đã mở lại. Em vào lại trang thi để làm tiếp." : "Đã cộng " + p + " phút" + (laHaiPhan(r) && !r.tn_nop_luc ? " cho phần trắc nghiệm" : "") + ", máy em cập nhật ngay"); after && after();
}

/* Mở lại riêng phần tự luận (đợt F 22/12): trắc nghiệm, đúng sai, trả lời ngắn giữ nguyên bài đã nộp, học sinh chỉ sửa được câu tự luận */
async function moLaiTL(rows, after) {
  rows = rows.filter((r) => r.nop_luc); if (!rows.length) return QT.toast("Các em đã chọn chưa nộp bài.");
  const box = QT.el("div"), ten = rows.length === 1 ? rows[0].profiles?.ho_ten || "học sinh" : rows.length + " em";
  box.appendChild(QT.el("p", "", "Học sinh vào lại trang thi chỉ làm được các câu tự luận. Trắc nghiệm, đúng sai và trả lời ngắn giữ nguyên bài đã nộp, hiện mờ và khóa. Điểm hiện tại tạm xóa cho đến khi em nộp lại."));
  box.appendChild(QT.el("p", "hint", "Rời trang lúc này có tính lỗi hay không tùy ô “Khi mở lại riêng phần tự luận: rời trang không tính lỗi” trong mục Cách thi của đề."));
  const lb = QT.el("label", "", "Số phút cho làm "); const inp = QT.el("input", "inp"); inp.type = "number"; inp.min = "1"; inp.max = "180"; inp.value = "15"; inp.style.width = "90px"; lb.appendChild(inp); box.appendChild(lb);
  const ok = await QT.dialog("Mở lại phần tự luận cho " + ten + "?", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Mở lại phần tự luận", v: 1, cls: "orange" }]);
  if (!ok) return; const p = parseInt(inp.value, 10); if (!(p >= 1 && p <= 180)) return QT.toast("Số phút từ 1 đến 180");
  let loi = 0, tb = ""; for (const r of rows) { const { error } = await QT.sb.rpc("mo_lai_tu_luan", { p_bai: r.id, p_phut: p }); if (error) { loi++; tb = QT.viErr(error); } }
  if (loi === rows.length) return QT.toast("Chưa mở lại được: " + (/mo_lai_tu_luan|function|schema cache/i.test(tb) ? "máy chủ chưa cập nhật chức năng này." : tb));
  QT.toast(loi ? "Đã mở lại phần tự luận cho " + (rows.length - loi) + "/" + rows.length + " em. Lỗi: " + tb : "Đã mở lại phần tự luận cho " + ten + " trong " + p + " phút. Em vào lại trang thi để làm."); after && after();
}
async function themGioNhieu(rows, after) {
  if (!rows.length) return; if (rows.length === 1) return themGio(rows[0], after);
  const nop = rows.filter((r) => r.nop_luc).length, box = QT.el("div");
  box.appendChild(QT.el("p", "", "Đã chọn " + rows.length + " em. " + (nop ? nop + " em đã nộp sẽ được mở lại bài để làm tiếp (điểm hiện tại bị xóa cho đến khi em nộp lại). " : "") + (rows.length - nop ? (rows.length - nop) + " em đang làm được cộng thêm giờ, tính từ hạn nộp hoặc từ bây giờ nếu đã quá hạn." : "")));
  { const g = ghiHaiPhan(rows); if (g) box.appendChild(QT.el("p", "hint", g)); }
  const lb = QT.el("label", "", "Số phút cho thêm "); const inp = QT.el("input", "inp"); inp.type = "number"; inp.min = "1"; inp.max = "180"; inp.value = "5"; inp.style.width = "90px"; lb.appendChild(inp); box.appendChild(lb);
  const ok = await QT.dialog("Cộng giờ cho " + rows.length + " em?", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: nop ? "Cộng giờ / mở lại" : "Cộng giờ", v: 1, cls: nop ? "orange" : "" }]);
  if (!ok) return; const p = parseInt(inp.value, 10); if (!(p >= 1 && p <= 180)) return QT.toast("Số phút từ 1 đến 180");
  let loi = 0, tb = ""; for (const r of rows) { const { error } = await QT.sb.rpc("them_gio", { p_bai: r.id, p_phut: p }); if (error) { loi++; tb = QT.viErr(error); } }
  baoCongGio(rows.filter((r) => !r.nop_luc).map((r) => r.de_id));
  QT.toast(loi ? "Xong " + (rows.length - loi) + "/" + rows.length + " em. Lỗi: " + tb : "Đã cộng " + p + " phút cho " + rows.length + " em" + (nop ? " (" + nop + " em được mở lại bài)" : "")); after && after();
}

/* ---------- giám sát trực tiếp ---------- */
let lDe = null, lRows = [], lCh = null, lTimer = null, lSoCau = 0, lCt = [], lLoai = new Map();
QT.$("#lDe").addEventListener("change", () => (location.hash = "live/" + QT.$("#lDe").value));
QT.$("#lLop").addEventListener("change", renderLive);
function boGiamSat() { if (lCh) { QT.sb.removeChannel(lCh); lCh = null; } clearInterval(lTimer); lTimer = null; QT.gvChatTat(); }
/* Đợt L: mã phòng hiện to ở Giám sát để thầy cô đọc hoặc chiếu lên; học sinh gõ ở ô "Vào phòng thi bằng mã" của trang thi */
function veMaPhong(id) {
  const sec = QT.$("#vLive"); if (!sec) return; let b = QT.$("#lMaPhong"); const d = QT.des.find((x) => x.id === id);
  if (!d || !d.ma_phong) { if (b) b.remove(); return; }
  if (!b) { b = QT.el("div", "ma-phong-to"); b.id = "lMaPhong"; const h = sec.querySelector(":scope > .head"); if (h) h.after(b); else sec.prepend(b); }
  b.innerHTML = ""; b.append(QT.el("span", "mp-nhan", "Mã phòng thi"), QT.el("b", "mp-ma", d.ma_phong),
    QT.btn("📋 Chép mã", "btn alt sm", () => QT.copy(d.ma_phong), "Chép mã phòng"),
    QT.el("span", "hint", "Học sinh mở Trang làm bài, gõ mã này vào ô “Vào phòng thi bằng mã”."));
  if (!document.getElementById("mpCss")) { const st = document.createElement("style"); st.id = "mpCss";
    st.textContent = ".ma-phong-to{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 12px;padding:12px 16px;border-radius:14px;border:2px dashed var(--brand,#1f7a4d);background:var(--soft,#f3faf6)}"
      + ".ma-phong-to .mp-nhan{font-weight:700}.ma-phong-to .mp-ma{font-family:var(--mono,ui-monospace,monospace);font-size:2rem;letter-spacing:.18em;color:var(--brand,#1f7a4d)}"
      + "@media (max-width:699px){.ma-phong-to{padding:10px;gap:6px}.ma-phong-to .mp-ma{font-size:1.5rem}.ma-phong-to .hint{flex-basis:100%}}";
    document.head.appendChild(st); }
}
async function openLive(id) {
  QT.show("vLive"); QT.setNav("live"); boGiamSat(); const v = await fillDeSelect(QT.$("#lDe"), id); lDe = v; QT.$("#lBody").innerHTML = ""; QT.$("#lKpi").innerHTML = "";
  if (!v) return QT.msg(QT.$("#lMsg"), "Chưa có đề nào.");
  QT.msg(QT.$("#lMsg"), "Đang tải...", true);
  try { const [rows, cs] = await Promise.all([loadBai(v), cauOf(v)]); lRows = rows; lSoCau = cs.length; lCt = QT.ctOf(QT.des.find((d) => d.id === v)); lLoai = new Map(cs.map((c) => [String(c.id), QT.loaiOf(c, lCt)])); QT.msg(QT.$("#lMsg"), ""); }
  catch (e) { lRows = []; QT.msg(QT.$("#lMsg"), QT.viErr(e)); }
  fillLop(QT.$("#lLop"), lRows); renderLive(); veMaPhong(v);
  const conn = QT.$("#lConn"); conn.textContent = "Đang kết nối..."; conn.className = "pill m";
  lCh = QT.sb.channel("giam-sat-" + v).on("postgres_changes", { event: "*", schema: "public", table: "bai_lam", filter: "de_id=eq." + v }, async (pl) => {
    if (pl.eventType === "DELETE") { lRows = lRows.filter((r) => r.id !== pl.old.id); return renderLive(); }
    const n = pl.new; let r = lRows.find((x) => x.id === n.id);
    if (r) Object.assign(r, n); else { const { data } = await QT.sb.from("profiles").select("ho_ten, lop").eq("id", n.hoc_sinh).maybeSingle(); r = { ...n, profiles: data || {} }; lRows.push(r); fillLop(QT.$("#lLop"), lRows); }
    r._moi = Date.now(); renderLive(); })
    .subscribe((st) => { if (st === "SUBSCRIBED") { conn.textContent = "● Trực tiếp"; conn.className = "pill g"; } else if (/CLOSED|ERROR|TIMED_OUT/.test(st)) { conn.textContent = "Mất kết nối trực tiếp, đang thử lại"; conn.className = "pill r"; } });
  lTimer = setInterval(renderLive, 5000);
  QT.gvChatMo(v);
}
function renderLive() {
  if (QT.$("#vLive").hidden) return; const lop = QT.$("#lLop").value, now = QT.bayGio ? QT.bayGio() : Date.now();
  const rows = lRows.filter((r) => !lop || r.profiles?.lop === lop);
  const st = (r) => { if (r.nop_luc) return ["Đã nộp", "g", "pill g"]; if (new Date(r.han_nop).getTime() < now) return ["Hết giờ, chờ máy chủ nộp", "o", "pill o"];
    if (now - new Date(r.cap_nhat || r.bat_dau).getTime() > 90000) return ["Mất tín hiệu", "r", "pill r"]; return [r.tn_nop_luc ? "Đang làm tự luận" : "Đang làm", "g", "pill"]; };
  const k = QT.$("#lKpi"); k.innerHTML = ""; const c = { lam: 0, mat: 0, nop: 0, roi: 0 };
  rows.forEach((r) => { const s = st(r)[0]; if (s === "Đã nộp") c.nop++; else if (s === "Mất tín hiệu") c.mat++; else c.lam++; if (!r.nop_luc && r.tn_nop_luc) c.tn = (c.tn || 0) + 1; if (r.so_lan_roi > 0) c.roi++; });
  [["Đang làm", c.lam], ["Mất tín hiệu", c.mat], ["Đã nộp", c.nop], ["Có rời trang", c.roi]].forEach(([a, b]) => { const x = QT.el("div", "card kpi"); x.style.marginTop = "0"; x.append(QT.el("b", "", String(b)), QT.el("span", "", a)); k.appendChild(x); });
  const tb = QT.$("#lBody"); tb.innerHTML = "";
  const lCoTL = lCt.some((p) => p.loai === "tl");
  const ck = QT.chonBang("live", rows, (r) => r.id, tb.closest(".tblwrap"), [["⏱ Cộng giờ / mở lại", "alt", (ds) => themGioNhieu(ds)], ...(lCoTL ? [["📝 Mở lại phần tự luận", "alt", (ds) => moLaiTL(ds)]] : [])], "em", (r) => r.profiles?.ho_ten || "học sinh");
  { const hr = tb.closest("table").querySelector("thead tr"); hr.querySelector("th.ck")?.remove(); hr.prepend(ck.th); }
  if (!rows.length) { ck.ve(); return QT.emptyRow(tb, 10, "Chưa có học sinh vào làm đề này."); }
  rows.slice().sort((a, b) => (!!a.nop_luc - !!b.nop_luc) || (b.so_lan_roi || 0) - (a.so_lan_roi || 0) || tenRieng(a).localeCompare(tenRieng(b), "vi")).forEach((r, i) => {
    const s = st(r), tr = QT.el("tr"); if (r._moi && now - r._moi < 4000) tr.style.background = "var(--soft)";
    const so = Object.entries(r.tra_loi || {}).filter(([id, v]) => daLam(lLoai.get(id) || "tn", v)).length;
    const con = r.nop_luc ? "" : Math.max(0, Math.round((new Date(r.han_nop).getTime() - now) / 1000));
    const tt = QT.el("td"); tt.appendChild(QT.el("span", s[2], s[0])); if (r.nop_luc && r.diem != null) tt.appendChild(QT.el("span", "mini", " " + QT.num(r.diem) + " điểm" + (r.cho_cham ? ", chờ chấm tự luận" : "")));
    const sig = QT.el("td", "mini"); const dot = QT.el("span", "dot " + (r.nop_luc ? "m" : s[1])); sig.append(dot, document.createTextNode(r.cap_nhat ? new Date(r.cap_nhat).toLocaleTimeString("vi-VN") : ""));
    const roi = QT.el("td", "num"); roi.appendChild(QT.el("span", "pill " + (r.so_lan_roi ? "r" : "m"), String(r.so_lan_roi || 0)));
    const log = roiThat(r); if (log.length) roi.title = gioLog(log); { const pv = pillViPham(r); if (pv) roi.appendChild(pv); }
    const act = QT.el("td"); act.style.whiteSpace = "nowrap"; act.appendChild(QT.btn(r.nop_luc ? "Mở lại" : "Cộng giờ", "btn alt sm", () => themGio(r)));
    if (lCoTL && r.nop_luc) { const bt = QT.btn("📝 Tự luận", "btn alt sm", () => moLaiTL([r]), "Mở lại riêng phần tự luận cho " + (r.profiles?.ho_ten || "học sinh")); bt.style.marginLeft = "4px"; act.appendChild(bt); }
    { const cn = QT.gcChuaDoc(r.hoc_sinh), bc = QT.btn("💬", "btn alt sm" + (cn ? " chat-moi" : ""), () => QT.gcMoKhung(r.hoc_sinh), cn ? cn + " tin nhắn mới của " + (r.profiles?.ho_ten || "học sinh") : "Nhắn riêng cho " + (r.profiles?.ho_ten || "học sinh")); bc.style.marginLeft = "4px"; if (cn) { const d = QT.el("span", "cnt-do", String(cn)); bc.appendChild(d); } act.appendChild(bc); }
    tr.append(ck.td(r, tr), QT.el("td", "", String(i + 1)), QT.el("td", "", (r.profiles?.ho_ten || "(chưa có tên)") + ((r.lan || 1) > 1 ? " · lần " + r.lan : "")), QT.el("td", "", r.profiles?.lop || ""), tt, QT.el("td", "num", so + "/" + (r.tong_so_cau || lSoCau)), roi,
      QT.el("td", "num", con === "" ? "" : Math.floor(con / 60) + ":" + String(con % 60).padStart(2, "0")), sig, act);
    tb.appendChild(tr); });
  ck.ve();
}

/* ---------- bảng điểm ---------- */
let gRows = [], gDe = null, gCt = [];
const LYDO = { roi_tab: "chuyển tab / thu nhỏ", mat_tieu_diem: "bấm ra ngoài cửa sổ", thoat_toan_man_hinh: "thoát toàn màn hình",
  "cam:khong_mat": "không thấy mặt trong camera", "cam:nhieu_nguoi": "nhiều người trong khung hình", "cam:quay_dau": "quay đầu sang bên",
  "cam:chom": "chồm tới hoặc ngả ra xa", "cam:lac": "lắc qua lắc lại", "cam:tat_camera": "tắt camera" };
/* Đợt L: vi phạm camera (máy học sinh tự nhận biết, không lưu hình). Chỉ đếm và ghi giờ để thầy cô xem rồi tự trừ điểm. */
const viPham = (r) => (Array.isArray(r.nhat_ky_roi) ? r.nhat_ky_roi : []).filter((x) => x && (x.vi_pham || String(x.ly_do || "").startsWith("cam:")));
const roiThat = (r) => (Array.isArray(r.nhat_ky_roi) ? r.nhat_ky_roi : []).filter((x) => x && !(x.vi_pham || String(x.ly_do || "").startsWith("cam:")));
const gioLog = (L) => L.map((x) => new Date(x.luc).toLocaleTimeString("vi-VN") + " " + (LYDO[x.ly_do] || x.ly_do)).join("\n");
function pillViPham(r) { const L = viPham(r); if (!L.length) return null; const p = QT.el("div", "pill r vp-cam", "📷 " + L.length + " vi phạm");
  p.title = "Vi phạm camera (thầy cô xem rồi tự trừ điểm):\n" + gioLog(L); p.style.marginTop = "4px"; p.style.whiteSpace = "nowrap"; return p; }
QT.$("#gDe").addEventListener("change", () => (location.hash = "grade/" + QT.$("#gDe").value));
QT.$("#gLop").addEventListener("change", renderGrade);
QT.$("#gMon").addEventListener("change", () => { const m = QT.$("#gMon").value, d = QT.des.find((x) => x.id === gDe);
  if (d && (!m || d.mon === m)) return openGrade(gDe);
  const dau = QT.des.find((x) => !m || x.mon === m); if (dau) location.hash = "grade/" + dau.id; else openGrade(null); });
QT.$("#btnReloadG").addEventListener("click", () => openGrade(gDe));
async function openGrade(id) {
  QT.show("vGrade"); QT.setNav("grade");
  if (!QT.des.length) { try { await QT.loadDes(); } catch {} }
  { const dd = id && QT.des.find((x) => x.id === id), gm = QT.$("#gMon"); if (dd && gm.value && dd.mon !== gm.value) { if (![...gm.options].some((o) => o.value === dd.mon)) gm.appendChild(new Option(QT.MON[dd.mon] || dd.mon, dd.mon)); gm.value = dd.mon; } }
  const v = await fillDeSelect(QT.$("#gDe"), id, QT.$("#gMon").value); gDe = v; QT.$("#gBody").innerHTML = ""; QT.$("#gHead").innerHTML = "";
  if (!v) return QT.msg(QT.$("#gMsg"), "Chưa có đề nào.");
  QT.msg(QT.$("#gMsg"), "Đang tải...", true); gCt = QT.ctOf(QT.des.find((x) => x.id === v)); delete qCache[v];
  try { gRows = await loadBai(v); QT.msg(QT.$("#gMsg"), ""); } catch (e) { gRows = []; QT.msg(QT.$("#gMsg"), QT.viErr(e)); }
  await gTaiHs(); await fillLopDe(QT.$("#gLop"), gRows, QT.des.find((x) => x.id === v)); renderGrade(); gNghe(v);
  QT.$("#gCongBo").checked = !!QT.des.find((x) => x.id === v)?.cong_bo_xh;
}
QT.$("#gCongBo").addEventListener("change", async (e) => { const d = QT.des.find((x) => x.id === gDe); if (!d) return; const on = e.target.checked;
  const { error } = await QT.sb.from("de_thi").update({ cong_bo_xh: on }).eq("id", d.id);
  if (error) { e.target.checked = !on; return QT.toast(QT.viErr(error)); } d.cong_bo_xh = on;
  QT.toast(on ? "Đã mở bảng xếp hạng cho học sinh đã nộp bài. Trang của các em tự hiện bảng kèm nhạc chúc mừng." : "Đã tắt. Học sinh sẽ thấy xếp hạng khi đề đóng" + (d.dong_luc ? " (" + QT.fmt(d.dong_luc) + ")." : ", nhưng đề này chưa đặt giờ đóng.")); });
const gLoc = () => { const lop = QT.$("#gLop").value; return gRows.filter((r) => !lop || r.profiles?.lop === lop); };
function renderGrade() { try { renderGrade0(); } finally { try { QT.sauVeBangDiem && QT.sauVeBangDiem(); } catch (e) {} } }
function renderGrade0() {
  const tb = QT.$("#gBody"); tb.innerHTML = ""; const d = QT.des.find((x) => x.id === gDe), rows = gLoc();
  const coTL = gCt.some((p) => p.loai === "tl"), nhieuPhan = gCt.length > 1 || coTL, coLan = gRows.some((r) => (r.lan || 1) > 1 || r.ma_de);
  const cho = gRows.filter((r) => r.nop_luc && r.cho_cham > 0).length;
  QT.$("#btnChamTL").hidden = !coTL; QT.$("#btnChamTL").textContent = "Chấm tự luận" + (cho ? " (" + cho + " bài chờ)" : "");
  const hd = QT.el("tr"); ["#", "Họ và tên", "Lớp", ...(coLan ? ["Lần · mã đề"] : []), "Nộp lúc", ...(nhieuPhan ? gCt.map((p, i) => "P." + QT.LA[i]) : []), "Đúng", "Điểm", "Rời trang", "Ghi chú", ""].forEach((t, k) => { const th = QT.el("th", "", t); if (/^P\.|Đúng|Điểm|Rời/.test(t)) th.className = "num"; if (/^P\./.test(t)) th.title = QT.tenPhan(gCt[k - (coLan ? 5 : 4)] || {}, k - (coLan ? 5 : 4)); hd.appendChild(th); });
  const ck = QT.chonBang("grade", rows, (r) => r.id, QT.$("#gBody").closest(".tblwrap"), [
    ...(coTL ? [["✍️ Chấm tự luận", "orange", (ds) => { const n = ds.filter((r) => r.nop_luc); if (!n.length) return QT.toast("Các em đã chọn chưa nộp bài."); const c = n.filter((r) => r.cho_cham > 0); chamTuLuan(c.length ? c : n, 0); }]] : []),
    ["🖨 In phiếu", "alt", (ds) => { const n = ds.filter((r) => r.nop_luc); if (!n.length) return QT.toast("Các em đã chọn chưa nộp bài."); inPhieu(n); }],
    ["⏱ Cộng giờ / mở lại", "alt", (ds) => themGioNhieu(ds, () => openGrade(gDe))],
    ...(coTL ? [["📝 Mở lại phần tự luận", "alt", (ds) => moLaiTL(ds, () => openGrade(gDe))]] : []),
    ["↻ Cho làm lại", "danger", (ds) => retakeNhieu(ds)]], "em", (r) => r.profiles?.ho_ten || "học sinh");
  hd.prepend(ck.th);
  QT.$("#gHead").innerHTML = ""; QT.$("#gHead").appendChild(hd);
  if (!rows.length && !gChuaLam().length) { ck.ve(); return QT.emptyRow(tb, hd.children.length, QT.$("#gLop").value ? "Lớp " + QT.$("#gLop").value + " chưa có học sinh nào." : "Chưa có học sinh làm đề này. Chọn một lớp để xem danh sách các em chưa làm."); }
  rows.forEach((r, i) => {
    const tr = QT.el("tr"); const late = !r.nop_luc && new Date(r.han_nop).getTime() + 60000 < (QT.bayGio ? QT.bayGio() : Date.now());
    const nop = QT.el("td", "hint", r.nop_luc ? QT.fmt(r.nop_luc) : late ? "Hết giờ, máy chủ sắp tự nộp" : "Đang làm · hạn " + new Date(r.han_nop).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }));
    if (r.he_thong_nop) nop.appendChild(QT.el("div")).appendChild(QT.el("span", "pill o", "máy chủ nộp khi hết giờ")); else if (r.tu_dong_nop) nop.appendChild(QT.el("div")).appendChild(QT.el("span", "pill o", "tự nộp"));
    const parts = nhieuPhan ? gCt.map((p, k) => { const x = (r.diem_phan || []).find((z) => z.phan === k + 1); const td = QT.el("td", "num");
      if (!r.nop_luc || !x) return td; td.textContent = QT.num(x.diem); td.title = QT.num(x.diem) + "/" + QT.num(x.toi_da); if (x.cho_cham) { td.textContent = ""; td.appendChild(QT.el("span", "pill o", "chờ chấm")); } return td; }) : [];
    const dTd = QT.el("td", "num"); const di = QT.el("input", "inp"); di.type = "number"; di.step = "0.01"; di.min = "0"; di.max = String(d?.thang_diem ?? 100); di.style.width = "78px"; di.value = r.diem ?? ""; di.disabled = !r.nop_luc; di.setAttribute("aria-label", "Điểm của " + (r.profiles?.ho_ten || ""));
    di.addEventListener("change", () => saveRow(r, { diem: di.value === "" ? null : Number(di.value) }, di));
    dTd.appendChild(di); if (r.nop_luc && r.diem != null && Number(r.diem) !== Number(r.diem_tu_dong)) dTd.appendChild(QT.el("div", "hint", "máy chấm " + QT.num(r.diem_tu_dong)));
    if (r.nop_luc && r.cho_cham > 0) dTd.appendChild(QT.el("div", "hint", "chưa gồm " + r.cho_cham + " câu tự luận"));
    const nTd = QT.el("td"); const ni = QT.el("input", "inp"); ni.value = r.ghi_chu || ""; ni.maxLength = 300; ni.placeholder = "Ghi chú cho em"; ni.setAttribute("aria-label", "Ghi chú cho " + (r.profiles?.ho_ten || ""));
    ni.addEventListener("change", () => saveRow(r, { ghi_chu: ni.value.trim() || null }, ni)); nTd.appendChild(ni);
    const roi = QT.el("td", "num"); roi.appendChild(QT.el("span", "pill " + (r.so_lan_roi ? "r" : "m"), String(r.so_lan_roi || 0)));
    const tlRoi = roiThat(r).filter((x) => x.khong_tinh).length; { const L = roiThat(r).filter((x) => !x.khong_tinh); if (L.length) roi.title = gioLog(L); }
    if (tlRoi) { const h = QT.el("div", "hint", "+" + tlRoi + " lần khi làm tự luận"); h.title = "Rời trang lúc chỉ mở phần tự luận: chỉ ghi lại, không tính lỗi"; roi.appendChild(h); }
    { const pv = pillViPham(r); if (pv) roi.appendChild(pv); }
    const act = QT.el("td"); act.className = "nw";
    const items = [["👁 Xem bài", () => viewBai(r)],
      ...(r.nop_luc && coTL ? [[(r.cho_cham ? "🟠 Chấm tự luận (" + r.cho_cham + " câu chờ)" : "✍️ Chấm tự luận"), () => chamTuLuan([r], 0)]] : []),
      ...(r.nop_luc ? [["✏️ Sửa điểm từng câu", () => suaDiemCau(r)], ["🖨 In phiếu bài làm", () => inPhieu([r])]] : []),
      [r.nop_luc ? "🔓 Mở lại bài (làm tiếp)" : "⏱ Cộng thêm giờ", () => themGio(r, () => openGrade(gDe))],
      ...(coTL && r.nop_luc ? [["📝 Mở lại riêng phần tự luận", () => moLaiTL([r], () => openGrade(gDe))]] : []),
      ["↻ Cho làm lại từ đầu", () => retake(r)]];
    tr._acts = items;
    const ten = r.profiles?.ho_ten || "học sinh";
    const bx = QT.btn("", "btn alt sm act", () => viewBai(r), "Xem bài của " + ten); bx.append(QT.el("span", "ic", "👁"));
    const bm = QT.btn("", "btn alt sm act more", () => QT.moMenu(bm, items), "Thao tác với bài của " + ten + " (hoặc bấm chuột phải vào dòng)");
    bm.setAttribute("aria-haspopup", "menu"); bm.append(QT.el("span", "ic", "⋯"));
    const ar = QT.el("div", "acts"); ar.append(bx, bm);
    if (r.nop_luc && coTL && r.cho_cham) { const bt = QT.btn("", "btn orange sm act", () => chamTuLuan([r], 0), "Chấm tự luận cho " + ten); bt.append(QT.el("span", "ic", "✍️")); ar.insertBefore(bt, bm); }
    act.appendChild(ar);
    tr.append(ck.td(r, tr), QT.el("td", "", String(i + 1)), QT.el("td", "", r.profiles?.ho_ten || "(chưa có tên)"), QT.el("td", "", r.profiles?.lop || ""), ...(coLan ? [QT.el("td", "hint", "lần " + (r.lan || 1) + (r.ma_de ? " · mã " + r.ma_de : ""))] : []), nop, ...parts,
      QT.el("td", "num", r.nop_luc ? (r.so_cau_dung ?? "") + "/" + (r.tong_so_cau ?? "") : ""), dTd, roi, nTd, act);
    tb.appendChild(tr);
  });
  ck.ve(); const done = rows.filter((r) => r.nop_luc && r.diem != null);
  QT.msg(QT.$("#gMsg"), rows.length + " bài · " + done.length + " đã nộp" + (done.length ? " · điểm trung bình " + QT.num(done.reduce((s, r) => s + Number(r.diem), 0) / done.length) : "") + (cho ? " · " + cho + " bài còn câu tự luận chưa chấm" : ""), true);
}
async function saveRow(r, patch, inp) {
  if ("diem" in patch && patch.diem != null) { const max = Number(QT.des.find((x) => x.id === gDe)?.thang_diem ?? 100); if (patch.diem < 0 || patch.diem > max) { QT.toast("Điểm phải từ 0 đến " + QT.num(max)); inp.value = r.diem ?? ""; return; } }
  const { error } = await QT.sb.from("bai_lam").update(patch).eq("id", r.id);
  if (error) { QT.toast(QT.viErr(error)); return; } Object.assign(r, patch); inp.style.borderColor = "var(--good)"; setTimeout(() => (inp.style.borderColor = ""), 1200); QT.toast("Đã lưu");
}
async function retakeNhieu(rows) {
  if (!rows.length) return; if (rows.length === 1) return retake(rows[0]);
  const ok = await QT.dialog("Cho " + rows.length + " em làm lại?", "Bài làm và điểm hiện tại của " + rows.length + " em đã chọn sẽ bị xóa hẳn, các em được làm lại từ đầu (nếu đề còn mở). Không khôi phục được.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa " + rows.length + " bài, cho làm lại", v: 1, cls: "danger" }]);
  if (!ok) return; const ids = rows.map((r) => r.id); const { error } = await QT.sb.from("bai_lam").delete().in("id", ids);
  if (error) return QT.toast(QT.viErr(error)); gRows = gRows.filter((x) => !ids.includes(x.id)); renderGrade(); QT.toast("Đã xóa " + ids.length + " bài làm");
}
async function retake(r) {
  const ok = await QT.dialog("Cho " + (r.profiles?.ho_ten || "học sinh") + " làm lại?", "Bài làm" + ((r.lan || 1) > 1 ? " lần " + r.lan : "") + " và điểm hiện tại của em sẽ bị xóa hẳn, em được làm lại từ đầu (nếu đề còn mở).", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa bài, cho làm lại", v: 1, cls: "danger" }]);
  if (!ok) return; const { error } = await QT.sb.from("bai_lam").delete().eq("id", r.id);
  if (error) return QT.toast(QT.viErr(error)); gRows = gRows.filter((x) => x !== r); renderGrade(); QT.toast("Đã xóa bài làm");
}
// danh sách câu của bài: ưu tiên bản chụp đề lúc em nộp
function cauCua(r, csNow, deId) {
  const d = QT.des.find((x) => x.id === deId), sn = r.ban_chup && Array.isArray(r.ban_chup.cau) && r.ban_chup.cau.length ? r.ban_chup : null;
  const list = sn ? sn.cau.map((c) => ({ id: c.id, phan: c.phan || 1, thu_tu: c.thu_tu, muc_do: c.muc_do, noi_dung: c.noi_dung, pa_a: c.A, pa_b: c.B, pa_c: c.C, pa_d: c.D, dap_an: c.dap_an, diem: c.diem, hinh: c.hinh || [] }))
    : csNow.map((c) => ({ ...c, hinh: c.hinh || [] }));
  const c = sn && Array.isArray(sn.cau_truc) && sn.cau_truc.length ? QT.ctOf({ cau_truc: sn.cau_truc }) : QT.ctOf(d || { thang_diem: sn?.thang_diem });
  list.forEach((q) => (q.phan = Math.min(Math.max(q.phan || 1, 1), c.length))); list.sort((a, b) => a.phan - b.phan || (a.thu_tu || 0) - (b.thu_tu || 0) || a.id - b.id);
  return { list, ct: c, thang: QT.tongDiem(c), tieu_de: sn ? sn.tieu_de : d?.tieu_de || "", chup: !!sn };
}
// chấm cả bài ở máy (để hiện chi tiết; điểm chính thức do máy chủ tính)
function chamBai(r, cc) { const td = QT.diemTungCau(cc.ct, cc.list), tay = r.diem_tay || {}, gc = r.ghi_chu_cau || {};
  return cc.list.map((q) => { const lo = QT.loaiOf(q, cc.ct), max = td.get(q), tl = r.tra_loi?.[String(q.id)], v = tay[String(q.id)], note = gc[String(q.id)] || "";
    const x = lo === "tl" ? { dat: null, dung: null } : QT.chamCau(lo, q, max, tl, cc.ct[q.phan - 1]);
    if (typeof v === "number") { const d = Math.min(Math.max(v, 0), max); return { q, lo, max, tl, ...x, may: x.dat, dat: d, tay: lo !== "tl", note, dung: lo === "tl" ? null : d >= max - 1e-9 }; }
    return { q, lo, max, tl, ...x, may: x.dat, tay: false, note }; }); }
const pa = (q, L) => q["pa_" + String(L).toLowerCase()] ?? "";
function oTraLoi(x, giuDA) { // ô "em trả lời" hoặc ô đáp án
  const w = QT.el("div"); const { q, lo, tl } = x;
  if (lo === "tn") { const L = giuDA ? q.dap_an : String(tl || "").toUpperCase(); if (!L) return w.appendChild(QT.el("i", "", "(bỏ trống)")), w; const s = QT.el("span"); s.append(QT.el("b", "", L + ". ")); const v = QT.el("span"); QT.HT.vao(v, pa(q, L)); s.appendChild(v); w.appendChild(s); return w; }
  if (lo === "ds") { const da = String(q.dap_an || "").replace(/Đ|đ/g, "D").toUpperCase(), s = String(giuDA ? da : tl || "").toUpperCase();
    w.textContent = [0, 1, 2, 3].map((k) => "abcd"[k] + " " + (s[k] === "D" ? "Đ" : s[k] === "S" ? "S" : "–")).join("  "); return w; }
  if (lo === "tln") { w.textContent = giuDA ? String(q.dap_an || "").split(/\s*[;|]\s*/).join(" hoặc ") : (tl == null || tl === "" ? "(bỏ trống)" : String(tl)); return w; }
  if (giuDA) { if (!QT.HT.rong(q.dap_an)) QT.HT.vao(w, q.dap_an); else w.appendChild(QT.el("i", "", "(không có hướng dẫn chấm)")); return w; }
  const t = typeof tl === "object" && tl ? tl : { text: tl || "", hinh: [] };
  if ((t.text || "").trim()) w.appendChild(QT.el("div", "tlans", t.text)); else if (!(t.hinh || []).length && !(t.tep || []).length) w.appendChild(QT.el("i", "", "(không viết bài)"));
  if ((t.tep || []).length) { const g = QT.el("div", "tlteps"); t.tep.forEach((f) => { const a = QT.el("a", "", "📎 " + (f.ten || "Tệp đính kèm") + (f.kb ? " (" + QT.fmtKB(f.kb * 1024) + ")" : "")); a.href = f.u; a.target = "_blank"; a.rel = "noopener"; a.style.cssText = "display:block;word-break:break-all"; g.appendChild(a); }); w.appendChild(g); }
  if ((t.hinh || []).length) { const g = QT.el("div", "tlimgs"); t.hinh.forEach((u) => { const im = QT.el("img"); im.src = u; im.alt = "Ảnh bài làm"; im.addEventListener("click", () => window.open(u, "_blank", "noopener")); g.appendChild(im); }); w.appendChild(g); }
  return w;
}
function phieu(r, d, csNow) {
  const cc = cauCua(r, csNow, d?.id), ch = chamBai(r, cc);
  const p = QT.el("div", "phieu");
  const top = QT.el("div", "phtop"); const tl = QT.el("div"); tl.append(QT.el("b", "", "HỌC CÙNG THẦY PHONG"), QT.el("div", "", "Môn " + (QT.MON[d?.mon] || d?.mon || "") + (d?.khoi ? " · Khối " + d.khoi : "")));
  const tr = QT.el("div", "r"); tr.append(QT.el("b", "", "PHIẾU BÀI LÀM"), QT.el("div", "", "In lúc " + QT.fmt(new Date().toISOString()))); top.append(tl, tr); p.appendChild(top);
  p.appendChild(QT.el("h2", "", cc.tieu_de)); p.appendChild(QT.el("p", "phsub", "Thời gian làm bài " + (d?.thoi_gian_phut ?? "?") + " phút · Thang điểm " + QT.num(cc.thang) + (r.ma_de ? " · Mã đề " + r.ma_de : "") + ((r.lan || 1) > 1 ? " · Lần làm " + r.lan : "")));
  const ms = (a, b) => { const m = Math.max(0, Math.round((new Date(b) - new Date(a)) / 1000)); return Math.floor(m / 60) + " phút " + (m % 60) + " giây"; };
  const cach = r.he_thong_nop ? "Hết giờ, máy chủ tự nộp các câu đã lưu" : r.tu_dong_nop ? "Trang tự nộp (hết giờ hoặc rời trang quá số lần)" : "Học sinh bấm nộp";
  const info = QT.el("table", "phinfo"); [["Họ và tên", r.profiles?.ho_ten || "", "Lớp", r.profiles?.lop || ""], ["Bắt đầu", QT.fmt(r.bat_dau), "Nộp lúc", QT.fmt(r.nop_luc)], ["Thời gian làm", r.nop_luc ? ms(r.bat_dau, r.nop_luc) : "", "Số lần rời trang", String(r.so_lan_roi || 0)], ["Cách nộp", cach, "", ""]]
    .forEach((row) => { const t = QT.el("tr"); row.forEach((x, k) => { const td = QT.el("td", "", x); if (k % 2 === 0) td.style.fontWeight = "700"; t.appendChild(td); }); info.appendChild(t); }); p.appendChild(info);
  const log = roiThat(r);
  if (log.length) p.appendChild(QT.el("p", "", "Rời trang lúc: " + log.map((x) => new Date(x.luc).toLocaleTimeString("vi-VN") + " (" + (LYDO[x.ly_do] || x.ly_do) + ")").join(", ")));
  { const vp = viPham(r); if (vp.length) p.appendChild(QT.el("p", "", "Vi phạm camera (" + vp.length + " lần, thầy cô xem rồi tự trừ điểm): " + vp.map((x) => new Date(x.luc).toLocaleTimeString("vi-VN") + " (" + (LYDO[x.ly_do] || x.ly_do) + ")").join(", "))); }
  if (cc.ct.length > 1) { const t = QT.el("table", "phpart"); const a = QT.el("tr"), b = QT.el("tr"); a.appendChild(QT.el("td", "", "Phần")); b.appendChild(QT.el("td", "", "Điểm"));
    cc.ct.forEach((pp, i) => { const L = ch.filter((x) => x.q.phan === i + 1); const s = L.reduce((z, x) => z + (x.dat || 0), 0), mx = L.reduce((z, x) => z + x.max, 0), cho = L.some((x) => x.lo === "tl" && x.dat == null);
      a.appendChild(QT.el("td", "", QT.LA[i] + ". " + QT.LOAI_NGAN[pp.loai])); b.appendChild(QT.el("td", "", QT.num(s) + "/" + QT.num(mx) + (cho ? " (chờ chấm)" : ""))); }); t.append(a, b); p.appendChild(t); }
  const t = QT.el("table", "phq"); t.innerHTML = "<thead><tr><th>Câu</th><th>Nội dung câu hỏi</th><th>Em trả lời</th><th>Đáp án</th><th>Kết quả</th><th>Điểm</th></tr></thead>"; const tb = QT.el("tbody"); let dung = 0;
  cc.ct.forEach((pp, i) => { const L = ch.filter((x) => x.q.phan === i + 1); if (!L.length) return;
    if (cc.ct.length > 1) { const hr = QT.el("tr"); const th = QT.el("td", "", QT.tenPhan(pp, i)); th.colSpan = 6; th.style.fontWeight = "700"; hr.appendChild(th); tb.appendChild(hr); }
    L.forEach((x, k) => { if (x.dung) dung++;
      const row = QT.el("tr"); const nd = QT.el("td"); const v = QT.el("div"); QT.HT.vao(v, x.q.noi_dung); nd.appendChild(v);
      if (x.lo === "ds") { const ol = QT.el("div"); QT.L4.forEach((Lt, j) => { const it = QT.el("div"); it.append(QT.el("b", "", "abcd"[j] + ") ")); const s = QT.el("span"); QT.HT.vao(s, pa(x.q, Lt)); it.appendChild(s); ol.appendChild(it); }); nd.appendChild(ol); }
      (x.q.hinh || []).forEach((u) => { const im = QT.el("img"); im.src = u; im.alt = ""; nd.appendChild(im); });
      const ec = QT.el("td", x.dung === false ? "sai" : ""); ec.appendChild(oTraLoi(x, false));
      const da = QT.el("td"); da.appendChild(oTraLoi(x, true));
      const kq = x.tay ? "Thầy sửa điểm" : x.lo === "tl" ? (x.dat == null ? "Chờ chấm" : "Đã chấm") : x.lo === "ds" ? (x.dung ? "Đúng" : x.n ? "Đúng " + x.n + "/" + x.k + " ý" : "Sai") : x.dung ? "Đúng" : "Sai";
      if (x.note) nd.appendChild(QT.el("div", "gcgv", "Ghi chú của thầy: " + x.note));
      const dCell = QT.el("td", "c", x.dat == null ? "…/" + QT.num(x.max, 3) : QT.num(x.dat, 3)); if (x.tay && x.may != null) dCell.appendChild(QT.el("div", "mini", "máy chấm " + QT.num(x.may, 3)));
      row.append(QT.el("td", "c", String(k + 1)), nd, ec, da, QT.el("td", "c", kq), dCell); tb.appendChild(row); }); });
  t.appendChild(tb); p.appendChild(t);
  const tg = QT.el("div", "phtong"); tg.append(QT.el("div", "", "Số câu đúng hoàn toàn: " + dung + "/" + ch.filter((x) => x.lo !== "tl").length + " câu chấm tự động · Điểm máy chấm: " + QT.num(r.diem_tu_dong)), QT.el("b", "", "ĐIỂM: " + (r.diem == null ? "chưa có" : QT.num(r.diem)) + " / " + QT.num(cc.thang))); p.appendChild(tg);
  if (r.cho_cham > 0) p.appendChild(QT.el("p", "", "Còn " + r.cho_cham + " câu tự luận chưa chấm, điểm trên chưa gồm các câu này."));
  if (r.diem != null && r.diem_tu_dong != null && Number(r.diem) !== Number(r.diem_tu_dong)) p.appendChild(QT.el("p", "", "Giáo viên đã chỉnh điểm từ " + QT.num(r.diem_tu_dong) + " thành " + QT.num(r.diem) + "."));
  if (r.ghi_chu) p.appendChild(QT.el("p", "", "Ghi chú của giáo viên: " + r.ghi_chu));
  const ky = QT.el("div", "phky"); ky.append(QT.el("div", "", "Học sinh\n(ký, ghi rõ họ tên)"), QT.el("div", "", "Giáo viên chấm\n(ký, ghi rõ họ tên)")); [...ky.children].forEach((x) => (x.style.whiteSpace = "pre-line")); p.appendChild(ky);
  p.appendChild(QT.el("p", "phnote", (cc.chup ? "Nội dung câu hỏi in theo đề lúc học sinh nộp bài" : "Nội dung câu hỏi in theo đề hiện tại") + (r.ma_de || d?.tron_dap_an ? "; phương án ghi theo thứ tự gốc của đề." : ".")));
  return p;
}
async function inPhieu(rows) {
  rows = rows.filter((r) => r.nop_luc); if (!rows.length) return QT.toast("Chưa có bài đã nộp để in");
  const d = QT.des.find((x) => x.id === gDe); let cs; try { cs = await cauOf(gDe); } catch (e) { return QT.toast(QT.viErr(e)); }
  const pa = QT.$("#printArea"); pa.innerHTML = ""; rows.forEach((r) => pa.appendChild(phieu(r, d, cs)));
  QT.toast("Đang chuẩn bị " + rows.length + " phiếu...");
  const cho = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(ok, ms))]);
  await cho(QT.HT.veTrong(pa), 6000); if (document.fonts?.ready) await cho(document.fonts.ready, 3000);
  await Promise.all([...pa.querySelectorAll("img")].map((im) => (im.complete ? 0 : new Promise((ok) => { im.onload = im.onerror = ok; setTimeout(ok, 5000); }))));
  document.body.classList.add("printing"); setTimeout(() => window.print(), 80);
}
window.addEventListener("afterprint", () => { document.body.classList.remove("printing"); QT.$("#printArea").innerHTML = ""; });
QT.$("#btnPrintAll").addEventListener("click", () => inPhieu(gLoc()));
async function viewBai(r) {
  let cs; try { cs = await cauOf(gDe); } catch (e) { return QT.toast(QT.viErr(e)); }
  const d = QT.des.find((x) => x.id === gDe), p = phieu(r, d, cs); p.style.cssText = "padding:0;font-size:.92rem";
  const coTL = gCt.some((x) => x.loai === "tl");
  const b = await QT.dialog("Bài làm của " + (r.profiles?.ho_ten || "học sinh"), p, [...(r.nop_luc && coTL ? [{ t: "Chấm tự luận", v: 3, cls: "alt" }] : []), ...(r.nop_luc ? [{ t: "Sửa điểm câu", v: 4, cls: "alt" }, { t: "In phiếu", v: 2, cls: "alt" }] : []), { t: "Đóng", v: 1 }], true);
  if (b === 2) inPhieu([r]); if (b === 3) chamTuLuan([r], 0); if (b === 4) suaDiemCau(r);
}
QT.$("#btnChamTL").addEventListener("click", () => { const rows = gLoc().filter((r) => r.nop_luc); if (!rows.length) return QT.toast("Chưa có bài đã nộp");
  const cho = rows.filter((r) => r.cho_cham > 0); chamTuLuan(cho.length ? cho : rows, 0); });
async function chamTuLuan(rows, i) {
  let cs; try { cs = await cauOf(gDe); } catch (e) { return QT.toast(QT.viErr(e)); }
  const d = QT.des.find((x) => x.id === gDe);
  while (i < rows.length) { const r = rows[i], cc = cauCua(r, cs, gDe), ch = chamBai(r, cc).filter((x) => x.lo === "tl");
    if (!ch.length) { i++; continue; }
    const box = QT.el("div"); box.appendChild(QT.el("p", "hint", (r.profiles?.lop ? "Lớp " + r.profiles.lop + " · " : "") + "Bài " + (i + 1) + "/" + rows.length + " · nộp " + QT.fmt(r.nop_luc) + " · điểm hiện tại " + (r.diem == null ? "chưa có" : QT.num(r.diem))));
    const inps = [];
    ch.forEach((x) => { const c = QT.el("div", "qcard"); c.style.marginTop = "10px"; const so = cc.list.filter((q) => q.phan === x.q.phan).indexOf(x.q) + 1;
      c.appendChild(QT.el("b", "", "Phần " + QT.LA[x.q.phan - 1] + " · Câu " + so + " (tối đa " + QT.num(x.max, 3) + " điểm)"));
      const nd = QT.el("div"); QT.HT.vao(nd, x.q.noi_dung); c.appendChild(nd);
      if (!QT.HT.rong(x.q.dap_an)) { c.appendChild(QT.el("div", "lbl2", "Hướng dẫn chấm")); const h = QT.el("div"); h.style.cssText = "background:var(--soft);border-radius:10px;padding:6px 10px"; QT.HT.vao(h, x.q.dap_an); c.appendChild(h); }
      c.appendChild(QT.el("div", "lbl2", "Bài làm của em")); c.appendChild(oTraLoi(x, false));
      const lb = QT.el("label", "", "Điểm câu này "); const di = QT.el("input", "inp"); di.type = "number"; di.min = "0"; di.max = String(x.max); di.step = "0.05"; di.style.width = "96px"; di.value = x.dat ?? ""; di.setAttribute("aria-label", "Điểm câu " + so);
      lb.append(di, QT.el("span", "mini", " / " + QT.num(x.max, 3))); c.appendChild(lb); inps.push([x, di]); box.appendChild(c); });
    const loi = QT.el("p", "msg"); box.appendChild(loi); QT.HT.veTrong(box);
    const luu = async () => { const p = {}; for (const [x, di] of inps) { if (di.value === "") continue; const v = Number(di.value); if (!(v >= 0 && v <= x.max + 1e-9)) { QT.msg(loi, "Điểm mỗi câu từ 0 đến điểm tối đa của câu."); di.focus(); return false; } p[String(x.q.id)] = v; }
      if (!Object.keys(p).length) return true;
      const { data, error } = await QT.sb.rpc("cham_tu_luan", { p_bai: r.id, p_diem: p }); if (error) { QT.msg(loi, QT.viErr(error)); return false; }
      Object.assign(r, data); return true; };
    const b = await QT.dialog("Chấm tự luận: " + (r.profiles?.ho_ten || "học sinh"), box, [{ t: "Đóng", v: 0, cls: "alt" }, ...(i > 0 ? [{ t: "← Em trước", v: -1, cls: "alt", check: luu }] : []), { t: i + 1 < rows.length ? "Lưu và sang em tiếp" : "Lưu", v: 1, check: luu }], true);
    if (b === 0) break; i += b === -1 ? -1 : 1; if (b === 1 && i >= rows.length) QT.toast("Đã chấm xong " + rows.length + " bài");
  }
  renderGrade();
}
QT.$("#btnRegrade").addEventListener("click", async () => { if (!gDe) return;
  const d = (QT.des || []).find((x) => x.id === gDe) || { id: gDe, tieu_de: "này" };
  if (QT.chamLaiDe) { await QT.chamLaiDe(d, () => { delete qCache[gDe]; nutCL(); openGrade(gDe); }); return; }
  const ok = await QT.dialog("Chấm lại đề này?", "Em chấm lại mọi bài đã nộp theo đáp án, điểm và cấu trúc đề hiện tại. Điểm thầy đã tự sửa tay và điểm tự luận đã chấm được giữ nguyên.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Chấm lại", v: 1 }]);
  if (!ok) return; delete qCache[gDe]; const { data, error } = await QT.sb.rpc("cham_lai", { p_de: gDe, p_giu_diem_sua: true }); if (error) return QT.toast(QT.viErr(error)); QT.toast("Đã chấm lại " + data + " bài"); openGrade(gDe); });
const nutCL = () => { const b = QT.$("#btnRegrade"); if (b && /^#grade\//.test(location.hash)) { const id = +location.hash.split("/")[1]; const can = !!(QT.canChamLai && QT.canChamLai(id)); b.classList.toggle("alt", !can); b.textContent = can ? "🔄 Chấm lại (đề vừa sửa)" : "🔄 Chấm lại theo đáp án hiện tại"; } };
addEventListener("hashchange", nutCL); nutCL();
QT.$("#btnExport").addEventListener("click", async () => {
  const d = QT.des.find((x) => x.id === gDe); if (!d) return; const lop = QT.$("#gLop").value; const rows = gLoc();
  const aoa = [["STT", "Họ và tên", "Lớp", "Lần", "Mã đề", "Bắt đầu", "Nộp lúc", ...gCt.map((p, i) => "Phần " + QT.LA[i] + " (" + QT.num(p.diem) + "đ)"), "Số câu đúng", "Tổng số câu", "Điểm", "Chờ chấm TL", "Số lần rời trang", "Vi phạm camera", "Giờ vi phạm", "Tự nộp", "Ghi chú"]];
  rows.forEach((r, i) => aoa.push([i + 1, r.profiles?.ho_ten || "", r.profiles?.lop || "", r.lan || 1, r.ma_de || "", QT.fmt(r.bat_dau), r.nop_luc ? QT.fmt(r.nop_luc) : "chưa nộp",
    ...gCt.map((_, k) => { const x = (r.diem_phan || []).find((z) => z.phan === k + 1); return r.nop_luc && x ? Number(x.diem) : ""; }),
    r.so_cau_dung ?? "", r.tong_so_cau ?? "", r.diem == null ? "" : Number(r.diem), r.cho_cham || "", r.so_lan_roi || 0, viPham(r).length || "", viPham(r).map((x) => new Date(x.luc).toLocaleTimeString("vi-VN") + " " + (LYDO[x.ly_do] || x.ly_do)).join("; "), r.tu_dong_nop ? "có" : "", r.ghi_chu || ""]));
  const name = "bang-diem-" + QT.D.boDau(d.tieu_de).replace(/[^a-z0-9]+/g, "-").slice(0, 40) + (lop ? "-" + lop : "");
  try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new(), ws = X.utils.aoa_to_sheet(aoa); ws["!cols"] = aoa[0].map((h, k) => ({ wch: k === 1 ? 26 : k === aoa[0].length - 1 ? 30 : Math.max(6, Math.min(18, h.length + 2)) }));
    X.utils.book_append_sheet(wb, ws, "Bang diem"); X.writeFile(wb, name + ".xlsx"); }
  catch { const csv = "﻿" + aoa.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n"); const a = QT.el("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = name + ".csv"; a.click(); }
});

/* ---------- thống kê & phân tích câu hỏi ---------- */
let sRows = [], sCau = [], sDe = null;
QT.$("#sDe").addEventListener("change", () => (location.hash = "stats/" + QT.$("#sDe").value));
QT.$("#sLop").addEventListener("change", renderStats);
async function openStats(id) {
  QT.show("vStats"); QT.setNav("stats"); const v = await fillDeSelect(QT.$("#sDe"), id); sDe = v;
  ["#sKpi", "#sHist", "#sQ", "#sPart", "#sHard"].forEach((s) => (QT.$(s).innerHTML = "")); if (!v) return QT.msg(QT.$("#sMsg"), "Chưa có đề nào.");
  QT.msg(QT.$("#sMsg"), "Đang tải...", true);
  try { delete qCache[v]; [sRows, sCau] = await Promise.all([loadBai(v), cauOf(v)]); QT.msg(QT.$("#sMsg"), ""); } catch (e) { sRows = []; sCau = []; QT.msg(QT.$("#sMsg"), QT.viErr(e)); }
  fillLop(QT.$("#sLop"), sRows); renderStats();
}
function renderStats() {
  const d = QT.des.find((x) => x.id === sDe), c = QT.ctOf(d), thang = QT.tongDiem(c), lop = QT.$("#sLop").value;
  const rows = sRows.filter((r) => r.nop_luc && r.diem != null && (!lop || r.profiles?.lop === lop)), sc = rows.map((r) => Number(r.diem));
  const k = QT.$("#sKpi"); k.innerHTML = "";
  const avg = sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length : null, pass = sc.filter((x) => x >= thang / 2).length;
  [["Bài đã nộp", String(rows.length)], ["Điểm trung bình", avg == null ? "–" : QT.num(avg)], ["Cao nhất", sc.length ? QT.num(Math.max(...sc)) : "–"], ["Thấp nhất", sc.length ? QT.num(Math.min(...sc)) : "–"], ["Đạt từ " + QT.num(thang / 2) + " điểm", sc.length ? Math.round(100 * pass / sc.length) + "%" : "–"], ["Có rời trang", String(rows.filter((r) => r.so_lan_roi > 0).length)]]
    .forEach(([a, b]) => { const x = QT.el("div", "card kpi"); x.style.marginTop = "0"; x.append(QT.el("b", "", b), QT.el("span", "", a)); k.appendChild(x); });
  const h = QT.$("#sHist"); h.innerHTML = ""; const nb = 10, bins = Array(nb).fill(0);
  sc.forEach((x) => { bins[Math.min(nb - 1, Math.max(0, Math.floor((x / thang) * nb)))]++; }); const mx = Math.max(1, ...bins);
  bins.forEach((n, i) => { const e = QT.el("div"); e.title = n + " bài"; const lo = (thang * i) / nb, hi = (thang * (i + 1)) / nb; const bar = QT.el("i"); bar.style.height = (100 * n / mx) * 0.78 + "%"; e.append(QT.el("em", "", n ? String(n) : ""), bar, QT.el("span", "", QT.num(lo, 1) + "–" + QT.num(hi, 1))); h.appendChild(e); });
  const tb = QT.$("#sQ"); tb.innerHTML = ""; const hard = QT.$("#sHard"); hard.innerHTML = ""; QT.$("#sHardCard").hidden = !rows.length; QT.$("#sPartCard").hidden = !rows.length || c.length < 2;
  if (!rows.length) return QT.emptyRow(tb, 9, "Chưa có bài nộp.");
  // điểm từng câu của từng em, chấm theo đề hiện tại
  const list = sCau.map((q) => ({ ...q, phan: Math.min(Math.max(q.phan || 1, 1), c.length) })), td = QT.diemTungCau(c, list);
  const bang = rows.map((r) => ({ r, ch: chamBai(r, { list, ct: c }) }));
  // phần
  const sp = QT.$("#sPart"); sp.innerHTML = "";
  c.forEach((p, i) => { const L = list.filter((q) => q.phan === i + 1), mxp = L.reduce((s, q) => s + td.get(q), 0);
    const vals = bang.map((b) => b.ch.filter((x) => x.q.phan === i + 1 && x.dat != null).reduce((s, x) => s + x.dat, 0)); const tb2 = vals.reduce((a, b) => a + b, 0) / vals.length;
    const row = QT.el("div"); row.style.cssText = "display:grid;grid-template-columns:minmax(160px,1.4fr) 2fr 110px;gap:10px;align-items:center;margin:6px 0";
    const hb = QT.el("div", "hbar"); const bi = QT.el("i"); const pct = mxp ? Math.round(100 * tb2 / mxp) : 0; bi.style.width = pct + "%"; bi.style.background = pct < 40 ? "var(--bad)" : pct < 70 ? "var(--accent)" : "var(--good)"; hb.appendChild(bi);
    row.append(QT.el("span", "", QT.tenPhan(p, i)), hb, QT.el("b", "", QT.num(tb2) + "/" + QT.num(mxp) + " (" + pct + "%)")); sp.appendChild(row); });
  // phân tích câu
  const order = bang.slice().sort((a, b) => Number(b.r.diem) - Number(a.r.diem)), n27 = Math.max(1, Math.round(rows.length * 0.27));
  const top = new Set(order.slice(0, n27)), bot = new Set(order.slice(-n27));
  const kq = [];
  c.forEach((p, pi) => { const L = list.filter((q) => q.phan === pi + 1); if (!L.length) return;
    if (c.length > 1) { const hr = QT.el("tr"); const th = QT.el("td", "", QT.tenPhan(p, pi)); th.colSpan = 9; th.style.cssText = "font-weight:700;background:var(--soft)"; hr.appendChild(th); tb.appendChild(hr); }
    L.forEach((q, qi) => { const lo = p.loai, max = td.get(q) || 0;
      const xs = bang.map((b) => ({ b, x: b.ch.find((z) => z.q.id === q.id) })).filter((o) => o.x && o.x.dat != null);
      const ti = (o) => (max ? o.x.dat / max : 0), mean = (a) => (a.length ? a.reduce((s, o) => s + ti(o), 0) / a.length : null);
      const pd = mean(xs), dsc = rows.length >= 8 ? (mean(xs.filter((o) => top.has(o.b))) ?? 0) - (mean(xs.filter((o) => bot.has(o.b))) ?? 0) : null;
      const nx = [], tr = QT.el("tr"); let phan = "";
      if (lo === "tn") { const cnt = { A: 0, B: 0, C: 0, D: 0, "": 0 }; bang.forEach((b) => { const v = String(b.r.tra_loi?.[String(q.id)] || "").toUpperCase(); cnt[cnt[v] == null ? "" : v]++; });
        phan = QT.L4.map((L) => (L === q.dap_an ? "[" + L + "]" : L) + ": " + cnt[L]).join(" · ") + " · trống: " + cnt[""];
        QT.L4.filter((L) => L !== q.dap_an).forEach((L) => { if (cnt[L] / rows.length < 0.05) nx.push("phương án " + L + " ít ai chọn"); if (cnt[L] > cnt[q.dap_an]) nx.push("nhiều em chọn " + L + " hơn đáp án, nên xem lại"); });
        q._sai = QT.L4.filter((L) => L !== q.dap_an).sort((a, b) => cnt[b] - cnt[a])[0]; q._cnt = cnt; }
      else if (lo === "ds") { const da = String(q.dap_an || "").replace(/Đ|đ/g, "D").toUpperCase();
        phan = [0, 1, 2, 3].map((j) => { const ok = bang.filter((b) => String(b.r.tra_loi?.[String(q.id)] || "").toUpperCase()[j] === da[j]).length; return "abcd"[j] + " " + Math.round(100 * ok / rows.length) + "%"; }).join(" · ") + " đúng"; }
      else if (lo === "tln") { const sai = new Map(); bang.forEach((b) => { const v = b.r.tra_loi?.[String(q.id)]; if (v != null && String(v).trim() && !QT.khopTln(q.dap_an, v)) { const k2 = String(v).trim(); sai.set(k2, (sai.get(k2) || 0) + 1); } });
        const t3 = [...sai.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3); phan = t3.length ? "Sai hay gặp: " + t3.map(([a, b]) => "“" + a + "” (" + b + ")").join(", ") : "–"; q._tln = t3; }
      else { const cham = xs.length; phan = "Đã chấm " + cham + "/" + rows.length + " bài"; }
      if (pd != null) { if (pd >= 0.9) nx.push("rất dễ"); else if (pd < 0.2) nx.push("rất khó"); }
      if (dsc != null && dsc < 0.2 && pd != null && pd < 0.95) nx.push("phân biệt kém");
      const pct = pd == null ? null : Math.round(100 * pd), dk = pd == null ? "–" : pd > 0.7 ? "Dễ" : pd >= 0.3 ? "Vừa" : "Khó";
      const nd = QT.el("td"); const v = QT.el("div"); QT.HT.vao(v, q.noi_dung); v.style.cssText = "max-height:4.8em;overflow:hidden"; nd.appendChild(v); nd.title = QT.HT.vanBan(q.noi_dung);
      const daTd = QT.el("td", "", lo === "tl" ? "tự luận" : lo === "ds" ? String(q.dap_an || "").replace(/D/g, "Đ") : lo === "tln" ? String(q.dap_an || "") : q.dap_an);
      const bar = QT.el("td"); if (pct != null) { const hb = QT.el("div", "hbar"); const bi = QT.el("i"); bi.style.width = pct + "%"; bi.style.background = pct < 30 ? "var(--bad)" : pct <= 70 ? "var(--accent)" : "var(--good)"; hb.appendChild(bi); bar.appendChild(hb); bar.appendChild(QT.el("span", "mini", dk)); } else bar.textContent = "–";
      const dTd = QT.el("td", dsc == null ? "hint" : dsc >= 0.4 ? "good-t" : dsc < 0.2 ? "bad-t" : "", dsc == null ? "cần ≥ 8 bài" : QT.num(dsc, 2));
      tr.append(QT.el("td", "", (c.length > 1 ? QT.LA[pi] + "." : "") + (qi + 1)), QT.el("td", "", QT.MUC_NGAN[q.muc_do] || ""), nd, daTd, QT.el("td", "hint", phan), QT.el("td", "num", pct == null ? "–" : pct + "%"), bar, dTd, QT.el("td", nx.length ? "bad-t" : "hint", nx.join("; ") || "ổn"));
      tb.appendChild(tr); if (pct != null) kq.push({ q, pct, so: (c.length > 1 ? "Phần " + QT.LA[pi] + " câu " : "Câu ") + (qi + 1), lo }); }); });
  kq.sort((a, b) => a.pct - b.pct).filter((x) => x.pct < 100).slice(0, 5).forEach((x) => {
    const li = QT.el("li"); li.style.margin = "6px 0"; li.append(QT.el("b", "", x.so + " (đạt " + x.pct + "%): "), document.createTextNode(QT.tom(x.q.noi_dung, 140)));
    let sub = "";
    if (x.lo === "tn") sub = "Đáp án " + x.q.dap_an + ". " + QT.tom(pa(x.q, x.q.dap_an), 60) + (x.q._cnt?.[x.q._sai] ? " · nhiều em chọn nhầm " + x.q._sai + ". " + QT.tom(pa(x.q, x.q._sai), 60) + " (" + x.q._cnt[x.q._sai] + " em)" : "") + (x.q._cnt?.[""] ? " · " + x.q._cnt[""] + " em bỏ trống" : "");
    else if (x.lo === "tln") sub = "Đáp án " + x.q.dap_an + (x.q._tln?.length ? " · hay trả lời sai: " + x.q._tln.map(([a, b]) => a + " (" + b + ")").join(", ") : "");
    else if (x.lo === "ds") sub = "Đáp án " + String(x.q.dap_an || "").replace(/D/g, "Đ");
    if (sub) li.appendChild(QT.el("div", "hint", sub)); hard.appendChild(li); });
  if (!hard.children.length) hard.appendChild(QT.el("li", "hint", "Mọi câu đều được làm đúng hết."));
}

/* (đợt B: bộ nạp core/qt-nap.js đọc phiên đăng nhập và gọi refresh sau khi nạp đủ các tab) */

/* ----- sửa điểm từng câu (câu lỗi đề, đáp án sai, học sinh phát hiện...) ----- */
const LY_DO = ["Lỗi đề", "Đáp án sai", "Câu có nhiều đáp án đúng", "Chấp nhận cách làm khác", "Học sinh phát hiện lỗi"];
async function suaDiemCau(r) {
  let cs; try { cs = await cauOf(gDe); } catch (e) { return QT.toast(QT.viErr(e)); }
  const cc = cauCua(r, cs, gDe), ch = chamBai(r, cc), box = QT.el("div");
  box.appendChild(QT.el("p", "hint", "Nhập điểm mới cho câu cần sửa và ghi lý do. Để trống ô điểm thì câu đó tính theo máy chấm. Đánh dấu “Cả đề” khi câu bị lỗi để sửa cho mọi bài đã nộp. Học sinh thấy lý do khi xem kết quả."));
  const dl = QT.el("datalist"); dl.id = "dsLyDo"; LY_DO.forEach((t) => dl.appendChild(new Option(t))); box.appendChild(dl);
  const loc = QT.el("label", "hint"); const lc = QT.el("input"); lc.type = "checkbox"; loc.append(lc, " Chỉ hiện câu chưa đạt điểm tối đa"); box.appendChild(loc);
  const rows = [];
  cc.ct.forEach((pp, pi) => { const L = ch.filter((x) => x.q.phan === pi + 1); if (!L.length) return;
    if (cc.ct.length > 1) box.appendChild(QT.el("div", "lbl2", QT.tenPhan(pp, pi)));
    L.forEach((x, k) => { const c = QT.el("div", "qcard sdc"); c.style.marginTop = "8px";
      const h = QT.el("div", "row"); h.style.cssText = "gap:8px;align-items:baseline;flex-wrap:wrap";
      h.append(QT.el("b", "", "Câu " + (k + 1)), QT.el("span", "hint", QT.tom(x.q.noi_dung, 110)));
      c.appendChild(h);
      const ab = QT.el("div", "row"); ab.style.cssText = "gap:14px;flex-wrap:wrap;font-size:.92rem";
      const em = QT.el("div"); em.append(QT.el("span", "hint", "Em: ")); em.appendChild(oTraLoi(x, false)); const da = QT.el("div"); da.append(QT.el("span", "hint", "Đáp án: ")); da.appendChild(oTraLoi(x, true));
      [em, da].forEach((z) => (z.style.cssText = "display:flex;gap:4px;align-items:baseline;max-width:100%")); ab.append(em, da); c.appendChild(ab);
      const f = QT.el("div", "row"); f.style.cssText = "gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px";
      f.appendChild(QT.el("span", "mini", "Máy chấm: " + (x.may == null ? "chờ chấm" : QT.num(x.may, 3)) + " / " + QT.num(x.max, 3)));
      const di = QT.el("input", "inp"); di.type = "number"; di.min = "0"; di.max = String(x.max); di.step = "0.05"; di.style.width = "92px"; di.placeholder = x.may == null ? "" : QT.num(x.may, 3).replace(",", "."); di.value = x.tay || (x.lo === "tl" && x.dat != null) ? x.dat : ""; di.setAttribute("aria-label", "Điểm mới câu " + (k + 1));
      const full = QT.btn("Đủ điểm", "btn alt sm", () => { di.value = QT.r4(x.max); di.dispatchEvent(new Event("input")); }, "Cho đủ " + QT.num(x.max, 3) + " điểm");
      const ly = QT.el("input", "inp"); ly.setAttribute("list", "dsLyDo"); ly.maxLength = 300; ly.placeholder = "Lý do (lỗi đề...)"; ly.value = x.note || ""; ly.style.cssText = "flex:1;min-width:160px"; ly.setAttribute("aria-label", "Lý do sửa điểm câu " + (k + 1));
      const cd = QT.el("label", "hint"); const cb = QT.el("input"); cb.type = "checkbox"; cd.append(cb, " Cả đề");
      cd.title = "Sửa câu này cho mọi bài đã nộp của đề";
      f.append(QT.el("span", "hint", "Điểm mới"), di, full, ly, cd); c.appendChild(f); box.appendChild(c);
      const goc = { d: di.value, n: ly.value };
      rows.push({ x, di, ly, cb, c, goc });
      const doi = () => c.classList.toggle("doi", di.value !== goc.d || ly.value !== goc.n || cb.checked); [di, ly].forEach((z) => z.addEventListener("input", doi)); cb.addEventListener("change", doi); }); });
  lc.addEventListener("change", () => rows.forEach((o) => (o.c.hidden = lc.checked && o.x.dat != null && o.x.dat >= o.x.max - 1e-9)));
  QT.HT.veTrong(box);
  const loi = QT.el("p", "msg"); box.appendChild(loi);
  const luu = async () => {
    const mot = {}, caDe = [];
    for (const o of rows) { const dv = o.di.value.trim(), nv = o.ly.value.trim();
      if (dv === o.goc.d && nv === o.goc.n && !o.cb.checked) continue;
      let v = null; if (dv !== "") { v = Number(dv); if (!(v >= 0 && v <= o.x.max + 1e-9)) { QT.msg(loi, "Điểm câu phải từ 0 đến " + QT.num(o.x.max, 3) + "."); o.di.focus(); return false; } }
      if (v != null && o.x.may != null && Math.abs(v - o.x.may) > 1e-9 && !nv) { QT.msg(loi, "Thầy ghi lý do cho câu được sửa điểm (ví dụ: Lỗi đề)."); o.ly.focus(); return false; }
      if (o.cb.checked) caDe.push([o.x, v, nv]); else mot[String(o.x.q.id)] = { diem: v, ghi_chu: nv }; }
    if (!Object.keys(mot).length && !caDe.length) return true;
    if (caDe.length && !(await xacNhanCaDe(caDe))) return false;
    if (Object.keys(mot).length) { const { data, error } = await QT.sb.rpc("sua_diem_cau", { p_bai: r.id, p_sua: mot }); if (error) { QT.msg(loi, QT.viErr(error)); return false; } Object.assign(r, data); }
    let n = 0; for (const [x, v, nv] of caDe) { const { data, error } = await QT.sb.rpc("sua_diem_cau_ca_de", { p_de: gDe, p_cau: x.q.id, p_diem: v, p_ghi_chu: nv || null }); if (error) { QT.msg(loi, QT.viErr(error)); return false; } n = Math.max(n, data || 0); }
    if (caDe.length) { await openGrade(gDe); QT.toast("Đã sửa " + caDe.length + " câu cho " + n + " bài"); } else { renderGrade(); QT.toast("Đã lưu điểm mới: " + QT.num(r.diem)); }
    return true; };
  await QT.dialog("Sửa điểm từng câu: " + (r.profiles?.ho_ten || "học sinh"), box, [{ t: "Đóng", v: 0, cls: "alt" }, { t: "Lưu điểm", v: 1, check: luu }], true);
}
function xacNhanCaDe(list) {
  const t = list.map(([x, v, nv]) => "Phần " + QT.LA[x.q.phan - 1] + " · " + QT.tom(x.q.noi_dung, 60) + ": " + (v == null ? "trả về máy chấm" : QT.num(v, 3) + " điểm") + (nv ? " (" + nv + ")" : "")).join(" · ");
  return Promise.resolve(window.confirm("Sửa cho mọi bài của đề?\n\n" + t + "\n\nĐiểm tổng của từng em tự tính lại."));
}

/* ---------- danh sách học sinh theo lớp ---------- */
let hsRows = [], hsLops = [];
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const HS_MAU = [["STT", "Họ và tên", "Lớp", "Email", "Ngày sinh"], [1, "Nguyễn Văn An", "10A1", "an.nguyen@gmail.com", "05/09/2010"], [2, "Trần Thị Bình", "10A1", "", "12/03/2010"], [1, "Lê Minh Châu", "10A2", "chau.le@gmail.com", ""]];
QT.$("#hsLop").addEventListener("change", () => { taiHS(); });
QT.$("#hsDe").addEventListener("change", () => { taiHS(); });
async function openHS() {
  QT.show("vHS"); QT.setNav("hs");
  if (!QT.des.length) { try { await QT.loadDes(); } catch {} }
  const sd = QT.$("#hsDe"), v = sd.value; sd.innerHTML = ""; sd.appendChild(new Option("Không đối chiếu đề", ""));
  QT.des.forEach((d) => sd.appendChild(new Option("Đối chiếu: " + d.tieu_de, d.id))); if ([...sd.options].some((o) => o.value === v)) sd.value = v;
  await taiLop(); taiHS(); if (!QT.$("#hsTK").hidden) taiTK(); if (!QT.$("#hsLopHoc").hidden) QT.lopMoTab();
}
async function taiLop() {
  const { data } = await QT.sb.rpc("ds_lop"); hsLops = data || [];
  const sl = QT.$("#hsLop"), v = sl.value; sl.innerHTML = ""; sl.appendChild(new Option("Mọi lớp", ""));
  hsLops.forEach((l) => sl.appendChild(new Option("Lớp " + l.lop + " (" + l.so_hs + ")", l.lop))); if ([...sl.options].some((o) => o.value === v)) sl.value = v;
}
async function taiHS() {
  const lop = QT.$("#hsLop").value || null, de = QT.$("#hsDe").value ? +QT.$("#hsDe").value : null; QT.$("#hsXoaLop").hidden = !lop;
  QT.msg(QT.$("#hsMsg"), "Đang tải...", true);
  const { data, error } = await QT.sb.rpc("ds_hoc_sinh", { p_lop: lop, p_de: de });
  if (error) { hsRows = []; renderHS(); return QT.msg(QT.$("#hsMsg"), /does not exist|ds_hoc_sinh/.test(error.message) ? "Máy chủ chưa có bảng danh sách học sinh." : QT.viErr(error)); }
  hsRows = data || []; renderHS();
}
function hsOTim() { let o = QT.$("#hsTim"); if (o) return o; const nut = QT.$("#hsXuat"); if (!nut) return null;
  o = QT.el("input", "inp"); o.id = "hsTim"; o.type = "search"; o.placeholder = "Tìm tên, lớp, email, ngày sinh"; o.setAttribute("aria-label", "Tìm học sinh trong danh sách lớp");
  o.style.cssText = "width:auto;min-width:200px;flex:1 1 200px;max-width:100%"; o.addEventListener("input", () => renderHS()); nut.parentNode.insertBefore(o, nut.parentNode.firstChild); return o; }
function hsLoc() { const o = hsOTim(), q = o ? QT.D.boDau(o.value) : ""; if (!q) return hsRows; const ws = q.split(/\s+/);
  return hsRows.filter((r) => { const tu = QT.D.boDau([r.ho_ten, r.lop, r.email, r.ngay_sinh, r.ho_ten_tk].filter(Boolean).join(" ")).split(/[\s.@_\-\/,]+/); return ws.every((w) => tu.some((t) => t.startsWith(w))); }); }
function renderHS() {
  const de = QT.$("#hsDe").value, hd = QT.el("tr"), tb = QT.$("#hsBody"); tb.innerHTML = ""; const hien = hsLoc();
  ["STT", "Họ và tên", "Lớp", "Email", "Ngày sinh", "Tài khoản", ...(de ? ["Bài làm"] : []), ""].forEach((t) => hd.appendChild(QT.el("th", "", t)));
  const ck = QT.chonBang("hs", hien, (r) => r.id, tb.closest(".tblwrap"), [["🗑 Xóa khỏi danh sách", "danger", (ds) => xoaHSNhieu(ds)]], "em", (r) => r.ho_ten);
  hd.prepend(ck.th); QT.$("#hsHead").innerHTML = ""; QT.$("#hsHead").appendChild(hd);
  if (!hsRows.length) { ck.ve(); QT.msg(QT.$("#hsMsg"), ""); return QT.emptyRow(tb, hd.children.length, "Chưa có danh sách. Tải lên file Excel/CSV hoặc bấm “+ Thêm học sinh” để bắt đầu."); }
  if (!hien.length) { ck.ve(); QT.msg(QT.$("#hsMsg"), "0/" + hsRows.length + " học sinh khớp", true); return QT.emptyRow(tb, hd.children.length, "Không có em nào khớp “" + QT.$("#hsTim").value.trim() + "”. Thầy cô thử gõ ít chữ hơn, hoặc chọn “Mọi lớp”."); }
  hien.forEach((r) => {
    const tr = QT.el("tr"), tk = QT.el("td");
    if (r.tai_khoan) { tk.appendChild(QT.el("span", "pill g", "Đã đăng ký")); if (r.ghep_bang === "ten") tk.appendChild(QT.el("div", "hint", "khớp theo họ tên, lớp"));
      else if ((r.ho_ten_tk || "") !== r.ho_ten || (r.lop_tk || "") !== r.lop) tk.appendChild(QT.el("div", "hint", "tài khoản ghi: " + (r.ho_ten_tk || "(trống)") + (r.lop_tk ? " · " + r.lop_tk : ""))); }
    else tk.appendChild(QT.el("span", "pill m", "Chưa đăng ký"));
    const bl = QT.el("td"); if (de) { if (!r.tai_khoan) bl.appendChild(QT.el("span", "hint", "–")); else if (r.da_lam) bl.appendChild(QT.el("span", "pill g", "Đã nộp · " + QT.num(r.diem) + " đ")); else bl.appendChild(QT.el("span", "pill r", "Chưa làm")); }
    const act = QT.el("td"); const ar = QT.el("div", "row"); ar.style.flexWrap = "nowrap";
    ar.append(QT.btn("Sửa", "btn alt sm", () => suaHS(r)), QT.btn("Xóa", "btn danger sm", () => xoaHS(r))); act.appendChild(ar);
    tr.append(ck.td(r, tr), QT.el("td", "num", r.stt ?? ""), QT.el("td", "", r.ho_ten), QT.el("td", "", r.lop), QT.el("td", "hint", r.email || ""), QT.el("td", "hint", r.ngay_sinh || ""), tk, ...(de ? [bl] : []), act);
    tb.appendChild(tr);
  });
  ck.ve(); const co = hsRows.filter((r) => r.tai_khoan).length, lam = hsRows.filter((r) => r.da_lam).length;
  QT.msg(QT.$("#hsMsg"), (hien.length < hsRows.length ? hien.length + "/" + hsRows.length + " học sinh khớp · " : "") + hsRows.length + " học sinh · " + co + " đã đăng ký tài khoản" + (de ? " · " + lam + " đã nộp bài, " + (hsRows.length - lam) + " chưa làm" : ""), true);
}
function oNhap(nhan, v, ph) { const w = QT.el("label", "fld"); w.style.cssText = "display:block;margin-bottom:8px"; w.appendChild(QT.el("span", "hint", nhan)); const i = QT.el("input", "inp"); i.value = v ?? ""; if (ph) i.placeholder = ph; w.appendChild(i); return [w, i]; }
async function suaHS(r) {
  const f = QT.el("div"), [w1, ten] = oNhap("Họ và tên", r?.ho_ten), [w2, lop] = oNhap("Lớp", r?.lop ?? QT.$("#hsLop").value, "VD: 10A1"), [w3, em] = oNhap("Email học sinh dùng để đăng ký (nếu có)", r?.email), [w4, ns] = oNhap("Ngày sinh", r?.ngay_sinh, "dd/mm/yyyy"), [w5, stt] = oNhap("STT", r?.stt);
  stt.type = "number"; f.append(w1, w2, w3, w4, w5);
  const ok = await QT.dialog(r ? "Sửa thông tin học sinh" : "Thêm học sinh", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Lưu", v: 1, check: () => {
    if (!ten.value.trim() || !lop.value.trim()) { QT.toast("Chưa có họ tên hoặc lớp."); return false; }
    if (em.value.trim() && !EMAIL_RE.test(em.value.trim())) { QT.toast("Email chưa đúng dạng."); return false; } return true; } }]);
  if (!ok) return;
  const row = { ho_ten: ten.value.trim().replace(/\s+/g, " "), lop: lop.value.trim().toUpperCase(), email: em.value.trim().toLowerCase() || null, ngay_sinh: ns.value.trim() || null, stt: stt.value === "" ? null : parseInt(stt.value, 10) };
  const { error } = r ? await QT.sb.from("danh_sach_hs").update(row).eq("id", r.id) : await QT.sb.from("danh_sach_hs").insert(row);
  if (error) return QT.toast(/duplicate|unique/i.test(error.message) ? "Email này đã có trong danh sách." : QT.viErr(error));
  await QT.lopDamBao([row.lop]); QT.toast(r ? "Đã lưu" : "Đã thêm học sinh"); await taiLop(); taiHS();
}
QT.$("#hsThem").addEventListener("click", () => suaHS(null));
// Thêm lớp mới (đợt G 22/12): mở mục Lớp học và hộp “Tạo lớp mới”
async function themLop() {
  hsTab("lop"); if (typeof QT.lopMoTao === "function") QT.lopMoTao();
}
QT.$("#hsThemLop").addEventListener("click", themLop);
async function xoaHSNhieu(rows) {
  if (!rows.length) return; if (rows.length === 1) return xoaHS(rows[0]);
  if (!(await QT.dialog("Xóa " + rows.length + " em khỏi danh sách?", "Xóa " + rows.length + " em đã chọn khỏi danh sách lớp. Tài khoản và bài làm của các em (nếu có) vẫn giữ nguyên.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa " + rows.length + " em", v: 1, cls: "danger" }]))) return;
  const { error } = await QT.sb.from("danh_sach_hs").delete().in("id", rows.map((r) => r.id)); if (error) return QT.toast(QT.viErr(error)); QT.toast("Đã xóa " + rows.length + " em khỏi danh sách"); await taiLop(); taiHS();
}
async function xoaHS(r) {
  if (!(await QT.dialog("Xóa khỏi danh sách?", "Xóa “" + r.ho_ten + "” khỏi danh sách lớp " + r.lop + ". Tài khoản và bài làm của em (nếu có) vẫn giữ nguyên.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa", v: 1, cls: "danger" }]))) return;
  const { error } = await QT.sb.from("danh_sach_hs").delete().eq("id", r.id); if (error) return QT.toast(QT.viErr(error)); QT.toast("Đã xóa"); await taiLop(); taiHS();
}
QT.$("#hsXoaLop").addEventListener("click", async () => { const lop = QT.$("#hsLop").value; if (!lop) return;
  if (!(await QT.dialog("Xóa danh sách lớp " + lop + "?", "Xóa toàn bộ danh sách lớp " + lop + " để nhập lại. Tài khoản và bài làm của học sinh vẫn giữ nguyên.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa danh sách", v: 1, cls: "danger" }]))) return;
  const { error } = await QT.sb.from("danh_sach_hs").delete().eq("lop", lop); if (error) return QT.toast(QT.viErr(error));
  QT.toast("Đã xóa danh sách lớp " + lop); QT.$("#hsLop").value = ""; await taiLop(); taiHS(); });
QT.$("#hsGhep").addEventListener("click", async () => { const lop = QT.$("#hsLop").value || null;
  if (!(await QT.dialog("Cập nhật tài khoản theo danh sách?", "Tài khoản nào đăng ký bằng email có trong danh sách " + (lop ? "lớp " + lop : "các lớp") + " sẽ được sửa họ tên và lớp cho đúng danh sách. Mật khẩu và bài làm không đổi.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Cập nhật", v: 1 }]))) return;
  const { data, error } = await QT.sb.rpc("ghep_ds_hoc_sinh", { p_lop: lop }); if (error) return QT.toast(QT.viErr(error));
  QT.toast(data ? "Đã cập nhật họ tên, lớp cho " + data + " tài khoản." : "Đã kiểm tra: các tài khoản đã đúng theo danh sách."); taiHS(); });
QT.$("#hsMau").addEventListener("click", async () => { try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new(), ws = X.utils.aoa_to_sheet(HS_MAU);
  ws["!cols"] = [{ wch: 5 }, { wch: 26 }, { wch: 8 }, { wch: 28 }, { wch: 12 }]; X.utils.book_append_sheet(wb, ws, "Danh sach"); X.writeFile(wb, "mau-danh-sach-hoc-sinh.xlsx"); } catch (e) { QT.toast(QT.viErr(e)); } });
QT.$("#hsXuat").addEventListener("click", async () => { if (!hsRows.length) return QT.toast("Chưa có danh sách để xuất.");
  const de = QT.$("#hsDe").value, aoa = [["STT", "Họ và tên", "Lớp", "Email", "Ngày sinh", "Tài khoản", ...(de ? ["Bài làm", "Điểm"] : [])]];
  hsRows.forEach((r) => aoa.push([r.stt ?? "", r.ho_ten, r.lop, r.email || "", r.ngay_sinh || "", r.tai_khoan ? "đã đăng ký" : "chưa đăng ký", ...(de ? [r.da_lam ? "đã nộp" : "chưa làm", r.da_lam ? Number(r.diem) : ""] : [])]));
  try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new(), ws = X.utils.aoa_to_sheet(aoa); X.utils.book_append_sheet(wb, ws, "Danh sach"); X.writeFile(wb, "danh-sach-" + (QT.$("#hsLop").value || "cac-lop") + ".xlsx"); } catch (e) { QT.toast(QT.viErr(e)); } });

/* ---------- tài khoản học sinh: đặt lại mật khẩu, xóa tài khoản ---------- */
let tkRows = [], tkChon = new Set();
const KHONG_LOP = "__";
QT.$$("#hsTabs button").forEach((b) => b.addEventListener("click", () => hsTab(b.dataset.t)));
function hsTab(t) {
  QT.$$("#hsTabs button").forEach((b) => { const on = b.dataset.t === t; b.setAttribute("aria-pressed", on ? "true" : "false"); b.className = "btn sm" + (on ? "" : " alt"); });
  QT.$("#hsLopHoc").hidden = t !== "lop"; QT.$("#hsDS").hidden = t !== "ds"; QT.$("#hsTK").hidden = t !== "tk"; QT.$("#hsLop").hidden = QT.$("#hsDe").hidden = t !== "ds";
  if (t === "tk") taiTK(); if (t === "lop") QT.lopMoTab();
}
QT.$("#tkLop").addEventListener("change", () => { tkChon.clear(); renderTK(); });
QT.$("#tkTim").addEventListener("input", () => renderTK());
async function taiTK() {
  QT.msg(QT.$("#tkMsg"), "Đang tải...", true);
  const { data, error } = await QT.sb.rpc("ds_tai_khoan_hs");
  if (error) { tkRows = []; renderTK(); return QT.msg(QT.$("#tkMsg"), /does not exist|ds_tai_khoan_hs/.test(error.message) ? "Máy chủ chưa có chức năng tài khoản học sinh." : QT.viErr(error)); }
  tkRows = data || []; const co = new Set(tkRows.map((r) => r.id)); [...tkChon].forEach((id) => { if (!co.has(id)) tkChon.delete(id); });
  const dem = new Map(); tkRows.forEach((r) => { const l = r.lop || KHONG_LOP; dem.set(l, (dem.get(l) || 0) + 1); });
  const sl = QT.$("#tkLop"), v = sl.value; sl.innerHTML = ""; sl.appendChild(new Option("Mọi lớp (" + tkRows.length + " em)", ""));
  [...dem.keys()].filter((l) => l !== KHONG_LOP).sort((a, b) => a.localeCompare(b, "vi", { numeric: true })).forEach((l) => sl.appendChild(new Option("Lớp " + l + " (" + dem.get(l) + ")", l)));
  if (dem.has(KHONG_LOP)) sl.appendChild(new Option("Chưa có lớp, khách (" + dem.get(KHONG_LOP) + ")", KHONG_LOP));
  if ([...sl.options].some((o) => o.value === v)) sl.value = v;
  renderTK();
}
function tkLoc() {
  const lop = QT.$("#tkLop").value, q = QT.D.boDau(QT.$("#tkTim").value.trim());
  return tkRows.filter((r) => (!lop || (r.lop || KHONG_LOP) === lop) && (!q || QT.D.boDau((r.ho_ten || "") + " " + (r.email || "")).includes(q)));
}
function tkNut() {
  const n = tkChon.size;
  QT.$("#tkDatLai").disabled = QT.$("#tkXoa").disabled = !n;
  QT.$("#tkDatLai").textContent = "🔑 Đặt lại mật khẩu" + (n ? " (" + n + ")" : ""); QT.$("#tkXoa").textContent = "🗑 Xóa tài khoản" + (n ? " (" + n + ")" : "");
}
function oChon(ids, nhan) {
  const c = QT.el("input"); c.type = "checkbox"; c.setAttribute("aria-label", nhan);
  c.checked = ids.length > 0 && ids.every((id) => tkChon.has(id)); c.indeterminate = !c.checked && ids.some((id) => tkChon.has(id));
  c.addEventListener("change", () => { ids.forEach((id) => (c.checked ? tkChon.add(id) : tkChon.delete(id))); renderTK(); });
  return c;
}
function renderTK() {
  const rows = tkLoc(), tb = QT.$("#tkBody"), hd = QT.el("tr"); tb.innerHTML = "";
  const th0 = QT.el("th"); th0.appendChild(oChon(rows.map((r) => r.id), "Chọn tất cả học sinh đang hiện")); hd.appendChild(th0);
  ["Họ và tên", "Email / tên đăng nhập", "Đăng nhập gần nhất", "Bài đã nộp", ""].forEach((t) => hd.appendChild(QT.el("th", "", t)));
  QT.$("#tkHead").innerHTML = ""; QT.$("#tkHead").appendChild(hd);
  if (!rows.length) { QT.emptyRow(tb, 6, tkRows.length ? "Không có học sinh nào khớp." : "Chưa có tài khoản học sinh nào."); tkNut(); if (!tkRows.length) QT.msg(QT.$("#tkMsg"), ""); return; }
  const nhom = new Map(); rows.forEach((r) => { const l = r.lop || KHONG_LOP; if (!nhom.has(l)) nhom.set(l, []); nhom.get(l).push(r); });
  [...nhom.keys()].sort((a, b) => (a === KHONG_LOP) - (b === KHONG_LOP) || a.localeCompare(b, "vi", { numeric: true })).forEach((l) => {
    const ds = nhom.get(l), tenLop = l === KHONG_LOP ? "Chưa có lớp (khách vãn lai, điểm không vào Sổ điểm)" : "Lớp " + l;
    const g = QT.el("tr", "grp"), g0 = QT.el("td"), g1 = QT.el("td", "", tenLop + " · " + ds.length + " em"); g1.colSpan = 5;
    g0.appendChild(oChon(ds.map((r) => r.id), "Chọn cả " + tenLop)); g.append(g0, g1); tb.appendChild(g);
    ds.forEach((r) => {
      const tr = QT.el("tr"), c0 = QT.el("td"), ten = QT.el("td", "", r.ho_ten || "(chưa ghi tên)");
      c0.appendChild(oChon([r.id], "Chọn " + (r.ho_ten || r.email)));
      if (r.phai_doi_mk) { ten.appendChild(document.createTextNode(" ")); ten.appendChild(QT.el("span", "pill o", "Chờ đổi mật khẩu")); }
      const act = QT.el("td"), ar = QT.el("div", "row"); ar.style.flexWrap = "nowrap";
      ar.append(QT.btn("Đặt lại MK", "btn alt sm", () => datLaiMK([r]), "Đặt lại mật khẩu của " + (r.ho_ten || r.email)), QT.btn("Xóa", "btn danger sm", () => xoaTK([r]), "Xóa tài khoản của " + (r.ho_ten || r.email)));
      act.appendChild(ar);
      tr.append(c0, ten, QT.el("td", "hint", QT.lopHienDN(r.email)), QT.el("td", "hint", r.dang_nhap ? QT.fmt(r.dang_nhap) : "chưa đăng nhập"), QT.el("td", "num", r.so_bai || 0), act);
      tb.appendChild(tr);
    });
  });
  tkNut();
  QT.msg(QT.$("#tkMsg"), rows.length + " tài khoản học sinh" + (tkChon.size ? " · đã chọn " + tkChon.size + " em" : ""), true);
}
function dsTen(rs) { const t = rs.slice(0, 6).map((r) => (r.ho_ten || r.email) + (r.lop ? " (" + r.lop + ")" : "")).join(", "); return t + (rs.length > 6 ? " và " + (rs.length - 6) + " em nữa" : ""); }
QT.$("#tkDatLai").addEventListener("click", () => datLaiMK(tkRows.filter((r) => tkChon.has(r.id))));
QT.$("#tkXoa").addEventListener("click", () => xoaTK(tkRows.filter((r) => tkChon.has(r.id))));
async function datLaiMK(rs, sau) {
  const boQua = rs.filter((r) => r.vai_tro && r.vai_tro !== "hoc_sinh").length; rs = rs.filter((r) => !r.vai_tro || r.vai_tro === "hoc_sinh");
  if (!rs.length) { if (boQua) QT.toast("Chỉ đặt lại được mật khẩu của tài khoản học sinh."); return; }
  const f = QT.el("div");
  f.appendChild(QT.el("p", "", "Đặt lại mật khẩu của " + (rs.length === 1 ? "" : rs.length + " học sinh: ") + dsTen(rs) + " về 123456." + (boQua ? " Bỏ qua " + boQua + " tài khoản giáo viên, quản trị." : "")));
  f.appendChild(QT.el("p", "hint", (rs.length === 1 ? "Em này" : "Các em") + " đang đăng nhập sẽ bị đăng xuất. Lần đăng nhập sau, " + (rs.length === 1 ? "em" : "các em") + " dùng email (hoặc tên đăng nhập) cũ với mật khẩu 123456 và phải đặt mật khẩu mới ngay. Bài làm không bị ảnh hưởng."));
  if (!(await QT.dialog("Đặt lại mật khẩu?", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đặt lại về 123456", v: 1 }]))) return;
  const { data, error } = await QT.sb.rpc("dat_lai_mat_khau", { p_ids: rs.map((r) => r.id) });
  if (error) return QT.toast(/does not exist|dat_lai_mat_khau/.test(error.message) ? "Máy chủ chưa có chức năng đặt lại mật khẩu." : QT.viErr(error));
  await QT.dialog("Đã đặt lại mật khẩu", "Đã đặt lại mật khẩu cho " + (data || 0) + " học sinh về 123456. Thầy báo các em đăng nhập bằng email hoặc tên đăng nhập của mình với mật khẩu 123456, rồi đặt mật khẩu mới theo hướng dẫn trên màn hình.", [{ t: "Đóng", v: 1 }]);
  rs.forEach((r) => tkChon.delete(r.id)); if (sau) sau(); else taiTK();
}
async function xoaTK(rs) {
  if (!rs.length) return;
  const bai = rs.reduce((s, r) => s + (r.so_bai || 0), 0), f = QT.el("div");
  f.appendChild(QT.el("p", "", "Xóa tài khoản của " + (rs.length === 1 ? "" : rs.length + " học sinh: ") + dsTen(rs) + "."));
  f.appendChild(QT.el("p", "", bai ? "Bài làm của các em bị xóa theo: tổng cộng " + bai + " bài đã nộp, cùng điểm và lịch sử thi. Không khôi phục được. Nếu cần lưu, thầy xuất hoặc in kết quả trước khi xóa." : "Các em này chưa nộp bài nào. Việc xóa không khôi phục được."));
  f.appendChild(QT.el("p", "hint", "Tên các em trong Danh sách lớp vẫn giữ; em nào muốn học tiếp thì đăng ký lại bằng email."));
  const [w, o] = oNhap("Gõ chữ XÓA để xác nhận", "", "XÓA"); f.appendChild(w);
  if (!(await QT.dialog("Xóa " + rs.length + " tài khoản học sinh?", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa vĩnh viễn", v: 1, cls: "danger", check: () => { if (QT.D.boDau(o.value.trim()) !== "xoa") { QT.toast("Chưa gõ đúng chữ XÓA."); return false; } return true; } }]))) return;
  const { data, error } = await QT.sb.rpc("xoa_tai_khoan_hs", { p_ids: rs.map((r) => r.id) });
  if (error) return QT.toast(/does not exist|xoa_tai_khoan_hs/.test(error.message) ? "Máy chủ chưa có chức năng xóa tài khoản." : QT.viErr(error));
  QT.toast("Đã xóa " + (data || 0) + " tài khoản học sinh."); rs.forEach((r) => tkChon.delete(r.id)); taiTK();
}

// Đọc file: tìm dòng tiêu đề, nhận cột theo tên (có dấu hoặc không), ghép cột Họ + Tên nếu tách đôi.
// Đọc được cả file sổ điểm của trường: mỗi lớp một sheet, vài dòng tiêu đề phía trên, "Họ và tên" gộp 2 cột (họ đệm | tên), cột "Mã học sinh".
function docDanhSach(rows, tenSheet) {
  const bd = (x) => QT.D.boDau(String(x || "")).replace(/[^a-z0-9]+/g, " ").trim();
  let h = -1; for (let i = 0; i < Math.min(15, rows.length); i++) if (rows[i].some((c) => /^(ho va ten|ho ten|ho va ten hoc sinh|ten|ten hoc sinh|ho dem|ho va ten dem|ho va lot|ho lot|ho)$/.test(bd(c)))) { h = i; break; }
  if (h < 0) throw new Error("Không thấy dòng tiêu đề có cột “Họ và tên”. Thầy xem lại file hoặc tải file mẫu.");
  const H = rows[h].map(bd), tim = (re) => H.findIndex((x) => re.test(x));
  let cHoTen = tim(/^(ho va ten|ho ten|ho va ten hoc sinh|ten hoc sinh)$/), cHo = tim(/^(ho dem|ho va ten dem|ho va dem|ho va lot|ho lot|ho va chu lot|ho)$/), cTen = tim(/^ten$/);
  if (cHoTen < 0 && cTen >= 0 && cHo < 0) cHoTen = cTen;
  const cLop = tim(/^(lop|lop hoc)$/), cEmail = tim(/(e ?mail|gmail|thu dien tu)/), cNs = tim(/^(ngay sinh|ngay thang nam sinh|ns)$/), cStt = tim(/^(stt|tt|so tt|so thu tu)$/);
  const cMa = tim(/^(ma hoc sinh|ma hs|ma so hoc sinh|ma so hs|ma dinh danh|ma so)$/), cDn = tim(/^(ten dang nhap|tai khoan|username|user)$/), cGt = tim(/^(gioi tinh|gt|phai|nam nu|gioi)$/);
  // "Họ và tên" gộp hai ô (họ đệm | tên): ô tiêu đề bên phải trống và không phải cột khác
  const cTen2 = cHoTen >= 0 && !H[cHoTen + 1] && ![cLop, cEmail, cNs, cStt, cMa].includes(cHoTen + 1)
    && rows.slice(h + 1, h + 30).some((r) => String(r[cHoTen + 1] ?? "").trim() && !/^[\d.,]+$/.test(String(r[cHoTen + 1]).trim())) ? cHoTen + 1 : -1;
  /* đợt U 24/12 (Phong: "upload toàn bộ thông tin trong file danh sách lên web", "Không sử dụng sdt"): các cột còn lại vào thong_tin, bỏ cột số điện thoại.
     Tiêu đề gộp có dòng tiêu đề phụ ngay dưới (vd "Họ và lót | Tên"): lấy tên cột ở dòng phụ khi dòng trên trống. */
  const phu = rows[h + 1] && rows[h + 1].some((c) => /^(ho va lot|ho lot|ho dem|ten|ngay|thang|nam)$/.test(bd(c))) ? rows[h + 1] : null;
  const dung = new Set([cHoTen, cTen2, cHo, cTen, cLop, cEmail, cNs, cStt, cMa, cDn, cGt].filter((x) => x >= 0)), cTT = [];
  const nhanCot = (c) => String(rows[h][c] || (phu && phu[c]) || "").replace(/\s+/g, " ").trim().slice(0, 60);
  const SDT = /(sdt|s d t|so dt|dien thoai|phone|di dong|zalo|\btel\b)/;
  for (let c = 0; c < Math.max(rows[h].length, phu ? phu.length : 0); c++) { const n = nhanCot(c); if (!n || dung.has(c) || SDT.test(bd(n))) continue; cTT.push([c, n]); }
  // tên lớp: dòng "Khối 10 - Lớp 10A1" phía trên bảng, hoặc tên sheet (vd tin_hoc_10a1)
  let lopMd = "";
  for (let i = 0; i < h && !lopMd; i++) for (const c of rows[i]) { const m = /(?:^|[^a-z])lop\s*:?\s*(\d{1,2}[a-z0-9]*)/.exec(QT.D.boDau(String(c || ""))); if (m) { lopMd = m[1].toUpperCase(); break; } }
  if (!lopMd && tenSheet) { const m = /(?:^|[^0-9a-z])((?:1[0-2]|[6-9])[a-z][a-z0-9]*)(?![a-z0-9])/.exec(QT.D.boDau(String(tenSheet)).replace(/[^a-z0-9]+/g, "_")); if (m) lopMd = m[1].toUpperCase(); }
  const ngay = (v) => { v = String(v ?? "").trim(); let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v); if (m) return m[3].padStart(2, "0") + "/" + m[2].padStart(2, "0") + "/" + m[1];
    m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(v); if (m) return m[1].padStart(2, "0") + "/" + m[2].padStart(2, "0") + "/" + m[3]; return v; };
  const out = [], loi = [];
  for (let k = 0; k < rows.length - h - 1; k++) { const r = rows[h + 1 + k];
    const dau = bd(r.find((c) => String(c ?? "").trim()) || ""); if (/^(thong ke|so hoc sinh dat|so luong ti le)/.test(dau)) break; // khối thống kê cuối sổ điểm
    let ten = cHoTen >= 0 ? String(r[cHoTen] || "") + (cTen2 >= 0 ? " " + String(r[cTen2] || "") : "") : (String(r[cHo] || "") + " " + String(r[cTen] || ""));
    ten = ten.replace(/\s+/g, " ").trim(); if (!ten || /^\d+$/.test(ten)) continue;
    /* đợt U 24/12: dòng tiêu đề phụ ngay dưới tiêu đề gộp (vd "Họ và lót | Tên") không phải học sinh */
    if (/^(stt|tt|ho va ten|ho ten|ho va lot|ho lot|ho dem|ho va ten dem|ten)( (ten|lot|hoc sinh))*$/.test(bd(ten)) || (cMa >= 0 && /^(ma|ma dinh danh|ma hs|ma hoc sinh|ma so)$/.test(bd(r[cMa])))) continue;
    let em = cEmail >= 0 ? String(r[cEmail] || "").trim().toLowerCase() : "";
    let dnCot = ""; if (em && !EMAIL_RE.test(em)) { if (cEmail >= 0 && /ten dang nhap|tai khoan/.test(H[cEmail]) && !em.includes("@")) dnCot = em; else loi.push("Dòng " + (h + k + 2) + ": email “" + em + "” chưa đúng dạng, bỏ trống email."); em = ""; }
    const stt = cStt >= 0 ? parseInt(r[cStt], 10) : NaN;
    const o = { ho_ten: ten.slice(0, 120), lop: cLop >= 0 ? String(r[cLop] || "").trim().toUpperCase().slice(0, 30) : "", email: em || null, ngay_sinh: cNs >= 0 ? ngay(r[cNs]) || null : null, stt: isNaN(stt) ? null : stt };
    if (!o.lop && lopMd) o.lop = lopMd.slice(0, 30);
    if (cMa >= 0) o.ma_hs = String(r[cMa] ?? "").trim().slice(0, 30) || null;
    if (cGt >= 0) { const g = bd(r[cGt]); o.gioi_tinh = /^(nam|trai|m)$/.test(g) ? "nam" : /^(nu|gai|f)$/.test(g) ? "nu" : null; }
    if (cTT.length) { const t = {}; cTT.forEach(([c, n]) => { const v = String(r[c] ?? "").replace(/\s+/g, " ").trim(); if (v && !/^\+?[\d .\-]{9,14}$/.test(v)) t[n] = v.slice(0, 200); }); o.thong_tin = t; }
    if (cDn >= 0) { const dn = String(r[cDn] ?? "").trim().toLowerCase(); if (dn) o.ten_dn = dn.slice(0, 80); }
    if (dnCot && !o.ten_dn) o.ten_dn = dnCot.slice(0, 80);
    out.push(o);
  }
  return { ds: out, loi, coLop: cLop >= 0 || !!lopMd };
}
// Đọc mọi sheet của file Excel/CSV thành danh sách học sinh
async function docFileDanhSach(f) {
  if (!window.XLSX) await QT.loadScript(QT.XLSX_URL); const X = window.XLSX;
  const wb = /\.csv$/i.test(f.name) ? X.read(await f.text(), { type: "string" }) : X.read(await f.arrayBuffer(), { type: "array", cellDates: true });
  const kqs = []; let loi1 = null;
  for (const ten of wb.SheetNames) { const rows = X.utils.sheet_to_json(wb.Sheets[ten], { header: 1, raw: false, defval: "", dateNF: "dd/mm/yyyy" }); if (!rows.length) continue;
    try { kqs.push(docDanhSach(rows, ten)); } catch (e) { loi1 = loi1 || e; } }
  if (!kqs.length) throw loi1 || new Error("File không có dữ liệu.");
  return { ds: kqs.flatMap((k) => k.ds), loi: kqs.flatMap((k) => k.loi), coLop: kqs.every((k) => k.coLop) };
}
QT.$("#hsFile").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; await nhapDanhSachFile(f); });
// Nhập danh sách từ file (dùng ở Danh sách lớp và Sổ điểm). Trả về danh sách lớp vừa nhập, hoặc null nếu thôi/lỗi.
async function nhapDanhSachFile(f) {
  QT.msg(QT.$("#hsMsg"), "Đang đọc file...", true);
  let kq; try { kq = await docFileDanhSach(f); } catch (err) { QT.msg(QT.$("#hsMsg"), QT.viErr(err)); if (QT.$("#vHS").hidden) QT.toast(QT.viErr(err)); return null; }
  let ds = kq.ds; ds.forEach((r) => delete r.ten_dn); if (!ds.length) { QT.msg(QT.$("#hsMsg"), "File không có học sinh nào bên dưới dòng tiêu đề."); if (QT.$("#vHS").hidden) QT.toast("File không có học sinh nào bên dưới dòng tiêu đề."); return null; }
  if (!hsLops.length) { try { const { data } = await QT.sb.rpc("ds_lop"); hsLops = data || []; } catch {} }
  const thieuLop = ds.filter((r) => !r.lop).length;
  if (thieuLop) { const [w, li] = oNhap("File " + (kq.coLop ? "có " + thieuLop + " em chưa ghi lớp" : "không có cột Lớp") + ". Thầy gõ tên lớp cho các em này:", QT.$("#hsLop").value || (f.name.match(/\b(1[0-2]|[6-9])[a-z]\d{0,2}\b/i) || [""])[0].toUpperCase(), "VD: 10A1");
    if (!(await QT.dialog("Lớp của danh sách", w, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Tiếp tục", v: 1, check: () => { if (!li.value.trim()) { QT.toast("Chưa có tên lớp."); return false; } return true; } }]))) { QT.msg(QT.$("#hsMsg"), ""); return null; }
    const L = li.value.trim().toUpperCase(); ds.forEach((r) => { if (!r.lop) r.lop = L; }); }
  const thay = new Set(), trung = [];
  ds.forEach((r) => { if (!r.email) return; if (thay.has(r.email)) { trung.push(r.ho_ten + " (" + r.email + ")"); r.email = null; } else thay.add(r.email); });
  const coMa = ds.some((r) => r.ma_hs);
  const lops = [...new Set(ds.map((r) => r.lop))].sort(), daCo = hsLops.filter((l) => lops.includes(l.lop));
  const xem = QT.el("div"); xem.appendChild(QT.el("p", "", "Đọc được " + ds.length + " học sinh: " + lops.map((l) => "lớp " + l + " (" + ds.filter((r) => r.lop === l).length + ")").join(", ") + "."));
  const tbw = QT.el("div", "tblwrap"); tbw.style.maxHeight = "260px"; const t = QT.el("table"); const hr = QT.el("tr"); ["STT", ...(coMa ? ["Mã HS"] : []), "Họ và tên", "Lớp", "Email", "Ngày sinh"].forEach((x) => hr.appendChild(QT.el("th", "", x))); t.appendChild(QT.el("thead")).appendChild(hr);
  const tbd = t.appendChild(QT.el("tbody")); ds.slice(0, 60).forEach((r) => { const tr = QT.el("tr"); tr.append(QT.el("td", "", r.stt ?? ""), ...(coMa ? [QT.el("td", "hint", r.ma_hs || "")] : []), QT.el("td", "", r.ho_ten), QT.el("td", "", r.lop), QT.el("td", "hint", r.email || ""), QT.el("td", "hint", r.ngay_sinh || "")); tbd.appendChild(tr); });
  tbw.appendChild(t); xem.appendChild(tbw); if (ds.length > 60) xem.appendChild(QT.el("p", "hint", "… và " + (ds.length - 60) + " em nữa."));
  const canhBao = [...kq.loi, ...trung.map((x) => "Email trùng với em phía trên, bỏ trống email của: " + x)]; if (canhBao.length) xem.appendChild(QT.el("p", "hint", canhBao.slice(0, 8).join("\n") + (canhBao.length > 8 ? "\n…" : ""))).style.whiteSpace = "pre-line";
  if (daCo.length) xem.appendChild(QT.el("p", "", "Đã có sẵn danh sách " + daCo.map((l) => "lớp " + l.lop + " (" + l.so_hs + " em)").join(", ") + ". Thầy chọn thay danh sách cũ, hoặc thêm vào (em trùng email" + (coMa ? " hoặc mã học sinh" : "") + " thì cập nhật)."));
  const btns = [{ t: "Thôi", v: 0, cls: "alt" }]; if (daCo.length) btns.push({ t: "Thêm vào danh sách cũ", v: 1, cls: "alt" }); btns.push({ t: daCo.length ? "Thay danh sách cũ" : "Nhập " + ds.length + " học sinh", v: daCo.length ? 2 : 1 });
  const ch = await QT.dialog("Nhập danh sách học sinh", xem, btns, true); if (!ch) { QT.msg(QT.$("#hsMsg"), ""); return null; }
  QT.msg(QT.$("#hsMsg"), "Đang lưu...", true);
  try {
    if (ch === 2) { const { error } = await QT.sb.from("danh_sach_hs").delete().in("lop", daCo.map((l) => l.lop)); if (error) throw error; }
    const em = ds.filter((r) => r.email).map((r) => r.email); let cu = [];
    for (let i = 0; i < em.length; i += 150) { const { data, error } = await QT.sb.from("danh_sach_hs").select("id, email").in("email", em.slice(i, i + 150)); if (error) throw error; cu = cu.concat(data || []); }
    const idOf = new Map(cu.map((x) => [String(x.email).toLowerCase(), x.id]));
    // em không có email nhưng trùng mã học sinh (cùng lớp) thì cập nhật
    const idMa = new Map(), maCan = ch === 2 ? [] : ds.filter((r) => r.ma_hs && !(r.email && idOf.has(r.email))).map((r) => r.ma_hs);
    for (let i = 0; i < maCan.length; i += 150) { const { data, error } = await QT.sb.from("danh_sach_hs").select("id, ma_hs, lop").in("ma_hs", maCan.slice(i, i + 150)); if (error) throw error; (data || []).forEach((x) => idMa.set(x.lop + "|" + x.ma_hs, x.id)); }
    const idCua = (r) => (r.email && idOf.get(r.email)) || (r.ma_hs && idMa.get(r.lop + "|" + r.ma_hs)) || null;
    const moi = ds.filter((r) => !idCua(r)), capNhat = ds.filter((r) => idCua(r));
    for (let i = 0; i < moi.length; i += 300) { const { error } = await QT.sb.from("danh_sach_hs").insert(moi.slice(i, i + 300)); if (error) throw error; }
    for (const r of capNhat) { const { error } = await QT.sb.from("danh_sach_hs").update(r).eq("id", idCua(r)); if (error) throw error; }
    await QT.lopDamBao(lops);
    QT.toast("Đã nhập " + moi.length + " học sinh" + (capNhat.length ? ", cập nhật " + capNhat.length + " em đã có" : "") + ".");
    QT.$("#hsLop").value = lops.length === 1 ? lops[0] : ""; await taiLop(); if (lops.length === 1) QT.$("#hsLop").value = lops[0]; if (!QT.$("#vHS").hidden) taiHS();
    return lops;
  } catch (err) { const t = /duplicate|unique/i.test(err.message || "") ? "Có email đã nằm trong danh sách lớp khác. Thầy kiểm tra lại cột Email." : QT.viErr(err); QT.msg(QT.$("#hsMsg"), t); if (QT.$("#vHS").hidden) QT.toast(t); else taiHS(); return null; }
}

/* ---------- dung lượng, dọn cuối học kỳ, kho phụ ---------- */
const KHO_CHINH_QT = "https://qoigfrlxvkekimkkzydk.supabase.co";
const MB = (b) => (b / 1048576 < 10 ? (b / 1048576).toFixed(1) : Math.round(b / 1048576)) + " MB";
let dlCuoi = null;
async function taiDungLuong(baoNeuDay) {
  const { data, error } = await QT.sb.rpc("dung_luong"); if (error || !data?.[0]) return null;
  const d = data[0]; d.pCsdl = d.csdl / d.csdl_toi_da; d.pTep = d.tep / d.tep_toi_da; d.p = Math.max(d.pCsdl, d.pTep); dlCuoi = d;
  const i = QT.$("#dlI"), t = QT.$("#dlT");
  if (i) { i.style.width = Math.min(100, Math.round(d.p * 100)) + "%"; i.className = d.p >= 0.8 ? "day" : d.p >= 0.6 ? "vua" : ""; }
  if (t) t.textContent = "Dữ liệu " + Math.round(d.pCsdl * 100) + "% · Ảnh, tệp " + Math.round(d.pTep * 100) + "%";
  if (baoNeuDay && d.p >= 0.8 && !sessionStorage.getItem("hctp_bao_dl")) { sessionStorage.setItem("hctp_bao_dl", "1");
    QT.dialog("Bộ nhớ sắp đầy", "Dữ liệu đang dùng " + Math.round(d.pCsdl * 100) + "%, ảnh và tệp bài làm " + Math.round(d.pTep * 100) + "% so với gói miễn phí. Thầy mở “Dung lượng & dọn dữ liệu” để xuất bảng điểm rồi dọn bài làm cũ.", [{ t: "Để sau", v: 0, cls: "alt" }, { t: "Mở ngay", v: 1 }]).then((v) => v && moDungLuong()); }
  return d;
}
function thanhDL(ten, dung, toiDa) { const r = QT.el("div", "dl-row"); const p = Math.min(1, dung / toiDa);
  const bar = QT.el("div", "dl-bar"); const i = QT.el("i"); i.style.width = Math.round(p * 100) + "%"; i.className = p >= 0.8 ? "day" : p >= 0.6 ? "vua" : ""; bar.appendChild(i);
  r.append(QT.el("b", "", ten), QT.el("span", "hint", MB(dung) + " / " + MB(toiDa) + " (" + Math.round(p * 100) + "%)"), bar); return r; }
async function moDungLuong() {
  const d = await taiDungLuong(false); const box = QT.el("div");
  if (!d) box.appendChild(QT.el("p", "msg", "Chưa đọc được dung lượng. Thầy thử lại sau."));
  else { box.append(thanhDL("Dữ liệu (đề, câu hỏi, bài làm)", d.csdl, d.csdl_toi_da), thanhDL("Ảnh và tệp", d.tep, d.tep_toi_da));
    box.appendChild(QT.el("p", "hint", d.so_bai + " bài làm, " + d.so_tep + " ảnh và tệp. Gói miễn phí: 500 MB dữ liệu, 1 GB ảnh và tệp. Trang tự báo khi một trong hai mục vượt 80%.")); }
  /* dọn cuối học kỳ */
  const h = QT.el("h3", "", "🧹 Dọn cuối học kỳ"); h.style.margin = "16px 0 4px"; box.appendChild(h);
  box.appendChild(QT.el("p", "hint", "Bước 1: chọn ngày, xuất bảng điểm các bài nộp trước ngày đó ra Excel. Bước 2: xóa ảnh, tệp (và nếu muốn, cả bài làm) của những bài đó. Danh sách học sinh, tài khoản, đề và ngân hàng câu hỏi được giữ nguyên."));
  const r1 = QT.el("div", "row"); const ng = QT.el("input", "inp"); ng.type = "date"; ng.style.width = "auto"; ng.setAttribute("aria-label", "Dọn các bài nộp trước ngày");
  const homNay = new Date(); ng.max = homNay.toISOString().slice(0, 10); ng.value = new Date(homNay.getTime() - 30 * 864e5).toISOString().slice(0, 10);
  r1.append(QT.el("span", "", "Các bài nộp trước ngày"), ng); box.appendChild(r1);
  const tt = QT.el("p", "hint"); box.appendChild(tt);
  const r2 = QT.el("div", "row"); const bX = QT.btn("⬇ Xuất bảng điểm ra Excel", "btn sm"), bA = QT.btn("🗑 Xóa ảnh và tệp", "btn alt sm"), bB = QT.btn("🗑 Xóa cả bài làm", "btn danger sm");
  r2.append(bX, bA, bB); box.appendChild(r2); const cf = QT.el("div", "dl-cf"); cf.hidden = true; box.appendChild(cf); const kq = QT.el("p", "msg"); box.appendChild(kq);
  const xacNhan = (text, nutTen, canGo) => new Promise((res) => { cf.innerHTML = ""; cf.hidden = false; cf.appendChild(QT.el("p", "", text));
    let g = null; if (canGo) { g = QT.el("input", "inp"); g.placeholder = "Gõ XÓA"; g.setAttribute("aria-label", "Gõ XÓA để xác nhận"); g.style.maxWidth = "160px"; cf.appendChild(g); }
    const l = QT.el("p", "msg"); const r = QT.el("div", "row"); r.append(QT.btn("Thôi", "btn alt sm", () => { cf.hidden = true; res(false); }), QT.btn(nutTen, "btn danger sm", () => { if (g && QT.D.boDau(g.value.trim()) !== "xoa") return QT.msg(l, "Thầy gõ XÓA để xác nhận."); cf.hidden = true; res(true); }));
    cf.append(r, l); (g || r.lastChild).focus(); });
  let daXuat = false, rows = [], teps = [];
  const truoc = () => new Date(ng.value + "T00:00:00").toISOString();
  const dem = async () => { daXuat = false; bA.disabled = bB.disabled = true; tt.textContent = "Đang đếm...";
    const [a, b] = await Promise.all([QT.sb.rpc("bai_lam_truoc", { p_truoc: truoc() }), QT.sb.rpc("tep_can_don", { p_truoc: truoc() })]);
    if (a.error || b.error) { tt.textContent = QT.viErr(a.error || b.error); return; }
    rows = a.data || []; teps = b.data || []; const kb = teps.reduce((s, t) => s + (t.kich_thuoc || 0), 0);
    tt.textContent = rows.length + " bài làm nộp trước " + new Date(ng.value).toLocaleDateString("vi-VN") + ", kèm " + teps.length + " ảnh và tệp (" + MB(kb) + ")." + (rows.length || teps.length ? " Thầy bấm Xuất bảng điểm trước, rồi mới xóa được." : "");
    bX.disabled = !rows.length; if (!rows.length && teps.length) { daXuat = true; bA.disabled = false; } };
  ng.addEventListener("change", dem);
  bX.addEventListener("click", async () => {
    try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new();
      const aoa = [["Đề", "Môn", "Lớp đề", "Họ tên", "Lớp", "Email", "Lần", "Điểm", "Thang điểm", "Nộp lúc", "Lần rời tab", "Ghi chú"]].concat(rows.map((r) => [r.de, QT.MON[r.mon] || r.mon, r.khoi, r.ho_ten || "", r.lop || "", r.email || "", r.lan, r.diem == null ? "" : Number(r.diem), r.thang_diem == null ? "" : Number(r.thang_diem), r.nop_luc ? new Date(r.nop_luc).toLocaleString("vi-VN") : "", r.so_lan_roi ?? "", r.ghi_chu || ""]));
      const ws = X.utils.aoa_to_sheet(aoa); ws["!cols"] = [{ wch: 30 }, { wch: 9 }, { wch: 7 }, { wch: 24 }, { wch: 8 }, { wch: 26 }, { wch: 5 }, { wch: 7 }, { wch: 9 }, { wch: 18 }, { wch: 8 }, { wch: 24 }];
      X.utils.book_append_sheet(wb, ws, "Bang diem"); X.writeFile(wb, "bang-diem-truoc-" + ng.value + ".xlsx");
      daXuat = true; bA.disabled = !teps.length; bB.disabled = !rows.length; QT.msg(kq, "Đã xuất " + rows.length + " dòng. Thầy mở file kiểm tra rồi mới xóa.", true);
    } catch (e) { QT.msg(kq, QT.viErr(e)); } });
  const xoaTep = async () => { const ten = teps.map((t) => t.ten); let n = 0;
    for (let i = 0; i < ten.length; i += 100) { const { data, error } = await QT.sb.storage.from("bai-lam").remove(ten.slice(i, i + 100)); if (error) throw error; n += (data || []).length; QT.msg(kq, "Đã xóa " + n + "/" + ten.length + " ảnh và tệp...", true); }
    // ảnh, tệp đã tràn sang kho phụ (nếu có)
    const { data: bl } = await QT.sb.from("bai_lam").select("tra_loi").not("nop_luc", "is", null).lt("nop_luc", truoc()).limit(20000);
    const phu = [...new Set((JSON.stringify(bl || []).match(/https:[^"\\]+?\/bai-lam\/[^"\\]+/g) || []).filter((u) => !u.startsWith(KHO_CHINH_QT)).map((u) => decodeURIComponent(u.split("/bai-lam/")[1])))];
    for (let i = 0; i < phu.length; i += 500) { const { data: r } = await QT.sb.functions.invoke("kho-phu", { body: { hanh_dong: "xoa", paths: phu.slice(i, i + 500) } }); n += r?.da_xoa || 0; }
    return n; };
  bA.addEventListener("click", async () => { if (!daXuat) return;
    const ok = await xacNhan("Xóa vĩnh viễn " + teps.length + " ảnh và tệp đính kèm của các bài nộp trước " + new Date(ng.value).toLocaleDateString("vi-VN") + "? Điểm và câu trả lời chữ vẫn giữ.", "Xóa ảnh và tệp", false); if (!ok) return;
    try { const n = await xoaTep(); QT.msg(kq, "Đã xóa " + n + " ảnh và tệp.", true); taiDungLuong(false); dem(); } catch (e) { QT.msg(kq, QT.viErr(e)); } });
  bB.addEventListener("click", async () => { if (!daXuat) return;
    const ok = await xacNhan(rows.length + " bài làm nộp trước " + new Date(ng.value).toLocaleDateString("vi-VN") + " cùng " + teps.length + " ảnh, tệp sẽ bị xóa vĩnh viễn, không khôi phục được. Bảng xếp hạng và thống kê của các đề đó cũng mất. Thầy gõ XÓA để xác nhận.", "Xóa vĩnh viễn", true); if (!ok) return;
    try { if (teps.length) await xoaTep(); const { data, error } = await QT.sb.rpc("don_bai_lam", { p_truoc: truoc() }); if (error) throw error;
      QT.msg(kq, "Đã xóa " + data + " bài làm và " + teps.length + " ảnh, tệp.", true); taiDungLuong(false); dem(); } catch (e) { QT.msg(kq, QT.viErr(e)); } });
  /* kho phụ */
  const h2 = QT.el("h3", "", "📦 Kho phụ (dự án Supabase thứ hai)"); h2.style.margin = "16px 0 4px"; box.appendChild(h2);
  const kp = QT.el("div"); box.appendChild(kp);
  (async () => { const { data } = await QT.sb.from("cau_hinh").select("v").eq("k", "kho_phu").maybeSingle(); const v = data?.v || {};
    const lb = QT.el("label", "row"); const cb = QT.el("input"); cb.type = "checkbox"; cb.checked = !!v.bat; lb.append(cb, QT.el("span", "", "Khi ảnh, tệp ở kho chính vượt 80%, đưa ảnh và tệp bài làm mới sang kho phụ"));
    const st = QT.el("p", "hint", v.bat ? "Đang bật." : "Đang tắt. Bài làm chữ, đề và tài khoản luôn ở kho chính; chỉ ảnh và tệp mới tràn sang kho phụ.");
    const bK = QT.btn("Kiểm tra kết nối kho phụ", "btn alt sm", async () => { st.textContent = "Đang kiểm tra...";
      const { data: r, error } = await QT.sb.functions.invoke("kho-phu", { body: { hanh_dong: "kiem_tra" } });
      st.textContent = r?.ok ? "Kết nối được kho phụ." : error && /503|chua_cau_hinh/.test(String(error?.context?.status || error.message)) ? "Chưa đặt khóa kho phụ trong máy chủ. Xem hướng dẫn “Kho phụ” ở nút Trợ lý." : "Chưa kết nối được kho phụ" + (r?.loi ? ": " + r.loi : "") + ". Xem hướng dẫn “Kho phụ” ở nút Trợ lý."; });
    cb.addEventListener("change", async () => { if (cb.checked) { const { data: r } = await QT.sb.functions.invoke("kho-phu", { body: { hanh_dong: "kiem_tra" } }).catch(() => ({}));
        if (!r?.ok) { cb.checked = false; st.textContent = "Chưa bật được vì kho phụ chưa sẵn sàng. Xem hướng dẫn “Kho phụ” ở nút Trợ lý."; return; } }
      const { error } = await QT.sb.from("cau_hinh").upsert({ k: "kho_phu", v: { ...v, bat: cb.checked }, cap_nhat: new Date().toISOString() });
      if (error) { cb.checked = !cb.checked; return QT.toast(QT.viErr(error)); } v.bat = cb.checked; st.textContent = cb.checked ? "Đã bật kho phụ." : "Đã tắt kho phụ."; });
    kp.append(lb, st, bK); })();
  dem(); QT.dialog("Dung lượng & dọn dữ liệu", box, [{ t: "Đóng", v: 1 }], true);
}
QT.$("#btnDL").addEventListener("click", (e) => { e.preventDefault(); moDungLuong(); });
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Mở lại riêng phần tự luận (đề Tin)", go: "grade",
      k: "mo lai tu luan mo lai phan tu luan lam lai tu luan rieng khoa trac nghiem lam mo dung sai chup anh bai lam phan mem lap trinh chep bai roi tab khong tinh",
      b: "Dùng khi đề có phần tự luận làm riêng (như đề Tin có bài lập trình):\n1. Vào Bảng điểm của đề, bấm “⋯” ở dòng học sinh > “📝 Mở lại riêng phần tự luận” (hoặc tick nhiều em rồi bấm “📝 Mở lại phần tự luận” trên thanh chọn). Ở Giám sát phòng thi, em đã nộp có nút “📝 Tự luận” ngay trên dòng.\n2. Gõ số phút cho làm, bấm “Mở lại phần tự luận”.\nHọc sinh vào lại trang thi: trắc nghiệm, đúng sai, trả lời ngắn giữ nguyên bài đã nộp, hiện mờ và khóa; chỉ sửa được câu tự luận, có nút chụp ảnh bài, tải tệp.\nNếu ô “Khi mở lại riêng phần tự luận: rời trang không tính lỗi” (mục Cách thi của đề) đang tick, em được rời trang để chụp ảnh hay chép bài từ phần mềm lập trình mà không bị tự nộp; cột Rời trang ghi thêm “+N lần khi làm tự luận” để thầy xem." },
    { t: "Cộng giờ cho học sinh đang thi (đề chia trắc nghiệm, tự luận)", go: "live",
      k: "cong gio them gio gia han them phut cong phut trac nghiem tu luan hai phan chia gio dong ho hoc sinh cap nhat khong can tai lai",
      b: "Giám sát phòng thi: nút “Cộng giờ” trên dòng em. Bảng điểm: “⋯” ở dòng em > “⏱ Cộng thêm giờ”. Nhiều em: tick các em rồi bấm “⏱ Cộng giờ / mở lại”. Gõ số phút rồi bấm Cộng giờ.\n• Đề chia 2 phần (trắc nghiệm, tự luận): số phút cộng vào phần trắc nghiệm; phần tự luận lùi theo, vẫn đủ số phút đã đặt.\n• Em đã nộp phần trắc nghiệm (phần đó đã khóa): số phút cộng vào phần tự luận.\n• Máy em đang làm tự đọc lại giờ và đồng hồ đổi ngay, em không cần tải lại trang.\nGiờ trên trang quản trị (đồng hồ, giờ mở đề, đóng đề) lấy theo giờ máy chủ, giống giờ trên máy học sinh." },
    { t: "Học sinh mất mạng hoặc được gia hạn thì làm tiếp", go: "grade",
      k: "mat mang mat tin hieu lam tiep bai do gia han cong gio mo lai bai lam lai tu dau van giu dap an vao lai bai",
      b: "Bài làm tự lưu lên máy chủ mỗi vài giây và giữ trên máy em. Mất mạng, tắt máy hay lỡ đóng trang: em đăng nhập lại, vào đề, bấm “Làm tiếp”, các câu đã làm vẫn còn; trang báo “Em đang làm tiếp bài dở”.\nThầy cộng giờ hoặc mở lại bài đã nộp (Bảng điểm > “⋯” > “🔓 Mở lại bài (làm tiếp)”): em cũng làm tiếp từ các câu đã làm, không phải làm lại từ đầu. Chỉ “↻ Cho làm lại từ đầu” mới xóa bài cũ." },
    { t: "Học sinh nhắn hỏi giáo viên khi đang thi", go: "live",
      k: "chat tin nhan nhan tin hoi giao vien hoc sinh hoi trong luc thi chatbox tro chuyen tra loi hoc sinh tuc truc trac loi hinh mat cau tin moi cham do xoa tin nhan",
      b: "Khi đang làm bài, học sinh có nút “💬 Hỏi giáo viên” ở góc dưới bên phải trang thi. Tin nhắn chỉ có chữ, chỉ em đó và thầy cô xem được, gửi tối đa 8 tin mỗi phút. Em chỉ nhắn được khi đang làm bài.\nỞ Giám sát phòng thi:\n• Nút “💬 Tin nhắn” cạnh chữ Trực tiếp hiện số tin chưa đọc; bấm để xem danh sách em đã nhắn.\n• Mỗi dòng học sinh có nút 💬 (có số đỏ khi có tin mới); bấm để mở khung trả lời. Enter để gửi, Shift+Enter để xuống dòng.\n• Có tin mới, góc màn hình hiện thông báo.\n• Nút “Xóa tin nhắn của đề” xóa toàn bộ tin của đề đang chọn." },
    { t: "Giám sát phòng thi", go: "live",
      k: "giam sat phong thi theo doi truc tiep xem hoc sinh dang lam ai dang thi tien do cham do im lang mat ket noi realtime",
      b: "Mục “Giám sát phòng thi” (hoặc nút “Giám sát” ở dòng đề) cập nhật trực tiếp: ai đang làm, đã làm bao nhiêu câu, số lần rời trang, ai đã nộp. Máy em nào im lặng quá 90 giây (mất mạng, tắt máy) hiện chấm đỏ. Có nút “Cộng giờ” và “Mở lại” cho từng em." },
    { t: "Mất điện, mất mạng khi thi", go: "grade",
      k: "mat dien mat mang tat may sap nguon het pin rot mang mo lai bai cong gio luu tam an toan khong mat bai lam tiep",
      b: "Bài làm được lưu trên máy em và gửi lên máy chủ sau mỗi câu trả lời, nên mất điện không mất bài.\n1. Có mạng lại, em mở trang thi, đăng nhập, bấm vào đề là làm tiếp; giờ vẫn tính theo máy chủ.\n2. Nếu em mất nhiều thời gian: thầy bấm “Cộng giờ” cho em đó (ở Giám sát hoặc Bảng điểm).\n3. Nếu bài đã bị tự nộp vì hết giờ: thầy bấm “Mở lại” cho em, có thể kèm cộng giờ." },
    { t: "Học sinh nộp phần trắc nghiệm trước rồi làm tự luận (đề Tin)", go: "",
      k: "nop phan trac nghiem truoc nop trac nghiem truoc roi lam tu luan thuc hanh nop 2 lan nop hai buoc nop tung phan de tin thuc hanh tat nut nop trac nghiem dang lam tu luan",
      b: "Chỉ có ở đề có câu tự luận (thực hành) cùng với trắc nghiệm, đúng sai hoặc trả lời ngắn. Đề không có tự luận vẫn chỉ một nút Nộp bài.\n1. Trong phòng thi, cột bên có thêm nút “Nộp phần trắc nghiệm”; nút chính ghi “Nộp cả bài”.\n2. Em bấm “Nộp phần trắc nghiệm”, hộp hỏi lại (con trỏ ở Làm tiếp). Nộp xong, các câu trắc nghiệm, đúng sai, trả lời ngắn khóa mờ, không sửa được.\n3. Em làm tiếp tự luận và bấm Nộp bài trước khi hết giờ; hết giờ bài vẫn tự nộp.\n4. Nếu đề bật “rời trang không tính lỗi”, sau khi nộp trắc nghiệm em được rời trang để chụp ảnh hay chép bài; trang chỉ ghi lại cho thầy xem.\n5. Đề có số phút tối thiểu thì nút Nộp phần trắc nghiệm cũng chờ tới giờ đó.\nGiám sát ghi “Đang làm tự luận” cho em đã nộp trắc nghiệm. Thầy cộng giờ hay mở lại bài thì phần trắc nghiệm vẫn khóa.\nTắt cho một đề: Soạn đề → bỏ tick “Đề có câu tự luận: cho học sinh nộp phần trắc nghiệm trước” → Lưu đề." },
    { t: "Học sinh ngủ, không làm, hết giờ tự nộp", go: "grade",
      k: "het gio tu nop tu dong nop bai khong nop hoc sinh ngu khong lam bai bo do quen nop",
      b: "Hết giờ làm bài mà em chưa bấm Nộp, máy chủ tự nộp bài với những câu em đã trả lời (chạy mỗi phút, kể cả khi em đã tắt máy). Bài tự nộp được đánh dấu trong Bảng điểm." },
    { t: "Cho trò chơi dùng câu trong ngân hàng", go: "bank",
      k: "tro choi dung ngan hang cau hoi game lay cau tu ngan hang bat tat tro choi chu de cho tro choi dung cau hoi cho game kho tro choi on tap o nha",
      b: "Câu trong ngân hàng mặc định KHÔNG dùng cho trò chơi. Bật theo chủ đề:\n1. Mở “Ngân hàng câu hỏi”, bấm một chủ đề ở cột trái.\n2. Bấm “🎮 Cho trò chơi dùng chủ đề này”, xác nhận. Hoặc tích vài câu rồi bấm “🎮 Cho trò chơi dùng” ở thanh chọn.\n3. Câu đã bật có nhãn “🎮 Trò chơi”; cây chủ đề ghi số câu đã bật (· 🎮 n). Tắt: bấm “🎮 Tắt trò chơi cho chủ đề này” hoặc “Tắt trò chơi”.\n• Chỉ dùng được câu trắc nghiệm, đúng sai, trả lời ngắn.\n• Học sinh và khách tự luyện ở nhà được với các câu đã bật; trang không gửi đáp án về máy, chỉ báo đúng hay sai sau khi trả lời.\n• Bộ câu thầy cô tải lên cho trò chơi chỉ dùng trên lớp." },
    { t: "Đưa điểm trò chơi vào Sổ điểm", go: "sd",
      k: "diem tro choi vao so diem game vao so van tro choi luu diem tro choi ghi diem tro choi tx cot thuong xuyen diem game quy doi thang 10",
      b: "Điểm trò chơi chỉ vào Sổ điểm khi thầy cô duyệt từng ván:\n1. Ở trang Trò chơi, mở phòng có lưu điểm cho một lớp. Học sinh đăng nhập tài khoản có lớp rồi vào phòng bằng điện thoại.\n2. Hết ván, mở “Sổ điểm”, chọn đúng lớp, môn, học kỳ, năm học.\n3. Bấm “🎮 Đưa điểm trò chơi vào sổ”, chọn ván (xem trước điểm từng em), chọn cột TX1 … TX5, bấm “Đưa điểm vào sổ”.\n• Điểm 10 = số câu đúng ÷ số câu × 10.\n• Ô đã khóa giữ nguyên. Em chưa có trong danh sách lớp bị bỏ qua. Khách không có điểm trong sổ.\n• Ván đã đưa vào sổ có ghi chú “đã vào TX…”; ghi lại thì trang hỏi trước." },
    { t: "Sổ điểm: mục Luyện tập (không tính điểm)", go: "sd",
      k: "luyen tap luyen de khong lay diem khong tinh diem ghi diem vao so so diem luyen tap so lan lam diem cao nhat lan gan nhat xem diem luyen tap",
      b: "Bài học sinh luyện đề vẫn được ghi lại, không vào cột TX, GK, CK:\n1. Mở Sổ điểm, chọn lớp, môn, học kỳ.\n2. Bấm “📝 Luyện tập”.\n3. Bảng hiện mỗi em, mỗi đề: số lần làm, điểm cao nhất, điểm lần gần nhất (thang 10), lúc làm. Lọc theo đề, tìm theo tên, tải file CSV.\nMục này lấy bài của đề chế độ Luyện tập và đề chưa gắn cột điểm. Em phải có trong danh sách lớp của thầy cô (cùng họ tên và lớp, hoặc cùng email). Muốn một đề tính điểm thật: Soạn đề → chọn cột điểm trong sổ." },
    { t: "Sổ điểm: đưa điểm bài thi vào sổ", go: "sd",
      k: "so diem dua diem bai thi vao so diem de thi vao so ghi diem vao so tx1 gk ck tt22 so diem lop",
      b: "1. Khi soạn đề, ở mục “2. Cách thi” chọn “Ghi điểm vào Sổ điểm” (TX1 … CK1) và học kỳ, rồi Lưu đề. Từ đó em nào nộp bài thì điểm tự vào sổ.\n2. Bài đã nộp trước đó: mở “Sổ điểm”, chọn lớp, môn, học kỳ, bấm “📥 Đưa điểm bài thi vào sổ”, chọn đề.\n3. Sửa tay: gõ vào ô rồi bấm “Lưu”. Ô đã khóa giữ nguyên.\nĐiểm trò chơi thì dùng nút “🎮 Đưa điểm trò chơi vào sổ”." },
    { t: "Trang web chia thành các module, sửa một phần không ảnh hưởng phần khác", go: "",
      k: "module modun tach module phien json phien ban nap js tat module loi mot phan trang loi tai len 2 tep cap nhat chuc nang tab quan tri loi o cam qt nap core mod thu vien",
      b: "Cả 3 trang (trang chủ, trang thi, quản trị) đã tách thành các tệp riêng (20–21/12): phần chung ở thư mục core/, từng phần chức năng ở mod/<tên phần>/, thư viện dùng chung ở thu-vien/.\n• Cả 3 trang dùng chung một kết nối Supabase trong core/hctp.js.\n• Trang quản trị nạp từng tab (soạn đề, ngân hàng, sổ điểm, lớp học, thông báo, tin nhắn, người dùng, môn học, dung lượng, trang chủ…) qua core/qt-nap.js. Một tab bị lỗi thì chỉ tab đó không chạy, góc dưới hiện ô cam \"Phần … đang tạm lỗi\", các tab khác vẫn dùng được.\n• Tệp phien.json ghi số phiên bản từng tệp. Sửa một phần chỉ cần tải tệp đó và phien.json, không phải tải lại cả trang.\n• Khi cần tắt gấp một phần bị lỗi: thêm mã phần vào mục \"tat\" trong phien.json (ví dụ [\"so-diem\"]).\n• Sau mỗi lần tải lên, chờ khoảng 10 phút để GitHub Pages cập nhật." },
    { t: "Xem bảng điểm", go: "grade",
      k: "bang diem xem diem ket qua diem ca lop loc lop xem bai lam tung em chi tiet bai lam ma de",
      b: "Vào “Bảng điểm” ở cột trái (hoặc nút “Điểm” ở dòng đề), chọn đề. Bảng có điểm từng phần, tổng điểm, mã đề, số lần rời trang, thời gian nộp. Lọc theo lớp ở ô phía trên. Bấm “Xem bài” để xem từng câu em đã chọn. “Tải lại” để lấy điểm mới nhất." },
    { t: "Sửa điểm, ghi chú lỗi đề", go: "grade",
      k: "sua diem chinh diem cong diem tru diem ghi chu note loi de cau sai dap an sai linh dong cho diem phuc khao",
      b: "Trong Bảng điểm:\n• Sửa điểm tổng hoặc ghi chú: gõ vào ô rồi bấm ra ngoài là tự lưu.\n• Lọc theo môn: chọn ô Môn trước, rồi chọn đề.\n• Các thao tác với bài một em: bấm ⋯ cuối dòng hoặc chuột phải vào dòng.\n• Sửa điểm một câu: chọn “Sửa điểm từng câu” trong menu ⋯ của em, nhập điểm và ghi chú (ví dụ “lỗi đề”).\n• Câu bị sai cho cả lớp: chọn áp dụng cho mọi bài của đề.\n• Sửa đáp án trong đề xong hết rồi bấm “🔄 Chấm lại” (em không hỏi mỗi lần lưu đề); điểm thầy đã sửa tay và điểm tự luận đã chấm được giữ nguyên." },
    { t: "Chấm tự luận", go: "grade",
      k: "cham tu luan cham bai tu luan xem anh hoc sinh nop tep dinh kem nhan xet cho diem tu luan cho cham",
      b: "1. Vào Bảng điểm, chọn đề.\n2. Bấm “Chấm tự luận” (cả đề) hoặc bấm ✍️ ở dòng một em (hay chọn “Chấm tự luận” trong menu ⋯).\n3. Xem bài viết và tệp, ảnh đính kèm; nhập điểm và nhận xét từng câu.\n4. Lưu. Tổng điểm tự cộng lại. Bài còn chờ chấm được đánh dấu." },
    { t: "Xuất Excel bảng điểm", go: "grade",
      k: "xuat excel tai bang diem file diem nhap diem vnedu so diem luu diem xuat file",
      b: "Trong Bảng điểm, chọn đề, lọc lớp nếu cần, bấm “Xuất Excel”. File có họ tên, lớp, email, điểm từng phần, tổng điểm, số lần rời trang, ghi chú, để thầy chép sang sổ điểm." },
    { t: "In phiếu bài làm", go: "grade",
      k: "in phieu in bai lam luu ho so in an a4 nop truong luu tru minh chung pdf",
      b: "Trong Bảng điểm, lọc lớp cần in, bấm “In phiếu bài làm (lớp đang lọc)”. Mỗi em một trang A4: thông tin, mã đề, từng câu trả lời, điểm, ghi chú và chỗ ký. Trong hộp in chọn máy in, hoặc “Lưu dưới dạng PDF” để lưu hồ sơ." },
    { t: "Bảng xếp hạng, chúc mừng top 3", go: "grade",
      k: "bang xep hang xep hang top 3 vinh danh chuc mung nhac huy chuong buc phao giay cong bo chieu len lop ai cao diem nhat",
      b: "1. Bảng xếp hạng chỉ hiện ở trang thi, cho học sinh đã làm xong và nộp bài; trang quản trị không chiếu bảng này.\n2. Bảng chỉ ghi thứ hạng, họ tên, lớp và thời gian làm, không hiện điểm của từng bạn.\n3. Xếp theo bài tốt nhất của mỗi em; bằng nhau thì ai làm nhanh hơn đứng trước. Top 3 có bục huy chương, pháo giấy và nhạc vui (có nút tắt nhạc).\n4. Mặc định học sinh thấy bảng khi đề đóng. Muốn các em vừa nộp đã thấy ngay: vào Bảng điểm, chọn đề, tick “Học sinh đã nộp bài xem được xếp hạng ngay”." },
    { t: "Tên lớp viết hoa, viết thường", go: "hs",
      k: "lop viet hoa viet thuong 12c3 12C3 tach lop gop lop khoang trang ten lop",
      b: "Tên lớp được gộp tự động, không phân biệt chữ hoa, chữ thường và khoảng trắng: “12c3”, “12 C3” và “12C3” đều thành “12C3”. Áp dụng cho học sinh tự đăng ký, danh sách nhập từ Excel và dữ liệu cũ." },
    { t: "Thống kê và phân tích câu hỏi", go: "stats",
      k: "thong ke phan tich do kho do phan biet pho diem bieu do diem trung binh cau lam kem phuong an nhieu chat luong cau hoi bao cao",
      b: "Mục “Thống kê & phân tích” (hoặc nút “Phân tích” ở dòng đề):\n• Điểm trung bình từng phần, phổ điểm, các câu làm kém nhất.\n• Độ khó = tỉ lệ điểm đạt: trên 70% dễ, 30–70% vừa, dưới 30% khó.\n• Độ phân biệt (so nhóm 27% cao với 27% thấp): từ 0,4 tốt, 0,2–0,4 tạm, dưới 0,2 nên xem lại câu.\n• Phương án nhiễu kém: phương án sai dưới 5% học sinh chọn." },
    { t: "Thêm, đổi tên, xóa môn học", go: "mon",
      k: "mon hoc them mon moi doi ten mon xoa mon vat li hoa hoc sinh hoc ngu van tieng anh lich su dia li thu tu mon chon mon",
      b: "Mở Tổng quan (cột trái), nhóm “Quản lý” > thẻ “Môn học” (chỉ quản trị).\n• Thêm: gõ tên môn rồi bấm “+ Thêm môn”.\n• Đổi tên: bấm “Đổi tên”; đề và câu hỏi cũ vẫn giữ nguyên.\n• Thứ tự: dùng ↑ ↓; thứ tự này dùng cho ô chọn môn và nút lọc môn ở trang thi.\n• Xóa: chỉ xóa được môn chưa có đề và chưa có câu trong ngân hàng (bảng có cột đếm sẵn)." },
    { t: "Phân quyền: Quản trị, Giáo viên, Học sinh", go: "users",
      k: "phan quyen quyen han ai duoc lam gi giao vien duoc lam gi hoc sinh duoc lam gi nguoi dung vai tro quan tri giao vien hoc sinh them giao vien thay co khac cap quyen khoa tai khoan mo khoa nang quyen admin user tai khoan giao vien rieng du lieu rieng",
      b: "Trang có 3 vai trò:\n• 🛡 Quản trị (thầy): quyền cao nhất, thấy mọi đề, mọi lớp, đổi bố cục và cấu trúc trang, bật tắt khung thông báo, phân quyền, thêm giáo viên, dọn dữ liệu.\n• 👩‍🏫 Giáo viên: vào trang quản trị nhưng chỉ thấy đề, ngân hàng câu, danh sách lớp và bảng điểm của riêng mình. Giáo viên được tạo lớp, thêm tài khoản học sinh, đặt lại mật khẩu học sinh, đăng thông báo và bài viết; KHÔNG được đổi bố cục trang chủ, bật tắt khung, tạo hay đặt lại tài khoản giáo viên, quản trị.\n• Gán môn dạy: ở dòng giáo viên bấm “Môn dạy”, tích một hay nhiều môn, bấm Lưu. Giáo viên đó chỉ soạn đề và câu ngân hàng ở các môn này, xem được đề và bảng điểm của mọi giáo viên cùng môn nhưng chỉ sửa, xóa đề của mình. Chưa tích môn nào thì như cũ (soạn mọi môn, chỉ thấy đề của mình). Quản trị luôn thấy hết.\n• 🎒 Học sinh: xem bài, làm bài, chơi trò chơi, nhắn tin cho giáo viên. Học sinh chưa có lớp là khách vãn lai (điểm không vào Sổ điểm).\nThêm thầy cô khác: bấm “➕ Thêm người dùng” và chọn vai trò Giáo viên; hoặc thầy cô đó tự đăng ký ở Trang chủ, rồi thầy mở “Người dùng & phân quyền” (cột trái, nhóm Hệ thống), tìm tên, bấm “⋯” → “Đổi vai trò” → Giáo viên. Bấm “⋯” → “Khóa tài khoản” để chặn đăng nhập (dữ liệu giữ nguyên), “Mở khóa” để cho vào lại. Không tự đổi vai trò hay khóa tài khoản của chính mình được." },
    { t: "Xóa người dùng, tự xóa tài khoản không hoạt động", go: "users",
      k: "xoa nguoi dung xoa tai khoan khong hoat dong lau khong dang nhap tu dong xoa tu xoa 365 ngay don du lieu nhat ky xoa sap bi xoa hoat dong lan cuoi xuat excel",
      b: "Ở “Người dùng & phân quyền” (nhóm Hệ thống, chỉ quản trị):\n• Cột “Hoạt động lần cuối” tính cả đăng nhập, làm bài, nhắn tin, soạn đề. Ô “Không hoạt động trên N ngày” lọc người lâu không vào.\n• Xóa tay: tích chọn (hoặc ô chọn tất cả ở đầu bảng) → “🗑 Xóa người dùng” → gõ XÓA. Bài làm, điểm, ảnh, tệp, tin nhắn của họ bị xóa theo, không khôi phục được. Đề của giáo viên bị xóa vẫn giữ. Không xóa được Quản trị và chính mình.\n• Trước khi xóa nên bấm “⬇ Xuất Excel trước” để lưu tên, lớp và điểm.\n• Tự xóa: tích “Tự xóa tài khoản không hoạt động quá … ngày” (mặc định 365, ít nhất 30) rồi bấm Lưu. Mặc định tắt. Chạy mỗi ngày lúc 2 giờ sáng, không xóa Quản trị; Giáo viên chỉ bị xóa khi tích “Gồm cả giáo viên”. Khi bật, khung hiện số tài khoản sắp bị xóa trong 30 ngày, bấm “Xem danh sách” để xem.\n• “📜 Nhật ký xóa tài khoản” ở cuối trang ghi lúc nào, ai xóa (hoặc tự xóa), bao nhiêu tài khoản." },
    { t: "Sửa trang chủ: chữ, menu, thứ tự khối, màu nền", go: "tc",
      k: "trang chu sua trang chu bo cuc giao dien trang chu menu khoi an hien keo tha thu tu mau nen chu chay gioi thieu khung chao nut the lo trinh chan trang footer facebook zalo xem truoc khoi phuc mac dinh doi moi 5 tieng code",
      b: "Mục “🏠 Trang chủ” (cột trái, nhóm Hệ thống, chỉ quản trị):\n• Bố cục: kéo ⠿ hoặc bấm ↑ ↓ để đổi thứ tự các khối, bỏ tích để ẩn khối.\n• Menu trên cùng: đổi tên, đổi thứ tự, ẩn mục.\n• Sửa chữ và liên kết của khung chào, 4 thẻ, Lộ trình, Về thầy, chân trang. Viết **Toán:** để in đậm.\n• Màu nền, câu giới thiệu, dải chữ chạy, đoạn code và số giờ tự đổi.\n• “👁 Xem trước” mở trang chủ ở tab mới, tự cập nhật khi sửa. Học sinh chỉ thấy sau khi bấm “Lưu”.\n• “Khôi phục mặc định” đưa trang chủ về như ban đầu." },
    { t: "Thêm khối mới vào trang chủ, nhân bản, xóa, dùng lại bản cũ", go: "tc",
      k: "them khoi khoi moi doan chu luoi the anh hinh youtube video nut code nhan ban xoa khoi ban luu cu hoan tac dung lai trang chu tu them",
      b: "Trong “🏠 Trang chủ”, phần Bố cục có hàng “➕ Thêm khối”: Đoạn chữ, Lưới thẻ (2, 3, 4 cột), Hình ảnh, Video YouTube, Hàng nút, Khung code.\n• Khối mới nằm cuối trang, kéo ⠿ để đưa lên chỗ muốn.\n• Mỗi khối tự thêm có ✏️ Sửa, ⧉ Nhân bản, 🗑 Xóa. Chọn được màu nền, khoảng cách, căn lề.\n• Ảnh: bấm “Tải ảnh lên” (ảnh tự nén) hoặc dán link https://. Video: dán link YouTube bất kỳ.\n• Khối có sẵn (khung chào, 4 thẻ, Lộ trình…) chỉ ẩn hiện và đổi chỗ, không xóa được.\n• “🕘 Các bản lưu trước” giữ 5 lần lưu gần nhất: Xem trước hoặc Dùng lại, rồi bấm Lưu.\nTrên iPad lưới tự về 2 cột, điện thoại 1 cột." },
    { t: "Danh sách học sinh theo lớp", go: "hs",
      k: "danh sach hoc sinh lop nhap danh sach import ten hoc sinh nhap lop import excel csv file mau them hoc sinh ghep email doi chieu ai chua lam bai si so",
      b: "Mục “Lớp học & học sinh” (cột trái, nhóm Lớp học), thẻ “📋 Danh sách lớp”:\n1. Bấm “Tải file mẫu” để có cột STT, Họ và tên, Lớp, Email, Ngày sinh.\n2. Bấm “Tải lên danh sách từ máy tính”, chọn file. Thiếu cột Lớp thì trang hỏi tên lớp.\n3. Thêm từng em bằng “+ Thêm học sinh”.\nHọc sinh tự đăng ký bằng đúng email trong danh sách sẽ được lấy họ tên, lớp theo danh sách. Chọn một đề ở ô đối chiếu để thấy em nào chưa làm." },
    { t: "Sửa thông tin, xóa danh sách lớp", go: "hs",
      k: "sua ten hoc sinh doi lop sua email xoa hoc sinh xoa danh sach lop cap nhat ho ten lop cho tai khoan sai ten",
      b: "Trong Danh sách học sinh:\n• Bấm “Sửa” ở dòng một em để đổi họ tên, lớp, email, ngày sinh.\n• “Cập nhật họ tên, lớp cho tài khoản”: sửa lại tài khoản các em đã đăng ký trước khi có danh sách.\n• “Xóa danh sách lớp này”: xóa danh sách của lớp đang chọn (tài khoản và bài làm của các em vẫn giữ).\n• “Xuất Excel”: tải danh sách." },
    { t: "Học sinh đăng ký và vào thi", go: "",
      k: "hoc sinh dang ky tao tai khoan dang nhap vao thi bat dau lam bai khong thay de quen mat khau email xac nhan nut bat dau",
      b: "1. Học sinh mở trang chủ, bấm Đăng ký: họ tên, lớp, email, mật khẩu (ít nhất 6 ký tự). Em có tài khoản thầy cô tạo sẵn thì bấm Đăng nhập: học sinh trong trường gõ mã định danh, khách vãn lai (ngoài trường) gõ tên đăng nhập thầy cô cấp, và mật khẩu 123456, rồi đổi mật khẩu mới.\n2. Vào menu Tin học → “Thi trắc nghiệm”.\n3. Chọn đề, nhập mã phòng nếu có, bấm Bắt đầu.\n4. Nộp xong, trang đưa em về trang chủ.\nKhông thấy đề: kiểm tra đề đã tick “Hiện đề cho học sinh”, đúng lớp, đã tới giờ mở. Đến giờ mở, nút Bắt đầu tự sáng, không cần tải lại trang." },
    { t: "Trang thi của học sinh có gì", go: "",
      k: "trang thi thi.html giao dien hoc sinh lam bai dong ho dem nguoc danh dau cau bang cau hoi nop bai danh sach de",
      b: "Trang thi (thi.html):\n• Danh sách đề lọc theo môn, lớp; nút Bắt đầu, Thi lần 2, Xem xếp hạng (chỉ khi em đã nộp bài).\n• Khi làm: đồng hồ đếm ngược theo giờ máy chủ, bảng số câu để nhảy nhanh, câu đã làm được tô màu.\n• Mỗi câu trả lời được lưu ngay.\n• Rời trang bị cảnh báo và đếm.\n• Phần tự luận có ô gõ và nút đính kèm tệp, ảnh.\n• Đề có tự luận: nút “Nộp phần trắc nghiệm” để nộp trắc nghiệm trước rồi làm tiếp tự luận.\n• Nộp bài có hộp xác nhận; nộp xong về trang chủ." },
    { t: "Tài khoản học sinh, quên mật khẩu", go: "hs",
      k: "tai khoan hoc sinh quen mat khau doi mat khau tao san tai khoan cho hoc sinh hoc sinh quen mat khau khong dang nhap duoc",
      b: "Học sinh tự đăng ký bằng email của mình. Em nào quên mật khẩu: thầy vào “Người dùng” ở cột trái (quản trị: “Người dùng & phân quyền”), chọn lớp, bấm đặt lại mật khẩu ở dòng của em đó. Mật khẩu về 123456, lần đăng nhập sau em phải đặt mật khẩu mới. Tạo sẵn tài khoản cho cả lớp: Lớp học → “➕ Thêm học sinh mới” (thêm một em, dán danh sách hoặc tải file Excel/CSV), không cần email, chỉ cần tên đăng nhập; xem mục “Thêm người dùng: từng người hoặc nhiều người”." },
    { t: "Đặt lại mật khẩu học sinh về 123456", go: "hs",
      k: "dat lai mat khau reset mat khau reset password hoc sinh mat khau mac dinh 123456 quen mat khau doi mat khau cho hoc sinh cap lai mat khau",
      b: "1. Vào “Người dùng” ở cột trái (quản trị: “Người dùng & phân quyền”). Lớp học không còn nút đặt lại mật khẩu.\n2. Chọn lớp; tick ô từng em, hoặc ô ở dòng tên lớp để chọn cả lớp.\n3. Bấm “🔑 Đặt lại mật khẩu” (hoặc nút “⋯” trên một dòng → “Đặt lại mật khẩu”), xác nhận.\nMật khẩu về 123456 và em đó bị đăng xuất. Lần đăng nhập sau, trang buộc em đặt mật khẩu mới (gợi ý: ít nhất 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt như ! @ # $ %); trong lúc chờ, dòng của em có nhãn “Chờ đổi mật khẩu”. Bài làm không bị ảnh hưởng.\nGiáo viên và quản trị đều đặt lại được mật khẩu học sinh. Giáo viên không đặt lại được tài khoản giáo viên, quản trị; quản trị làm việc đó ở “Người dùng & phân quyền”." },
    { t: "Xóa tài khoản học sinh", go: "hs",
      k: "xoa hoc sinh xoa tai khoan hoc sinh xoa nhieu hoc sinh xoa hang loat tai khoan don dep hoc sinh nghi hoc chuyen lop",
      b: "1. Quản trị vào “Người dùng & phân quyền”, chọn lớp ở ô “Mọi lớp”.\n2. Tick các em cần xóa (ô ở dòng tên lớp chọn cả lớp), bấm “🗑 Xóa tài khoản”, hoặc nút “Xóa” trên một dòng.\n3. Hộp xác nhận cho biết số bài đã nộp sẽ mất; gõ chữ XÓA rồi bấm “Xóa vĩnh viễn”.\nXóa tài khoản là xóa luôn bài làm, điểm của em đó và không khôi phục được, nên thầy xuất hoặc in kết quả trước. Chỉ xóa được tài khoản học sinh, không xóa được tài khoản giáo viên. Tên em trong Danh sách lớp vẫn giữ." }
]); } catch (e) {}

/* ===== Đợt X 25/12/2026 (thầy Phong 08:20 "trong bảng điểm chưa hiển thị hết các lớp chỉ mới 12CC với 10H3 là do vì sao")
   Nguyên nhân: ô Lớp chỉ liệt kê lớp của những em ĐÃ làm đề đang chọn. Nay ô Lớp liệt kê đủ các lớp của đề (lớp được giao, hoặc mọi lớp
   đúng khối), kèm số bài; chọn một lớp thì hiện cả các em chưa làm ("Chưa làm"). Bảng tự cập nhật khi có bài nộp/chấm lại. */
let gHs = null, gLopDs = null, gCh = null, gHen = null;
async function gTaiHs() {
  if (!gLopDs) { try { const { data } = await QT.sb.from("lop_hoc").select("ten").order("ten"); gLopDs = (data || []).map((x) => x.ten).filter(Boolean); } catch (e) { gLopDs = []; } }
  if (!gHs) { try { const { data, error } = await QT.sb.rpc("ds_hs_xep_lop", { p_lop: null }); gHs = error ? [] : (data || []).filter((x) => (!x.vai_tro || x.vai_tro === "hoc_sinh") && x.lop); } catch (e) { gHs = []; } }
}
function lopCuaDe(d) {
  if (!d) return gLopDs || [];
  if (Array.isArray(d.giao_lop) && d.giao_lop.length) return d.giao_lop.slice();
  const k = d.khoi; return (gLopDs || []).filter((t) => !k || k === "chung" || String(t).startsWith(String(k)));
}
async function fillLopDe(sel, rows, d) {
  const v = sel.value, dem = new Map(); rows.forEach((r) => { const l = r.profiles?.lop || ""; if (l) dem.set(l, (dem.get(l) || 0) + 1); });
  const ds = [...new Set([...lopCuaDe(d), ...dem.keys()])].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  sel.innerHTML = ""; sel.appendChild(new Option("Mọi lớp (" + rows.length + " bài)", ""));
  ds.forEach((l) => sel.appendChild(new Option("Lớp " + l + " (" + (dem.get(l) || 0) + " bài)", l)));
  if ([...sel.options].some((o) => o.value === v)) sel.value = v;
}
function gChuaLam() {
  const lop = QT.$("#gLop").value; if (!lop || !gHs) return [];
  const co = new Set(gRows.map((r) => r.hoc_sinh));
  return gHs.filter((h) => h.lop === lop && !co.has(h.id)).sort((a, b) => tenRieng({ profiles: a }).localeCompare(tenRieng({ profiles: b }), "vi"));
}
QT.sauVeBangDiem = () => {
  const tb = QT.$("#gBody"), hd = QT.$("#gHead tr"); if (!tb || !hd) return; const ds = gChuaLam(); if (!ds.length) return;
  const n = hd.children.length, so = gLoc().length;
  const dau = QT.el("tr", "g-chua-dau"); const td0 = QT.el("td"); td0.colSpan = n; td0.className = "hint";
  td0.textContent = "Chưa làm đề: " + ds.length + " em lớp " + QT.$("#gLop").value; dau.appendChild(td0); tb.appendChild(dau);
  ds.forEach((h, i) => {
    const tr = QT.el("tr", "g-chua"); const c0 = QT.el("td"); const st = QT.el("td", "", String(so + i + 1)); const ten = QT.el("td", "", h.ho_ten || "(chưa có tên)");
    const lp = QT.el("td", "", h.lop || ""); const tt = QT.el("td"); tt.colSpan = Math.max(1, n - 4); tt.appendChild(QT.el("span", "pill m", "Chưa làm"));
    tr.append(c0, st, ten, lp, tt); tb.appendChild(tr);
  });
};
function gNghe(deId) {
  try { if (gCh) { QT.sb.removeChannel(gCh); gCh = null; } } catch (e) {}
  try {
    gCh = QT.sb.channel("bang-diem-" + deId).on("postgres_changes", { event: "*", schema: "public", table: "bai_lam", filter: "de_id=eq." + deId }, () => {
      clearTimeout(gHen); gHen = setTimeout(async function lai() {
        if (QT.$("#vGrade").hidden || gDe !== deId) return;
        const a = document.activeElement; if (a && QT.$("#gBody").contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { gHen = setTimeout(lai, 2500); return; }
        try { gRows = await loadBai(deId); await fillLopDe(QT.$("#gLop"), gRows, QT.des.find((x) => x.id === deId)); renderGrade(); } catch (e) {}
      }, 1500);
    }).subscribe();
  } catch (e) {}
}
