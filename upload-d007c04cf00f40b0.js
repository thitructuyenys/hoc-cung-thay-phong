/* Soạn đề: trình soạn, nhập Word/Excel, mã phòng.
   Module quản trị "thi-soan-de" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_b.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  JSZIP_URL: { get: () => JSZIP_URL, configurable: true, enumerable: true },
  MAMMOTH_URL: { get: () => MAMMOTH_URL, configurable: true, enumerable: true },
  XLSX_URL: { get: () => XLSX_URL, configurable: true, enumerable: true },
  blankQ: { get: () => blankQ, configurable: true, enumerable: true },
  kiemCau: { get: () => kiemCau, configurable: true, enumerable: true },
  loadScript: { get: () => loadScript, configurable: true, enumerable: true },
  noiDungCau: { get: () => noiDungCau, configurable: true, enumerable: true },
  oChuDe: { get: () => oChuDe, configurable: true, enumerable: true },
  openEditor: { get: () => openEditor, configurable: true, enumerable: true },
  phanNhap: { get: () => phanNhap, configurable: true, enumerable: true },
  renderQs: { get: () => renderQs, configurable: true, enumerable: true },
  saveDe: { get: () => saveDe, configurable: true, enumerable: true },
  selMuc: { get: () => selMuc, configurable: true, enumerable: true },
  taiChuDe: { get: () => taiChuDe, configurable: true, enumerable: true },
  tuDong: { get: () => tuDong, configurable: true, enumerable: true },
});

/* ---------- soạn đề ---------- */
QT.$("#btnBackList").addEventListener("click", () => (location.hash = "list"));
QT.$("#btnHuySoan").addEventListener("click", () => QT.huySoan()); QT.$("#btnHuySoan2").addEventListener("click", () => QT.huySoan());
function blankQ(phan, lo) { return { id: null, phan, muc_do: "biet", chu_de: "", noi_dung: "", A: "", B: "", C: "", D: "", dap_an: lo === "ds" ? "----" : null, diem: null, hinh: [] }; }
function tuDong(c) { return { id: c.id, phan: c.phan || 1, muc_do: c.muc_do, chu_de: c.chu_de || "", noi_dung: c.noi_dung || "", A: c.pa_a ?? c.A ?? "", B: c.pa_b ?? c.B ?? "", C: c.pa_c ?? c.C ?? "", D: c.pa_d ?? c.D ?? "", dap_an: c.dap_an, diem: c.diem, hinh: (c.hinh || []).map((url) => ({ url })), nh: c.nh_id || null }; }
let hinhGoc = new Set(), chuDeDs = [];
async function openEditor(id) {
  QT.show("vEdit"); QT.msg(QT.$("#saveMsg"), ""); QT.msg(QT.$("#impMsg"), ""); hideImp(); QT.dirty = false;
  QT.cur = null; QT.qs = []; hinhGoc = new Set();
  if (id) {
    QT.msg(QT.$("#saveMsg"), "Đang tải đề...", true);
    const [a, b] = await Promise.all([QT.sb.from("de_thi").select("*, bai_lam(count)").eq("id", id).maybeSingle(), QT.sb.from("cau_hoi").select("*").eq("de_id", id).order("phan").order("thu_tu").order("id")]);
    if (a.error || !a.data) { QT.msg(QT.$("#saveMsg"), a.error ? QT.viErr(a.error) : "Không tìm thấy đề."); return; }
    QT.cur = a.data; QT.qs = (b.data || []).map(tuDong); hinhGoc = QT.urlsCua(QT.qs); QT.msg(QT.$("#saveMsg"), "");
  }
  const d = QT.cur || { tieu_de: "", mo_ta: "", mon: QT.monDau(), khoi: "10", thoi_gian_phut: 45, thang_diem: 10, mo_tu: null, dong_luc: null, so_lan_roi_toi_da: 3, xem_dap_an: true, cong_khai: true, che_do: "thi", so_lan_toi_da: null, tron_cau: false, tron_dap_an: false, so_ma_de: 0, ma_phong: null, dap_an_sau_dong: false, cau_truc: [{ ten: "", loai: "tn", diem: 0, diem_cau: 0.25, so_cau: null }] };
  QT.ct = QT.ctOf(d); QT.qs.forEach((q) => (q.phan = Math.min(Math.max(q.phan || 1, 1), QT.ct.length))); chuanCt();
  QT.$("#editEyebrow").textContent = QT.cur ? "Sửa đề" : "Tạo đề mới"; QT.$("#editTitle").textContent = QT.cur ? QT.cur.tieu_de : "Đề thi mới";
  QT.$("#fTieuDe").value = d.tieu_de || ""; QT.$("#fMoTa").value = d.mo_ta || ""; QT.datMon(QT.$("#fMon"), d.mon); QT.$("#fKhoi").value = d.khoi;
  QT.$("#fPhut").value = d.thoi_gian_phut; QT.$("#fMoTu").value = QT.cur ? QT.toLocalInput(d.mo_tu) : QT.toLocalInput(new Date()); QT.$("#fDongLuc").value = QT.toLocalInput(d.dong_luc);
  ["#fMoTu", "#fDongLuc"].forEach((s) => delete QT.$(s).dataset.goiY);
  const roi = d.so_lan_roi_toi_da == null ? "" : String(d.so_lan_roi_toi_da);
  QT.$("#fRoi").value = roi; QT.$("#fXemDA").checked = !!d.xem_dap_an; QT.$("#fCongKhai").checked = !!d.cong_khai;
  QT.$("#fCheDo").value = d.che_do || "thi"; QT.$("#fSoLan").value = d.so_lan_toi_da ?? ""; QT.$("#fTronCau").checked = !!d.tron_cau; QT.$("#fTronDA").checked = !!d.tron_dap_an;
  const md = String(d.so_ma_de || 0); if (![...QT.$("#fMaDe").options].some((o) => o.value === md)) QT.$("#fMaDe").appendChild(new Option(md + " mã đề", md)); QT.$("#fMaDe").value = md;
  QT.$("#fMaPhong").value = d.ma_phong || ""; QT.$("#fSauDong").checked = !!d.dap_an_sau_dong;
  QT.$("#fSoDiemCot").value = SD_COT_DE.some(([k]) => k === (d.so_diem_cot || "")) ? d.so_diem_cot || "" : ""; QT.$("#fSoDiemHk").value = String(d.so_diem_hk || QT.hkHienTai());
  QT.$("#btnDelDe").hidden = !QT.cur; QT.$("#btnPreview").hidden = !QT.cur; if (QT.cur) QT.$("#btnPreview").href = "thi.html?de=" + QT.cur.id;
  capNhatCachThi(); renderParts(); renderQs(); taiChuDe();
}
// Ô ngày giờ trống: bấm vào là điền sẵn ngày giờ trên máy (Đóng đề = giờ mở + thời gian làm bài), thầy chỉ sửa số cần đổi
function ganGioGoiY() {
  const goiY = (s) => { const x = QT.$(s); if (x.value || x.dataset.goiY) return; x.dataset.goiY = "1";
    let t = new Date(); t.setSeconds(0, 0);
    if (s === "#fDongLuc") { const mo = QT.$("#fMoTu").value ? new Date(QT.$("#fMoTu").value) : t; t = new Date(Math.max(mo.getTime(), t.getTime()) + (parseInt(QT.$("#fPhut").value, 10) || 45) * 60000); }
    x.value = QT.toLocalInput(t); x.dispatchEvent(new Event("input", { bubbles: true })); };
  ["#fMoTu", "#fDongLuc"].forEach((s) => { const x = QT.$(s); ["focus", "pointerdown"].forEach((ev) => x.addEventListener(ev, () => goiY(s))); });
}
ganGioGoiY();
async function taiChuDe() { const [a, b] = await Promise.all([QT.sb.from("cau_hoi").select("chu_de").not("chu_de", "is", null).limit(2000), QT.sb.from("ngan_hang").select("chu_de").not("chu_de", "is", null).limit(2000)]);
  chuDeDs = [...new Set([...(a.data || []), ...(b.data || [])].map((x) => x.chu_de).filter(Boolean))].sort((x, y) => x.localeCompare(y, "vi"));
  let dl = QT.$("#dsChuDe"); if (!dl) { dl = QT.el("datalist"); dl.id = "dsChuDe"; document.body.appendChild(dl); } dl.innerHTML = ""; chuDeDs.forEach((c) => dl.appendChild(new Option(c))); }
QT.$("#vEdit").addEventListener("input", (e) => { if (!e.target.closest(".paste") && e.target.type !== "file") QT.dirty = true; });
window.addEventListener("beforeunload", (e) => { if (QT.dirty && !QT.$("#vEdit").hidden) { e.preventDefault(); e.returnValue = ""; } });

function capNhatCachThi() {
  const lt = QT.$("#fCheDo").value === "luyen_tap"; QT.$("#fSoLan").placeholder = lt ? "không giới hạn" : "1";
  const md = +QT.$("#fMaDe").value, tc = QT.$("#fTronCau").checked, td = QT.$("#fTronDA").checked; const bits = [];
  const sln = parseInt(QT.$("#fSoLan").value, 10) || 0;
  if (lt) bits.push("Luyện tập: em nộp xong xem điểm và đáp án ngay, bấm Làm lại để làm lượt mới" + (sln ? " (tối đa " + sln + " lần)" : "") + ". Bảng điểm giữ mọi lượt.");
  else bits.push(sln > 1 ? "Mỗi em được thi tối đa " + sln + " lần; bảng điểm giữ mọi lần." : "Mỗi em thi 1 lần (gõ số vào ô Số lần được làm để cho thi nhiều lần).");
  if (md === 1 && (tc || td)) bits.push("Cả lớp nhận chung 1 mã đề đã trộn (mã 101).");
  else if (md > 0 && (tc || td)) bits.push("Mỗi em nhận ngẫu nhiên 1 trong " + md + " mã đề.");
  else if (md > 0) bits.push("Chọn trộn câu hoặc trộn phương án thì các mã đề mới khác nhau.");
  else if (tc || td) bits.push("Mỗi em một thứ tự " + [tc && "câu", td && "phương án"].filter(Boolean).join(" và ") + " riêng.");
  if (td) bits.push("Chỉ trộn phương án ở phần trắc nghiệm nhiều lựa chọn.");
  const sdc = QT.$("#fSoDiemCot")?.value || ""; if (QT.$("#fSoDiemHk")) QT.$("#fSoDiemHk").disabled = !sdc;
  if (sdc) bits.push("Điểm cao nhất của mỗi em tự ghi vào cột " + SD_COT_DE.find(([k]) => k === sdc)[1] + " học kỳ " + QT.$("#fSoDiemHk").value + " trong Sổ điểm (em phải có trong danh sách lớp).");
  if (QT.$("#fMaPhong").value.trim()) bits.push("Học sinh phải nhập đúng mã phòng mới vào được bài.");
  QT.$("#cachThiHint").textContent = bits.join(" ");
  QT.$("#fSauDong").disabled = !QT.$("#fXemDA").checked;
}
/* Ghi điểm bài thi vào Sổ điểm: chọn cột (TX1…CK1) và học kỳ */
const SD_COT_DE = [["", "Không ghi"], ["tx1", "TX1"], ["tx2", "TX2"], ["tx3", "TX3"], ["tx4", "TX4"], ["tx5", "TX5"], ["gk", "GK1 (giữa kỳ)"], ["ck", "CK1 (cuối kỳ)"]];
(() => { const sau = QT.$("#cachThiHint")?.closest(".field"); if (!sau || QT.$("#fSoDiemCot")) return;
  const f = QT.el("div", "field w2 sd-de"); f.id = "wSoDiem";
  const lb = QT.el("label", "", "Ghi điểm vào Sổ điểm"); lb.htmlFor = "fSoDiemCot";
  const r = QT.el("div", "row sd-de-o"), c = QT.el("select", "inp"), h = QT.el("select", "inp"); c.id = "fSoDiemCot"; h.id = "fSoDiemHk";
  c.setAttribute("aria-label", "Cột điểm trong sổ"); h.setAttribute("aria-label", "Học kỳ ghi điểm");
  SD_COT_DE.forEach(([k, t]) => c.appendChild(new Option(t, k))); [1, 2].forEach((k) => h.appendChild(new Option("Học kỳ " + k, String(k))));
  h.value = String(QT.hkHienTai()); h.disabled = true; r.append(c, h); f.append(lb, r); sau.after(f);
  [c, h].forEach((x) => x.addEventListener("change", capNhatCachThi)); })();
["#fCheDo", "#fMaDe", "#fTronCau", "#fTronDA", "#fXemDA"].forEach((s) => QT.$(s).addEventListener("change", capNhatCachThi));
QT.$("#fMaPhong").addEventListener("input", capNhatCachThi); QT.$("#fSoLan").addEventListener("input", capNhatCachThi);
QT.$("#btnMaPhong").addEventListener("click", () => { const a = new Uint32Array(1); crypto.getRandomValues(a); QT.$("#fMaPhong").value = String(100000 + (a[0] % 900000)); QT.dirty = true; capNhatCachThi(); });

/* ----- các phần của đề ----- */
// Mỗi phần: loại câu, số câu (để trống = theo số câu đang có), điểm mỗi câu. Điểm phần = tổng điểm các câu.
const cauPhan = (i) => QT.qs.filter((q) => q.phan === i + 1);
const coDiemRieng = (q) => q.diem != null && q.diem !== "" && !isNaN(q.diem);
function chuanCt() { // đề cũ chưa có số câu, điểm mỗi câu: suy ra từ điểm phần
  QT.ct.forEach((p, i) => { if (p.diem_cau == null || isNaN(p.diem_cau)) { const L = cauPhan(i), f = L.filter(coDiemRieng), fixed = f.reduce((s, q) => s + Number(q.diem), 0), rest = L.length - f.length;
      p.diem_cau = rest ? QT.r4(Math.max((Number(p.diem) || 0) - fixed, 0) / rest) : QT.DIEM_MD[p.loai] ?? 1; if (p.so_cau == null && L.length) p.so_cau = L.length; } });
  dongBoDiem(); }
function soKeHoach(i) { const p = QT.ct[i]; return p.so_cau > 0 ? p.so_cau : cauPhan(i).length; }
function diemCau(q, p) { return coDiemRieng(q) ? Number(q.diem) : Number(p.diem_cau) || 0; }
function diemThuc(i) { const p = QT.ct[i]; return cauPhan(i).reduce((s, q) => s + diemCau(q, p), 0); } // tính trên các câu đang có, máy chủ chấm theo số này
function diemKeHoach(i) { const p = QT.ct[i], n = cauPhan(i).length; return diemThuc(i) + Math.max(soKeHoach(i) - n, 0) * (Number(p.diem_cau) || 0); }
function dongBoDiem() { QT.ct.forEach((p, i) => (p.diem = QT.r4(diemThuc(i)))); }
function tongKeHoach() { return QT.r2(QT.ct.reduce((s, _, i) => s + diemKeHoach(i), 0)); }
function lechSoCau(i) { const p = QT.ct[i], n = cauPhan(i).length; if (!(p.so_cau > 0) || p.so_cau === n) return null;
  return n > p.so_cau ? { bad: true, t: "Phần đang có " + n + " câu, vượt " + (n - p.so_cau) + " câu so với số thầy nhập (" + p.so_cau + ")." }
    : { bad: false, t: "Mới có " + n + "/" + p.so_cau + " câu, còn thiếu " + (p.so_cau - n) + " câu." }; }
let partCells = [];
function renderParts() {
  const tb = QT.$("#pBody"); tb.innerHTML = ""; partCells = [];
  QT.ct.forEach((p, i) => {
    const tr = QT.el("tr"), n = cauPhan(i).length;
    const ten = QT.el("input", "inp ten"); ten.value = p.ten; ten.placeholder = QT.tenPhan({ loai: p.loai }, i); ten.maxLength = 160; ten.setAttribute("aria-label", "Tên phần " + QT.LA[i]);
    ten.addEventListener("change", () => { p.ten = ten.value.trim(); QT.dirty = true; renderQs(); });
    const lo = QT.el("select", "inp"); Object.entries(QT.LOAI).forEach(([k, v]) => lo.appendChild(new Option(v, k))); lo.value = p.loai; lo.setAttribute("aria-label", "Loại câu phần " + QT.LA[i]);
    lo.addEventListener("change", async () => { const moi = lo.value;
      if (n && !(await QT.dialog("Đổi loại câu của phần " + QT.LA[i] + "?", "Phần này có " + n + " câu. Đổi sang “" + QT.LOAI[moi] + "” thì đáp án các câu này bị xóa để thầy chọn lại; nội dung và phương án vẫn giữ.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đổi loại", v: 1, cls: "orange" }]))) { lo.value = p.loai; return; }
      p.loai = moi; p.diem_cau = QT.DIEM_MD[moi]; if (moi === "ds" && !p.thang_ds) p.thang_ds = QT.THANG_DS.slice(); if (moi !== "ds") delete p.thang_ds;
      cauPhan(i).forEach((q) => (q.dap_an = moi === "ds" ? "----" : null)); QT.dirty = true; renderParts(); renderQs(); QT.toast("Điểm mỗi câu đặt lại " + QT.num(p.diem_cau) + ", thầy sửa nếu cần."); });
    // số câu
    const so = QT.el("input", "inp"); so.type = "number"; so.min = "1"; so.max = "200"; so.step = "1"; so.style.width = "72px"; so.placeholder = String(n || ""); so.value = p.so_cau ?? ""; so.setAttribute("aria-label", "Số câu phần " + QT.LA[i]);
    so.addEventListener("input", () => { const v = parseInt(so.value, 10); p.so_cau = v > 0 ? Math.min(v, 200) : null; QT.dirty = true; updatePointInfo(); });
    so.addEventListener("change", () => { const v = parseInt(so.value, 10); if (v > 200) { so.value = "200"; QT.toast("Mỗi phần tối đa 200 câu"); }
      const l = lechSoCau(i); if (l) QT.toast("Phần " + QT.LA[i] + ": " + l.t); });
    // điểm mỗi câu
    const dc = QT.el("input", "inp"); dc.type = "number"; dc.min = "0"; dc.step = "0.05"; dc.style.width = "80px"; dc.value = p.diem_cau ?? ""; dc.setAttribute("aria-label", "Điểm mỗi câu phần " + QT.LA[i]);
    dc.addEventListener("input", () => { p.diem_cau = dc.value === "" ? 0 : Math.max(0, Number(dc.value)); QT.dirty = true; updatePointInfo(); });
    // điểm phần: tự tính, sửa trực tiếp thì chia lại điểm mỗi câu
    const dp = QT.el("input", "inp"); dp.type = "number"; dp.min = "0"; dp.step = "0.25"; dp.style.width = "80px"; dp.setAttribute("aria-label", "Điểm phần " + QT.LA[i]);
    dp.addEventListener("change", () => { const P = Number(dp.value); if (dp.value === "" || !(P >= 0)) { updatePointInfo(); return; }
      const L = cauPhan(i), f = L.filter(coDiemRieng), fixed = f.reduce((s, q) => s + Number(q.diem), 0), m = Math.max(soKeHoach(i), L.length) - f.length;
      if (m <= 0) { QT.toast("Các câu của phần " + QT.LA[i] + " đều đã đặt điểm riêng"); updatePointInfo(); return; }
      if (P < fixed) { QT.toast("Điểm phần nhỏ hơn tổng điểm các câu đặt riêng (" + QT.num(fixed) + ")"); updatePointInfo(); return; }
      p.diem_cau = QT.r4((P - fixed) / m); dc.value = p.diem_cau; QT.dirty = true; updatePointInfo(); });
    const th = QT.el("td");
    if (p.loai === "ds") { const w = QT.el("div", "thds"); (p.thang_ds ||= QT.THANG_DS.slice()).forEach((v, k) => { const x = QT.el("input", "inp"); x.type = "number"; x.min = "0"; x.max = "1"; x.step = "0.05"; x.value = v; x.setAttribute("aria-label", "Đúng " + (k + 1) + " ý");
      x.addEventListener("input", () => { p.thang_ds[k] = x.value === "" ? 0 : Number(x.value); QT.dirty = true; }); w.appendChild(x); }); th.appendChild(w); }
    else th.appendChild(QT.el("span", "hint", "–"));
    const co = QT.el("td"); const coSo = QT.el("b", "", String(n)); const coTb = QT.el("div", "mini"); co.append(coSo, coTb);
    const act = QT.el("td"); const r = QT.el("div", "row"); r.style.cssText = "flex-wrap:nowrap;gap:4px";
    r.append(QT.btn("↑", "iconbtn", () => doiPhan(i, i - 1), "Đưa phần " + QT.LA[i] + " lên"), QT.btn("↓", "iconbtn", () => doiPhan(i, i + 1), "Đưa phần " + QT.LA[i] + " xuống"), QT.btn("✕", "iconbtn", () => xoaPhan(i), "Xóa phần " + QT.LA[i])); act.appendChild(r);
    const td = (x, cls) => { const t = QT.el("td", cls || ""); t.appendChild(x); return t; };
    tr.append(QT.el("td", "", QT.LA[i] || String(i + 1)), td(ten), td(lo), td(so, "num"), td(dc, "num"), td(dp, "num"), th, co, act); tb.appendChild(tr);
    partCells[i] = { so, dc, dp, coSo, coTb };
  });
  updatePointInfo();
}
function doiPhan(i, j) { if (j < 0 || j >= QT.ct.length) return; [QT.ct[i], QT.ct[j]] = [QT.ct[j], QT.ct[i]];
  QT.qs.forEach((q) => { if (q.phan === i + 1) q.phan = j + 1; else if (q.phan === j + 1) q.phan = i + 1; }); QT.dirty = true; renderParts(); renderQs(); }
async function xoaPhan(i) {
  if (QT.ct.length === 1) return QT.toast("Đề cần ít nhất một phần");
  const n = QT.qs.filter((q) => q.phan === i + 1).length; let cach = 1;
  if (n) { const dich = i > 0 ? i - 1 : 1;
    cach = await QT.dialog("Xóa phần " + QT.LA[i] + "?", "Phần này có " + n + " câu. Thầy chọn xóa luôn các câu, hoặc chuyển chúng sang phần " + QT.LA[dich] + " (" + QT.LOAI[QT.ct[dich].loai] + ").", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Chuyển câu", v: 2 }, { t: "Xóa cả câu", v: 1, cls: "danger" }]);
    if (!cach) return;
    if (cach === 2) QT.qs.filter((q) => q.phan === i + 1).forEach((q) => { q.phan = dich + 1; if (QT.ct[dich].loai !== QT.ct[i].loai) q.dap_an = QT.ct[dich].loai === "ds" ? "----" : null; });
    else QT.qs = QT.qs.filter((q) => q.phan !== i + 1); }
  QT.ct.splice(i, 1); QT.qs.forEach((q) => { if (q.phan > i + 1) q.phan--; }); QT.dirty = true; renderParts(); renderQs();
}
QT.$("#btnAddPart").addEventListener("click", async () => {
  const lo = await QT.dialog("Thêm phần mới", "Thầy chọn loại câu cho phần " + (QT.LA[QT.ct.length] || QT.ct.length + 1) + ". Đề không bắt buộc có đủ các loại.", [{ t: "Thôi", v: null, cls: "alt" }, { t: "Trắc nghiệm", v: "tn" }, { t: "Đúng sai", v: "ds" }, { t: "Trả lời ngắn", v: "tln" }, { t: "Tự luận", v: "tl" }]);
  if (!lo) return;
  QT.ct.push({ ten: "", loai: lo, diem: 0, so_cau: null, diem_cau: QT.DIEM_MD[lo], ...(lo === "ds" ? { thang_ds: QT.THANG_DS.slice() } : {}) }); QT.dirty = true; renderParts(); renderQs();
  QT.toast("Đã thêm phần " + QT.LA[QT.ct.length - 1] + " (" + QT.LOAI[lo] + "), mỗi câu " + QT.num(QT.DIEM_MD[lo]) + " điểm."); });

/* ----- danh sách câu theo phần ----- */
let partInfoEls = [];
function updatePointInfo() {
  dongBoDiem(); const tk = tongKeHoach(), tt = QT.tongDiem();
  QT.$("#qCount").textContent = QT.qs.length; QT.$("#fTong").textContent = QT.num(tk) + " điểm" + (Math.abs(tk - tt) > 1e-6 ? " (câu đang có: " + QT.num(tt) + ")" : "");
  QT.ct.forEach((p, i) => { const c = partCells[i], n = cauPhan(i).length, l = lechSoCau(i);
    if (c) { if (document.activeElement !== c.dp) c.dp.value = QT.r2(diemKeHoach(i)); if (document.activeElement !== c.dc) c.dc.value = p.diem_cau ?? ""; c.so.placeholder = String(n || "");
      c.coSo.textContent = String(n); c.coTb.textContent = l ? l.t : ""; c.coTb.style.color = l ? (l.bad ? "var(--bad)" : "var(--accent)") : ""; }
    const e = partInfoEls[i]; if (!e) return; const rieng = cauPhan(i).filter(coDiemRieng).length;
    e.textContent = n + (p.so_cau > 0 ? "/" + p.so_cau : "") + " câu · mỗi câu " + QT.num(p.diem_cau, 3) + " điểm" + (rieng ? " (" + rieng + " câu đặt điểm riêng)" : "") + " · phần " + QT.num(diemKeHoach(i)) + " điểm" + (l ? " · " + l.t : "");
    e.style.color = l && l.bad ? "var(--bad)" : "";
    QT.$$('input[data-ph="' + (i + 1) + '"]').forEach((x) => (x.placeholder = QT.num(p.diem_cau, 3))); });
}
function renderQs() {
  QT.dongEditors(); QT.qs.sort((a, b) => a.phan - b.phan); const box = QT.$("#qEditor"); box.innerHTML = ""; partInfoEls = [];
  QT.ct.forEach((p, pi) => {
    const list = QT.qs.filter((q) => q.phan === pi + 1);
    const h = QT.el("div", "phead"); const t = QT.el("div"); const info = QT.el("div", "mini"); t.append(QT.el("b", "", QT.tenPhan(p, pi)), info); partInfoEls.push(info);
    h.append(t, QT.btn("+ Thêm câu " + ({ tn: "trắc nghiệm", ds: "đúng sai", tln: "trả lời ngắn", tl: "tự luận" })[p.loai], "btn alt sm", () => { QT.qs.push(blankQ(pi + 1, p.loai)); QT.dirty = true; renderQs();
      const cs = QT.$$(".qcard", box).filter((c) => +c.dataset.phan === pi + 1); const last = cs[cs.length - 1]; if (last) { last.scrollIntoView({ behavior: "smooth", block: "center" }); QT.$(".rtf", last)?.click(); } }));
    box.appendChild(h);
    if (!list.length) box.appendChild(QT.el("div", "empty", "Phần này chưa có câu. Thầy dán đề ở mục 4, rút từ ngân hàng, hoặc bấm “+ Thêm câu”."));
    list.forEach((q, k) => box.appendChild(qCard(q, k + 1)));
  });
  updatePointInfo();
}
function selMuc(q, label) { const s = QT.el("select", "inp"); s.setAttribute("aria-label", "Mức độ " + label); Object.entries(QT.MUC).forEach(([k, v]) => s.appendChild(new Option(v, k))); s.value = q.muc_do || "biet"; s.addEventListener("change", () => { q.muc_do = s.value; QT.dirty = true; }); return s; }
function oChuDe(q, label) { const i = QT.el("input", "inp"); i.value = q.chu_de || ""; i.placeholder = "Chủ đề / bài"; i.maxLength = 120; i.style.width = "180px"; i.setAttribute("list", "dsChuDe"); i.setAttribute("aria-label", "Chủ đề " + label); i.addEventListener("input", () => { q.chu_de = i.value; QT.dirty = true; }); return i; }
// phần nội dung theo loại câu; dùng chung cho đề và ngân hàng
function noiDungCau(q, lo, label, after, onInput) {
  const f = document.createDocumentFragment(); const bo = () => { q.loi = null; onInput && onInput(); };
  f.appendChild(QT.rtf(() => q.noi_dung, (v) => (q.noi_dung = v), { big: true, ph: lo === "ds" ? "Phần dẫn của câu (bối cảnh, dữ kiện)" : "Nội dung câu hỏi", label: "Nội dung " + label, onImages: (fs) => QT.themHinh(q, fs, after), onInput: bo }));
  f.appendChild(QT.dayHinh(q, after, label));
  if (lo === "tn") {
    const g = QT.el("div", "ogrid");
    QT.L4.forEach((L) => { const o = QT.el("div", "oitem" + (q.dap_an === L ? " right" : "")); const r = QT.el("input"); r.type = "radio"; r.name = "da_" + Math.random().toString(36).slice(2, 9); r.checked = q.dap_an === L; r.title = "Đánh dấu " + L + " là đáp án đúng"; r.setAttribute("aria-label", label + ": " + L + " là đáp án đúng");
      r.addEventListener("change", () => { q.dap_an = L; QT.dirty = true; QT.$$(".oitem", g).forEach((z, k) => z.classList.toggle("right", QT.L4[k] === L)); bo(); });
      o.append(r, QT.el("b", "", L + "."), QT.rtf(() => q[L], (v) => (q[L] = v), { ph: "Phương án " + L, label: label + " phương án " + L, onInput: bo })); g.appendChild(o); });
    f.appendChild(g);
  } else if (lo === "ds") {
    if (!/^[DS-]{4}$/.test(q.dap_an || "")) q.dap_an = (String(q.dap_an || "").replace(/Đ|đ/g, "D").toUpperCase().replace(/[^DS]/g, "-") + "----").slice(0, 4);
    QT.L4.forEach((L, k) => { const row = QT.el("div", "dsrow"); const seg = QT.el("div", "seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", label + " ý " + "abcd"[k]);
      [["D", "Đúng", "d"], ["S", "Sai", "s"]].forEach(([v, t, c]) => { const b = QT.btn(t, c); b.setAttribute("aria-pressed", q.dap_an[k] === v ? "true" : "false");
        b.addEventListener("click", () => { const a = q.dap_an.split(""); a[k] = a[k] === v ? "-" : v; q.dap_an = a.join(""); QT.dirty = true; QT.$$("button", seg).forEach((x) => x.setAttribute("aria-pressed", x.className === (a[k] === "D" ? "d" : a[k] === "S" ? "s" : "") ? "true" : "false")); bo(); });
        seg.appendChild(b); });
      row.append(QT.el("b", "", "abcd"[k] + ")"), QT.rtf(() => q[L], (v) => (q[L] = v), { ph: "Ý " + "abcd"[k], label: label + " ý " + "abcd"[k], onInput: bo }), seg); f.appendChild(row); });
  } else if (lo === "tln") {
    const w = QT.el("div"); w.appendChild(QT.el("div", "lbl2", "Đáp án (nhiều đáp án được chấp nhận thì cách nhau dấu ;  ví dụ: 0,5; 1/2)"));
    const i = QT.el("input", "inp"); i.value = q.dap_an || ""; i.maxLength = 200; i.placeholder = "Ví dụ: 12 hoặc 3,14"; i.setAttribute("aria-label", "Đáp án " + label); i.addEventListener("input", () => { q.dap_an = i.value; QT.dirty = true; bo(); }); w.appendChild(i); f.appendChild(w);
    w.appendChild(QT.el("div", "mini", "Máy chấm không phân biệt hoa thường, khoảng trắng; số thập phân dùng dấu phẩy hay dấu chấm đều được."));
  } else {
    const w = QT.el("div"); w.appendChild(QT.el("div", "lbl2", "Hướng dẫn chấm / đáp án mẫu (học sinh không thấy khi làm bài)"));
    w.appendChild(QT.rtf(() => q.dap_an || "", (v) => (q.dap_an = v), { big: true, ph: "Ý 1 (0,5 điểm): ...", label: "Hướng dẫn chấm " + label })); f.appendChild(w);
  }
  return f;
}
function qCard(q, so) {
  const lo = QT.loaiOf(q), label = "câu " + so + " phần " + QT.LA[q.phan - 1];
  const c = QT.el("div", "qcard"); c.dataset.phan = q.phan;
  const top = QT.el("div", "qtop"); top.append(QT.el("b", "", "Câu " + so), QT.el("span", "pill m", QT.LOAI_NGAN[lo]), QT.el("span", "sp"));
  top.append(QT.btn("↑", "iconbtn", () => move(q, -1), "Đưa " + label + " lên"), QT.btn("↓", "iconbtn", () => move(q, 1), "Đưa " + label + " xuống"),
    QT.btn("⧉", "iconbtn", () => { QT.qs.splice(QT.qs.indexOf(q) + 1, 0, { ...q, id: null, hinh: (q.hinh || []).map((h) => ({ ...h, blob: h.blob, prev: h.blob ? URL.createObjectURL(h.blob) : undefined })) }); QT.dirty = true; renderQs(); }, "Nhân đôi " + label),
    QT.btn("✕", "iconbtn", () => { QT.qs.splice(QT.qs.indexOf(q), 1); QT.dirty = true; renderQs(); renderParts(); }, "Xóa " + label));
  if (q.nh) { top.insertBefore(QT.el("span", "pill m", "📚 ngân hàng"), top.querySelector(".sp")); top.insertBefore(QT.btn("🔄", "iconbtn", () => doiCauNH(q), "Đổi " + label + " sang câu khác cùng chủ đề, cùng mức độ"), top.querySelector(".sp").nextSibling); }
  c.appendChild(top);
  c.appendChild(noiDungCau(q, lo, label, renderQs, () => c.classList.remove("bad")));
  const meta = QT.el("div", "qmeta");
  const ps = QT.el("select", "inp"); ps.setAttribute("aria-label", "Phần của " + label); QT.ct.forEach((p, i) => ps.appendChild(new Option("Phần " + QT.LA[i] + " · " + QT.LOAI_NGAN[p.loai], i + 1))); ps.value = q.phan;
  ps.addEventListener("change", () => { const moi = +ps.value; if (QT.ct[moi - 1].loai !== lo) { q.dap_an = QT.ct[moi - 1].loai === "ds" ? "----" : null; QT.toast("Đã chuyển sang phần " + QT.LA[moi - 1] + ", thầy chọn lại đáp án."); } q.phan = moi; QT.dirty = true; renderQs(); renderParts(); });
  const dl = QT.el("label", "hint", "Điểm câu này "); const di = QT.el("input", "inp"); di.type = "number"; di.min = "0"; di.step = "0.05"; di.style.width = "90px"; di.dataset.ph = q.phan; di.placeholder = QT.num(QT.ct[q.phan - 1]?.diem_cau, 3); di.title = "Để trống thì lấy điểm mỗi câu của phần"; di.value = q.diem ?? ""; di.setAttribute("aria-label", "Điểm " + label);
  di.addEventListener("input", () => { q.diem = di.value === "" ? null : Number(di.value); QT.dirty = true; updatePointInfo(); }); dl.appendChild(di);
  meta.append(ps, selMuc(q, label), oChuDe(q, label), dl); c.appendChild(meta);
  if (q.loi && q.loi.length) { c.classList.add("bad"); const p = QT.el("p", "hint", "Cần sửa: " + q.loi.join("; ")); p.style.color = "var(--bad)"; c.appendChild(p); }
  return c;
}
function move(q, d) { const same = QT.qs.filter((x) => x.phan === q.phan), k = same.indexOf(q), o = same[k + d]; if (!o) return;
  const i = QT.qs.indexOf(q), j = QT.qs.indexOf(o); [QT.qs[i], QT.qs[j]] = [QT.qs[j], QT.qs[i]]; QT.dirty = true; renderQs(); }
function kiemCau(q, lo) { const e = [];
  if (lo !== "ds" && QT.HT.rong(q.noi_dung)) e.push("thiếu nội dung");
  if (lo === "tn") { QT.L4.forEach((L) => { if (QT.HT.rong(q[L])) e.push("thiếu phương án " + L); }); if (!QT.L4.includes(q.dap_an)) e.push("chưa chọn đáp án đúng"); }
  if (lo === "ds") { const da = q.dap_an || "----"; QT.L4.forEach((L, k) => { if (QT.HT.rong(q[L])) e.push("thiếu ý " + "abcd"[k]); else if (!"DS".includes(da[k])) e.push("ý " + "abcd"[k] + " chưa chọn Đúng/Sai"); }); }
  if (lo === "tln" && !String(q.dap_an || "").trim()) e.push("thiếu đáp án");
  return e; }

QT.$("#btnSave").addEventListener("click", saveDe);
async function saveDe() {
  const tieu = QT.$("#fTieuDe").value.trim(); if (!tieu) { QT.msg(QT.$("#saveMsg"), "Thầy đặt tên đề trước nhé."); QT.$("#fTieuDe").focus(); return; }
  const phut = parseInt(QT.$("#fPhut").value, 10); if (!(phut >= 1 && phut <= 180)) { QT.msg(QT.$("#saveMsg"), "Thời gian làm bài từ 1 đến 180 phút."); return; }
  const mo = QT.fromLocalInput(QT.$("#fMoTu").value), dong = QT.fromLocalInput(QT.$("#fDongLuc").value);
  if (mo && dong && new Date(dong) <= new Date(mo)) { QT.msg(QT.$("#saveMsg"), "Giờ đóng đề phải sau giờ mở đề."); return; }
  dongBoDiem();
  for (let i = 0; i < QT.ct.length; i++) if (!cauPhan(i).length) { QT.msg(QT.$("#saveMsg"), "Phần " + QT.LA[i] + " chưa có câu nào. Thầy thêm câu hoặc xóa phần này."); return; }
  const tong = QT.tongDiem(); if (!(tong > 0 && tong <= 1000)) { QT.msg(QT.$("#saveMsg"), "Tổng điểm của đề phải lớn hơn 0. Thầy kiểm tra điểm mỗi câu ở mục 3. Cấu trúc đề."); return; }
  const lech = QT.ct.map((p, i) => [i, lechSoCau(i)]).filter((x) => x[1]);
  if (lech.length) { const ok = await QT.dialog("Số câu chưa khớp", lech.map(([i, l]) => "Phần " + QT.LA[i] + ": " + l.t).join(" ") + " Nếu lưu bây giờ, điểm tính theo các câu đang có: cả đề " + QT.num(tong) + " điểm.", [{ t: "Quay lại sửa", v: 0, cls: "alt" }, { t: "Vẫn lưu", v: 1, cls: "orange" }]);
    if (!ok) return; }
  const bad = [];
  QT.qs.forEach((q) => { q.loi = kiemCau(q, QT.loaiOf(q)); if (q.loi.length) bad.push(QT.LA[q.phan - 1] + "." + (QT.qs.filter((x) => x.phan === q.phan).indexOf(q) + 1)); });
  if (bad.length) { renderQs(); QT.msg(QT.$("#saveMsg"), "Còn câu chưa đủ (phần.câu): " + bad.slice(0, 12).join(", ") + (bad.length > 12 ? "..." : "") + ". Thầy sửa các câu viền đỏ rồi lưu lại."); QT.$("#qEditor .qcard.bad")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  const roiGo = QT.$("#fRoi").value.trim(), roiSo = parseInt(roiGo, 10);
  if (roiGo !== "" && (!Number.isFinite(roiSo) || roiSo < 0 || roiSo > 50)) { QT.msg(QT.$("#saveMsg"), "Số lần rời trang phải từ 0 đến 50, hoặc để trống nếu không giới hạn."); QT.$("#fRoi").focus(); return; }
  const roi = roiGo === "" ? "" : String(roiSo), sl = QT.$("#fSoLan").value, lt = QT.$("#fCheDo").value === "luyen_tap";
  const row = { tieu_de: tieu, mo_ta: QT.$("#fMoTa").value.trim() || null, mon: QT.$("#fMon").value, khoi: QT.$("#fKhoi").value, thoi_gian_phut: phut, thang_diem: tong,
    mo_tu: mo, dong_luc: dong, so_lan_roi_toi_da: roi === "" ? null : parseInt(roi, 10), xem_dap_an: QT.$("#fXemDA").checked, cong_khai: QT.$("#fCongKhai").checked,
    cau_truc: QT.ct.map((p) => ({ ten: p.ten || "", loai: p.loai, diem: QT.r4(p.diem), so_cau: p.so_cau > 0 ? p.so_cau : null, diem_cau: QT.r4(p.diem_cau || 0), ...(p.loai === "ds" ? { thang_ds: (p.thang_ds || QT.THANG_DS).map(Number) } : {}) })),
    che_do: lt ? "luyen_tap" : "thi", so_lan_toi_da: sl && parseInt(sl, 10) > 0 ? (lt || parseInt(sl, 10) > 1 ? Math.min(100, parseInt(sl, 10)) : null) : null, tron_cau: QT.$("#fTronCau").checked, tron_dap_an: QT.$("#fTronDA").checked,
    so_ma_de: +QT.$("#fMaDe").value || 0, ma_phong: QT.$("#fMaPhong").value.trim() || null, dap_an_sau_dong: QT.$("#fXemDA").checked && QT.$("#fSauDong").checked,
    so_diem_cot: QT.$("#fSoDiemCot").value || null, so_diem_hk: QT.$("#fSoDiemCot").value ? +QT.$("#fSoDiemHk").value || null : null };
  QT.$("#btnSave").disabled = true; QT.msg(QT.$("#saveMsg"), "Đang lưu...", true);
  try {
    let id = QT.cur?.id;
    if (id) { const { error } = await QT.sb.from("de_thi").update(row).eq("id", id); if (error) throw error; }
    else { const { data, error } = await QT.sb.from("de_thi").insert(row).select().single(); if (error) throw error; id = data.id; }
    const { data: old, error: e0 } = await QT.sb.from("cau_hoi").select("id").eq("de_id", id); if (e0) throw e0;
    const keep = new Set(QT.qs.filter((q) => q.id).map((q) => q.id)), del = old.map((o) => o.id).filter((x) => !keep.has(x));
    if (del.length) { const { error } = await QT.sb.from("cau_hoi").delete().in("id", del); if (error) throw error; }
    await QT.taiHinhLen(QT.qs, "de-" + id, QT.$("#saveMsg")); QT.msg(QT.$("#saveMsg"), "Đang lưu câu hỏi...", true);
    const toRow = (q, i) => { const lo = QT.loaiOf(q), co = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
      return { de_id: id, thu_tu: i + 1, phan: q.phan, muc_do: q.muc_do || "biet", chu_de: (q.chu_de || "").trim() || null, noi_dung: String(q.noi_dung || "").trim(),
        pa_a: co ? String(q.A || "").trim() : null, pa_b: co ? String(q.B || "").trim() : null, pa_c: co ? String(q.C || "").trim() : null, pa_d: co ? String(q.D || "").trim() : null,
        dap_an: lo === "tl" ? (QT.HT.rong(q.dap_an) ? null : q.dap_an) : lo === "tln" ? String(q.dap_an).trim() : q.dap_an,
        diem: q.diem == null || q.diem === "" ? null : Number(q.diem), hinh: u.length ? u : null, nh_id: q.nh || null }; };
    for (const [q, i] of QT.qs.map((q, i) => [q, i]).filter(([q]) => q.id)) { const { error } = await QT.sb.from("cau_hoi").update(toRow(q, i)).eq("id", q.id); if (error) throw error; }
    const ins = QT.qs.map((q, i) => [q, i]).filter(([q]) => !q.id);
    if (ins.length) { const { data, error } = await QT.sb.from("cau_hoi").insert(ins.map(([q, i]) => toRow(q, i))).select("id, thu_tu"); if (error) throw error;
      data.forEach((r) => { QT.qs[r.thu_tu - 1].id = r.id; }); }
    QT.dirty = false; QT.msg(QT.$("#saveMsg"), "Đã lưu " + QT.qs.length + " câu, tổng " + QT.num(tong) + " điểm.", true); QT.toast("Đã lưu đề");
    const nb = QT.cur?.bai_lam?.[0]?.count || 0;
    const conLai = QT.urlsCua(QT.qs); QT.donHinh([...hinhGoc].filter((u) => !conLai.has(u) && !nb)); hinhGoc = conLai; renderQs();
    const wasNew = !QT.cur?.id; QT.cur = { ...(QT.cur || {}), ...row, id }; delete QT.qCache[id];
    QT.$("#editEyebrow").textContent = "Sửa đề"; QT.$("#editTitle").textContent = tieu; QT.$("#btnDelDe").hidden = false; QT.$("#btnPreview").hidden = false; QT.$("#btnPreview").href = "thi.html?de=" + id;
    if (wasNew) history.replaceState(null, "", "#edit/" + id);
    if (nb > 0) { const ok = await QT.dialog("Chấm lại các bài đã nộp?", "Đề này đã có " + nb + " bài làm. Nếu thầy vừa sửa đáp án, điểm hoặc cấu trúc, em chấm lại theo đề mới. Điểm thầy đã tự sửa tay và điểm tự luận đã chấm được giữ nguyên.", [{ t: "Để sau", v: 0, cls: "alt" }, { t: "Chấm lại", v: 1 }]);
      if (ok) { const { data, error } = await QT.sb.rpc("cham_lai", { p_de: id, p_giu_diem_sua: true }); QT.toast(error ? QT.viErr(error) : "Đã chấm lại " + data + " bài"); } }
  } catch (e) { QT.msg(QT.$("#saveMsg"), QT.viErr(e)); }
  QT.$("#btnSave").disabled = false;
}
QT.$("#btnDelDe").addEventListener("click", async () => {
  if (!QT.cur?.id) return; const nb = QT.cur.bai_lam?.[0]?.count || 0;
  const ok = await QT.dialog("Xóa đề này?", "Xóa “" + QT.cur.tieu_de + "” cùng toàn bộ câu hỏi" + (nb ? " và " + nb + " bài làm của học sinh" : "") + ". Không khôi phục được. Câu đã đưa vào ngân hàng vẫn còn.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa hẳn", v: 1, cls: "danger" }]);
  if (!ok) return; const bo = [...hinhGoc]; const { error } = await QT.sb.from("de_thi").delete().eq("id", QT.cur.id);
  if (error) return QT.msg(QT.$("#saveMsg"), QT.viErr(error)); QT.donHinh(bo); QT.dirty = false; QT.toast("Đã xóa đề"); location.hash = "list";
});

/* ---------- nhập nhanh ---------- */
const SAMPLE = "PHẦN I. Trắc nghiệm nhiều lựa chọn (3 điểm)\nCâu 1 (NB): Thiết bị nào dùng để kết nối các mạng máy tính với nhau?\n**A. Bộ định tuyến (Router)**\nB. Bàn phím\nC. Máy in\nD. Loa\nCâu 2 (TH): Giá trị của biểu thức $\\frac{1}{2}+\\frac{1}{4}$ là\nA. 0,5    B. 0,75    C. 1    D. 1,25\nĐáp án: B\nPHẦN II. Trắc nghiệm đúng sai (2 điểm)\nCâu 1: Cho đoạn chương trình Python: s = 0; for i in range(1, 5): s = s + i\na) (NB) Vòng lặp chạy 4 lần.\nb) (TH) Sau vòng lặp s bằng 15.\nc) (TH) Biến i nhận giá trị cuối là 4.\nd) (VD) Đổi range(1, 5) thành range(5) thì s không đổi.\nĐáp án: ĐSĐĐ\nPHẦN III. Trả lời ngắn (2 điểm)\nCâu 1 (VD): Số nhị phân 1011 bằng bao nhiêu ở hệ thập phân?\nĐáp án: 11\nPHẦN IV. Tự luận (3 điểm)\nCâu 1 (VDC): Viết chương trình nhập n và in tổng các số chẵn từ 1 đến n.\nHướng dẫn chấm: Nhập n đúng (0,5 điểm); vòng lặp đúng (1,5 điểm); in kết quả (1 điểm).";
QT.$("#sampleText").textContent = SAMPLE;
QT.$("#btnCopySample").addEventListener("click", () => QT.copy(SAMPLE));
QT.$("#btnFillSample").addEventListener("click", () => { const b = QT.$("#pasteBox"); b.innerHTML = ""; SAMPLE.split("\n").forEach((l) => { const x = document.createElement("div"); if (l) x.textContent = l; else x.appendChild(document.createElement("br")); b.appendChild(x); }); });
QT.$$("[data-imp]").forEach((t) => t.addEventListener("click", () => { QT.$$("[data-imp]").forEach((o) => o.setAttribute("aria-selected", o === t ? "true" : "false")); QT.$$("[data-pane]").forEach((p) => (p.hidden = p.dataset.pane !== t.dataset.imp)); }));
QT.$("#btnClearPaste").addEventListener("click", () => { QT.$("#pasteBox").innerHTML = ""; hideImp(); });
function sachDan(html) { const doc = new DOMParser().parseFromString(html, "text/html"); doc.querySelectorAll("script,style,iframe,object,embed,link,meta").forEach((x) => x.remove());
  doc.querySelectorAll("*").forEach((x) => [...x.attributes].forEach((a) => { if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) x.removeAttribute(a.name); })); return doc.body.innerHTML; }
QT.$("#pasteBox").addEventListener("paste", async (e) => { const html = e.clipboardData?.getData("text/html"); if (!html || !/msEquation|<m:oMath|data-latex/i.test(html)) return; // dán thường thì để trình duyệt xử lý
  e.preventDefault(); let h = html; try { const m = await QT.taiSoanThao(); h = m.wordHtmlDoiCongThuc(html, "text"); } catch {}
  QT.$("#pasteBox").focus(); document.execCommand("insertHTML", false, sachDan(h)); QT.toast("Đã giữ công thức Word dưới dạng $...$"); });
QT.$("#btnParsePaste").addEventListener("click", () => { const html = QT.$("#pasteBox").innerHTML; if (!QT.$("#pasteBox").textContent.trim()) return QT.msg(QT.$("#impMsg"), "Ô dán đang trống.");
  const imgs = []; showImp(QT.D.parseText(QT.D.htmlToText(html, imgs), { mucDoMacDinh: "biet", imgs })); });
function loadScript(src) { return new Promise((ok, no) => { if ([...document.scripts].some((s) => s.src === src)) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Không tải được thư viện đọc file. Thầy kiểm tra mạng rồi thử lại.")); document.head.appendChild(s); }); }
const XLSX_URL = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js", MAMMOTH_URL = "https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js", JSZIP_URL = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js";
QT.$("#fileWord").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; QT.msg(QT.$("#impMsg"), "Đang đọc file Word...", true);
  try { if (!/\.docx$/i.test(f.name)) throw new Error("Trang chỉ đọc được file .docx. Thầy mở file bằng Word rồi lưu thành .docx.");
    let buf = await f.arrayBuffer(), soCT = 0;
    try { const m = await QT.taiSoanThao(); const r = await m.docxDoiCongThuc(buf); buf = r.buf; soCT = r.so || 0; } catch {}
    try { await loadScript(JSZIP_URL); const r2 = await QT.D.docxDanhDau(buf, window.JSZip); buf = r2.buf; } catch {}
    await loadScript(MAMMOTH_URL); const r = await window.mammoth.convertToHtml({ arrayBuffer: buf }, { styleMap: ["u => u", "highlight => mark"] });
    QT.msg(QT.$("#impMsg"), soCT ? "Đã chuyển " + soCT + " công thức Word." : "", true); const imgs = []; showImp(QT.D.parseText(QT.D.htmlToText(r.value, imgs), { mucDoMacDinh: "biet", imgs })); } catch (err) { QT.msg(QT.$("#impMsg"), QT.viErr(err)); }
  e.target.value = ""; });
QT.$("#fileExcel").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; QT.msg(QT.$("#impMsg"), "Đang đọc file...", true);
  try { await loadScript(XLSX_URL); const X = window.XLSX;
    const wb = /\.csv$/i.test(f.name) ? X.read(await f.text(), { type: "string" }) : X.read(await f.arrayBuffer(), { type: "array" });
    const rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" });
    QT.msg(QT.$("#impMsg"), ""); showImp(QT.D.parseRows(rows, { mucDoMacDinh: "biet" })); } catch (err) { QT.msg(QT.$("#impMsg"), QT.viErr(err)); }
  e.target.value = ""; });
const TPL = [["STT", "Phần", "Loại", "Mức độ", "Chủ đề", "Câu hỏi", "A", "B", "C", "D", "Đáp án", "Điểm", "Hình (link, nếu có)"],
  [1, 1, "TN", "NB", "Mạng máy tính", "Thiết bị nào dùng để kết nối các mạng máy tính với nhau?", "Bộ định tuyến (Router)", "Bàn phím", "Máy in", "Loa", "A", "", ""],
  [2, 1, "TN", "TH", "Mạng máy tính", "Giao thức nào dùng để truyền trang web?", "FTP", "SMTP", "HTTP", "POP3", "C", "", ""],
  [1, 2, "ĐS", "TH", "Lập trình Python", "Cho đoạn lệnh: s = 0; for i in range(1, 5): s = s + i", "Vòng lặp chạy 4 lần.", "Sau vòng lặp s bằng 15.", "Biến i nhận giá trị cuối là 4.", "Đổi range(1, 5) thành range(5) thì s không đổi.", "ĐSĐĐ", "", ""],
  [1, 3, "TLN", "VD", "Hệ đếm", "Số nhị phân 1011 bằng bao nhiêu ở hệ thập phân?", "", "", "", "", "11", "", ""],
  [1, 4, "TL", "VDC", "Lập trình Python", "Viết chương trình nhập n và in tổng các số chẵn từ 1 đến n.", "", "", "", "", "Nhập n đúng 0,5đ; vòng lặp đúng 1,5đ; in kết quả 1đ", 3, ""]];
QT.$("#btnTplXlsx").addEventListener("click", async () => { try { await loadScript(XLSX_URL); const X = window.XLSX, wb = X.utils.book_new(); const ws = X.utils.aoa_to_sheet(TPL);
  ws["!cols"] = [{ wch: 5 }, { wch: 6 }, { wch: 6 }, { wch: 8 }, { wch: 18 }, { wch: 50 }, { wch: 22 }, { wch: 22 }, { wch: 22 }, { wch: 22 }, { wch: 12 }, { wch: 7 }, { wch: 26 }];
  X.utils.book_append_sheet(wb, ws, "De thi");
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Hướng dẫn"], ["Mỗi dòng một câu hỏi, giữ nguyên dòng tiêu đề."], ["Phần: số thứ tự phần (1, 2, 3...). Loại: TN (nhiều lựa chọn), ĐS (đúng sai), TLN (trả lời ngắn), TL (tự luận)."], ["Mức độ: NB, TH, VD hoặc VDC. Chủ đề: tên bài/chủ đề để rút đề theo ma trận."], ["TN: đáp án ghi A, B, C hoặc D. ĐS: 4 ý ở cột A–D, đáp án ghi 4 chữ Đ/S, ví dụ ĐSĐĐ."], ["TLN: đáp án ở cột Đáp án, nhiều đáp án chấp nhận cách nhau dấu chấm phẩy. TL: cột Đáp án ghi hướng dẫn chấm."], ["Công thức toán viết trong dấu $...$, ví dụ $x^2+1$."], ["Điểm: để trống thì chia đều điểm của phần cho các câu."], ["Hình: để trống, hoặc dán link https của hình; nhiều hình cách nhau dấu chấm phẩy."]]), "Huong dan");
  X.writeFile(wb, "mau-de-thi-theo-phan.xlsx"); } catch (e) { QT.msg(QT.$("#impMsg"), QT.viErr(e)); } });
QT.$("#btnTplCsv").addEventListener("click", () => { const csv = "﻿" + TPL.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
  const a = QT.el("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "mau-de-thi-theo-phan.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
function phanNhap(r) { // cấu trúc đọc được từ file
  const ph = r.phan && r.phan.length ? r.phan : [{ ten: "", loai: (r.cau[0] && r.cau[0].loai) || "tn", diem: null }];
  return ph.map((p, i) => { const L = r.cau.filter((q) => (q.phan || 1) === i + 1); let d = p.diem;
    if (d == null || isNaN(d)) { const fixed = L.filter((q) => q.diem != null).reduce((s, q) => s + Number(q.diem), 0), rest = L.filter((q) => q.diem == null).length; d = QT.r4(fixed + rest * QT.DIEM_MD[p.loai]); }
    const f = L.filter((q) => q.diem != null), rest = L.length - f.length, dc = rest ? QT.r4(Math.max(Number(d) - f.reduce((s, q) => s + Number(q.diem), 0), 0) / rest) : QT.DIEM_MD[p.loai];
    return { ten: p.ten || "", loai: p.loai, diem: Number(d), so_cau: L.length || null, diem_cau: dc, ...(p.loai === "ds" ? { thang_ds: QT.THANG_DS.slice() } : {}) }; }); }
function showImp(r) {
  QT.impData = r; QT.$("#impPrev").hidden = false;
  const ok = r.cau.filter((q) => !q.loi.length).length, nh = r.cau.reduce((a, q) => a + (q.hinh?.length || 0), 0), ph = phanNhap(r);
  const theoPhan = ph.map((p, i) => QT.LA[i] + ". " + QT.LOAI_NGAN[p.loai] + " " + r.cau.filter((q) => (q.phan || 1) === i + 1).length + " câu, " + QT.num(p.diem) + "đ").join(" · ");
  QT.$("#impSum").textContent = r.cau.length ? "Đọc được " + r.cau.length + " câu" + (nh ? ", " + nh + " hình" : "") + " (" + theoPhan + ")" + (r.loi.length ? ", trong đó " + (r.cau.length - ok) + " câu cần sửa (sẽ hiện viền đỏ)." : ", đủ nội dung và đáp án.") : "Không tìm thấy câu nào. Mỗi câu cần bắt đầu bằng “Câu 1:” hoặc “Câu 1 (NB):”.";
  const ul = QT.$("#impErr"); ul.innerHTML = ""; r.loi.slice(0, 30).forEach((t) => ul.appendChild(QT.el("li", "", t))); if (r.loi.length > 30) ul.appendChild(QT.el("li", "", "... và " + (r.loi.length - 30) + " lỗi khác"));
  QT.$("#btnImpAdd").disabled = QT.$("#btnImpReplace").disabled = !r.cau.length;
}
function hideImp() { QT.impData = null; QT.$("#impPrev").hidden = true; }
QT.$("#btnImpCancel").addEventListener("click", hideImp);
async function useImp(replace) { if (!QT.impData) return; const data = QT.impData, bad = [], ph = phanNhap(data);
  const nh = data.cau.reduce((a, q) => a + (q.hinh?.length || 0), 0); if (nh) QT.msg(QT.$("#impMsg"), "Đang nén " + nh + " hình...", true);
  QT.$("#btnImpAdd").disabled = QT.$("#btnImpReplace").disabled = true;
  let map; // phần trong file -> phần trong đề
  if (replace) { QT.ct = ph; map = ph.map((_, i) => i + 1); }
  else map = ph.map((p) => { let k = QT.ct.findIndex((x) => x.loai === p.loai); if (k < 0) { QT.ct.push(p); k = QT.ct.length - 1; } return k + 1; });
  const add = [];
  for (const q of data.cau) { const pp = map[(q.phan || 1) - 1] || 1;
    add.push({ id: null, phan: pp, muc_do: q.muc_do, chu_de: q.chu_de || "", noi_dung: q.noi_dung, A: q.A || "", B: q.B || "", C: q.C || "", D: q.D || "", dap_an: q.dap_an, diem: q.diem, loi: q.loi, hinh: await QT.hinhTuNguon(q.hinh, bad, "Phần " + QT.LA[pp - 1] + " câu " + q.so) }); }
  QT.qs = replace ? add : QT.qs.concat(add); QT.dirty = true; hideImp(); const nOk = add.reduce((a, q) => a + q.hinh.length, 0);
  QT.msg(QT.$("#impMsg"), "Đã đưa " + add.length + " câu" + (nOk ? " và " + nOk + " hình" : "") + " vào đề, tổng " + QT.num(QT.tongDiem()) + " điểm. Thầy xem lại điểm từng phần ở mục 3 rồi bấm Lưu đề.", true); renderParts(); renderQs(); QT.$("#qEditor").scrollIntoView({ behavior: "smooth" });
  if (bad.length) QT.dialog("Có hình chưa đưa vào được", bad.join("\n"), [{ t: "Đã hiểu", v: 1 }]); }
QT.$("#btnImpAdd").addEventListener("click", () => useImp(false));
QT.$("#btnImpReplace").addEventListener("click", async () => { if (QT.qs.length && !(await QT.dialog("Thay toàn bộ câu hỏi?", "Đề đang có " + QT.qs.length + " câu. Các câu này và cấu trúc đề sẽ được thay bằng " + QT.impData.cau.length + " câu mới khi thầy bấm Lưu đề.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thay", v: 1, cls: "orange" }]))) return; useImp(true); });

/* ---------- rút đề từ ngân hàng / đưa câu vào ngân hàng ---------- */
function nhToQ(c, phan) { return { id: null, phan, muc_do: c.muc_do, chu_de: c.chu_de || "", noi_dung: c.noi_dung || "", A: c.pa_a || "", B: c.pa_b || "", C: c.pa_c || "", D: c.pa_d || "", dap_an: c.dap_an, diem: null, hinh: (c.hinh || []).map((url) => ({ url })), nh: c.id }; }
function tronMang(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* ---------- lấy câu từ ngân hàng: bốc ngẫu nhiên hoặc tự chọn, tránh câu đã dùng ở các đề gần đây ---------- */
const NHK = { kho: [], dung: new Map(), gan: new Set(), tranh: +(localStorage.getItem("hctp_tranh") || 2), mon: "" };
const ngayVN = (s) => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "2-digit" }); };
async function taiNHK() {
  const mon = QT.$("#fMon").value, khoi = QT.$("#fKhoi").value;
  const [a, b, c] = await Promise.all([QT.sb.from("ngan_hang").select("*").limit(5000), QT.sb.rpc("lich_su_ngan_hang"), QT.sb.from("de_thi").select("id, tieu_de, mon, mo_tu, created_at").eq("mon", mon).limit(2000)]);
  if (a.error) throw a.error;
  NHK.mon = mon; NHK.kho = (a.data || []).filter((x) => x.mon === mon && (khoi === "chung" || x.khoi === khoi || x.khoi === "chung"));
  NHK.dung = new Map(); (b.data || []).forEach((r) => { if (r.de_id === QT.cur?.id) return; if (!NHK.dung.has(r.nh_id)) NHK.dung.set(r.nh_id, []); NHK.dung.get(r.nh_id).push(r); });
  NHK.de = (c.data || []).filter((d) => d.id !== QT.cur?.id).sort((x, y) => new Date(y.mo_tu || y.created_at) - new Date(x.mo_tu || x.created_at));
  tinhGan();
}
function tinhGan() { const ids = new Set(NHK.de.slice(0, Math.max(0, NHK.tranh)).map((d) => d.id)); NHK.gan = new Set(); NHK.dung.forEach((ds, id) => { if (ds.some((r) => ids.has(r.de_id))) NHK.gan.add(id); }); }
const textCau = (s) => QT.HT.vanBan(s || "").trim();
function trongDe() { return { nh: new Set(QT.qs.map((q) => q.nh).filter(Boolean)), tx: new Set(QT.qs.map((q) => textCau(q.noi_dung))) }; }
const daTrongDe = (c, td) => td.nh.has(c.id) || td.tx.has(textCau(c.noi_dung));
const dungLan = (c) => { const ds = NHK.dung.get(c.id) || []; return ds.length ? "Đã dùng " + ds.length + " đề, gần nhất: " + ds[0].tieu_de + " (" + ngayVN(ds[0].ngay) + ")" : "Chưa dùng"; };

async function layTuNganHang(pre) {
  try { await taiNHK(); } catch (e) { return QT.toast(QT.viErr(e)); }
  const mon = QT.$("#fMon").value, khoi = QT.$("#fKhoi").value, kho = NHK.kho;
  if (!kho.length) return QT.dialog("Ngân hàng chưa có câu phù hợp", "Ngân hàng chưa có câu môn " + QT.MON[mon] + (khoi !== "chung" ? " lớp " + khoi : "") + ". Thầy thêm câu ở mục Ngân hàng câu hỏi, hoặc bấm “Đưa vào ngân hàng” ở một đề đã soạn.", [{ t: "Đã hiểu", v: 1 }]);
  const td = trongDe(), chuDe = [...new Set(kho.map((c) => c.chu_de || ""))].filter(Boolean).sort((a, b) => a.localeCompare(b, "vi"));
  const box = QT.el("div"); let che = "boc";
  const tabs = QT.el("div", "row"); const tB = QT.btn("🎲 Bốc ngẫu nhiên", "btn sm"), tT = QT.btn("✋ Tự chọn từng câu", "btn alt sm"); tabs.append(tB, tT);
  const trR = QT.el("label", "hint"); trR.style.display = "block"; trR.style.margin = "8px 0";
  const tr = QT.el("input", "inp"); tr.type = "number"; tr.min = "0"; tr.max = "50"; tr.value = NHK.tranh; tr.style.cssText = "width:64px;display:inline-block;padding:4px 6px;margin:0 4px"; tr.setAttribute("aria-label", "Số đề gần nhất cần tránh");
  trR.append("Tránh câu đã dùng ở", tr, "đề " + QT.MON[mon] + " gần nhất (0 là không tránh). ");
  const trInfo = QT.el("span"); trR.appendChild(trInfo);
  box.append(tabs, trR);
  const pB = QT.el("div"), pT = QT.el("div"); pT.hidden = true; box.append(pB, pT);
  const sumEl = QT.el("p", "hint"); sumEl.style.marginTop = "8px"; box.appendChild(sumEl);
  const loaiP = (phan) => QT.ct[phan - 1]?.loai;
  const hopLe = (c, d) => c.loai === loaiP(d.phan) && (!d.chu_de || (c.chu_de || "") === d.chu_de) && (!d.muc || c.muc_do === d.muc) && !daTrongDe(c, td);

  /* bốc ngẫu nhiên theo ma trận */
  pB.appendChild(QT.el("p", "hint", "Mỗi dòng: lấy ngẫu nhiên bao nhiêu câu, chủ đề và mức độ nào, đưa vào phần nào. Máy ưu tiên câu chưa dùng ở các đề gần đây; câu đã có trong đề không bị lấy lại. Bốc xong thầy vẫn bấm 🔄 ở từng câu để đổi câu khác."));
  const head = QT.el("div", "mt-row mini"); ["Đưa vào phần", "Chủ đề", "Mức độ", "Số câu", "Kho", ""].forEach((t) => head.appendChild(QT.el("span", "", t))); pB.appendChild(head);
  const rows = QT.el("div"); pB.appendChild(rows); const dong = [];
  const conLai = (d) => kho.filter((c) => hopLe(c, d) && !NHK.gan.has(c.id));
  const tatCa = (d) => kho.filter((c) => hopLe(c, d));
  function themDong(d) { d = d || { phan: 1, chu_de: pre?.chu_de || "", muc: "", n: 1 }; dong.push(d); const r = QT.el("div", "mt-row");
    const ps = QT.el("select", "inp"); QT.ct.forEach((p, i) => ps.appendChild(new Option("Phần " + QT.LA[i] + " · " + QT.LOAI_NGAN[p.loai], i + 1))); ps.value = d.phan;
    const cs = QT.el("select", "inp"); cs.appendChild(new Option("Mọi chủ đề", "")); chuDe.forEach((c) => cs.appendChild(new Option(c, c))); cs.value = d.chu_de;
    const ms = QT.el("select", "inp"); ms.appendChild(new Option("Mọi mức độ", "")); Object.entries(QT.MUC).forEach(([k, v]) => ms.appendChild(new Option(v, k))); ms.value = d.muc;
    const ni = QT.el("input", "inp"); ni.type = "number"; ni.min = "1"; ni.max = "200"; ni.value = d.n; const co = QT.el("span", "mini");
    d.cap = () => { d.phan = +ps.value; d.chu_de = cs.value; d.muc = ms.value; d.n = Math.max(0, parseInt(ni.value, 10) || 0); const k = conLai(d).length, t = tatCa(d).length;
      co.textContent = k + " mới" + (t > k ? " / " + t : ""); co.title = k + " câu chưa dùng gần đây, " + t + " câu tất cả"; co.style.color = t < d.n ? "var(--bad)" : k < d.n ? "var(--warn, #b45309)" : ""; tong(); };
    [ps, cs, ms].forEach((x) => x.addEventListener("change", d.cap)); ni.addEventListener("input", d.cap);
    ps.setAttribute("aria-label", "Đưa vào phần"); cs.setAttribute("aria-label", "Chủ đề"); ms.setAttribute("aria-label", "Mức độ"); ni.setAttribute("aria-label", "Số câu");
    r.append(ps, cs, ms, ni, co, QT.btn("✕", "iconbtn", () => { dong.splice(dong.indexOf(d), 1); r.remove(); tong(); }, "Bỏ dòng này")); rows.appendChild(r); d.cap(); }
  pB.appendChild(QT.btn("+ Thêm dòng ma trận", "btn alt sm", () => themDong({ ...(dong[dong.length - 1] || {}), cap: null, n: 1 })));

  /* tự chọn */
  const loc = QT.el("div", "row"); loc.style.margin = "6px 0";
  const tp = QT.el("select", "inp"); QT.ct.forEach((p, i) => tp.appendChild(new Option("Đưa vào phần " + QT.LA[i] + " · " + QT.LOAI_NGAN[p.loai], i + 1))); tp.setAttribute("aria-label", "Đưa vào phần");
  const tc = QT.el("select", "inp"); tc.appendChild(new Option("Mọi chủ đề", "")); chuDe.forEach((c) => tc.appendChild(new Option(c, c))); tc.value = pre?.chu_de || ""; tc.setAttribute("aria-label", "Chủ đề");
  const tm = QT.el("select", "inp"); tm.appendChild(new Option("Mọi mức độ", "")); Object.entries(QT.MUC).forEach(([k, v]) => tm.appendChild(new Option(v, k))); tm.setAttribute("aria-label", "Mức độ");
  const tk = QT.el("input", "inp"); tk.type = "search"; tk.placeholder = "Tìm nội dung..."; tk.setAttribute("aria-label", "Tìm câu");
  const an = QT.el("label", "mini"); const anC = QT.el("input"); anC.type = "checkbox"; an.append(anC, " Ẩn câu đã dùng gần đây");
  [tp, tc, tm, tk].forEach((x) => { x.style.width = "auto"; }); loc.append(tp, tc, tm, tk, an); pT.appendChild(loc);
  const ds = QT.el("div", "nh-chon"); pT.appendChild(ds); const chon = new Map(); // id -> phan
  function veT() { ds.innerHTML = ""; const d = { phan: +tp.value, chu_de: tc.value, muc: tm.value }, kw = QT.D.boDau(tk.value);
    const list = kho.filter((c) => (chon.has(c.id) || hopLe(c, d)) && (!kw || QT.D.boDau(textCau(c.noi_dung)).includes(kw)) && !(anC.checked && NHK.gan.has(c.id) && !chon.has(c.id)));
    if (!list.length) { ds.appendChild(QT.el("p", "hint", "Không có câu nào khớp. Thầy đổi phần, chủ đề hoặc mức độ.")); }
    list.slice(0, 300).forEach((c) => { const r = QT.el("label", "nh-cau" + (NHK.gan.has(c.id) ? " gan" : "")); const cb = QT.el("input"); cb.type = "checkbox"; cb.checked = chon.has(c.id);
      cb.addEventListener("change", () => { if (cb.checked) chon.set(c.id, +tp.value); else chon.delete(c.id); tong(); });
      const nd = QT.el("div"); const v = QT.el("div", "nd"); QT.HT.vao(v, c.noi_dung); nd.appendChild(v);
      nd.appendChild(QT.el("span", "mini", [QT.MUC_NGAN[c.muc_do], c.chu_de, chon.has(c.id) ? "→ phần " + QT.LA[chon.get(c.id) - 1] : ""].filter(Boolean).join(" · ") + " · " + dungLan(c)));
      r.append(cb, nd); ds.appendChild(r); });
    if (list.length > 300) ds.appendChild(QT.el("p", "hint", "Đang hiện 300/" + list.length + " câu, thầy lọc thêm để thấy câu khác.")); tong(); }
  [tp, tc, tm].forEach((x) => x.addEventListener("change", veT)); tk.addEventListener("input", veT); anC.addEventListener("change", veT);

  function tong() { const ganN = NHK.de.slice(0, NHK.tranh).length; trInfo.textContent = NHK.tranh > 0 ? "(" + ganN + " đề, " + NHK.gan.size + " câu cần tránh)" : "";
    sumEl.textContent = che === "boc" ? "Sẽ bốc " + dong.reduce((s, d) => s + Math.min(d.n, tatCa(d).length), 0) + " câu." : "Đã chọn " + chon.size + " câu."; }
  tr.addEventListener("input", () => { NHK.tranh = Math.max(0, parseInt(tr.value, 10) || 0); localStorage.setItem("hctp_tranh", NHK.tranh); tinhGan(); dong.forEach((d) => d.cap()); if (!pT.hidden) veT(); tong(); });
  const doiTab = (t) => { che = t; pB.hidden = t !== "boc"; pT.hidden = t === "boc"; tB.className = t === "boc" ? "btn sm" : "btn alt sm"; tT.className = t === "boc" ? "btn alt sm" : "btn sm"; if (t !== "boc") veT(); tong(); };
  tB.addEventListener("click", () => doiTab("boc")); tT.addEventListener("click", () => doiTab("tay"));
  themDong(); if (pre?.che === "tay") doiTab("tay");
  const ok = await QT.dialog("Lấy câu hỏi từ ngân hàng", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đưa vào đề", v: 1 }], true); if (!ok) return;
  let n = 0, cu = 0; const thieu = [];
  if (che === "tay") { kho.filter((c) => chon.has(c.id)).forEach((c) => { QT.qs.push(nhToQ(c, chon.get(c.id))); n++; if (NHK.gan.has(c.id)) cu++; }); }
  else { const lay = new Set();
    dong.forEach((d) => { let pick = tronMang(conLai(d).filter((c) => !lay.has(c.id))).slice(0, d.n);
      if (pick.length < d.n) { const them = tronMang(tatCa(d).filter((c) => !lay.has(c.id) && !pick.includes(c))).slice(0, d.n - pick.length); cu += them.length; pick = pick.concat(them); }
      if (pick.length < d.n) thieu.push("Phần " + QT.LA[d.phan - 1] + (d.chu_de ? " · " + d.chu_de : "") + (d.muc ? " · " + QT.MUC[d.muc] : "") + ": thiếu " + (d.n - pick.length) + " câu");
      pick.forEach((c) => { lay.add(c.id); QT.qs.push(nhToQ(c, d.phan)); n++; }); }); }
  QT.dirty = true; renderParts(); renderQs();
  const ghi = [];
  if (cu) ghi.push(cu + " câu đã dùng ở " + NHK.tranh + " đề gần nhất phải lấy lại vì không đủ câu mới. Thầy bấm 🔄 ở câu đó nếu muốn đổi.");
  if (thieu.length) ghi.push("Ngân hàng không đủ câu:\n" + thieu.join("\n"));
  if (ghi.length) QT.dialog("Đã đưa " + n + " câu vào đề", ghi.join("\n\n") + "\n\nThầy xem lại rồi bấm Lưu đề.", [{ t: "Đã hiểu", v: 1 }]);
  else QT.toast("Đã đưa " + n + " câu vào đề. Thầy xem lại rồi bấm Lưu đề.");
}
QT.$("#btnFromBank").addEventListener("click", () => layTuNganHang());
window.layTuNganHang = layTuNganHang;

async function doiCauNH(q) {
  try { if (NHK.mon !== QT.$("#fMon").value || !NHK.kho.length) await taiNHK(); } catch (e) { return QT.toast(QT.viErr(e)); }
  const td = trongDe(), goc = NHK.kho.find((c) => c.id === q.nh), lo = QT.loaiOf(q);
  const cd = goc ? goc.chu_de || "" : q.chu_de || "", muc = goc ? goc.muc_do : q.muc_do;
  const cung = NHK.kho.filter((c) => c.loai === lo && (c.chu_de || "") === cd && c.muc_do === muc && !daTrongDe(c, td));
  let ung = cung.filter((c) => !NHK.gan.has(c.id)), cuNote = "";
  if (!ung.length && cung.length) { ung = cung; cuNote = " (câu này đã dùng ở đề gần đây vì chủ đề hết câu mới)"; }
  if (!ung.length) return QT.dialog("Không còn câu để đổi", "Ngân hàng không còn câu nào khác cùng chủ đề “" + (cd || "chưa có chủ đề") + "”, mức " + (QT.MUC[muc] || "") + " và loại " + QT.LOAI_NGAN[lo] + ".", [{ t: "Đã hiểu", v: 1 }]);
  const c = tronMang(ung)[0], m = nhToQ(c, q.phan);
  Object.assign(q, { muc_do: m.muc_do, chu_de: m.chu_de, noi_dung: m.noi_dung, A: m.A, B: m.B, C: m.C, D: m.D, dap_an: m.dap_an, hinh: m.hinh, nh: m.nh });
  QT.dirty = true; renderQs(); QT.toast("Đã đổi sang câu khác cùng chủ đề và mức độ" + cuNote);
}
QT.$("#btnToBank").addEventListener("click", async () => {
  if (!QT.qs.length) return QT.toast("Đề chưa có câu nào");
  if (QT.qs.some((q) => (q.hinh || []).some((h) => h.blob))) return QT.toast("Thầy bấm Lưu đề trước để tải hình lên, rồi mới đưa vào ngân hàng");
  const { data, error } = await QT.sb.from("ngan_hang").select("noi_dung, loai"); if (error) return QT.toast(QT.viErr(error));
  const co = new Set((data || []).map((c) => c.loai + "|" + QT.HT.vanBan(c.noi_dung).trim()));
  const moi = QT.qs.filter((q) => kiemCau(q, QT.loaiOf(q)).length === 0 && !co.has(QT.loaiOf(q) + "|" + QT.HT.vanBan(q.noi_dung).trim()));
  if (!moi.length) return QT.toast("Các câu đầy đủ của đề đã có trong ngân hàng");
  const ok = await QT.dialog("Đưa câu vào ngân hàng?", "Thêm " + moi.length + " câu (bỏ qua câu đã có hoặc còn thiếu) vào ngân hàng môn " + QT.MON[QT.$("#fMon").value] + ", lớp " + QT.$("#fKhoi").value + ". Chủ đề và mức độ đi theo câu.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thêm", v: 1 }]);
  if (!ok) return;
  const rows = moi.map((q) => { const lo = QT.loaiOf(q), cop = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
    return { mon: QT.$("#fMon").value, khoi: QT.$("#fKhoi").value, chu_de: (q.chu_de || "").trim() || null, loai: lo, muc_do: q.muc_do || "biet", noi_dung: q.noi_dung, pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null, dap_an: q.dap_an ?? null, hinh: u.length ? u : null }; });
  const { error: e2 } = await QT.sb.from("ngan_hang").insert(rows); QT.toast(e2 ? QT.viErr(e2) : "Đã thêm " + rows.length + " câu vào ngân hàng");
});
