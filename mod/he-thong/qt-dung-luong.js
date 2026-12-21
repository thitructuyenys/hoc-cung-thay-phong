/* Dung lượng và lưu trữ.
   Module quản trị "dung-luong" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_dl.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});

/* ========== qt_dl.js (18/12): Dung lượng đã dùng, Lưu trữ cuối học kỳ, Đang online ==========
   Dùng lại của qt_c.js: taiDungLuong(), thanhDL(), MB(), KHO_CHINH_QT, moDungLuong() (bảng kho phụ, dọn nhanh)
   và các RPC sẵn có: dung_luong, bai_lam_truoc, tep_can_don, don_bai_lam. Tên cấp cao nhất bắt đầu bằng qdl. */
const QDL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v6c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-6"/><path d="M4.5 11.5v6c0 1.5 3.4 2.8 7.5 2.8 1 0 2-.1 2.9-.3"/><path d="M18 15v5M15.5 17.5l2.5 2.5 2.5-2.5"/></svg>';
const QDL_VAI = { hoc_sinh: "Học sinh", giao_vien: "Giáo viên", quan_tri: "Quản trị", khach: "Khách", khach_tk: "Khách" };
const QDL_ZIP_PHAN = 300 * 1048576; // mỗi tệp .zip tối đa khoảng 300 MB để máy yếu vẫn tải được

/* ---------- tiện ích ---------- */
function qdlMuc(p) { return p >= 0.95 ? "do" : p >= 0.8 ? "vang" : ""; }
function qdlCanhBao(d) {
  if (!d) return null; const p = Math.max(d.pCsdl || 0, d.pTep || 0), m = qdlMuc(p); if (!m) return null;
  const mucNao = (d.pCsdl || 0) >= (d.pTep || 0) ? "Dữ liệu" : "Ảnh, tệp";
  const b = QT.el("div", "qdl-bao " + m); b.setAttribute("role", "status");
  b.append(QT.el("b", "", m === "do" ? "⛔ Bộ nhớ sắp đầy" : "⚠️ Đã dùng hơn 80%"),
    QT.el("span", "", mucNao + " đang dùng " + Math.round(p * 100) + "% gói miễn phí. " + (m === "do" ? "Thầy lưu trữ cuối học kỳ rồi dọn dữ liệu kỳ cũ ngay để học sinh vẫn nộp bài được." : "Thầy nên lưu trữ cuối học kỳ rồi dọn dữ liệu kỳ cũ.")));
  return b;
}
function qdlTen(s) { return String(s || "").normalize("NFC").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 80) || "khong-ten"; }
function qdlNgayVN(iso) { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("vi-VN"); }
function qdlTaiXuong(blob, ten) { const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = ten; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
/* mốc học kỳ: HK I kết thúc giữa tháng 1, cả năm học tính tới hết tháng 7 */
function qdlMoc(homNay) {
  homNay = homNay || new Date(); const y0 = homNay.getMonth() >= 7 ? homNay.getFullYear() : homNay.getFullYear() - 1, out = [];
  for (const y of [y0, y0 - 1]) {
    out.push({ k: "hk1-" + y, t: "Học kỳ I năm học " + y + "–" + (y + 1), ngay: (y + 1) + "-01-16", nhan: "hk1-" + y + "-" + (y + 1) });
    out.push({ k: "nam-" + y, t: "Cả năm học " + y + "–" + (y + 1), ngay: (y + 1) + "-08-01", nhan: "nam-hoc-" + y + "-" + (y + 1) });
  }
  const hn = homNay.toISOString().slice(0, 10);
  return out.filter((m) => m.ngay <= hn).sort((a, b) => (a.ngay < b.ngay ? 1 : -1));
}

/* ---------- ô "Dung lượng đã dùng" (Tổng quan và tab) ---------- */
function qdlVeDL(box, d, chiTiet) {
  box.innerHTML = "";
  if (!d) { box.appendChild(QT.el("p", "hint", "Chưa đọc được dung lượng. Thầy thử lại sau.")); return; }
  const cb = qdlCanhBao(d); if (cb) box.appendChild(cb);
  box.append(QT.thanhDL(chiTiet ? "Dữ liệu (đề, câu hỏi, bài làm, tài khoản)" : "Dữ liệu", d.csdl, d.csdl_toi_da), QT.thanhDL(chiTiet ? "Ảnh và tệp (ảnh tự luận, bài đăng, tin nhắn)" : "Ảnh, tệp", d.tep, d.tep_toi_da));
  if (chiTiet) box.appendChild(QT.el("p", "hint", (d.so_bai ?? 0).toLocaleString("vi-VN") + " bài làm, " + (d.so_tep ?? 0).toLocaleString("vi-VN") + " ảnh và tệp. Gói miễn phí: 500 MB dữ liệu, 1 GB ảnh và tệp, 5 GB lượt tải mỗi tháng. Trang báo vàng khi vượt 80%, báo đỏ khi vượt 95%."));
}
let qdlDLLuc = 0;
async function qdlDocDL(moi) { if (!moi && QT.dlCuoi && Date.now() - qdlDLLuc < 60000) return QT.dlCuoi; const d = await QT.taiDungLuong(false).catch(() => null); if (d) qdlDLLuc = Date.now(); return d; }

/* ---------- khung trên Tổng quan: Dung lượng (chỉ quản trị) + Đang online ---------- */
const qdlHang = QT.el("div", "qdl-hang");
const qdlODL = QT.el("div", "qdl-the qdl-odl chi-qt"); qdlODL.hidden = true;
{ const dau = QT.el("div", "qdl-dau"); dau.append(QT.el("b", "", "💾 Dung lượng đã dùng")); const a = QT.el("a", "qdl-lk", "Lưu trữ & dọn dữ liệu →"); a.href = "#dl"; dau.appendChild(a);
  qdlODL.append(dau, QT.el("div", "qdl-dlnd")); qdlODL.lastChild.appendChild(QT.el("p", "hint", "Đang đọc...")); }
const qdlOOL = QT.el("div", "qdl-the qdl-ool");
const qdlOLDem = QT.el("span", "qdl-dem", "0"), qdlOLDs = QT.el("div", "qdl-ds qdl-gon"), qdlOLRong = QT.el("p", "hint qdl-rong", "Chưa có ai khác đang online.");
const qdlOLMo = QT.btn("Xem tất cả", "btn alt sm qdl-mo", () => { const gon = qdlOLDs.classList.toggle("qdl-gon"); qdlOLMo.textContent = gon ? "Xem tất cả (" + qdlOL.length + ")" : "Thu gọn"; qdlOLMo.setAttribute("aria-expanded", String(!gon)); });
qdlOLMo.setAttribute("aria-expanded", "false"); qdlOLMo.hidden = true;
{ const dau = QT.el("div", "qdl-dau"); const t = QT.el("b", ""); t.append(QT.el("span", "qdl-cham"), document.createTextNode(" Đang online")); qdlOLDem.setAttribute("aria-label", "số người đang online"); t.appendChild(qdlOLDem); dau.appendChild(t);
  qdlOOL.append(dau, qdlOLRong, qdlOLDs, qdlOLMo); qdlOLDs.setAttribute("aria-live", "polite"); }
qdlHang.append(qdlODL, qdlOOL);
{ const dau = QT.$("#vHome .hd-dau"); if (dau) dau.after(qdlHang); else QT.$("#vHome")?.prepend(qdlHang); }

/* thời gian tương đối: "vừa xong", "45 giây trước", "3 phút trước" */
function qdlTruoc(luc, bay) { const s = Math.max(0, Math.round(((bay || Date.now()) - luc) / 1000));
  if (s < 10) return "vừa xong"; if (s < 60) return s + " giây trước"; if (s < 3600) return Math.floor(s / 60) + " phút trước"; if (s < 86400) return Math.floor(s / 3600) + " giờ trước"; return Math.floor(s / 86400) + " ngày trước"; }
function qdlChuCai(ten) { const p = String(ten || "").trim().split(/\s+/).filter(Boolean); if (!p.length) return "?"; return (p.length > 1 ? p[p.length - 1][0] : p[0][0]).toUpperCase(); }
function qdlMau(id) { let h = 0; for (const c of String(id || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; }
let qdlOL = [];
function qdlVeOnline(ds) {
  const toi = window.HCTP?.nguoi?.id; qdlOL = (ds || []).filter((x) => x && x.id !== toi);
  qdlOLDem.textContent = String(qdlOL.length); qdlOLRong.hidden = !!qdlOL.length; qdlOLDs.innerHTML = "";
  qdlOL.forEach((x) => {
    const the = QT.el("div", "qdl-ng" + (x.khach ? " khach" : ""));
    const av = QT.el("span", "qdl-av", x.khach ? "K" : qdlChuCai(x.ten)); av.style.setProperty("--av", qdlMau(x.id)); av.setAttribute("aria-hidden", "true");
    const tt = QT.el("div", "qdl-tt"), r1 = QT.el("div", "qdl-r1");
    r1.append(QT.el("b", "qdl-ten", x.ten || "Khách"), QT.el("span", "qdl-vai v-" + (x.vai || "khach"), (QDL_VAI[x.vai] || "Khách") + (x.lop ? " · " + x.lop : "")));
    const lc = QT.el("small", "qdl-luc", qdlTruoc(x.luc)); lc.dataset.luc = String(x.luc);
    tt.append(r1, QT.el("span", "qdl-lam", x.dang_lam || "Đang xem trang"), lc); the.append(av, tt); qdlOLDs.appendChild(the);
  });
  qdlOLMo.hidden = qdlOL.length <= 3; if (qdlOLDs.classList.contains("qdl-gon")) qdlOLMo.textContent = "Xem tất cả (" + qdlOL.length + ")";
}
function qdlCapNhatGio() { const bay = Date.now(); QT.$$(".qdl-luc[data-luc]").forEach((e) => { const t = qdlTruoc(+e.dataset.luc, bay); if (e.textContent !== t) e.textContent = t; }); }
setInterval(() => { if (!document.hidden) qdlCapNhatGio(); }, 5000);
let qdlHuyNghe = null;
function qdlBatNghe() { if (qdlHuyNghe || !window.hctpOnline) return; qdlHuyNghe = window.hctpOnline.nghe(qdlVeOnline); }
addEventListener("hctp:nguoi", (e) => { const n = e.detail; if (n && n.vai_tro === "giao_vien") qdlBatNghe(); else if (qdlHuyNghe) { qdlHuyNghe(); qdlHuyNghe = null; qdlVeOnline([]); } });
if (window.HCTP?.nguoi?.vai_tro === "giao_vien") qdlBatNghe();

/* mở Tổng quan thì đọc lại dung lượng (quản trị) */
async function qdlMoTongQuan() { if (!QT.laQT) return; const d = await qdlDocDL(false); qdlVeDL(qdlODL.querySelector(".qdl-dlnd"), d, false); }
{ const v = QT.$("#vHome"); if (v && typeof MutationObserver === "function") new MutationObserver(() => { if (!v.hidden) qdlMoTongQuan(); }).observe(v, { attributes: true, attributeFilter: ["hidden"] }); }

/* nút "Dung lượng & dọn dữ liệu" ở Tiện ích mở tab mới (bảng kho phụ cũ vẫn mở được trong tab) */
{ const b = QT.$("#btnDL"); if (b) { const n = b.cloneNode(true); n.href = "#dl"; n.title = "Dung lượng và lưu trữ"; b.replaceWith(n); n.addEventListener("click", (e) => { e.preventDefault(); location.hash = "dl"; }); } }

/* ---------- tab Dung lượng & lưu trữ ---------- */
const qdlSec = QT.dangKyTab({ v: "dl", id: "vDL", title: "Dung lượng & lưu trữ", svg: QDL_SVG, chiQT: true, nhom: "ql", mau: "kl", sau: "tc",
  mo: "Dung lượng gói miễn phí, lưu trữ và dọn dữ liệu cuối học kỳ", mo_tab: () => qdlMoTab() });
let qdlDung = false;
function qdlDungTab() {
  if (qdlDung) return; qdlDung = true;
  const dau = QT.el("div", "qdl-tieude"); dau.append(QT.el("span", "eyebrow", "Quản trị"), QT.el("h1", "", "Dung lượng & lưu trữ"),
    QT.el("p", "hint", "Gói miễn phí của máy chủ có giới hạn. Ảnh tự luận, ảnh bài đăng và ảnh đại diện được nén tự động (WebP, cạnh dài tối đa 1600 px) trước khi lưu. Cuối mỗi học kỳ, thầy lưu trữ bảng điểm và ảnh bài làm về máy rồi dọn dữ liệu kỳ cũ."));
  qdlSec.appendChild(dau);
  /* khung 1: dung lượng */
  const f1 = QT.el("div", "fm qdl-fm"); const h1 = QT.el("div", "fm-hd"); h1.append(QT.el("span", "fm-ic", "📊"), QT.el("h2", "", "Dung lượng đã dùng")); f1.appendChild(h1);
  const nd1 = QT.el("div", "fm-than qdl-fmnd"); const dl = QT.el("div", "qdl-dlnd"); nd1.appendChild(dl);
  const c1 = QT.el("div", "fm-chan"); c1.append(QT.btn("↻ Đọc lại", "btn alt sm", async () => { dl.innerHTML = ""; dl.appendChild(QT.el("p", "hint", "Đang đọc...")); qdlVeDL(dl, await qdlDocDL(true), true); }),
    QT.btn("Kho phụ và dọn nhanh…", "btn alt sm", () => QT.moDungLuong(), "Mở bảng kho phụ (dự án Supabase thứ hai) và dọn nhanh theo ngày"));
  nd1.appendChild(c1); f1.appendChild(nd1); qdlSec.appendChild(f1);
  qdlSec._dl = dl;
  /* khung 2: lưu trữ cuối học kỳ */
  const f2 = QT.el("div", "fm qdl-fm"); const h2 = QT.el("div", "fm-hd"); h2.append(QT.el("span", "fm-ic", "🗂️"), QT.el("h2", "", "Lưu trữ cuối học kỳ")); f2.appendChild(h2);
  const nd2 = QT.el("div", "fm-than qdl-fmnd"); f2.appendChild(nd2); qdlSec.appendChild(f2);
  nd2.appendChild(QT.el("p", "hint", "Bước 1 và 2 tải về máy bảng điểm Excel và ảnh, tệp bài làm (.zip) của mọi bài nộp trước ngày đã chọn. Chỉ khi cả hai đã tải xong, nút dọn dữ liệu mới bấm được. Tài khoản, danh sách lớp, đề, ngân hàng câu hỏi và Sổ điểm luôn được giữ nguyên."));
  const luoi = QT.el("div", "fm-luoi");
  const oMoc = QT.el("div", "fm-o"), lMoc = QT.el("label", "", "Mốc lưu trữ"), sMoc = QT.el("select", "inp"); sMoc.id = "qdlMoc"; lMoc.htmlFor = "qdlMoc";
  const MOC = qdlMoc(); MOC.forEach((m) => sMoc.appendChild(new Option(m.t + " (trước " + qdlNgayVN(m.ngay + "T00:00:00") + ")", m.k))); sMoc.appendChild(new Option("Tự chọn ngày", "tu"));
  oMoc.append(lMoc, sMoc);
  const oNg = QT.el("div", "fm-o"), lNg = QT.el("label", "", "Các bài nộp trước ngày"), iNg = QT.el("input", "inp"); iNg.type = "date"; iNg.id = "qdlNgay"; lNg.htmlFor = "qdlNgay";
  const homNay = new Date(); iNg.max = homNay.toISOString().slice(0, 10); oNg.append(lNg, iNg);
  const oCach = QT.el("div", "fm-o"), lCach = QT.el("label", "", "Khi dọn"), sCach = QT.el("select", "inp"); sCach.id = "qdlCach"; lCach.htmlFor = "qdlCach";
  sCach.append(new Option("Xóa ảnh và tệp, giữ điểm và bài làm chữ", "tep"), new Option("Xóa cả bài làm (điểm, câu trả lời) và ảnh, tệp", "het")); oCach.append(lCach, sCach);
  luoi.append(oMoc, oNg, oCach); nd2.appendChild(luoi);
  const tt = QT.el("p", "qdl-tt0 hint", ""); tt.setAttribute("aria-live", "polite"); nd2.appendChild(tt);
  const buoc = QT.el("ol", "qdl-buoc"); nd2.appendChild(buoc);
  const mkBuoc = (so, ten, nutTen, cls) => { const li = QT.el("li", "qdl-b"); const s = QT.el("span", "qdl-so", String(so)); const tx = QT.el("div", "qdl-btx"); const st = QT.el("small", "qdl-bst", "Chưa làm");
    tx.append(QT.el("b", "", ten), st); const b = QT.btn(nutTen, cls || "btn sm"); li.append(s, tx, b); buoc.appendChild(li); return { li, st, b, xong: false }; };
  const B1 = mkBuoc(1, "Xuất bảng điểm ra Excel", "⬇ Xuất Excel"), B2 = mkBuoc(2, "Tải ảnh, tệp bài làm (.zip)", "⬇ Tải .zip"), B3 = mkBuoc(3, "Dọn dữ liệu kỳ cũ", "🗑 Dọn dữ liệu kỳ cũ", "btn danger sm");
  const S = { rows: [], teps: [], phu: [], bai: [], dem: 0, nhan: "" };
  const datXong = (B, x, t) => { B.xong = x; B.li.classList.toggle("xong", x); B.st.textContent = t; };
  const capNut = () => { B3.b.disabled = !(B1.xong && B2.xong) || (!S.rows.length && !S.teps.length && !S.phu.length); B3.li.classList.toggle("khoa", B3.b.disabled);
    B3.st.textContent = B3.b.disabled ? (!S.rows.length && !S.teps.length && !S.phu.length ? "Không có gì để dọn." : "Mở khóa khi bước 1 và 2 đã tải xong.") : "Sẵn sàng. Thầy bấm để xem lại và xác nhận."; };
  const truoc = () => new Date(iNg.value + "T00:00:00").toISOString();
  const tenTep = () => "luu-tru-" + (S.nhan || "truoc-" + iNg.value);
  const dem = async () => {
    const lan = ++S.dem; datXong(B1, false, "Chưa làm"); datXong(B2, false, "Chưa làm"); B1.b.disabled = B2.b.disabled = true; capNut();
    if (!iNg.value) { tt.textContent = "Thầy chọn ngày."; return; }
    tt.textContent = "Đang đếm bài làm và ảnh, tệp...";
    try {
      const [a, b] = await Promise.all([QT.sb.rpc("bai_lam_truoc", { p_truoc: truoc() }), QT.sb.rpc("tep_can_don", { p_truoc: truoc() })]);
      if (lan !== S.dem) return; if (a.error || b.error) throw a.error || b.error;
      S.rows = a.data || []; S.teps = b.data || []; S.phu = []; S.bai = [];
      // bài làm trước mốc: để đặt tên thư mục trong .zip và tìm ảnh đã tràn sang kho phụ
      let bl = await QT.sb.from("bai_lam").select("id, hoc_sinh, de_id, lan, tra_loi").not("nop_luc", "is", null).lt("nop_luc", truoc()).limit(20000);
      if (bl.error) bl = await QT.sb.from("bai_lam").select("tra_loi").not("nop_luc", "is", null).lt("nop_luc", truoc()).limit(20000);
      if (lan !== S.dem) return;
      S.bai = (bl.data || []).map((x) => ({ id: x.id, hoc_sinh: x.hoc_sinh, de_id: x.de_id, lan: x.lan }));
      S.phu = [...new Set((JSON.stringify(bl.data || []).match(/https:[^"\\]+?\/bai-lam\/[^"\\]+/g) || []).filter((u) => !u.startsWith(QT.KHO_CHINH_QT)))];
      const kb = S.teps.reduce((s, t) => s + (Number(t.kich_thuoc) || 0), 0);
      tt.textContent = S.rows.length.toLocaleString("vi-VN") + " bài làm nộp trước " + qdlNgayVN(iNg.value + "T00:00:00") + ", kèm " + S.teps.length.toLocaleString("vi-VN") + " ảnh và tệp (" + QT.MB(kb) + ")" + (S.phu.length ? " và " + S.phu.length + " ảnh, tệp ở kho phụ" : "") + ".";
      if (S.rows.length) B1.b.disabled = false; else datXong(B1, true, "Không có bài làm nào, bỏ qua.");
      if (S.teps.length || S.phu.length) B2.b.disabled = false; else datXong(B2, true, "Không có ảnh, tệp nào, bỏ qua.");
      capNut();
    } catch (e) { if (lan === S.dem) tt.textContent = QT.viErr(e); }
  };
  const chonMoc = () => { const m = MOC.find((x) => x.k === sMoc.value); iNg.disabled = !!m;
    if (m) { iNg.value = m.ngay; S.nhan = m.nhan; } else { S.nhan = ""; if (!iNg.value || iNg.value > iNg.max) iNg.value = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10); } dem(); };
  sMoc.addEventListener("change", chonMoc); iNg.addEventListener("change", () => { S.nhan = ""; dem(); });
  sMoc.value = MOC.length ? MOC[0].k : "tu"; qdlSec._chonMoc = chonMoc;
  /* bước 1: Excel */
  B1.b.addEventListener("click", async () => {
    B1.b.disabled = true; B1.st.textContent = "Đang tạo file Excel...";
    try { await qdlXuatExcel(S.rows, tenTep() + "-bang-diem.xlsx", iNg.value); datXong(B1, true, "Đã tải " + S.rows.length + " dòng. Thầy mở file kiểm tra."); }
    catch (e) { B1.st.textContent = QT.viErr(e); } finally { B1.b.disabled = !S.rows.length; capNut(); } });
  /* bước 2: .zip ảnh, tệp */
  B2.b.addEventListener("click", async () => {
    B2.b.disabled = true;
    try { const kq = await qdlTaiZip(S, tenTep(), (t) => (B2.st.textContent = t));
      if (!kq.loi.length) datXong(B2, true, "Đã tải " + kq.ok + " ảnh, tệp trong " + kq.so_zip + " tệp .zip.");
      else { B2.st.textContent = "Tải được " + kq.ok + ", " + kq.loi.length + " ảnh, tệp không tải được (có thể đã bị xóa). Thầy bấm tải lại, hoặc bỏ qua các tệp lỗi.";
        const bq = QT.btn("Bỏ qua " + kq.loi.length + " tệp lỗi", "btn alt sm", () => { bq.remove(); datXong(B2, true, "Đã tải " + kq.ok + " ảnh, tệp, bỏ qua " + kq.loi.length + " tệp lỗi."); capNut(); }); B2.st.after(bq); }
    } catch (e) { B2.st.textContent = QT.viErr(e); } finally { B2.b.disabled = !(S.teps.length || S.phu.length); capNut(); } });
  /* bước 3: dọn, xác nhận mạnh */
  B3.b.addEventListener("click", async () => {
    if (!(B1.xong && B2.xong)) return;
    const het = sCach.value === "het", kb = S.teps.reduce((s, t) => s + (Number(t.kich_thuoc) || 0), 0), ngay = qdlNgayVN(iNg.value + "T00:00:00");
    const body = QT.el("div", "qdl-xn");
    body.appendChild(QT.el("p", "", "Những dữ liệu sau của các bài nộp trước " + ngay + " sẽ bị xóa vĩnh viễn, không khôi phục được:"));
    const ul = QT.el("ul"); ul.appendChild(QT.el("li", "", S.teps.length + " ảnh và tệp bài làm ở kho chính (" + QT.MB(kb) + ")"));
    if (S.phu.length) ul.appendChild(QT.el("li", "", S.phu.length + " ảnh và tệp ở kho phụ"));
    if (het) { ul.appendChild(QT.el("li", "", S.rows.length + " bài làm: điểm, câu trả lời, lời chấm")); ul.appendChild(QT.el("li", "", "bảng xếp hạng và thống kê của các bài đó")); }
    body.appendChild(ul);
    body.appendChild(QT.el("p", "", "Giữ nguyên: tài khoản, danh sách lớp, đề thi, ngân hàng câu hỏi, Sổ điểm" + (het ? "." : ", điểm và câu trả lời chữ của bài làm.")));
    body.appendChild(QT.el("p", "hint", "Thầy đã tải bảng điểm Excel và tệp .zip ở bước 1, 2. Gõ XÓA vào ô dưới để xác nhận."));
    const g = QT.el("input", "inp"); g.placeholder = "Gõ XÓA"; g.setAttribute("aria-label", "Gõ XÓA để xác nhận"); g.autocomplete = "off"; body.appendChild(g); const loi = QT.el("p", "msg"); loi.dataset.giu = "1"; body.appendChild(loi);
    setTimeout(() => g.focus(), 60);
    const ok = await QT.dialog("Dọn dữ liệu kỳ cũ?", body, [{ t: "Thôi", v: 0, cls: "alt" }, { t: het ? "Xóa vĩnh viễn bài làm và ảnh" : "Xóa vĩnh viễn ảnh và tệp", v: 1, cls: "danger",
      check: () => { if (QT.D.boDau(g.value.trim()) !== "xoa") { QT.msg(loi, "Thầy gõ XÓA để xác nhận."); return false; } return true; } }]);
    if (!ok) return;
    B3.b.disabled = true;
    try { const n = await qdlXoaTep(S, (t) => (B3.st.textContent = t)); let nb = 0;
      if (het) { const { data, error } = await QT.sb.rpc("don_bai_lam", { p_truoc: truoc() }); if (error) throw error; nb = Number(data) || 0; }
      QT.toast("Đã dọn " + n + " ảnh, tệp" + (het ? " và " + nb + " bài làm" : "") + ".");
      qdlDLLuc = 0; qdlVeDL(dl, await qdlDocDL(true), true); dem();
    } catch (e) { B3.st.textContent = QT.viErr(e); capNut(); } });
}
async function qdlMoTab() {
  QT.show("vDL"); qdlDungTab();
  const dl = qdlSec._dl; dl.innerHTML = ""; dl.appendChild(QT.el("p", "hint", "Đang đọc..."));
  qdlSec._chonMoc(); qdlVeDL(dl, await qdlDocDL(true), true);
}
/* Excel bảng điểm (cùng cột với bảng dọn nhanh ở qt_c.js) + trang thông tin lưu trữ */
async function qdlXuatExcel(rows, ten, ngay) {
  await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new();
  const aoa = [["Đề", "Môn", "Lớp đề", "Họ tên", "Lớp", "Email", "Lần", "Điểm", "Thang điểm", "Nộp lúc", "Lần rời tab", "Ghi chú"]].concat((rows || []).map((r) => [r.de, QT.MON[r.mon] || r.mon, r.khoi, r.ho_ten || "", r.lop || "", r.email || "", r.lan, r.diem == null ? "" : Number(r.diem), r.thang_diem == null ? "" : Number(r.thang_diem), r.nop_luc ? new Date(r.nop_luc).toLocaleString("vi-VN") : "", r.so_lan_roi ?? "", r.ghi_chu || ""]));
  const ws = X.utils.aoa_to_sheet(aoa); ws["!cols"] = [{ wch: 30 }, { wch: 9 }, { wch: 7 }, { wch: 24 }, { wch: 8 }, { wch: 26 }, { wch: 5 }, { wch: 7 }, { wch: 9 }, { wch: 18 }, { wch: 8 }, { wch: 24 }];
  X.utils.book_append_sheet(wb, ws, "Bang diem");
  const info = X.utils.aoa_to_sheet([["Lưu trữ bảng điểm"], ["Các bài nộp trước ngày", ngay ? new Date(ngay + "T00:00:00").toLocaleDateString("vi-VN") : ""], ["Số bài làm", (rows || []).length], ["Xuất lúc", new Date().toLocaleString("vi-VN")]]);
  info["!cols"] = [{ wch: 26 }, { wch: 22 }]; X.utils.book_append_sheet(wb, info, "Thong tin");
  X.writeFile(wb, ten);
}
/* .zip ảnh, tệp: thư mục Lớp / Họ tên / Đề (lần) ; tách nhiều tệp khi quá ~300 MB */
async function qdlTaiZip(S, ten, bao) {
  bao("Đang chuẩn bị..."); await QT.loadScript(QT.JSZIP_URL); const JSZip = window.JSZip; if (!JSZip) throw new Error("Không tải được thư viện nén .zip.");
  // tra tên học sinh và tên đề
  const baiOf = new Map(S.bai.filter((b) => b.id != null).map((b) => [String(b.id), b])), hs = new Map(), de = new Map();
  try { const ids = [...new Set(S.bai.map((b) => b.hoc_sinh).filter(Boolean))];
    for (let i = 0; i < ids.length; i += 150) { const { data } = await QT.sb.from("profiles").select("id, ho_ten, lop").in("id", ids.slice(i, i + 150)); (data || []).forEach((p) => hs.set(p.id, p)); }
    const ds = [...new Set(S.bai.map((b) => b.de_id).filter((x) => x != null))];
    for (let i = 0; i < ds.length; i += 150) { const { data } = await QT.sb.from("de_thi").select("id, tieu_de").in("id", ds.slice(i, i + 150)); (data || []).forEach((d) => de.set(String(d.id), d)); }
  } catch (e) {}
  const chon = (duong) => { const p = String(duong).split("/"), file = qdlTen(p[p.length - 1]), b = baiOf.get(p[1]);
    if (!b) return "khac/" + p.map(qdlTen).join("/");
    const h = hs.get(b.hoc_sinh) || {}, d = de.get(String(b.de_id)) || {};
    return [qdlTen(h.lop || "Chua co lop"), qdlTen(h.ho_ten || "Hoc sinh " + String(b.hoc_sinh || "").slice(0, 6)), qdlTen((d.tieu_de || "De " + b.de_id) + ((b.lan || 1) > 1 ? " - lan " + b.lan : "")), file].join("/"); };
  const viec = S.teps.map((t) => ({ ten: t.ten, lay: async () => { const { data, error } = await QT.sb.storage.from("bai-lam").download(t.ten); if (error || !data) throw error || new Error("x"); return data; } }))
    .concat(S.phu.map((u) => ({ ten: decodeURIComponent(u.split("/bai-lam/")[1] || u), lay: async () => { const r = await fetch(u); if (!r.ok) throw new Error(String(r.status)); return r.blob(); } })));
  const tong = viec.length, loi = []; let zip = new JSZip(), kich = 0, so_zip = 0, ok = 0, xong = 0; const dung = new Set();
  const dong = async (cuoi) => { if (!kich) return; const z = zip; zip = new JSZip(); kich = 0; const so = ++so_zip; bao("Đang nén tệp .zip thứ " + so + "...");
    const b = await z.generateAsync({ type: "blob", compression: "STORE" }); qdlTaiXuong(b, ten + "-anh-tep" + (cuoi && so === 1 ? "" : "-phan-" + so) + ".zip"); };
  let i = 0;
  const tho = async () => { while (i < viec.length) { const v = viec[i++];
      try { const b = await v.lay(); let p = chon(v.ten); if (dung.has(p)) p = p.replace(/(\.[^./]*)?$/, "-" + xong + "$1"); dung.add(p);
        if (kich + b.size > QDL_ZIP_PHAN && kich) await dong(false); zip.file(p, b); kich += b.size; ok++; }
      catch (e) { loi.push(v.ten); }
      xong++; bao("Đã lấy " + xong + "/" + tong + " ảnh, tệp..."); } };
  await Promise.all([tho(), tho(), tho(), tho()]);
  await dong(true);
  return { ok, loi, so_zip };
}
/* xóa ảnh, tệp: kho chính theo tep_can_don, kho phụ qua hàm kho-phu (như bảng dọn nhanh) */
async function qdlXoaTep(S, bao) {
  const ten = S.teps.map((t) => t.ten); let n = 0;
  for (let i = 0; i < ten.length; i += 100) { const { data, error } = await QT.sb.storage.from("bai-lam").remove(ten.slice(i, i + 100)); if (error) throw error; n += (data || []).length; bao("Đã xóa " + n + "/" + ten.length + " ảnh và tệp..."); }
  const phu = S.phu.map((u) => decodeURIComponent(u.split("/bai-lam/")[1] || "")).filter(Boolean);
  for (let i = 0; i < phu.length; i += 500) { try { const { data: r } = await QT.sb.functions.invoke("kho-phu", { body: { hanh_dong: "xoa", paths: phu.slice(i, i + 500) } }); n += r?.da_xoa || 0; } catch (e) {} }
  return n;
}
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Dung lượng đã dùng, cảnh báo 80%", go: "dl",
      k: "dung luong da dung dung luong con lai canh bao 80 phan tram day bo nho het cho 500mb 1gb goi mien phi kiem tra dung luong csdl anh tep",
      b: "Mở “Dung lượng & lưu trữ” (cột trái, chỉ quản trị; Tổng quan cũng có ô “Dung lượng đã dùng”). Có hai thanh đo:\n• Dữ liệu (đề, câu hỏi, bài làm, tài khoản): gói miễn phí 500 MB.\n• Ảnh, tệp: gói miễn phí 1 GB.\nKhi một thanh vượt 80%, trang hiện “⚠️ Đã dùng hơn 80%” và nhắc thầy lưu trữ cuối học kỳ rồi dọn dữ liệu kỳ cũ. Ảnh được nén tự động nên dung lượng tăng rất chậm." },
    { t: "Lưu trữ cuối học kỳ và dọn dữ liệu kỳ cũ", go: "dl",
      k: "luu tru cuoi hoc ky luu tru bang diem don du lieu ky cu xoa du lieu cu xoa bai lam cu xoa anh cu tai zip xuat excel hoc ky 1 hoc ky 2 cuoi nam giai phong dung luong",
      b: "Mở “Dung lượng & lưu trữ” → “Lưu trữ cuối học kỳ”:\n1. Chọn mốc lưu trữ (ví dụ Học kỳ I năm học…, hoặc chọn ngày): trang đếm số bài làm, ảnh, tệp nộp trước ngày đó.\n2. Bấm “Xuất bảng điểm ra Excel” và mở file kiểm tra.\n3. Bấm “Tải ảnh, tệp bài làm (.zip)” để giữ ảnh tự luận trên máy.\n4. “Dọn dữ liệu kỳ cũ”: gõ XÓA để xác nhận. Ảnh, tệp và bài làm của kỳ cũ bị xóa vĩnh viễn.\nLuôn giữ nguyên: tài khoản, danh sách lớp, đề thi, ngân hàng câu hỏi, Sổ điểm. Nút dọn chỉ mở khi bước 2 và 3 đã tải xong." }
]); } catch (e) {}
