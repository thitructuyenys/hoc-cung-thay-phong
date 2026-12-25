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

/* ĐỢT I-QT: lời giải chi tiết + xem điểm. Cột mới chỉ gửi khi máy chủ đã có (đã chạy mig25). */
QT.coI = () => (QT.des || []).some((x) => x && "xem_diem" in x) || !!(QT.cur && "xem_diem" in QT.cur);
const escLG = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function ghepLG(lg, urls) { if (!urls.length) return lg; const t = String(lg || "").trim(), anh = urls.map((u) => '<p><img src="' + u + '" alt="Hình lời giải"></p>').join("");
  if (/^\s*</.test(t)) return t + anh; return (t ? "<p>" + t.split("\n").map(escLG).join("<br>") + "</p>" : "") + anh; }
QT.ghepLG = ghepLG;
function oLoiGiai(q, label) { const d = QT.el("details", "lg-sua"); const coLG = () => !QT.HT.rong(q.loi_giai) || (q.lg_hinh || []).length; d.open = !!coLG();
  const sm = QT.el("summary", "", "💡 Lời giải chi tiết"); const ghi = QT.el("span", "hint", coLG() ? "" : " (chưa có, bấm để viết)"); sm.appendChild(ghi); d.appendChild(sm);
  d.appendChild(QT.rtf(() => q.loi_giai || "", (v) => { q.loi_giai = v; ghi.textContent = ""; }, { big: true, ph: "Các bước giải, giải thích vì sao chọn đáp án. Học sinh xem sau khi nộp (đề luyện tập xem ngay, đề thi khi thầy cô cho xem đáp án).", label: "Lời giải " + label, onInput: () => { QT.dirty = true; } }));
  if ((q.lg_hinh || []).length) d.appendChild(QT.el("p", "mini", "Có " + q.lg_hinh.length + " hình của lời giải trong file, sẽ tải lên khi bấm Lưu đề."));
  return d; }
/* đợt L: chia giờ 2 phần (trắc nghiệm, tự luận) cho đề có cả tự luận; tổng thời gian = 2 phần cộng lại */
function coHaiLoai() { const ls = (QT.ct || []).map((x) => x.loai); return ls.includes("tl") && ls.some((l) => l !== "tl"); }
function capNhatHaiPhan() { const w = QT.$("#wHaiPhan"); if (!w) return; const lt = QT.$("#fCheDo").value === "luyen_tap", co = coHaiLoai() && !lt; w.hidden = !co;
  const a = parseInt(QT.$("#fPhutTN").value, 10), b = parseInt(QT.$("#fPhutTL").value, 10), du = co && a > 0 && b > 0, f = QT.$("#fPhut");
  f.readOnly = du; f.title = du ? "Tổng 2 phần: sửa ở ô Trắc nghiệm và Tự luận" : ""; if (du) f.value = a + b;
  const c = QT.$("#wCamera"); if (c) { c.hidden = lt; } }
["#fPhutTN", "#fPhutTL"].forEach((s) => QT.$(s)?.addEventListener("input", () => { QT.dirty = true; capNhatHaiPhan(); capNhatCachThi(); }));
QT.$("#fCamera")?.addEventListener("change", () => { QT.dirty = true; capNhatCachThi(); });
QT.$("#fCheDo").addEventListener("change", capNhatHaiPhan);
function capNhatNopTn() { const tn = QT.$("#fNopTn"), g = QT.$("#fNopTnGhi"); if (!tn) return; const toan = QT.$("#fMon").value === "toan";
  if (toan) { if (!tn.disabled) tn.dataset.truoc = tn.checked ? "1" : ""; tn.checked = false; tn.disabled = true; } else if (tn.disabled) { tn.disabled = false; tn.checked = tn.dataset.truoc !== ""; }
  if (g) g.hidden = !toan; }
QT.$("#fMon").addEventListener("change", capNhatNopTn);
function tuDong(c) { return { id: c.id, phan: c.phan || 1, muc_do: c.muc_do, chu_de: c.chu_de || "", noi_dung: c.noi_dung || "", loi_giai: c.loi_giai || "", A: c.pa_a ?? c.A ?? "", B: c.pa_b ?? c.B ?? "", C: c.pa_c ?? c.C ?? "", D: c.pa_d ?? c.D ?? "", dap_an: c.dap_an, diem: c.diem, hinh: (c.hinh || []).map((url) => ({ url })), nh: c.nh_id || null }; }
let hinhGoc = new Set(), chuDeDs = [];
/* đợt V (31g): giờ gợi ý theo giờ máy chủ (QT.bayGio ở core/qt-khung.js), máy thầy cô lệch giờ cũng không sai */
const gioHT = () => (typeof QT.bayGio === "function" ? QT.bayGio() : Date.now());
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
  QT.$("#fPhut").value = d.thoi_gian_phut; QT.$("#fMoTu").value = QT.cur ? QT.toLocalInput(d.mo_tu) : QT.toLocalInput(new Date(gioHT())); QT.$("#fDongLuc").value = QT.toLocalInput(d.dong_luc);
  ["#fMoTu", "#fDongLuc"].forEach((s) => delete QT.$(s).dataset.goiY);
  const roi = d.so_lan_roi_toi_da == null ? "" : String(d.so_lan_roi_toi_da);
  QT.$("#fRoi").value = roi; if (QT.$("#fXemDiem")) QT.$("#fXemDiem").checked = d.xem_diem !== false; QT.$("#fXemDA").checked = !!d.xem_dap_an; QT.$("#fCongKhai").checked = !!d.cong_khai;
  QT.$("#fCheDo").value = d.che_do || "thi"; QT.$("#fSoLan").value = d.so_lan_toi_da ?? ""; QT.$("#fTronCau").checked = !!d.tron_cau; QT.$("#fTronDA").checked = !!d.tron_dap_an;
  const md = String(d.so_ma_de || 0); if (![...QT.$("#fMaDe").options].some((o) => o.value === md)) QT.$("#fMaDe").appendChild(new Option(md + " mã đề", md)); QT.$("#fMaDe").value = md;
  QT.$("#fMaPhong").value = d.ma_phong || ""; QT.$("#fSauDong").checked = !!d.dap_an_sau_dong;
  if (QT.$("#fNopSau")) QT.$("#fNopSau").value = d.nop_sau_phut ?? ""; if (QT.$("#fTlRoi")) QT.$("#fTlRoi").checked = d.tl_roi_tab_khong_tinh !== false; if (QT.$("#fNopTn")) QT.$("#fNopTn").checked = d.nop_tn_truoc !== false;
  QT.$("#fSoDiemCot").value = SD_COT_DE.some(([k]) => k === (d.so_diem_cot || "")) ? d.so_diem_cot || "" : ""; QT.$("#fSoDiemHk").value = String(d.so_diem_hk || QT.hkHienTai());
  QT.$("#btnDelDe").hidden = !QT.cur; QT.$("#btnPreview").hidden = !QT.cur; if (QT.cur) QT.$("#btnPreview").href = "thi.html?de=" + QT.cur.id;
  if (QT.$("#fPhutTN")) { QT.$("#fPhutTN").value = d.phut_tn ?? ""; QT.$("#fPhutTL").value = d.phut_tl ?? ""; }
  if (QT.$("#fCamera")) QT.$("#fCamera").checked = QT.cur ? !!d.bat_camera : true; /* đề mới: mặc định bắt buộc camera (thầy Phong 23/12) */
  capNhatCachThi(); if (QT.$("#fNopTn")) QT.$("#fNopTn").disabled = false; capNhatNopTn(); renderParts(); renderQs(); taiChuDe(); capNhatHaiPhan();
  glMo(d);
}
// Ô ngày giờ trống: bấm vào là điền sẵn ngày giờ trên máy (Đóng đề = giờ mở + thời gian làm bài), thầy chỉ sửa số cần đổi
function ganGioGoiY() {
  const goiY = (s) => { const x = QT.$(s); if (x.value || x.dataset.goiY) return; x.dataset.goiY = "1";
    let t = new Date(gioHT()); t.setSeconds(0, 0);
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
  if (QT.$("#fMaPhong").value.trim()) bits.push("Học sinh phải nhập đúng mã phòng mới vào được bài (gõ mã ở trang thi hoặc khi mở đề).");
  if (!lt && QT.$("#fMoTu").value) bits.push("Có giờ mở đề: em nào vào trong giờ thi cũng nộp cùng một giờ (giờ mở đề cộng thời gian làm bài).");
  { const a = parseInt(QT.$("#fPhutTN")?.value || "", 10), b = parseInt(QT.$("#fPhutTL")?.value || "", 10); if (!lt && QT.$("#wHaiPhan") && !QT.$("#wHaiPhan").hidden && a > 0 && b > 0) bits.push("Chia 2 phần: trắc nghiệm " + a + " phút rồi tự luận " + b + " phút."); }
  if (!lt && QT.$("#fCamera")?.checked) bits.push("Bắt buộc bật camera khi thi.");
  const ns = parseInt(QT.$("#fNopSau")?.value || "", 10); if (ns > 0) bits.push("Học sinh được bấm Nộp bài sau " + ns + " phút kể từ lúc bắt đầu.");
  if ((sdc === "gk" || sdc === "ck") && QT.$("#fXemDA").checked) bits.push("Đề giữa kỳ, cuối kỳ: thầy nên bỏ tick “Cho học sinh xem đáp án” để các em không chép đề cho nhau; thi xong muốn cho xem thì bấm “⋯” > “Cho HS xem lại đề” ở Danh sách đề.");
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
QT.$("#fNopSau")?.addEventListener("input", capNhatCachThi);
QT.$("#fSoDiemCot")?.addEventListener("change", (e) => { const v = e.target.value;
  if ((v === "gk" || v === "ck") && QT.$("#fXemDA").checked) { QT.$("#fXemDA").checked = false; QT.dirty = true; capNhatCachThi();
    QT.toast("Đề giữa kỳ, cuối kỳ: em đã bỏ tick “Cho học sinh xem đáp án” để các em không chép đề cho nhau. Thầy tick lại nếu muốn."); } });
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
function renderParts() { try { capNhatHaiPhan(); } catch (e) {} renderParts0(); }
function renderParts0() {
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
  f.appendChild(oLoiGiai(q, label));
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

// Bấm “Lưu đề”: lưu xong báo rõ rồi về danh sách đề. Khi gọi từ hộp “Lưu rồi thoát” (o.ve === false) thì nơi gọi tự chuyển trang.
QT.$("#btnSave").addEventListener("click", () => saveDe());
async function saveDe(o) { const veDS = !(o && o.ve === false);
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
  const nsGo = (QT.$("#fNopSau")?.value || "").trim(), nsSo = parseInt(nsGo, 10);
  if (nsGo !== "" && (!Number.isFinite(nsSo) || nsSo < 1 || nsSo > 600)) { QT.msg(QT.$("#saveMsg"), "Số phút được nộp phải từ 1 đến 600, hoặc để trống."); QT.$("#fNopSau").focus(); return; }
  if (nsGo !== "" && nsSo >= phut) { QT.msg(QT.$("#saveMsg"), "Số phút được nộp (" + nsSo + ") phải nhỏ hơn thời gian làm bài (" + phut + " phút)."); QT.$("#fNopSau").focus(); return; }
  let pTN = null, pTL = null;
  if (QT.$("#wHaiPhan") && !QT.$("#wHaiPhan").hidden) { const a = (QT.$("#fPhutTN").value || "").trim(), b = (QT.$("#fPhutTL").value || "").trim();
    if ((a === "") !== (b === "")) { QT.msg(QT.$("#saveMsg"), "Thầy điền cả 2 ô giờ phần trắc nghiệm và tự luận, hoặc để trống cả 2."); (a === "" ? QT.$("#fPhutTN") : QT.$("#fPhutTL")).focus(); return; }
    if (a !== "") { pTN = parseInt(a, 10); pTL = parseInt(b, 10);
      if (!(pTN >= 1 && pTL >= 1 && pTN + pTL <= 180)) { QT.msg(QT.$("#saveMsg"), "Giờ mỗi phần ít nhất 1 phút, cộng lại không quá 180 phút."); QT.$("#fPhutTN").focus(); return; } } }
  const phut2 = pTN ? pTN + pTL : phut;
  const row = { tieu_de: tieu, mo_ta: QT.$("#fMoTa").value.trim() || null, mon: QT.$("#fMon").value, khoi: QT.$("#fKhoi").value, thoi_gian_phut: phut2, thang_diem: tong,
    mo_tu: mo, dong_luc: dong, so_lan_roi_toi_da: roi === "" ? null : parseInt(roi, 10), xem_dap_an: QT.$("#fXemDA").checked, cong_khai: QT.$("#fCongKhai").checked,
    cau_truc: QT.ct.map((p) => ({ ten: p.ten || "", loai: p.loai, diem: QT.r4(p.diem), so_cau: p.so_cau > 0 ? p.so_cau : null, diem_cau: QT.r4(p.diem_cau || 0), ...(p.loai === "ds" ? { thang_ds: (p.thang_ds || QT.THANG_DS).map(Number) } : {}) })),
    che_do: lt ? "luyen_tap" : "thi", so_lan_toi_da: sl && parseInt(sl, 10) > 0 ? (lt || parseInt(sl, 10) > 1 ? Math.min(100, parseInt(sl, 10)) : null) : null, tron_cau: QT.$("#fTronCau").checked, tron_dap_an: QT.$("#fTronDA").checked,
    so_ma_de: +QT.$("#fMaDe").value || 0, ma_phong: QT.$("#fMaPhong").value.trim() || null, dap_an_sau_dong: QT.$("#fXemDA").checked && QT.$("#fSauDong").checked,
    so_diem_cot: QT.$("#fSoDiemCot").value || null, so_diem_hk: QT.$("#fSoDiemCot").value ? +QT.$("#fSoDiemHk").value || null : null };
  // cột mới (đợt F): chỉ gửi khi máy chủ đã có cột, để trang vẫn lưu được nếu CSDL chưa cập nhật
  if ((QT.des || []).some((x) => x && "nop_sau_phut" in x) || (QT.cur && "nop_sau_phut" in QT.cur)) {
    row.nop_sau_phut = nsGo === "" ? null : nsSo; row.tl_roi_tab_khong_tinh = QT.$("#fTlRoi") ? QT.$("#fTlRoi").checked : true; }
  // cột mới (đợt H)
  if ((QT.des || []).some((x) => x && "nop_tn_truoc" in x) || (QT.cur && "nop_tn_truoc" in QT.cur)) row.nop_tn_truoc = QT.$("#fNopTn") && !QT.$("#fNopTn").checked ? false : null;
  if (QT.coI()) row.xem_diem = !QT.$("#fXemDiem") || QT.$("#fXemDiem").checked; /* ĐỢT I-QT2 */
  /* đợt L: chỉ gửi khi máy chủ đã có cột */
  if ((QT.des || []).some((x) => x && "phut_tn" in x) || (QT.cur && "phut_tn" in QT.cur)) { row.phut_tn = pTN; row.phut_tl = pTL; row.bat_camera = !lt && !!QT.$("#fCamera")?.checked; }
  if (glCoCot()) row.giao_lop = glLay();
  QT.$("#btnSave").disabled = true; QT.msg(QT.$("#saveMsg"), "Đang lưu...", true);
  try {
    let id = QT.cur?.id; const wasNewDe = !id;
    if (id) { const { error } = await QT.sb.from("de_thi").update(row).eq("id", id); if (error) throw error; }
    else { const { data, error } = await QT.sb.from("de_thi").insert(row).select().single(); if (error) throw error; id = data.id; }
    const { data: old, error: e0 } = await QT.sb.from("cau_hoi").select("id, thu_tu, phan, dap_an, diem").eq("de_id", id); if (e0) throw e0;
    const kyCu = kyChamDe(old, { cau_truc: QT.cur?.cau_truc ?? null, thang_diem: QT.cur?.thang_diem ?? null });
    const keep = new Set(QT.qs.filter((q) => q.id).map((q) => q.id)), del = old.map((o) => o.id).filter((x) => !keep.has(x));
    if (del.length) { const { error } = await QT.sb.from("cau_hoi").delete().in("id", del); if (error) throw error; }
    await QT.taiHinhLen(QT.qs, "de-" + id, QT.$("#saveMsg"));
    { const lgQ = QT.qs.filter((q) => (q.lg_hinh || []).length); if (lgQ.length) { await QT.taiHinhLen(lgQ.map((q) => ({ hinh: q.lg_hinh })), "de-" + id, QT.$("#saveMsg")); lgQ.forEach((q) => { q.loi_giai = ghepLG(q.loi_giai, q.lg_hinh.map((h) => h.url).filter(Boolean)); q.lg_hinh = []; }); } }
    QT.msg(QT.$("#saveMsg"), "Đang lưu câu hỏi...", true); const coI = QT.coI();
    const toRow = (q, i) => { const lo = QT.loaiOf(q), co = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
      return { de_id: id, thu_tu: i + 1, phan: q.phan, muc_do: q.muc_do || "biet", chu_de: (q.chu_de || "").trim() || null, noi_dung: String(q.noi_dung || "").trim(),
        pa_a: co ? String(q.A || "").trim() : null, pa_b: co ? String(q.B || "").trim() : null, pa_c: co ? String(q.C || "").trim() : null, pa_d: co ? String(q.D || "").trim() : null,
        dap_an: lo === "tl" ? (QT.HT.rong(q.dap_an) ? null : q.dap_an) : lo === "tln" ? String(q.dap_an).trim() : q.dap_an,
        diem: q.diem == null || q.diem === "" ? null : Number(q.diem), hinh: u.length ? u : null, nh_id: q.nh || null, ...(coI ? { loi_giai: QT.HT.rong(q.loi_giai) ? null : q.loi_giai } : {}) }; };
    for (const [q, i] of QT.qs.map((q, i) => [q, i]).filter(([q]) => q.id)) { const { error } = await QT.sb.from("cau_hoi").update(toRow(q, i)).eq("id", q.id); if (error) throw error; }
    const ins = QT.qs.map((q, i) => [q, i]).filter(([q]) => !q.id);
    if (ins.length) { const { data, error } = await QT.sb.from("cau_hoi").insert(ins.map(([q, i]) => toRow(q, i))).select("id, thu_tu"); if (error) throw error;
      data.forEach((r) => { QT.qs[r.thu_tu - 1].id = r.id; }); }
    QT.dirty = false; QT.msg(QT.$("#saveMsg"), "");
    let daChamLai = null;
    if (!wasNewDe && kyCu !== kyChamDe(QT.qs.map((q, i) => toRow(q, i)), row)) { /* đợt X: sửa đáp án/điểm thì tự chấm lại, bài đang làm nhận đáp án mới */
      QT.msg(QT.$("#saveMsg"), "Đang chấm lại theo đáp án mới...", true);
      try { const { data: n, error: ec } = await QT.sb.rpc("cham_lai", { p_de: id, p_giu_diem_sua: true }); if (!ec) { daChamLai = n || 0; if (QT.canChamLai) QT.canChamLai(id, false); } } catch (x) {}
      QT.msg(QT.$("#saveMsg"), ""); }
    try { window.dispatchEvent(new CustomEvent("hctp:da-luu-de", { detail: { id, mon: row.mon, khoi: row.khoi, ...("bat_camera" in row ? { cam: !!row.bat_camera } : {}) } })); } catch {}
    let baoLuu = "Đã lưu đề “" + tieu + "”: " + QT.qs.length + " câu, tổng " + QT.num(tong) + " điểm.";
    const nb = QT.cur?.bai_lam?.[0]?.count || 0; let chamLai = "";
    const conLai = QT.urlsCua(QT.qs); QT.donHinh([...hinhGoc].filter((u) => !conLai.has(u) && !nb)); hinhGoc = conLai; renderQs();
    const wasNew = !QT.cur?.id; QT.cur = { ...(QT.cur || {}), ...row, id }; delete QT.qCache[id];
    QT.$("#editEyebrow").textContent = "Sửa đề"; QT.$("#editTitle").textContent = tieu; QT.$("#btnDelDe").hidden = false; QT.$("#btnPreview").hidden = false; QT.$("#btnPreview").href = "thi.html?de=" + id;
    if (wasNew) history.replaceState(null, "", "#edit/" + id);
    if (daChamLai != null) chamLai = daChamLai ? " Em đã tự chấm lại " + daChamLai + " bài đã nộp theo đáp án mới (giữ điểm thầy sửa tay); em nào đang làm sẽ được chấm theo đáp án mới." : " Đáp án mới áp dụng ngay cho em nào đang làm.";
    else if (nb > 0 && !wasNewDe && kyCu !== kyChamDe(QT.qs.map((q, i) => toRow(q, i)), row)) { if (QT.canChamLai) QT.canChamLai(id, true); chamLai = " Em chưa chấm lại được: thầy bấm “🔄 Cần chấm lại” ở danh sách đề."; }
    if (row.giao_lop && row.giao_lop.length) baoLuu += " Giao cho lớp " + row.giao_lop.join(", ") + ".";
    if (veDS) { QT.$("#btnSave").disabled = false; QT.dongEditors(); QT.vuaLuuDe = id; QT.xongLuu(baoLuu + chamLai + " Em đưa thầy về danh sách đề.", { ve: "list" }); return; }
    QT.toast(baoLuu + chamLai);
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
    add.push({ id: null, phan: pp, muc_do: q.muc_do, chu_de: q.chu_de || "", noi_dung: q.noi_dung, A: q.A || "", B: q.B || "", C: q.C || "", D: q.D || "", dap_an: q.dap_an, diem: q.diem, loi: q.loi, hinh: await QT.hinhTuNguon(q.hinh, bad, "Phần " + QT.LA[pp - 1] + " câu " + q.so),
      loi_giai: q.loi_giai || "", lg_hinh: (q.lg_hinh || []).length ? await QT.hinhTuNguon(q.lg_hinh, bad, "Phần " + QT.LA[pp - 1] + " câu " + q.so + " (lời giải)") : [] }); }
  QT.qs = replace ? add : QT.qs.concat(add); QT.dirty = true; hideImp(); const nOk = add.reduce((a, q) => a + q.hinh.length, 0);
  QT.msg(QT.$("#impMsg"), "Đã đưa " + add.length + " câu" + (nOk ? " và " + nOk + " hình" : "") + " vào đề, tổng " + QT.num(QT.tongDiem()) + " điểm. Thầy xem lại điểm từng phần ở mục 3 rồi bấm Lưu đề.", true); renderParts(); renderQs(); QT.$("#qEditor").scrollIntoView({ behavior: "smooth" });
  if (bad.length) QT.dialog("Có hình chưa đưa vào được", bad.join("\n"), [{ t: "Đã hiểu", v: 1 }]); }
QT.$("#btnImpAdd").addEventListener("click", () => useImp(false));
QT.$("#btnImpReplace").addEventListener("click", async () => { if (QT.qs.length && !(await QT.dialog("Thay toàn bộ câu hỏi?", "Đề đang có " + QT.qs.length + " câu. Các câu này và cấu trúc đề sẽ được thay bằng " + QT.impData.cau.length + " câu mới khi thầy bấm Lưu đề.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thay", v: 1, cls: "orange" }]))) return; useImp(true); });

/* ---------- rút đề từ ngân hàng / đưa câu vào ngân hàng ---------- */
function nhToQ(c, phan) { return { id: null, phan, muc_do: c.muc_do, chu_de: c.chu_de || "", noi_dung: c.noi_dung || "", loi_giai: c.loi_giai || "", A: c.pa_a || "", B: c.pa_b || "", C: c.pa_c || "", D: c.pa_d || "", dap_an: c.dap_an, diem: null, hinh: (c.hinh || []).map((url) => ({ url })), nh: c.id }; }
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
  const hopLe = (c, d) => c.loai === loaiP(d.phan) && (d.hop ? d.hop(c) : (!d.chu_de || (c.chu_de || "") === d.chu_de)) && (!d.muc || c.muc_do === d.muc) && !daTrongDe(c, td);

  /* bốc ngẫu nhiên theo ma trận */
  pB.appendChild(QT.el("p", "hint", "Mỗi dòng: lấy ngẫu nhiên bao nhiêu câu, chủ đề và mức độ nào, đưa vào phần nào. Máy ưu tiên câu chưa dùng ở các đề gần đây; câu đã có trong đề không bị lấy lại. Bốc xong thầy vẫn bấm 🔄 ở từng câu để đổi câu khác."));
  const head = QT.el("div", "mt-row mini"); ["Đưa vào phần", "Chủ đề · Bài", "Mức độ", "Số câu", "Kho", ""].forEach((t) => head.appendChild(QT.el("span", "", t))); pB.appendChild(head);
  const rows = QT.el("div"); pB.appendChild(rows); const dong = [];
  const conLai = (d) => kho.filter((c) => hopLe(c, d) && !NHK.gan.has(c.id));
  const tatCa = (d) => kho.filter((c) => hopLe(c, d));
  function themDong(d) { d = d || { phan: 1, chu_de: pre?.chu_de || "", bai: pre?.bai || "", muc: "", n: 1 }; dong.push(d); const r = QT.el("div", "mt-row");
    const ps = QT.el("select", "inp"); QT.ct.forEach((p, i) => ps.appendChild(new Option("Phần " + QT.LA[i] + " · " + QT.LOAI_NGAN[p.loai], i + 1))); ps.value = d.phan;
    let cs; if (QT.nhSelCdBai) cs = QT.nhSelCdBai(kho, d.chu_de, d.bai); else { cs = QT.el("select", "inp"); cs.appendChild(new Option("Mọi chủ đề", "")); chuDe.forEach((c) => cs.appendChild(new Option(c, c))); cs.value = d.chu_de; }
    const ms = QT.el("select", "inp"); ms.appendChild(new Option("Mọi mức độ", "")); Object.entries(QT.MUC).forEach(([k, v]) => ms.appendChild(new Option(v, k))); ms.value = d.muc;
    const ni = QT.el("input", "inp"); ni.type = "number"; ni.min = "1"; ni.max = "200"; ni.value = d.n; const co = QT.el("span", "mini");
    d.cap = () => { d.phan = +ps.value; d.chu_de = cs.cd ? cs.cd() : cs.value; d.bai = cs.bai ? cs.bai() : ""; d.hop = cs.hop || null; d.ten = cs.ten ? cs.ten() : d.chu_de; d.muc = ms.value; d.n = Math.max(0, parseInt(ni.value, 10) || 0); const k = conLai(d).length, t = tatCa(d).length;
      co.textContent = k + " mới" + (t > k ? " / " + t : ""); co.title = k + " câu chưa dùng gần đây, " + t + " câu tất cả"; co.style.color = t < d.n ? "var(--bad)" : k < d.n ? "var(--warn, #b45309)" : ""; tong(); };
    [ps, cs, ms].forEach((x) => x.addEventListener("change", d.cap)); ni.addEventListener("input", d.cap);
    ps.setAttribute("aria-label", "Đưa vào phần"); cs.setAttribute("aria-label", "Chủ đề"); ms.setAttribute("aria-label", "Mức độ"); ni.setAttribute("aria-label", "Số câu");
    r.append(ps, cs, ms, ni, co, QT.btn("✕", "iconbtn", () => { dong.splice(dong.indexOf(d), 1); r.remove(); tong(); }, "Bỏ dòng này")); rows.appendChild(r); d.cap(); }
  pB.appendChild(QT.btn("+ Thêm dòng ma trận", "btn alt sm", () => themDong({ ...(dong[dong.length - 1] || {}), cap: null, n: 1 })));

  /* tự chọn */
  const loc = QT.el("div", "row"); loc.style.margin = "6px 0";
  const tp = QT.el("select", "inp"); QT.ct.forEach((p, i) => tp.appendChild(new Option("Đưa vào phần " + QT.LA[i] + " · " + QT.LOAI_NGAN[p.loai], i + 1))); tp.setAttribute("aria-label", "Đưa vào phần");
  let tc; if (QT.nhSelCdBai) tc = QT.nhSelCdBai(kho, pre?.chu_de || "", pre?.bai || ""); else { tc = QT.el("select", "inp"); tc.appendChild(new Option("Mọi chủ đề", "")); chuDe.forEach((c) => tc.appendChild(new Option(c, c))); tc.value = pre?.chu_de || ""; } tc.setAttribute("aria-label", "Chủ đề và bài");
  const tm = QT.el("select", "inp"); tm.appendChild(new Option("Mọi mức độ", "")); Object.entries(QT.MUC).forEach(([k, v]) => tm.appendChild(new Option(v, k))); tm.setAttribute("aria-label", "Mức độ");
  const tk = QT.el("input", "inp"); tk.type = "search"; tk.placeholder = "Tìm nội dung..."; tk.setAttribute("aria-label", "Tìm câu");
  const an = QT.el("label", "mini"); const anC = QT.el("input"); anC.type = "checkbox"; an.append(anC, " Ẩn câu đã dùng gần đây");
  [tp, tc, tm, tk].forEach((x) => { x.style.width = "auto"; }); loc.append(tp, tc, tm, tk, an); pT.appendChild(loc);
  const ds = QT.el("div", "nh-chon"); pT.appendChild(ds); const chon = new Map(); // id -> phan
  function veT() { ds.innerHTML = ""; const d = { phan: +tp.value, chu_de: tc.cd ? tc.cd() : tc.value, muc: tm.value, hop: tc.hop || null }, kw = QT.D.boDau(tk.value);
    const list = kho.filter((c) => (chon.has(c.id) || hopLe(c, d)) && (!kw || QT.D.boDau(textCau(c.noi_dung)).includes(kw)) && !(anC.checked && NHK.gan.has(c.id) && !chon.has(c.id)));
    if (!list.length) { ds.appendChild(QT.el("p", "hint", "Không có câu nào khớp. Thầy đổi phần, chủ đề hoặc mức độ.")); }
    list.slice(0, 300).forEach((c) => { const r = QT.el("label", "nh-cau" + (NHK.gan.has(c.id) ? " gan" : "")); const cb = QT.el("input"); cb.type = "checkbox"; cb.checked = chon.has(c.id);
      cb.addEventListener("change", () => { if (cb.checked) chon.set(c.id, +tp.value); else chon.delete(c.id); tong(); });
      const nd = QT.el("div"); const v = QT.el("div", "nd"); QT.HT.vao(v, c.noi_dung); nd.appendChild(v);
      nd.appendChild(QT.el("span", "mini", [QT.MUC_NGAN[c.muc_do], c.chu_de, c.bai, chon.has(c.id) ? "→ phần " + QT.LA[chon.get(c.id) - 1] : ""].filter(Boolean).join(" · ") + " · " + dungLan(c)));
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
      if (pick.length < d.n) thieu.push("Phần " + QT.LA[d.phan - 1] + (d.ten || d.chu_de ? " · " + (d.ten || d.chu_de) : "") + (d.muc ? " · " + QT.MUC[d.muc] : "") + ": thiếu " + (d.n - pick.length) + " câu");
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
  let cung = NHK.kho.filter((c) => c.loai === lo && (c.chu_de || "") === cd && c.muc_do === muc && !daTrongDe(c, td));
  if (goc && goc.bai) { const cb = cung.filter((c) => (c.bai || "") === goc.bai); if (cb.some((c) => !NHK.gan.has(c.id))) cung = cb; }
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
  if (typeof QT.nhDuaCauVao === "function") { await QT.nhDuaCauVao(QT.qs, { mon: QT.$("#fMon").value, khoi: QT.$("#fKhoi").value }); return; }
  return QT.toast("Phần ngân hàng câu hỏi chưa tải xong. Thầy cô tải lại trang rồi bấm lại “Đưa vào ngân hàng”."); /* 24/12: câu vào ngân hàng phải có chủ đề và bài */
  const { data, error } = await QT.sb.from("ngan_hang").select("noi_dung, loai"); if (error) return QT.toast(QT.viErr(error));
  const co = new Set((data || []).map((c) => c.loai + "|" + QT.HT.vanBan(c.noi_dung).trim()));
  const moi = QT.qs.filter((q) => kiemCau(q, QT.loaiOf(q)).length === 0 && !co.has(QT.loaiOf(q) + "|" + QT.HT.vanBan(q.noi_dung).trim()));
  if (!moi.length) return QT.toast("Các câu đầy đủ của đề đã có trong ngân hàng");
  const ok = await QT.dialog("Đưa câu vào ngân hàng?", "Thêm " + moi.length + " câu (bỏ qua câu đã có hoặc còn thiếu) vào ngân hàng môn " + QT.MON[QT.$("#fMon").value] + ", lớp " + QT.$("#fKhoi").value + ". Chủ đề và mức độ đi theo câu.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thêm", v: 1 }]);
  if (!ok) return;
  const rows = moi.map((q) => { const lo = QT.loaiOf(q), cop = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
    return { mon: QT.$("#fMon").value, khoi: QT.$("#fKhoi").value, chu_de: (q.chu_de || "").trim() || null, loai: lo, muc_do: q.muc_do || "biet", noi_dung: q.noi_dung, pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null, dap_an: q.dap_an ?? null, hinh: u.length ? u : null, ...(QT.coI() && !QT.HT.rong(q.loi_giai) ? { loi_giai: q.loi_giai } : {}) }; });
  const { error: e2 } = await QT.sb.from("ngan_hang").insert(rows); QT.toast(e2 ? QT.viErr(e2) : "Đã thêm " + rows.length + " câu vào ngân hàng");
});
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    /* dot-l-faq (23/12/2026) */
    { t: "Mã phòng thi: học sinh gõ mã để vào đề", go: "new",
      k: "ma phong thi ma phong vao phong hoc sinh go ma chieu ma phong doc ma phong giam sat",
      b: "• Soạn đề → Cách thi → ô “Mã phòng thi”.\n• Học sinh mở Trang làm bài, gõ mã vào ô “🔑 Vào phòng thi bằng mã” là vào đúng đề.\n• Mở Giám sát phòng thi: mã phòng hiện to ở đầu trang, có nút Chép mã." },
    { t: "Thi 2 phần: giờ trắc nghiệm và tự luận riêng", go: "new",
      k: "hai phan 2 phan phut trac nghiem phut tu luan nop trac nghiem truoc khoa trac nghiem tu luan roi trang tu nop bai gio nop chung",
      b: "• Đề có cả câu trắc nghiệm và tự luận: điền “Phút trắc nghiệm” và “Phút tự luận”; tổng thời gian tự tính.\n• Hết giờ phần trắc nghiệm, máy chủ tự khóa phần đó (giữ bài đã làm) và mở phần tự luận.\n• Lúc làm tự luận học sinh được rời trang để chụp ảnh bài; không tính lỗi, không tự nộp.\n• Giờ nộp tính chung từ giờ mở đề, nên cả phòng nộp cùng giờ." },
    { t: "Bắt buộc camera và vi phạm khi thi", go: "new",
      k: "camera bat tat camera tung de tat camera bat camera nhanh bat buoc camera vi pham quay dau chom toi lac qua lai nhieu nguoi tru diem xem vi pham khong luu hinh",
      b: "• Soạn đề → tích “Bắt buộc bật camera mới được vào phòng thi” (chỉ đề thi, đề luyện tập không có).\n• Bật/tắt nhanh từng đề: Danh sách đề, bấm “⋯” ở dòng đề > “📷 Bật camera khi thi” hoặc “🚫 Tắt camera khi thi”. Học sinh đang làm đề đó được cập nhật ngay, không cần tải lại trang.\n• Camera chạy trên máy học sinh, không lưu và không gửi hình. Trang chỉ ghi giờ các lần: không thấy mặt, nhiều người, quay đầu, chồm tới/ngả ra, lắc qua lắc lại, tắt camera.\n• Xem ở Giám sát, Bảng điểm (nhãn 📷 N vi phạm, rê chuột thấy giờ), phiếu bài làm và Excel. Thầy cô xem rồi tự trừ điểm." },
    { t: "Sửa đề lúc học sinh đang làm", go: "list",
      k: "sua de dang thi dong bo hoc sinh dang lam sua cau khong can tai lai",
      b: "Thầy cô Lưu đề là máy học sinh đang làm tự lấy đề mới trong vài giây, không cần tải lại trang. Câu học sinh đã làm vẫn giữ. Đề đã có bài nộp thì nhớ bấm “🔄 Chấm lại” sau khi sửa đáp án." },
    { t: "Lời giải chi tiết cho học sinh (như trong Word)", go: "new",
      k: "loi giai chi tiet huong dan giai giai thich dap an hoc sinh xem loi giai sau khi nop luyen de toan tin nhu trong word loi giai co hinh",
      b: "• Tải đề Word có dòng “Lời giải:” hoặc “Hướng dẫn giải:” ngay dưới mỗi câu: các dòng và hình sau đó được đọc thành lời giải của câu (hình lời giải không lẫn vào hình câu hỏi).\n• Hoặc khi soạn đề, mỗi câu có mục “💡 Lời giải chi tiết”: bấm để viết, dán công thức, bảng.\n• Học sinh xem lời giải ở phần kết quả: đề luyện tập mở sẵn ngay sau khi nộp; đề thi chỉ hiện khi thầy cô cho xem đáp án.\n• Lời giải đi theo câu khi đưa vào ngân hàng hoặc rút câu từ ngân hàng." },
    { t: "Cho xem điểm nhưng không cho xem đáp án (và ngược lại)", go: "new",
      k: "xem diem xem dap an tach rieng cho xem diem khong cho xem dap an an diem an dap an hoc sinh thay diem khong thay de",
      b: "Khi soạn đề, mục Cách thi có 2 ô riêng: “Cho học sinh xem điểm sau khi nộp” và “Cho học sinh xem đáp án sau khi nộp”. Tích ô nào thì học sinh thấy phần đó. Đổi nhanh ở danh sách đề: bấm ⋯ cạnh đề > “🙈 Ẩn điểm với HS” hoặc “👁 Cho HS xem điểm”. Đề đang ẩn điểm có nhãn “🙈 Ẩn điểm”." },
    { t: "Số phút tối thiểu mới được nộp bài", go: "new",
      k: "phut toi thieu moi duoc nop nop som nop bai som khoa nut nop dem nguoc bao nhieu phut moi duoc nop thoi gian toi thieu quy dinh nop",
      b: "Khi soạn đề, ở mục 1 có ô “Được nộp sau bao nhiêu phút”. Ví dụ đề 45 phút, thầy gõ 30: học sinh vào bài thấy dòng báo, nút Nộp bài khóa và đếm ngược, tới phút thứ 30 mới bấm được.\nHết giờ làm bài, hoặc rời trang quá số lần, bài vẫn tự nộp như thường. Để trống ô là nộp lúc nào cũng được. Số phút phải nhỏ hơn thời gian làm bài." },
    { t: "Đề giữa kỳ, cuối kỳ: không cho học sinh xem lại đề", go: "list",
      k: "giua ky cuoi ky khong cho xem lai de an de sau khi thi chep de copy de hien de sau khi thi cho xem lai de xem dap an kiem tra hoc ky",
      b: "Khi chọn cột ghi điểm GK1 hoặc CK1 (mục Ghi điểm vào Sổ điểm), em tự bỏ tick “Cho học sinh xem đáp án sau khi nộp”: học sinh nộp xong chỉ thấy điểm, không thấy lại câu hỏi.\nThi xong muốn cho cả lớp xem lại: vào Danh sách đề, bấm “⋯” ở dòng đề > “👁 Cho HS xem lại đề”. Muốn ẩn lại: “🙈 Ẩn đề với HS”." },
    { t: "Tạo đề mới", go: "new",
      k: "tao de moi them de soan de lam de moi ra de dang de bat dau tao de cac buoc tao de",
      b: "Các bước:\n1. Bấm “Đề thi” ở cột trái, rồi bấm “+ Tạo đề mới” ở đầu Danh sách đề (hoặc thẻ “Tạo đề mới” ở Tổng quan).\n2. Mục 1. Thông tin đề: tên đề, môn, lớp, thời gian, giờ mở và đóng.\n3. Mục 2. Cách thi: chế độ, số lần được làm, trộn đề, mã phòng.\n4. Mục 3. Cấu trúc đề: thêm các phần và điểm.\n5. Mục 4. Nhập câu hỏi nhanh: dán chữ, file Word hoặc Excel.\n6. Mục 5. Câu hỏi: xem lại, sửa từng câu.\n7. Tick “Hiện đề cho học sinh” khi muốn học sinh thấy.\n8. Bấm “Lưu đề” ở thanh dưới cùng. Lưu xong em báo “Đã lưu đề …” kèm số câu, tổng điểm, rồi tự đưa thầy về Danh sách đề; đề vừa lưu được tô vàng vài giây." },
    { t: "Sửa một đề đã có", go: "list",
      k: "sua de chinh sua de doi de mo lai de cu sua cau hoi trong de cap nhat de thay doi de da tao",
      b: "1. Vào Danh sách đề.\n2. Ở dòng của đề, bấm “Sửa”.\n3. Đổi những gì cần, rồi bấm “Lưu đề”. Lưu xong em báo rõ và tự đưa thầy về Danh sách đề.\nNếu đã có học sinh nộp bài, em không hỏi chấm lại mỗi lần lưu. Sửa xong hết, thầy bấm nút “🔄 Cần chấm lại” cạnh tên đề (hoặc “⋯” > “Chấm lại các bài đã nộp”, hoặc nút “Chấm lại” trong Bảng điểm)." },
    { t: "Nhân bản đề (sao chép đề)", go: "list",
      k: "nhan ban de sao chep de copy de tao ban sao dung lai de cu de cho lop khac de giong nhau",
      b: "1. Vào Danh sách đề.\n2. Ở dòng của đề, bấm nút “⋯” > “Nhân bản đề”, rồi bấm “Nhân bản” trong hộp xác nhận.\nBản sao có đủ câu hỏi và cấu trúc, để ở trạng thái ẩn. Thầy sửa tên, giờ mở, lớp, rồi tick “Hiện đề cho học sinh” và lưu." },
    { t: "Gửi link đề cho học sinh", go: "list",
      k: "chep link gui link de link de thi duong dan de chia se de gui cho hoc sinh zalo",
      b: "Ở Danh sách đề, bấm “Chép link” trên dòng của đề; link được chép vào bộ nhớ, thầy dán vào Zalo hoặc nhóm lớp. Học sinh mở link, đăng nhập là vào thẳng đề đó. Học sinh cũng có thể vào trang chủ → Tin học → Thi trắc nghiệm để thấy mọi đề đang hiện." },
    { t: "Ẩn hoặc hiện đề cho học sinh", go: "new",
      k: "an de hien de cong bo de mo de cho hoc sinh thay hoc sinh khong thay de hien de cho hoc sinh trang thai de nhap",
      b: "Trong trang soạn đề, mục 1. Thông tin đề có ô tick “Hiện đề cho học sinh”. Bỏ tick là ẩn: học sinh không thấy và không vào được. Nhớ bấm “Lưu đề”. Nếu đã tick mà học sinh vẫn chưa thấy, xem lại giờ mở đề và lớp của đề." },
    { t: "Giờ mở, giờ đóng và thời gian làm bài", go: "new",
      k: "gio mo gio dong ngay gio thoi gian lam bai bao nhieu phut mo de luc dong de luc hen gio mac dinh het gio dem nguoc thoi han",
      b: "Ở mục 1. Thông tin đề:\n• Thời gian (phút): mỗi em có chừng ấy phút tính từ lúc bấm Bắt đầu.\n• Mở đề từ: ô tự điền giờ hiện tại trên máy; bỏ trống là mở ngay.\n• Đóng đề lúc: tự điền giờ mở cộng thời gian làm bài; bỏ trống là không bao giờ đóng.\nĐến giờ mở, nút Bắt đầu ở trang thi tự sáng, học sinh không cần tải lại trang. Hết giờ mà em chưa nộp thì máy chủ tự nộp." },
    { t: "Chế độ thi và luyện tập", go: "new",
      k: "che do thi kiem tra luyen tap on tap lam thu kiem tra thuong xuyen giua ky cuoi ky",
      b: "Ở mục 2. Cách thi, ô “Chế độ”:\n• Thi / kiểm tra: làm theo số lần thầy cho, đáp án hiện theo cài đặt.\n• Luyện tập: học sinh làm lại thoải mái, xem đáp án ngay sau khi nộp." },
    { t: "Số lần được làm (cho thi lại)", go: "new",
      k: "so lan duoc lam thi lai lam lai nhieu lan thi lan 2 lan 3 cho lam lai gioi han so lan luot thi",
      b: "Ở mục 2. Cách thi, ô “Số lần được làm”: gõ số lần (ví dụ 2). Máy chủ chặn khi em làm quá số lần. Ở trang thi, học sinh thấy nút “Thi lần 2”, “Thi lần 3”. Bảng điểm hiện mọi lượt; bảng xếp hạng lấy lượt điểm cao nhất của mỗi em." },
    { t: "Trộn đề và mã đề", go: "new",
      k: "tron de ma de tron cau tron phuong an tron dap an abcd moi em mot thu tu chong nhin bai dao cau so ma de",
      b: "Ở mục 2. Cách thi:\n• “Số mã đề”: mỗi em một thứ tự riêng, hoặc chọn 2, 4, 6, 8, 12, 24 mã.\n• Tick “Trộn thứ tự câu trong từng phần”.\n• Tick “Trộn thứ tự phương án A, B, C, D”.\nMáy vẫn chấm theo đáp án gốc. Bảng điểm và phiếu in ghi mã đề của từng em." },
    { t: "Mã vào phòng thi", go: "new",
      k: "ma phong ma vao phong mat khau de tao ma khoa de chi cho lop trong phong vao",
      b: "Ở mục 2. Cách thi, ô “Mã vào phòng thi”: gõ mã hoặc bấm “Tạo mã”. Học sinh phải nhập đúng mã mới bắt đầu được. Bỏ trống là không cần mã. Thầy đọc mã cho lớp lúc vào giờ để học sinh ở nhà không vào trước." },
    { t: "Chống gian lận, rời trang", go: "new",
      k: "chong gian lan roi trang thoat tab chuyen tab mo tab khac tim kiem dap an google canh bao tu nop sao chep boi den copy chup man hinh quay cop",
      b: "Ở mục 1, ô “Số lần rời trang cho phép trước khi tự nộp”:\n• 0: rời trang một lần là nộp ngay.\n• 1, 2, 3, 5 lần.\n• Không giới hạn (chỉ ghi lại).\nMỗi lần em chuyển tab, mở ứng dụng khác hoặc thu nhỏ cửa sổ, trang thi hiện hộp cảnh báo và ghi lại. Thầy xem số lần ở Giám sát phòng thi và Bảng điểm. Trang thi còn chặn bôi đen và chép đề." },
    { t: "Học sinh xem đáp án", go: "new",
      k: "xem dap an sau khi nop hien dap an khi de dong ket qua xem loi giai an dap an",
      b: "Ở mục 2. Cách thi:\n• Tick “Cho học sinh xem đáp án sau khi nộp”.\n• Tick thêm “Chỉ hiện đáp án khi đề đã đóng” để lớp thi sau không xem được đáp án sớm.\nKhông tick thì học sinh chỉ thấy điểm." },
    { t: "Cấu trúc đề: phần, số câu, điểm", go: "new",
      k: "cau truc de phan diem tung phan diem tung cau diem moi cau 0,25 them phan so cau tong diem chia phan phan 1 phan 2 phan 3 phan 4 doi diem vuot so cau",
      b: "Mục 3. Cấu trúc đề:\n1. Bấm “+ Thêm phần”.\n2. Chọn loại câu cho phần: trắc nghiệm nhiều lựa chọn, đúng sai, trả lời ngắn hoặc tự luận.\n3. Nhập số câu và điểm mỗi câu (trắc nghiệm mặc định 0,25). Điểm phần tự tính.\n4. Sửa điểm phần thì điểm mỗi câu tự chia lại.\n5. Câu nào cần điểm riêng thì sửa ô “Điểm câu này” ở câu đó.\nNhập quá số câu đã đặt cho phần thì trang báo. Không phải đề nào cũng cần đủ 4 loại; thầy chọn phần nào thì thêm phần đó." },
    { t: "Cách chấm câu đúng sai", go: "new",
      k: "cham dung sai cau dung sai 4 y y a b c d diem dung sai 0,1 0,25 0,5 1 tinh diem dung sai",
      b: "Câu đúng sai có 4 ý, chấm theo số ý đúng: 1 ý 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1 điểm (tính theo tỉ lệ điểm của câu). Nhập đáp án dạng ĐĐSĐ, hoặc gạch chân, tô đỏ các ý đúng khi dán đề." },
    { t: "Câu trả lời ngắn", go: "new",
      k: "tra loi ngan dien so dien dap so cau tra loi ngan nhieu dap an chap nhan dau phay dau cham",
      b: "Phần trả lời ngắn: học sinh gõ đáp số. Khi nhập đề ghi “Đáp án: 2,5”. Nhiều đáp án chấp nhận thì cách nhau dấu chấm phẩy, ví dụ “Đáp án: 2,5; 2.5”. Máy chấm bỏ qua khoảng trắng và chữ hoa thường." },
    { t: "Câu tự luận", go: "new",
      k: "tu luan cau tu luan phan tu luan huong dan cham dinh kem tep anh hoc sinh nop anh chup bai giay",
      b: "Thêm phần loại Tự luận ở mục 3. Ở trang thi, học sinh gõ bài vào ô và đính kèm tệp hoặc ảnh (ví dụ chụp bài làm trên giấy). Hướng dẫn chấm ghi ở dòng “Đáp án:” khi nhập đề. Phần tự luận chờ thầy chấm trong Bảng điểm → “Chấm tự luận”." },
    { t: "Nhập đề bằng cách dán chữ", go: "new",
      k: "nhap de dan chu dan van ban copy de paste doc de mau chep mau phan i phan ii dap an dinh dang de mau trinh bay",
      b: "Mục 4. Nhập câu hỏi nhanh, thẻ “Dán chữ”:\n1. Bấm “Chép mẫu” hoặc “Dán thử mẫu vào ô” để xem cách trình bày.\n2. Dán đề vào ô, bấm “Đọc đề”.\n3. Xem trước, rồi bấm “Thêm vào đề” hoặc “Thay toàn bộ câu hỏi và cấu trúc”.\nQuy ước:\n• Chia phần bằng dòng “PHẦN I. ...”, “PHẦN II. Trắc nghiệm đúng sai”, “PHẦN III. Trả lời ngắn”, “PHẦN IV. Tự luận”.\n• Câu bắt đầu bằng “Câu 1.”; phương án A. B. C. D.\n• Đáp án: gạch chân, tô đỏ, in đậm, hoặc dòng “Đáp án: B”.\n• Đúng sai: “Đáp án: ĐĐSĐ”. Công thức viết $x^2$." },
    { t: "Nhập đề từ file Word (mẫu Azota)", go: "new",
      k: "upload word tai word len word docx file word azota mau azota tai file word len upload word gach chan in dam to do to vang highlight equation cong thuc word doc cu",
      b: "Mục 4, thẻ “File Word (.docx)”:\n1. Chọn file Word trình bày theo mẫu Azota hoặc như mẫu Dán chữ.\n2. Xem trước câu hỏi đọc được.\n3. Bấm “Thêm vào đề” hoặc “Thay toàn bộ câu hỏi và cấu trúc”.\nĐáp án đúng có thể gạch chân, in đậm, tô chữ đỏ hoặc tô nền vàng. Công thức Equation trong Word được chuyển thành công thức trên web. File .doc đời cũ: mở bằng Word, “Lưu thành” .docx rồi chọn lại." },
    { t: "Nhập đề từ Excel hoặc CSV", go: "new",
      k: "upload excel tai excel len excel csv xlsx file excel file mau cot stt phan loai muc do chu de cau hoi dap an diem hinh tai file mau bang tinh google sheets",
      b: "Mục 4, thẻ “File Excel / CSV”:\n1. Bấm “Tải file mẫu Excel” (hoặc CSV) để có đúng các cột.\n2. Mỗi dòng một câu, cột: STT, Phần, Loại, Mức độ, Chủ đề, Câu hỏi, A, B, C, D, Đáp án, Điểm, Hình.\n3. Bấm “Tải lên từ máy tính” (hoặc kéo thả file vào), xem trước, bấm “Thêm vào đề”.\nCột Loại ghi TN, ĐS, TLN hoặc TL. Đúng sai: 4 ý ở cột A–D, đáp án ĐĐSĐ. Trả lời ngắn: nhiều đáp án cách nhau dấu ;. Tự luận: hướng dẫn chấm ở cột Đáp án. Google Sheets thì tải về dạng .xlsx hoặc .csv." },
    { t: "Soạn câu hỏi, công thức toán", go: "new",
      k: "soan cau hoi sua tung cau bo soan thao cong thuc toan ctrl m in dam chi so tren duoi phan so can bac hai mathlive go cong thuc latex",
      b: "Ở mục 5. Câu hỏi, bấm vào ô chữ để soạn. Thanh công cụ có in đậm, nghiêng, gạch chân, chỉ số trên, dưới, mã lệnh, danh sách và nút ∑ Công thức (hoặc Ctrl+M). Bộ công thức là bàn phím toán trực quan: phân số, căn, mũ, tích phân… Bấm vào công thức đã chèn để sửa." },
    { t: "Đánh dấu đáp án đúng khi tải đề", go: "bank",
      k: "danh dau dap an dap an dung gach chan in dam to do to vang highlight nhan dap an khong nhan dap an chua xac dinh duoc dap an",
      b: "Khi dán chữ, chọn file Word hoặc nhập vào ngân hàng, trang nhận đáp án đúng nếu phương án đó được:\n• gạch chân,\n• in đậm,\n• tô chữ đỏ,\n• tô nền vàng (highlight),\nhoặc có dòng “Đáp án: B”. Câu đúng sai: đánh dấu các ý đúng, hoặc ghi “Đáp án: ĐSĐS”.\nLưu ý: nếu cả 4 phương án đều in đậm thì trang không đoán được, thầy chỉ in đậm phương án đúng. Chữ “Câu 1:” in đậm không ảnh hưởng. Gạch chân, tô đỏ được ưu tiên hơn in đậm." },
    { t: "Hình trong file Word bị lệch hoặc mất", go: "bank",
      k: "hinh trong word hinh bi lech hinh bi mat hinh nhay sang cau khac in line with text layout options cung dong voi van ban hinh tha noi square tight behind text shapes smartart text box hop chu chup anh png jpg",
      b: "Để hình trong file Word lên đúng câu:\n• Đặt hình ở chế độ In Line with Text (Cùng dòng với văn bản): bấm vào hình, chọn biểu tượng Layout Options cạnh hình, rồi chọn In Line with Text.\n• Hình thả nổi (Square, Tight, Behind Text...) dễ bị lệch sang câu khác hoặc bị mất.\n• Hình nên là ảnh PNG, JPG. Hình vẽ bằng Shapes, SmartArt hay hộp chữ (Text Box) không lên được: thầy chụp lại thành ảnh rồi dán vào." },
    { t: "Chèn hình vào câu hỏi, nén ảnh", go: "new",
      k: "chen hinh them hinh anh hinh minh hoa anh cau hoi nen anh dung luong anh vo hinh mat hinh phong to anh",
      b: "Dưới mỗi câu có nút thêm hình. Ảnh được nén nhỏ trên máy trước khi tải lên (giữ rõ nét, giảm dung lượng), nên lưu nhanh và đỡ tốn chỗ. Học sinh bấm vào hình để phóng to. Ảnh trong file Word cũng được lấy theo câu (để hình ở chế độ In Line with Text, xem mục “Hình trong file Word bị lệch hoặc mất”)." },
    { t: "Đổi thứ tự, xóa câu hỏi", go: "new",
      k: "xoa cau doi thu tu cau len xuong di chuyen cau sap xep cau hoi bo cau",
      b: "Ở mục 5. Câu hỏi, mỗi câu có nút lên, xuống để đổi thứ tự trong phần và nút xóa. Xong bấm “Lưu đề”. Xóa câu sau khi học sinh đã làm thì nên “Chấm lại theo đáp án hiện tại” trong Bảng điểm." },
    { t: "Ngân hàng câu hỏi", go: "bank",
      k: "ngan hang cau hoi kho cau hoi luu cau dung lai rut tu ngan hang dua vao ngan hang chu de muc do nhan biet thong hieu van dung loc cau",
      b: "• Mục “Ngân hàng câu hỏi” ở cột trái: xem câu theo khối (Lớp 10, 11, 12, Chung), chủ đề, bài; lọc thêm theo môn, mức độ; bấm “+ Thêm câu” để soạn thẳng.\n• Lưu câu của một đề vào ngân hàng: trong trang soạn đề bấm “Đưa vào ngân hàng”.\n• Lấy câu từ ngân hàng vào đề: trong trang soạn đề bấm “Lấy từ ngân hàng”: bốc ngẫu nhiên theo ma trận hoặc tự chọn từng câu (xem mục “Tạo đề từ ngân hàng”).\n• Bên trái bảng là chủ đề → bài: bấm chủ đề để mở các bài, bấm một bài để chỉ xem câu của bài đó, kèm số câu từng mức NB, TH, VD, VDC." },
    { t: "Xem và sửa câu hỏi theo chủ đề", go: "bank",
      k: "thu muc chu de xem theo chu de loc chu de doi ten chu de gop chu de chuyen chu de doi muc do xoa nhieu cau chon nhieu cau da dung chua dung",
      b: "Trong “Ngân hàng câu hỏi”, cột trái là các thư mục chủ đề (có “Chưa có chủ đề” cho câu chưa xếp).\n• Bấm một chủ đề để lọc; vẫn lọc thêm được theo loại, mức độ, ô tìm.\n• Bấm “✎ Đổi tên chủ đề”; gõ trùng tên chủ đề khác thì hai chủ đề gộp làm một.\n• Tick ô đầu dòng (hoặc ô ở tiêu đề bảng để chọn cả trang), rồi bấm “📁 Chuyển lớp · chủ đề · bài”, “🎚 Đổi mức độ” hoặc “🗑 Xóa các câu đã chọn”.\n• Cột “Đã dùng” cho biết câu đã nằm trong bao nhiêu đề và ngày gần nhất; rê chuột lên để xem tên các đề." },
    { t: "Tạo đề từ ngân hàng: bốc ngẫu nhiên hoặc tự chọn câu", go: "new",
      k: "tao de tu chu de boc cau ngau nhien tu chon cau ma tran de rut de trung cau tranh trung de truoc doi cau lay tu ngan hang muc do so cau",
      b: "Cách nhanh: trong Ngân hàng bấm một bài (hoặc chủ đề), rồi bấm “📝 Tạo đề từ bài này”. Hoặc trong trang soạn đề bấm “Lấy từ ngân hàng”.\n• 🎲 Bốc ngẫu nhiên: mỗi dòng ma trận chọn phần, chủ đề hoặc bài, mức độ và số câu. Cột Kho ghi số câu “mới” (chưa dùng gần đây) trên tổng số.\n• ✋ Tự chọn từng câu: tick từng câu; mỗi câu ghi đã dùng ở đề nào, ngày nào. Có ô “Ẩn câu đã dùng gần đây”.\n• Ô “Tránh câu đã dùng ở … đề gần nhất” (mặc định 2) giúp đề lần này không trùng câu với các đề trước của cùng môn. Nếu không đủ câu mới, trang báo và mới lấy lại câu cũ.\n• Sau khi đưa vào đề, câu lấy từ ngân hàng có nhãn “📚 ngân hàng” và nút 🔄 để đổi sang câu khác cùng chủ đề, cùng mức độ. Xem lại xong bấm Lưu đề." },
    { t: "Dung lượng và bộ nhớ có bị đầy không", go: "dl",
      k: "dung luong bo nho day het cho het dung luong supabase 500mb 1gb mien phi canh bao 80 phan tram anh tep nen anh",
      b: "(Từ 18/12 xem thêm mục “Dung lượng đã dùng, cảnh báo 80%”.) Mở “Dung lượng & lưu trữ” ở cột trái, có thanh đo: dữ liệu (gói miễn phí 500 MB) và ảnh, tệp (1 GB). Thanh chuyển vàng khi quá 60%, đỏ khi quá 80%; khi quá 80% trang tự hiện hộp nhắc một lần mỗi phiên.\nẢnh học sinh chụp ở phần tự luận được nén còn khoảng 300 KB trước khi tải lên, nên 1 GB chứa được khoảng 3.000 ảnh. Bài làm chữ rất nhẹ, cả năm học chỉ vài chục MB." },
    { t: "Dọn dữ liệu cuối học kỳ", go: "dl",
      k: "don du lieu cuoi hoc ky xoa bai lam cu xoa anh cu giai phong dung luong xuat bang diem excel truoc khi xoa",
      b: "(Cách làm mới, có lưu trữ ảnh .zip: xem mục “Lưu trữ cuối học kỳ và dọn dữ liệu kỳ cũ”.) Mở “Dung lượng & lưu trữ”:\n1. Chọn ngày: trang đếm các bài nộp trước ngày đó và ảnh, tệp kèm theo.\n2. Bấm “⬇ Xuất bảng điểm ra Excel” (bắt buộc làm trước), mở file kiểm tra.\n3. Chọn “🗑 Xóa ảnh và tệp” (giữ điểm và câu trả lời chữ) hoặc “🗑 Xóa cả bài làm” (gõ XÓA để xác nhận).\nTài khoản, danh sách lớp, đề và ngân hàng câu hỏi luôn được giữ. Xóa rồi không khôi phục được." },
    { t: "Kho phụ: dùng dự án Supabase thứ hai khi đầy", go: "",
      k: "kho phu du an thu hai supabase thu hai tran du lieu dong bo hai csdl day kho chinh chuyen anh sang kho phu nam hoc sau",
      b: "Kho chính luôn giữ tài khoản, lớp, đề, ngân hàng và bài làm (để chấm điểm, xếp hạng, tự nộp đúng). Khi ảnh, tệp ở kho chính vượt 80%, ảnh và tệp bài làm MỚI tự đi sang kho phụ; trang quản trị và trang thi đọc được cả hai kho.\nPhần mã đã cài sẵn và đang tắt. Khi cần bật:\n1. Gói miễn phí cho tối đa 2 dự án đang chạy; dự án game làm muối đang chiếm một chỗ, nên xóa game trước (nhắn Claude khi học sinh chơi xong).\n2. Tạo dự án Supabase mới; nhắn Claude để tạo kho tệp bai-lam trong dự án đó.\n3. Vào dự án chính hoc-cung-thay-phong → Edge Functions → Secrets, thêm KHO_PHU_URL (địa chỉ dự án mới) và KHO_PHU_KEY (khóa secret hoặc service_role của dự án mới). Thầy tự dán khóa này, không gửi cho ai.\n4. Mở “💾 Dung lượng & dọn dữ liệu”, bấm “Kiểm tra kết nối kho phụ”, rồi tick ô bật kho phụ." },
    { t: "Nhập câu hỏi vào ngân hàng theo chủ đề", go: "bank",
      k: "nhap cau hoi ngan hang theo chu de import ngan hang nhap file word excel vao ngan hang tao chu de moi upload cau hoi chu de azota dap an gach chan in dam to do to vang",
      b: "Ở mục “Ngân hàng câu hỏi” bấm “⬆ Nhập câu hỏi theo bài”:\n1. Chọn lớp (khối), gõ hoặc chọn chủ đề và tiêu đề bài, chọn môn.\n2. Bấm “Tải lên từ máy tính” chọn file Word (.docx) hoặc Excel/CSV (kéo thả cũng được), hoặc bấm “Dán chữ”. Trang đọc cùng mẫu với phần Tạo đề, kể cả mẫu Azota. Đáp án đúng nhận được khi gạch chân, in đậm, tô chữ đỏ hoặc tô nền vàng.\n3. Xem số câu sẽ thêm, rồi bấm “Thêm vào ngân hàng”.\nCâu đã có hoặc còn thiếu đáp án được bỏ qua. File Excel có thể có cột Chủ đề và cột Bài riêng cho từng câu (bấm “Tải file Excel mẫu (có cột Bài)”)." },
    { t: "Xóa đề, xóa hàng loạt", go: "list",
      k: "xoa de xoa nhieu de xoa hang loat xoa tat ca chon nhieu de don dep de cu",
      b: "• Xóa một đề: mở đề, bấm “Xóa đề” ở thanh dưới.\n• Xóa nhiều đề: ở Danh sách đề tick ô đầu dòng các đề (hoặc ô chọn tất cả), bấm “Xóa các đề đã chọn”.\nHộp xác nhận cho biết đề nào đã có bài làm. Xóa đề là xóa luôn câu hỏi và bài làm, nên thầy “Xuất Excel” bảng điểm trước." }
]); } catch (e) {}

/* đợt L: lưu đề xong báo cho máy học sinh đang làm đề này để tải lại câu hỏi ngay, không cần tải lại trang */
window.addEventListener("hctp:da-luu-de", (e) => { const id = e.detail && e.detail.id; if (!id || !QT.sb || !QT.sb.channel) return; const cam = e.detail.cam;
  try { const ch = QT.sb.channel("de-" + id, { config: { broadcast: { ack: false, self: false } } }); let xong = false;
    const bo = () => { if (xong) return; xong = true; try { QT.sb.removeChannel(ch); } catch (x) {} };
    ch.subscribe((st) => { if (st === "SUBSCRIBED") { ch.send({ type: "broadcast", event: "sua-de", payload: { id, luc: Date.now(), ...(typeof cam === "boolean" ? { cam } : {}) } }).catch(() => {}).finally(() => setTimeout(bo, 1500)); }
      else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT" || st === "CLOSED") bo(); });
    setTimeout(bo, 12000); } catch (x) {} });

/* ===== Đợt X 25/12/2026 (thầy Phong 08:20): "phần đề thi thì có thêm 1 tính năng giao cho lớp chỉ những hs lớp đó mới được thi bài đó"
   Ô "Giao cho lớp" dưới ô Lớp: tích các lớp được làm đề; để trống = mọi lớp đúng khối như trước. Máy chủ (mig40) chặn em lớp khác
   ở danh sách đề và khi bắt đầu làm. Sửa/bỏ: mở Sửa đề, tích/bỏ tích rồi Lưu. */
let glDs = null, glChon = new Set();
function glCoCot() { return (QT.cur && "giao_lop" in QT.cur) || (QT.des || []).some((x) => x && "giao_lop" in x); }
function glLay() { const a = [...glChon].filter(Boolean).sort((a, b) => a.localeCompare(b, "vi", { numeric: true })); return a.length ? a : null; }
function glHop(ten, khoi) { return !khoi || khoi === "chung" || String(ten).startsWith(String(khoi)); }
async function glTaiLop() {
  if (glDs) return glDs;
  try { const { data } = await QT.sb.from("lop_hoc").select("ten").order("ten"); glDs = (data || []).map((x) => x.ten).filter(Boolean); } catch (e) { glDs = []; }
  return glDs;
}
function glKhung() {
  let w = QT.$("#wGiaoLop"); if (w) return w;
  const f = QT.$("#fKhoi")?.closest(".field"); if (!f) return null;
  w = QT.el("div", "field w4"); w.id = "wGiaoLop";
  const lb = QT.el("label", "", "Giao cho lớp (để trống = mọi lớp của khối)"); lb.id = "lbGiaoLop";
  const box = QT.el("div", "row gl-box"); box.id = "fGiaoLop"; box.setAttribute("role", "group"); box.setAttribute("aria-labelledby", "lbGiaoLop");
  box.style.cssText = "flex-wrap:wrap;gap:6px 12px;align-items:center;padding:8px 10px;border:1.5px solid var(--line);border-radius:12px;min-height:44px";
  const hint = QT.el("div", "hint"); hint.id = "glHint";
  w.append(lb, box, hint); f.after(w);
  QT.$("#fKhoi").addEventListener("change", () => glVe());
  return w;
}
async function glVe() {
  const w = glKhung(); if (!w) return; w.hidden = !glCoCot(); if (w.hidden) return;
  const box = QT.$("#fGiaoLop"), khoi = QT.$("#fKhoi").value, ds = await glTaiLop();
  const hien = ds.filter((t) => glHop(t, khoi)); [...glChon].forEach((t) => { if (!hien.includes(t)) hien.push(t); });
  box.innerHTML = "";
  if (!hien.length) box.appendChild(QT.el("span", "hint", "Chưa có lớp nào của khối này. Thầy tạo lớp ở Lớp học."));
  hien.forEach((t) => {
    const lab = QT.el("label", "chk"); lab.style.gap = "6px"; const cb = QT.el("input"); cb.type = "checkbox"; cb.checked = glChon.has(t);
    cb.addEventListener("change", () => { if (cb.checked) glChon.add(t); else glChon.delete(t); QT.dirty = true; glGhi(); });
    lab.append(cb, document.createTextNode(t)); if (!glHop(t, khoi)) lab.title = "Lớp này không thuộc khối đang chọn"; box.appendChild(lab);
  });
  if (glChon.size) { const bo = QT.btn("Bỏ chọn hết", "btn alt sm", () => { glChon.clear(); QT.dirty = true; glVe(); }); box.appendChild(bo); }
  glGhi();
}
function glGhi() { const h = QT.$("#glHint"); if (!h) return; const a = glLay();
  h.textContent = a ? "Chỉ học sinh lớp " + a.join(", ") + " thấy và làm được đề này." : "Mọi học sinh đúng khối thấy đề (như trước)."; }
function glMo(d) { glChon = new Set(Array.isArray(d?.giao_lop) ? d.giao_lop : []); glVe(); }
/* chữ ký phần chấm điểm của đề: đổi đáp án, điểm, phần, thứ tự câu, thêm/bớt câu, cấu trúc điểm thì phải chấm lại */
function kyChamDe(cau, row) {
  const ds = (cau || []).map((c) => [c.id || "moi", c.thu_tu, c.phan, JSON.stringify(c.dap_an ?? null), c.diem == null ? null : Number(c.diem)]).sort((a, b) => (a[1] - b[1]) || String(a[0]).localeCompare(String(b[0])));
  return JSON.stringify([ds.map((x) => x.slice(1)), row && row.cau_truc ? row.cau_truc : null, row ? row.thang_diem : null]);
}
QT.glVe = glVe;
/* Trợ lý học các chức năng đợt X (25/12/2026) */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
  { t: "Giao đề thi cho một số lớp", go: "list",
    k: "giao cho lop giao de cho lop chi lop do moi thi duoc lop duoc lam de chon lop hoc sinh lop khac khong thay de",
    b: "• Mở Sửa đề (hoặc Tạo đề) → dưới ô Lớp có “Giao cho lớp”: tích các lớp được làm đề rồi Lưu.\n• Để trống = mọi lớp đúng khối như trước. Bấm “Bỏ chọn hết” để bỏ giao lớp.\n• Danh sách đề hiện nhãn “🏫 Giao lớp …”; “⋯” > “Giao cho lớp…” mở thẳng ô này.\n• Học sinh lớp khác không thấy đề và không bắt đầu làm được." },
  { t: "Sửa đáp án thì điểm tự chấm lại", go: "list",
    k: "sua dap an cham lai tu dong tinh lai diem dong bo diem doi dap an doi diem cau bai dang lam",
    b: "• Sửa đáp án, điểm câu, thêm bớt câu rồi bấm Lưu: trang tự chấm lại mọi bài đã nộp (giữ điểm thầy sửa tay và điểm tự luận đã chấm).\n• Em nào đang làm sẽ được chấm theo đáp án mới khi nộp.\n• Bảng điểm đang mở tự cập nhật. Nếu không chấm lại được, đề hiện nhãn “🔄 Cần chấm lại” để thầy bấm." },
  { t: "Bảng điểm: xem đủ các lớp và em chưa làm", go: "grade",
    k: "bang diem chi hien vai lop thieu lop hoc sinh chua lam ai chua lam bai lop chua nop",
    b: "• Ô Lớp ở Bảng điểm liệt kê đủ các lớp của đề (lớp được giao, hoặc mọi lớp đúng khối), kèm số bài.\n• Chọn một lớp: cuối bảng hiện các em “Chưa làm”.\n• Trước đây ô Lớp chỉ có lớp đã có em nộp bài nên chỉ thấy vài lớp." },
  { t: "Thư mục đề: đưa đề vào, kéo thả", go: "list",
    k: "thu muc de keo tha dua de vao thu muc tao thu muc doi ten xoa thu muc gom de de nam trong thu muc",
    b: "• Danh sách đề hiện thư mục ở đầu bảng; bấm vào thư mục mới thấy đề bên trong. Thanh “📚 Tất cả đề › …” phía trên để quay ra.\n• Kéo dòng đề thả lên dòng thư mục để đưa vào; thả lên dòng “⬆️” hoặc tên thư mục cha trên thanh để đưa ra.\n• Điện thoại: “⋯” ở dòng đề > “📁 Chuyển vào thư mục…”.\n• “+ Thư mục mới” để tạo; “⋯” ở dòng thư mục để đổi tên, chuyển, xóa (xóa thư mục không xóa đề).\n• Gõ ô Tìm đề thì tìm trong mọi thư mục." },
  { t: "Bảng quá rộng, kéo cột, một thanh cuộn", go: "list",
    k: "bang rong keo cot co gian cot thanh cuon hai thanh cuon chu de len nhau tieu de cot sap xep",
    b: "• Mọi bảng chỉ còn một thanh cuộn của trang; tiêu đề cột có màu, chữ giữa ô.\n• Kéo vạch dọc ở mép phải tiêu đề cột để co giãn; bấm đúp vạch để về như cũ. Bấm tiêu đề để sắp xếp tăng/giảm.\n• Người dùng: “✎ Tên”, “👤 Hồ sơ”, các việc khác trong nút “⋯”." }
]); } catch (e) {}
