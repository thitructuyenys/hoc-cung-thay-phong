/* Sổ điểm.
   Module quản trị "so-diem" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_sd.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  openSD: { get: () => openSD, configurable: true, enumerable: true },
});
// ===== Sổ điểm TT22 =====
const SD_COT = ["tx1", "tx2", "tx3", "tx4", "tx5", "gk", "ck"];
const SD_NHAN = { tx1: "TX1", tx2: "TX2", tx3: "TX3", tx4: "TX4", tx5: "TX5", gk: "GK1", ck: "CK1" };
const SD_O = [...SD_COT, "nhan_xet"]; // các ô gõ được, theo thứ tự cột
const SD_LS = "hctp_so_diem", SD_LS_DAU = "hctp_so_diem_dau";
const SD_MUC = [["Tốt", 7.95], ["Khá", 6.45], ["Đạt", 4.95]];
const SD = { dung: false, rows: [], sua: new Map(), sai: new Map(), chon: new Set(), lops: [], bo: null, luot: 0, hashCu: location.hash };

/* năm học: tháng 8 trở đi là năm học mới; học kỳ 2 từ tháng 2 đến tháng 7 */
function namHocHienTai(d) { d = d || new Date(); const y = d.getFullYear(); return d.getMonth() + 1 >= 8 ? y + "-" + (y + 1) : (y - 1) + "-" + y; }
/* hkHienTai: chuyển sang core/qt-khung.js (đợt B) */
function sdKhoi(lop) { const m = /^\s*(1[0-2]|[6-9])(?!\d)/.exec(String(lop || "")); return m ? m[1] : ""; }
// "7,5" hoặc "7.5" → 7.5; trống → null; sai → ok:false
function sdDiem(v) { const t = String(v ?? "").trim().replace(",", "."); if (!t) return { ok: true, v: null };
  if (!/^(\d{1,2}(\.\d*)?|\.\d+)$/.test(t)) return { ok: false }; const n = Number(t); if (!(n >= 0 && n <= 10)) return { ok: false };
  return { ok: true, v: Math.round(n * 10) / 10 }; }
const sdSo = (v) => (v == null || v === "" ? "" : String(Number(v)).replace(".", ","));
function sdDtb(o) { const tx = SD_COT.slice(0, 5).map((k) => o[k]).filter((x) => x != null && x !== "");
  if (o.gk == null || o.gk === "" || o.ck == null || o.ck === "" || !tx.length) return null;
  const s = tx.reduce((a, x) => a + Math.round(Number(x) * 10), 0) + 20 * Number(o.gk) + 30 * Number(o.ck); // tính theo phần mười cho khỏi lệch số lẻ
  return Math.round(Math.round(s) / (tx.length + 5)) / 10; }
function sdNgay(v) { v = String(v ?? "").trim(); let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v); if (m) return m[3].padStart(2, "0") + "/" + m[2].padStart(2, "0") + "/" + m[1];
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(v); return m ? m[1].padStart(2, "0") + "/" + m[2].padStart(2, "0") + "/" + m[3] : v; }
const sdSlug = (s) => QT.D.boDau(String(s || "")).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
// giá trị đang hiện của một ô (đã sửa hoặc gốc)
function sdGia(r, k) { const s = SD.sua.get(r.hs_id); if (s && k in s) return s[k]; return k === "nhan_xet" ? r.nhan_xet || "" : r[k] == null ? null : Number(r[k]); }
function sdHang(r) { const o = {}; SD_O.forEach((k) => (o[k] = SD.sai.has(r.hs_id + "|" + k) ? null : sdGia(r, k))); return o; }
const sdSoDoi = () => [...SD.sua.values()].reduce((a, o) => a + Object.keys(o).length, 0) + SD.sai.size;

/* ---------- khung màn hình ---------- */
function sdDung() {
  const v = QT.$("#vSD"); v.innerHTML = ""; SD.dung = true;
  const head = QT.el("div", "head"), tt = QT.el("div"); tt.append(QT.el("span", "eyebrow", "Lớp học"), QT.el("h1", "", "Sổ điểm"));
  const nut = QT.el("div", "row sd-nut");
  const bLuu = QT.btn("💾 Lưu", "btn", () => sdLuu(), "Lưu điểm (Ctrl+S)"); bLuu.id = "sdLuu";
  const bDe = QT.btn("📥 Đưa điểm bài thi vào sổ", "btn alt", () => sdDuaDe()); bDe.id = "sdDuaDe";
  const bTC = QT.btn("🎮 Đưa điểm trò chơi vào sổ", "btn alt", () => sdDuaTroChoi(), "Lấy kết quả một ván trò chơi có lưu điểm, quy đổi thang 10, ghi vào cột TX"); bTC.id = "sdDuaTC";
  const fi = QT.el("input"); fi.type = "file"; fi.accept = ".xlsx,.xls,.csv"; fi.hidden = true; fi.id = "sdFile"; fi.setAttribute("aria-label", "Chọn file danh sách lớp");
  fi.addEventListener("change", () => { const f = fi.files[0]; fi.value = ""; if (f) sdNhapDS(f); });
  const bDS = QT.btn("📄 Nhập danh sách từ file", "btn alt", async () => { if (await sdChoPhepDoi()) fi.click(); }, "Nhập danh sách lớp từ file Excel (đọc được file sổ điểm của trường, mỗi lớp một sheet)"); bDS.id = "sdNhapDS";
  const bX = QT.btn("⬇ Xuất Excel", "btn alt", () => sdXuat()); bX.id = "sdXuat";
  const bLT = QT.btn("📝 Luyện tập", "btn alt", () => sdLuyenTap(), "Xem điểm các bài luyện tập của lớp (không tính vào điểm kiểm tra)"); bLT.id = "sdLT";
  nut.append(bLuu, bDe, bTC, bLT, bDS, bX, fi); head.append(tt, nut);

  const loc = QT.el("div", "card sd-loc");
  const o = (nhan, ctl, cls) => { const f = QT.el("div", "field" + (cls ? " " + cls : "")), l = QT.el("label", "", nhan); l.htmlFor = ctl.id; f.append(l, ctl); loc.appendChild(f); return ctl; };
  const sel = (id) => { const s = QT.el("select", "inp"); s.id = id; return s; };
  o("Khối", sel("sdKhoi")); o("Lớp", sel("sdLop")); o("Môn", sel("sdMon"));
  const hk = o("Học kỳ", sel("sdHk")); [1, 2].forEach((k) => hk.appendChild(new Option("Học kỳ " + k, String(k))));
  const nam = QT.el("input", "inp"); nam.id = "sdNam"; nam.maxLength = 9; nam.placeholder = "VD: " + namHocHienTai(); nam.autocomplete = "off"; nam.inputMode = "numeric"; o("Năm học", nam, "sd-nam");

  const tts = QT.el("div", "sd-tt"); const t1 = QT.el("span", "", ""); t1.id = "sdTT"; const t2 = QT.el("span", "sd-doi", ""); t2.id = "sdDoi"; t2.hidden = true; t2.setAttribute("aria-live", "polite");
  const chu = QT.el("span", "sd-chu"); [["tu-de", "lấy từ bài thi"], ["khoa", "đã khóa"], ["doi", "chưa lưu"]].forEach(([c, t]) => { const x = QT.el("span", "sd-mau " + c); x.setAttribute("aria-hidden", "true"); chu.append(x, QT.el("span", "", t)); });
  tts.append(t1, t2, chu);
  const bulk = QT.el("div", "row bulk sd-bulk"); bulk.id = "sdBulk"; bulk.hidden = true;
  const wrap = QT.el("div", "tblwrap sd-wrap"), tb = QT.el("table", "sd-tbl"); tb.id = "sdTbl"; tb.append(QT.el("thead"), QT.el("tbody")); wrap.appendChild(tb);
  const m = QT.el("p", "msg"); m.id = "sdMsg";
  const goiY = QT.el("p", "hint sd-goiy"); goiY.innerHTML = "Gõ điểm từ 0 đến 10 (dấu phẩy hay dấu chấm đều được), bấm <b>Enter</b> hoặc phím mũi tên để sang ô khác, <b>Esc</b> để trả lại điểm cũ. Chép một khối điểm trong Excel rồi dán vào ô đầu tiên là điền cả khối. <b>ĐTBmhk</b> = (tổng điểm TX + 2 × GK + 3 × CK) : (số cột TX có điểm + 5), chỉ tính khi đã có GK, CK và ít nhất một điểm TX. Tích chọn học sinh để khóa điểm, ô đã khóa không sửa được.";
  v.append(head, loc, tts, bulk, wrap, m, goiY);

  const nho = (() => { try { return JSON.parse(localStorage.getItem(SD_LS) || "{}") || {}; } catch { return {}; } })();
  hk.value = String(nho.hk === 2 || nho.hk === "2" ? 2 : nho.hk ? 1 : QT.hkHienTai()); nam.value = /^\d{4}-\d{4}$/.test(nho.nam || "") ? nho.nam : namHocHienTai();
  SD.nho = nho;
  QT.$("#sdKhoi").addEventListener("change", async (e) => { if (!(await sdChoPhepDoi())) { e.target.value = SD.bo?.khoi ?? e.target.value; return; } sdVeLop(); sdTai(); });
  ["#sdLop", "#sdMon", "#sdHk"].forEach((s) => QT.$(s).addEventListener("change", async (e) => { if (!(await sdChoPhepDoi())) { const b = SD.bo || {}; e.target.value = String({ "#sdLop": b.lop, "#sdMon": b.mon, "#sdHk": b.hk }[s] ?? e.target.value); return; } sdTai(); }));
  nam.addEventListener("change", async () => { if (!(await sdChoPhepDoi())) { nam.value = SD.bo?.nam || nam.value; return; } sdTai(); });
  const tbody = tb.tBodies[0];
  tbody.addEventListener("input", (e) => { const i = e.target.closest?.(".sd-o"); if (i) sdGo(i); });
  tbody.addEventListener("keydown", sdPhim); tbody.addEventListener("paste", sdDan);
  tbody.addEventListener("focusin", (e) => { const i = e.target.closest?.(".sd-o"); if (i && i.dataset.c < 7) setTimeout(() => { try { if (document.activeElement === i) i.select(); } catch {} }, 0); });
  tbody.addEventListener("focusout", (e) => { const i = e.target.closest?.(".sd-o"); if (!i || +i.dataset.c >= 7) return; const p = sdDiem(i.value); if (p.ok && i.value !== sdSo(p.v)) i.value = sdSo(p.v); });
  v.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) { e.preventDefault(); sdLuu(); } });
}
function sdVeMon() {
  const s = QT.$("#sdMon"), v = s.value || SD.bo?.mon || SD.nho?.mon; s.innerHTML = "";
  QT.monDuoc().forEach(([k, t]) => s.appendChild(new Option(t, k)));
  if (v && ![...s.options].some((o) => o.value === v) && QT.MON[v]) s.appendChild(new Option(QT.MON[v], v));
  s.value = v && [...s.options].some((o) => o.value === v) ? v : QT.monDau();
}
function sdVeKhoi() {
  const s = QT.$("#sdKhoi"), v = s.value || SD.bo?.khoi || SD.nho?.khoi; s.innerHTML = "";
  const ks = [...new Set(SD.lops.map((l) => sdKhoi(l.lop)).filter(Boolean))].sort((a, b) => a - b); const khac = SD.lops.some((l) => !sdKhoi(l.lop));
  (ks.length ? ks : ["10", "11", "12"]).forEach((k) => s.appendChild(new Option("Khối " + k, k))); if (khac) s.appendChild(new Option("Lớp khác", "khac"));
  const lopNho = SD.bo?.lop || SD.nho?.lop, kLop = lopNho && SD.lops.some((l) => l.lop === lopNho) ? sdKhoi(lopNho) || "khac" : "";
  const muon = v && [...s.options].some((o) => o.value === v) && (!kLop || kLop === v) ? v : kLop;
  s.value = muon && [...s.options].some((o) => o.value === muon) ? muon : (ks.find((k) => SD.lops.some((l) => sdKhoi(l.lop) === k)) || s.options[0]?.value || "");
}
function sdVeLop() {
  const s = QT.$("#sdLop"), v = s.value || SD.bo?.lop || SD.nho?.lop, k = QT.$("#sdKhoi").value; s.innerHTML = "";
  const ds = SD.lops.filter((l) => (k === "khac" ? !sdKhoi(l.lop) : sdKhoi(l.lop) === k)).sort((a, b) => String(a.lop).localeCompare(String(b.lop), "vi", { numeric: true }));
  if (!ds.length) s.appendChild(new Option(SD.lops.length ? "Khối này chưa có lớp" : "Chưa có lớp nào", ""));
  ds.forEach((l) => s.appendChild(new Option(l.lop + (l.so_hs != null ? " (" + l.so_hs + " em)" : ""), l.lop)));
  s.value = v && ds.some((l) => l.lop === v) ? v : ds[0]?.lop || "";
}
async function sdTaiLop() {
  const { data, error } = await QT.sb.rpc("ds_lop"); if (error) { QT.msg(QT.$("#sdMsg"), QT.viErr(error)); SD.lops = []; } else SD.lops = data || [];
  sdVeKhoi(); sdVeLop();
}
async function openSD() {
  QT.setNav("sd"); QT.show("vSD"); SD.hashCu = location.hash;
  if (!SD.dung) sdDung(); sdVeMon();
  if (sdSoDoi() && SD.bo) return; // đang sửa dở thì giữ nguyên bảng
  QT.msg(QT.$("#sdMsg"), "Đang tải...", true);
  await sdTaiLop(); await sdTai();
}

/* ---------- tải và vẽ bảng ---------- */
function sdLoc() { return { khoi: QT.$("#sdKhoi").value, lop: QT.$("#sdLop").value, mon: QT.$("#sdMon").value, hk: +QT.$("#sdHk").value || 1, nam: QT.$("#sdNam").value.trim().replace(/\s+/g, "").replace(/[–—_/]/g, "-") }; }
async function sdTai() {
  const b = sdLoc(), luot = ++SD.luot;
  if (!/^\d{4}-\d{4}$/.test(b.nam) || +b.nam.slice(5) !== +b.nam.slice(0, 4) + 1) { QT.msg(QT.$("#sdMsg"), "Năm học ghi dạng " + namHocHienTai() + "."); QT.$("#sdNam").focus(); return; }
  QT.$("#sdNam").value = b.nam;
  try { localStorage.setItem(SD_LS, JSON.stringify(b)); } catch {}
  SD.sua.clear(); SD.sai.clear();
  if (!b.lop) { SD.rows = []; SD.bo = b; sdVe(); QT.msg(QT.$("#sdMsg"), ""); return; }
  QT.msg(QT.$("#sdMsg"), "Đang tải sổ điểm...", true);
  const { data, error } = await QT.sb.rpc("so_diem_lop", { p_lop: b.lop, p_mon: b.mon, p_hk: b.hk, p_nam: b.nam });
  if (luot !== SD.luot) return;
  if (error) { SD.rows = []; SD.bo = b; sdVe(); QT.msg(QT.$("#sdMsg"), /so_diem_lop|does not exist/.test(error.message || "") ? "Máy chủ chưa có chức năng sổ điểm." : QT.viErr(error)); return; }
  SD.rows = (data || []).map((r) => ({ ...r, khoa: Array.isArray(r.khoa) ? r.khoa : [], nguon: r.nguon && typeof r.nguon === "object" ? r.nguon : {} }));
  SD.bo = b; const co = new Set(SD.rows.map((r) => r.hs_id)); [...SD.chon].forEach((id) => { if (!co.has(id)) SD.chon.delete(id); });
  QT.msg(QT.$("#sdMsg"), ""); sdVe();
}
function sdVe() {
  const t = QT.$("#sdTbl"), th = t.tHead, tb = t.tBodies[0]; th.innerHTML = ""; tb.innerHTML = "";
  const r1 = QT.el("tr"), r2 = QT.el("tr"), h = (tr, txt, cls, rs, cs, title) => { const c = QT.el("th", cls || "", txt); if (rs) c.rowSpan = rs; if (cs) c.colSpan = cs; if (title) c.title = title; tr.appendChild(c); return c; };
  const ca = QT.el("input"); ca.type = "checkbox"; ca.id = "sdChonHet"; ca.setAttribute("aria-label", "Chọn cả lớp");
  h(r1, null, "ck", 2).appendChild(ca);
  h(r1, "STT", "", 2); h(r1, "Mã HS", "", 2); h(r1, "Họ và tên", "sd-ten", 2); h(r1, "Ngày sinh", "", 2);
  h(r1, "ĐĐGtx", "sd-nhom", 0, 5, "Điểm đánh giá thường xuyên"); h(r1, "ĐĐGgk", "", 0, 0, "Điểm đánh giá giữa kỳ"); h(r1, "ĐĐGck", "", 0, 0, "Điểm đánh giá cuối kỳ");
  h(r1, "ĐTBmhk", "", 2, 0, "Điểm trung bình môn học kỳ"); h(r1, "Nhận xét", "", 2);
  SD_COT.forEach((k) => h(r2, SD_NHAN[k], "sd-c"));
  th.append(r1, r2);
  ca.addEventListener("change", () => { SD.rows.forEach((r) => (ca.checked ? SD.chon.add(r.hs_id) : SD.chon.delete(r.hs_id))); sdVeChon(); });
  if (!SD.rows.length) {
    const b = SD.bo || {};
    QT.emptyRow(tb, 15, !SD.lops.length ? "Chưa có danh sách lớp. Bấm “📄 Nhập danh sách từ file” (file sổ điểm của trường hoặc file Excel có cột Họ và tên) hoặc thêm lớp ở mục Danh sách lớp." : !b.lop ? "Thầy chọn lớp để xem sổ điểm." : "Lớp " + b.lop + " chưa có học sinh.");
    sdVeChon(); sdCapNhat(); return;
  }
  SD.rows.forEach((r, i) => {
    const tr = QT.el("tr"); tr.dataset.i = i;
    const c0 = QT.el("td", "ck"), cb = QT.el("input"); cb.type = "checkbox"; cb.className = "sd-ck"; cb.checked = SD.chon.has(r.hs_id); cb.setAttribute("aria-label", "Chọn " + r.ho_ten);
    cb.addEventListener("change", () => { cb.checked ? SD.chon.add(r.hs_id) : SD.chon.delete(r.hs_id); sdVeChon(); }); c0.appendChild(cb);
    const ten = QT.el("td", "sd-ten", r.ho_ten); ten.title = r.ho_ten;
    tr.append(c0, QT.el("td", "num sd-x", String(r.stt ?? i + 1)), QT.el("td", "sd-x sd-ma", r.ma_hs || ""), ten, QT.el("td", "sd-x nw", sdNgay(r.ngay_sinh)));
    SD_O.forEach((k, j) => {
      const td = QT.el("td", k === "nhan_xet" ? "sd-nx" : "sd-d"), inp = QT.el("input", "sd-o"); inp.type = "text"; inp.dataset.r = i; inp.dataset.c = j;
      inp.autocomplete = "off"; inp.spellcheck = false;
      if (k === "nhan_xet") { inp.maxLength = 500; inp.value = sdGia(r, k); inp.setAttribute("aria-label", "Nhận xét của " + r.ho_ten); }
      else { inp.inputMode = "decimal"; inp.maxLength = 5; inp.value = SD.sai.get(r.hs_id + "|" + k) ?? sdSo(sdGia(r, k)); inp.setAttribute("aria-label", SD_NHAN[k] + " của " + r.ho_ten);
        const ng = r.nguon?.[k]; if (ng) { td.classList.add("tu-de"); td.title = "Lấy từ bài thi" + (ng.ten ? ": " + ng.ten : ""); }
        if (r.khoa.includes(k)) { td.classList.add("khoa"); inp.readOnly = true; td.title = "Điểm đã khóa" + (ng?.ten ? " · lấy từ bài thi: " + ng.ten : "") + (QT.laQT ? ". Chọn em này rồi bấm Mở khóa để sửa." : ". Chỉ quản trị mở khóa được."); } }
      td.appendChild(inp); tr.appendChild(td); sdToO(td, r, k);
    });
    const dt = QT.el("td", "sd-dtb"); dt.dataset.i = i; tr.insertBefore(dt, tr.lastChild); sdVeDtb(i, dt);
    tb.appendChild(tr);
  });
  sdVeChon(); sdCapNhat();
  window.requestAnimationFrame?.(() => { const a = r1.offsetHeight; if (a) t.style.setProperty("--sd-h1", a + "px"); });
}
function sdToO(td, r, k) { const s = SD.sua.get(r.hs_id), sai = SD.sai.has(r.hs_id + "|" + k); td.classList.toggle("doi", !!s && k in s && !sai); td.classList.toggle("sai", sai);
  const i = td.querySelector(".sd-o"); if (i) { if (sai) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid"); } }
function sdVeDtb(i, td) { td = td || QT.$('#sdTbl td.sd-dtb[data-i="' + i + '"]'); if (!td) return; const r = SD.rows[i], d = sdDtb(sdHang(r)); td.textContent = d == null ? "" : sdSo(d.toFixed(1)).replace(/^(\d+)$/, "$1,0");
  td.title = d == null ? "Chưa đủ điểm để tính (cần GK, CK và ít nhất một điểm TX)" : ""; }
function sdCapNhat() {
  const n = sdSoDoi(), d = QT.$("#sdDoi"), b = SD.bo || {};
  d.hidden = !n; d.textContent = "● " + n + " ô chưa lưu" + (SD.sai.size ? " (" + SD.sai.size + " ô điểm chưa đúng)" : "");
  QT.$("#sdLuu").classList.toggle("orange", !!n); QT.$("#sdLuu").textContent = n ? "💾 Lưu (" + n + ")" : "💾 Lưu";
  const co = SD.rows.filter((r) => sdDtb(sdHang(r)) != null).length;
  QT.$("#sdTT").textContent = SD.rows.length ? "Lớp " + b.lop + " · " + (QT.MON[b.mon] || b.mon) + " · Học kỳ " + b.hk + " · " + b.nam + " · " + SD.rows.length + " học sinh · " + co + " em đã có ĐTBmhk" : "";
}
function sdVeChon() {
  const ca = QT.$("#sdChonHet"), n = SD.rows.filter((r) => SD.chon.has(r.hs_id)).length;
  if (ca) { ca.checked = !!SD.rows.length && n === SD.rows.length; ca.indeterminate = n > 0 && n < SD.rows.length; }
  QT.$$("#sdTbl tbody tr").forEach((tr) => { const r = SD.rows[+tr.dataset.i]; if (!r) return; const on = SD.chon.has(r.hs_id); tr.classList.toggle("chon", on); const c = tr.querySelector(".sd-ck"); if (c) c.checked = on; });
  const bar = QT.$("#sdBulk"); bar.innerHTML = ""; bar.hidden = !n; if (!n) return;
  bar.appendChild(QT.el("b", "", "Đã chọn " + n + " em"));
  bar.appendChild(QT.btn("🔒 Khóa điểm", "btn sm", () => sdKhoa(true)));
  if (QT.laQT) bar.appendChild(QT.btn("🔓 Mở khóa", "btn alt sm", () => sdKhoa(false)));
  bar.appendChild(QT.btn("🧹 Xóa điểm", "btn danger sm", () => sdXoaDiem(), "Xóa các điểm chưa khóa của các em đã chọn (bấm Lưu mới ghi vào sổ)"));
  bar.appendChild(QT.btn("Bỏ chọn", "btn alt sm", () => { SD.chon.clear(); sdVeChon(); }));
}
/* Đợt M (thầy Phong 23/12 "tất cả các tính năng đều có đáp ứng thêm xóa sửa"): xóa điểm các em đã chọn; ô đã khóa giữ nguyên */
async function sdXoaDiem() {
  const ds = SD.rows.map((r, i) => [r, i]).filter(([r]) => SD.chon.has(r.hs_id)); if (!ds.length) return;
  const n = ds.reduce((a, [r]) => a + SD_COT.filter((k) => r[k] != null && r[k] !== "" && !r.khoa.includes(k)).length, 0);
  if (!n) return QT.toast("Các em đã chọn không có điểm nào xóa được (điểm đã khóa thì mở khóa trước).");
  if (!(await QT.dialog("🧹 Xóa điểm của " + ds.length + " em?", "Xóa " + n + " điểm chưa khóa. Điểm đã khóa giữ nguyên. Thầy cô bấm 💾 Lưu thì mới ghi vào sổ, chưa lưu thì tải lại là còn.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa điểm", v: 1, cls: "danger" }]))) return;
  ds.forEach(([r, i]) => SD_COT.forEach((k) => { if (!r.khoa.includes(k)) { sdGhi(i, k, ""); const o = sdO(i, SD_O.indexOf(k)); if (o) { o.value = ""; sdToO(o.parentNode, r, k); } } }));
  ds.forEach(([, i]) => sdVeDtb(i)); sdCapNhat(); QT.toast("Đã xóa " + n + " điểm. Bấm 💾 Lưu để ghi vào sổ.");
}

/* ---------- gõ, di chuyển, dán ---------- */
function sdGhi(i, k, raw) { // trả về "sai" nếu điểm không hợp lệ
  const r = SD.rows[i], key = r.hs_id + "|" + k; let s = SD.sua.get(r.hs_id) || {};
  if (k === "nhan_xet") { const v = String(raw ?? "").slice(0, 500); if (v === (r.nhan_xet || "")) delete s[k]; else s[k] = v; }
  else { const p = sdDiem(raw); if (!p.ok) { SD.sai.set(key, String(raw)); delete s[k]; if (Object.keys(s).length) SD.sua.set(r.hs_id, s); else SD.sua.delete(r.hs_id); return "sai"; }
    SD.sai.delete(key); const goc = r[k] == null ? null : Number(r[k]); if (p.v === goc) delete s[k]; else s[k] = p.v; }
  if (Object.keys(s).length) SD.sua.set(r.hs_id, s); else SD.sua.delete(r.hs_id);
  return "ok";
}
function sdGo(inp) { if (inp.readOnly) return; const i = +inp.dataset.r, k = SD_O[+inp.dataset.c]; sdGhi(i, k, inp.value); sdToO(inp.parentNode, SD.rows[i], k); if (k !== "nhan_xet") sdVeDtb(i); sdCapNhat(); }
function sdO(i, j) { return QT.$('#sdTbl .sd-o[data-r="' + i + '"][data-c="' + j + '"]'); }
function sdDen(i, j) { if (i < 0 || i >= SD.rows.length || j < 0 || j >= SD_O.length) return false; const x = sdO(i, j); if (!x) return false; x.focus(); try { x.select(); } catch {} return true; }
function sdPhim(e) {
  const inp = e.target.closest?.(".sd-o"); if (!inp) return; const i = +inp.dataset.r, j = +inp.dataset.c, diem = j < 7;
  const dau = inp.selectionStart === 0 && inp.selectionEnd === 0 || (inp.selectionStart === 0 && inp.selectionEnd === inp.value.length), cuoi = inp.selectionEnd === inp.value.length;
  if (e.key === "Enter") { e.preventDefault(); sdDen(i + (e.shiftKey ? -1 : 1), j); }
  else if (e.key === "ArrowDown") { e.preventDefault(); sdDen(i + 1, j); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sdDen(i - 1, j); }
  else if (e.key === "ArrowLeft" && (diem || dau)) { if (sdDen(i, j - 1)) e.preventDefault(); }
  else if (e.key === "ArrowRight" && (diem || cuoi)) { if (sdDen(i, j + 1)) e.preventDefault(); }
  else if (e.key === "Escape" && !inp.readOnly) { const r = SD.rows[i], k = SD_O[j], s = SD.sua.get(r.hs_id); if (!(s && k in s) && !SD.sai.has(r.hs_id + "|" + k)) return;
    e.preventDefault(); e.stopPropagation(); inp.value = k === "nhan_xet" ? r.nhan_xet || "" : sdSo(r[k]); sdGo(inp); try { inp.select(); } catch {} }
}
function sdDan(e) {
  const inp = e.target.closest?.(".sd-o"); if (!inp) return;
  const txt = String(e.clipboardData?.getData("text/plain") ?? ""), bo = txt.replace(/\r/g, "").replace(/\n+$/, "");
  if (!/[\t\n]/.test(bo)) return; // dán một giá trị thì để trình duyệt tự xử lý
  e.preventDefault();
  const i0 = +inp.dataset.r, j0 = +inp.dataset.c; let ghi = 0, khoa = 0, sai = 0, ngoai = 0;
  bo.split("\n").forEach((dong, di) => dong.split("\t").forEach((v, dj) => {
    const i = i0 + di, j = j0 + dj; if (i >= SD.rows.length || j >= SD_O.length) { if (String(v).trim()) ngoai++; return; }
    const o = sdO(i, j); if (!o) return; if (o.readOnly) { khoa++; return; }
    const k = SD_O[j]; o.value = k === "nhan_xet" ? String(v).trim() : String(v).trim();
    if (sdGhi(i, k, o.value) === "sai") sai++; else { ghi++; if (k !== "nhan_xet") o.value = sdSo(sdDiem(o.value).v); }
    sdToO(o.parentNode, SD.rows[i], k); if (k !== "nhan_xet") sdVeDtb(i);
  }));
  sdCapNhat();
  const t = ["Đã dán " + ghi + " ô"]; if (sai) t.push(sai + " ô không phải điểm từ 0 đến 10 (tô đỏ)"); if (khoa) t.push(khoa + " ô đã khóa nên bỏ qua"); if (ngoai) t.push(ngoai + " ô thừa ra ngoài bảng");
  QT.toast(t.join(", ") + ". Bấm Lưu để ghi vào sổ.");
}

/* ---------- lưu, hỏi khi rời ---------- */
function sdHoiLuu(tieuDe) { return QT.dialog(tieuDe, "Sổ điểm còn " + sdSoDoi() + " ô chưa lưu. Thầy muốn làm gì?", [{ t: "Ở lại", v: 0, cls: "alt", esc: 1 }, { t: "Bỏ thay đổi", v: 1, cls: "danger" }, { t: "Lưu rồi tiếp tục", v: 2 }]); }
async function sdChoPhepDoi() { if (!sdSoDoi()) return true; const k = await sdHoiLuu("Đổi sổ điểm?"); if (!k) return false; if (k === 2) return await sdLuu(); SD.sua.clear(); SD.sai.clear(); return true; }
async function sdLuu() {
  const b = SD.bo; if (!b || !SD.rows.length) { QT.toast("Chưa có sổ điểm để lưu."); return false; }
  if (SD.sai.size) { QT.toast("Còn " + SD.sai.size + " ô điểm chưa đúng. Điểm phải từ 0 đến 10, thầy sửa các ô tô đỏ rồi lưu lại."); const [k] = [...SD.sai.keys()]; const [id, c] = k.split("|"); const i = SD.rows.findIndex((r) => String(r.hs_id) === id); sdDen(i, SD_O.indexOf(c)); return false; }
  if (!SD.sua.size) { QT.toast("Sổ điểm không có thay đổi nào cần lưu."); return true; }
  const p_rows = [...SD.sua].map(([hs_id, o]) => { const x = { hs_id }; Object.entries(o).forEach(([k, v]) => (x[k] = v == null ? "" : v)); return x; });
  const n = sdSoDoi(); QT.$("#sdLuu").disabled = true; QT.msg(QT.$("#sdMsg"), "Đang lưu " + n + " ô...", true);
  try {
    const { data, error } = await QT.sb.rpc("luu_so_diem", { p_mon: b.mon, p_hk: b.hk, p_nam: b.nam, p_rows });
    if (error) throw error;
    SD.sua.clear(); SD.sai.clear(); QT.msg(QT.$("#sdMsg"), ""); await sdTai();
    const kh = +(data?.khoa || 0), luu = data?.luu ?? n;
    QT.toast("Đã lưu " + luu + " ô vào sổ điểm" + (kh ? ". " + kh + " ô đã khóa nên giữ nguyên điểm cũ." : "."));
    return true;
  } catch (e) { QT.msg(QT.$("#sdMsg"), QT.viErr(e)); return false; }
  finally { QT.$("#sdLuu").disabled = false; }
}
addEventListener("beforeunload", (e) => { if (sdSoDoi() && !QT.$("#vSD").hidden) { e.preventDefault(); e.returnValue = ""; } });
addEventListener("hashchange", async () => { // rời Sổ điểm khi còn ô chưa lưu
  const cu = SD.hashCu; SD.hashCu = location.hash;
  if (!/^#sd(\/|$)/.test(cu || "") || /^#sd(\/|$)/.test(location.hash) || !sdSoDoi()) return;
  const dich = location.hash; SD.hashCu = "#sd";
  await new Promise((r) => setTimeout(r, 0)); // để màn kia mở xong rồi mới quay lại sổ điểm
  history.replaceState(null, "", "#sd"); QT.setNav("sd"); QT.show("vSD");
  const k = await sdHoiLuu("Rời sổ điểm?"); if (!k) return;
  if (k === 2 && !(await sdLuu())) return;
  if (k === 1) { SD.sua.clear(); SD.sai.clear(); }
  location.hash = dich;
});

/* ---------- khóa / mở khóa ---------- */
async function sdKhoa(khoa) {
  const b = SD.bo, rs = SD.rows.filter((r) => SD.chon.has(r.hs_id)); if (!b || !rs.length) return;
  if (!khoa && !QT.laQT) return QT.toast("Chỉ quản trị mở khóa được điểm.");
  const f = QT.el("div"); f.appendChild(QT.el("p", "", (khoa ? "Khóa" : "Mở khóa") + " điểm của " + rs.length + " em đã chọn (lớp " + b.lop + ", " + (QT.MON[b.mon] || b.mon) + ", học kỳ " + b.hk + "). Chọn các cột:"));
  const g = QT.el("div", "sd-cots"), cks = SD_COT.map((k) => { const l = QT.el("label", "sd-cot"), c = QT.el("input"); c.type = "checkbox"; c.value = k; c.checked = true; l.append(c, QT.el("span", "", SD_NHAN[k])); g.appendChild(l); return c; });
  f.appendChild(g); f.appendChild(QT.el("p", "hint", khoa ? "Ô đã khóa không gõ, dán hay tự ghi điểm từ bài thi được nữa. Chỉ quản trị mở khóa được." : "Sau khi mở khóa, giáo viên sửa được điểm các ô này."));
  const ok = await QT.dialog(khoa ? "Khóa điểm?" : "Mở khóa điểm?", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: khoa ? "🔒 Khóa" : "🔓 Mở khóa", v: 1, check: () => { if (!cks.some((c) => c.checked)) { QT.toast("Chưa chọn cột nào."); return false; } return true; } }]);
  if (!ok) return; const cot = cks.filter((c) => c.checked).map((c) => c.value);
  if (sdSoDoi() && !(await sdLuu())) return;
  const ids = new Set(rs.map((r) => r.hs_id)); rs.length = 0; SD.rows.forEach((r) => { if (ids.has(r.hs_id)) rs.push(r); }); if (!rs.length) return;
  try {
    if (khoa) { // em chưa có dòng điểm nào thì tạo dòng trống để khóa được
      const trong = rs.filter((r) => SD_COT.every((k) => r[k] == null) && !r.nhan_xet && !r.khoa.length && !Object.keys(r.nguon || {}).length);
      if (trong.length) { const { error } = await QT.sb.rpc("luu_so_diem", { p_mon: b.mon, p_hk: b.hk, p_nam: b.nam, p_rows: trong.map((r) => ({ hs_id: r.hs_id, nhan_xet: "" })) }); if (error) throw error; } }
    const { data, error } = await QT.sb.rpc("khoa_so_diem", { p_mon: b.mon, p_hk: b.hk, p_nam: b.nam, p_hs: rs.map((r) => r.hs_id), p_cot: cot, p_khoa: !!khoa });
    if (error) throw error;
    QT.toast("Đã " + (khoa ? "khóa" : "mở khóa") + " cột " + cot.map((k) => SD_NHAN[k]).join(", ") + " của " + (data ?? rs.length) + " em.");
    SD.chon.clear(); await sdTai();
  } catch (e) { QT.toast(QT.viErr(e)); }
}

/* ---------- đưa điểm bài thi vào sổ ---------- */
async function sdDuaDe() {
  if (!(await sdChoPhepDoi())) return;
  try { await QT.loadDes(); } catch (e) { return QT.toast(QT.viErr(e)); }
  const b = SD.bo || sdLoc(), ds = QT.des.filter((d) => d.so_diem_cot && (QT.laQT || !d.tao_boi || d.tao_boi === QT.user?.id))
    .sort((x, y) => (y.mon === b.mon) - (x.mon === b.mon));
  if (!ds.length) return QT.dialog("Chưa có đề nào ghi vào sổ", "Thầy mở đề cần lấy điểm, ở mục “2. Cách thi” chọn “Ghi điểm vào Sổ điểm” (TX1 … CK1) và học kỳ, rồi bấm Lưu đề. Sau đó quay lại đây bấm nút này. Từ lúc đó, em nào nộp bài thì điểm tự vào sổ.", [{ t: "Đã hiểu", v: 1 }]);
  const f = QT.el("div"), s = QT.el("select", "inp"); s.id = "sdChonDe"; s.setAttribute("aria-label", "Chọn đề");
  ds.forEach((d) => s.appendChild(new Option(d.tieu_de + " → " + (SD_NHAN[d.so_diem_cot] || d.so_diem_cot) + (d.so_diem_hk ? " · HK" + d.so_diem_hk : "") + (d.mon !== b.mon ? " · " + (QT.MON[d.mon] || d.mon) : ""), d.id)));
  f.append(QT.el("p", "", "Chọn đề thi:"), s, QT.el("p", "hint", "Lấy điểm cao nhất của mỗi em đã nộp bài (đổi về thang 10), ghi vào cột đã chọn trong sổ của môn đó. Em phải có trong danh sách lớp. Ô đã khóa giữ nguyên."));
  if (!(await QT.dialog("Đưa điểm bài thi vào sổ", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đưa điểm vào sổ", v: 1 }]))) return;
  const de = ds.find((d) => String(d.id) === s.value); if (!de) return;
  QT.msg(QT.$("#sdMsg"), "Đang đưa điểm vào sổ...", true);
  const { data, error } = await QT.sb.rpc("dua_de_vao_so", { p_de: de.id });
  if (error) { QT.msg(QT.$("#sdMsg"), ""); return QT.toast(QT.viErr(error)); }
  const ghi = +(data?.ghi || 0), kh = +(data?.khoa || 0), ko = +(data?.khong_ds || 0);
  const t = ["Đã ghi điểm “" + de.tieu_de + "” vào cột " + (SD_NHAN[de.so_diem_cot] || de.so_diem_cot) + " cho " + ghi + " em."];
  if (kh) t.push(kh + " em có ô đã khóa nên giữ nguyên.");
  if (ko) t.push(ko + " em đã nộp bài nhưng chưa tìm thấy trong danh sách lớp (thầy kiểm tra họ tên, lớp hoặc email ở Danh sách lớp).");
  QT.msg(QT.$("#sdMsg"), ""); QT.toast(t.join(" ")); await sdTai();
}

/* ---------- đưa điểm một ván trò chơi vào sổ (GV duyệt từng ván) ---------- */
async function sdDuaTroChoi() {
  if (!(await sdChoPhepDoi())) return;
  const b = SD.bo || sdLoc(); if (!b.lop || !b.mon) return QT.toast("Thầy cô chọn lớp và môn trước.");
  const { data: vans, error } = await QT.sb.rpc("ds_van_tro_choi", { p_lop: b.lop, p_so: 50 });
  if (error) return QT.toast(/ds_van_tro_choi|does not exist/.test(error.message || "") ? "Máy chủ chưa có chức năng ván trò chơi." : QT.viErr(error));
  const ds = (vans || []).filter((v) => +v.so_hs > 0);
  if (!ds.length) return QT.dialog("Chưa có ván trò chơi nào của lớp " + b.lop, "Ở trang Trò chơi, thầy cô bật “Lưu điểm vào sổ” khi mở phòng chiếu lên lớp. Học sinh đăng nhập tài khoản có lớp rồi vào phòng bằng điện thoại. Hết ván, quay lại đây bấm nút này.", [{ t: "Đã hiểu", v: 1 }]);
  const ngay = (t) => new Date(t).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const f = QT.el("div", "fm"), sv = QT.el("select", "inp"), sc = QT.el("select", "inp"), xem = QT.el("div", "sd-tc-xem");
  sv.id = "sdChonVan"; sc.id = "sdChonCot"; sv.setAttribute("aria-label", "Chọn ván"); sc.setAttribute("aria-label", "Chọn cột điểm");
  ds.forEach((v) => sv.appendChild(new Option((v.ten_tro || v.tro) + " · " + ngay(v.mo_luc) + " · " + v.so_hs + " em" + (v.vao_so ? " · đã vào " + (SD_NHAN[v.vao_so.cot] || v.vao_so.cot) : ""), v.id)));
  ["tx1", "tx2", "tx3", "tx4", "tx5"].forEach((k) => sc.appendChild(new Option(SD_NHAN[k] || k.toUpperCase(), k)));
  const nhan = (t, ctl) => { const d = QT.el("div", "field"), l = QT.el("label", "", t); l.htmlFor = ctl.id; d.append(l, ctl); return d; };
  let kq = [];
  const tai = async () => { xem.innerHTML = ""; xem.appendChild(QT.el("p", "hint", "Đang tải kết quả...")); const r = await QT.sb.rpc("ket_qua_van", { p_van: +sv.value });
    xem.innerHTML = ""; if (r.error) { xem.appendChild(QT.el("p", "msg err", QT.viErr(r.error))); kq = []; return; } kq = r.data || [];
    const bang = QT.el("table", "sd-tc-bang"); const h = QT.el("tr"); ["Học sinh", "Đúng", "Điểm 10"].forEach((x) => h.appendChild(QT.el("th", "", x))); bang.appendChild(h);
    kq.forEach((x) => { const tr = QT.el("tr"); const ten = QT.el("td", "", x.ho_ten || ""); if (!x.ds_id) ten.appendChild(QT.el("span", "pill o", "chưa có trong DS lớp"));
      tr.append(ten, QT.el("td", "", (x.so_dung ?? 0) + "/" + (x.so_cau ?? 0)), QT.el("td", "", x.diem10 == null ? "" : String(x.diem10).replace(".", ","))); bang.appendChild(tr); });
    const w = QT.el("div", "tblwrap"); w.style.maxHeight = "40vh"; w.appendChild(bang); xem.appendChild(w); };
  sv.addEventListener("change", tai);
  f.append(nhan("Ván trò chơi", sv), nhan("Ghi vào cột", sc), QT.el("p", "hint", "Điểm 10 = số câu đúng ÷ số câu × 10. Ghi vào sổ môn " + (QT.MON[b.mon] || b.mon) + ", học kỳ " + b.hk + ", năm " + b.nam + ". Ô đã khóa giữ nguyên. Em chưa có trong danh sách lớp sẽ bị bỏ qua."), xem);
  tai();
  if (!(await QT.dialog("Đưa điểm trò chơi vào sổ", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đưa điểm vào sổ", v: 1 }]))) return;
  const van = ds.find((v) => String(v.id) === sv.value); if (!van) return;
  if (van.vao_so && !(await QT.dialog("Ván này đã đưa vào sổ", "Ván này đã ghi vào cột " + (SD_NHAN[van.vao_so.cot] || van.vao_so.cot) + ". Ghi lần nữa vào cột " + (SD_NHAN[sc.value] || sc.value) + "?", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Ghi lại", v: 1 }]))) return;
  QT.msg(QT.$("#sdMsg"), "Đang đưa điểm vào sổ...", true);
  const { data, error: e2 } = await QT.sb.rpc("dua_tro_choi_vao_so", { p_van: van.id, p_cot: sc.value, p_mon: b.mon, p_hk: b.hk, p_nam: b.nam });
  QT.msg(QT.$("#sdMsg"), ""); if (e2) return QT.toast(QT.viErr(e2));
  const t = ["Đã ghi điểm “" + (van.ten_tro || van.tro) + "” vào cột " + (SD_NHAN[sc.value] || sc.value) + " cho " + (+data?.ghi || 0) + " em."];
  if (+data?.khoa) t.push(data.khoa + " em có ô đã khóa nên giữ nguyên.");
  if (+data?.khong_ds) t.push(data.khong_ds + " em chưa có trong danh sách lớp.");
  QT.toast(t.join(" ")); await sdTai();
}

/* ---------- nhập danh sách lớp từ file ---------- */
async function sdNhapDS(f) {
  const lops = await QT.nhapDanhSachFile(f); if (!lops) return;
  await sdTaiLop();
  if (lops.length) { const l = lops[0]; QT.$("#sdKhoi").value = sdKhoi(l) || "khac"; sdVeLop(); if ([...QT.$("#sdLop").options].some((o) => o.value === l)) QT.$("#sdLop").value = l; }
  await sdTai();
}

/* ---------- xuất Excel đúng khung sổ điểm của trường ---------- */
function sdXml(s) { return String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
function sdCotChu(n) { let s = ""; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
function sdTachTen(t) { const p = String(t || "").trim().split(/\s+/).filter(Boolean); const ten = p.pop() || ""; return [p.join(" "), ten]; }
// o: { dong1, dong2, mon (tên môn), hk, nam, khoi, lop, rows: [{stt, ma_hs, ho_ten, ngay_sinh, tx1..ck, nhan_xet}] } → Promise<Uint8Array>
async function sdXlsx(o) {
  if (!window.JSZip) await QT.loadScript(QT.JSZIP_URL);
  const n = o.rows.length, R0 = 8, RN = R0 + n - 1, S = R0 + n; // S: dòng "THỐNG KÊ"
  const hang = new Map(), merge = [];
  const dat = (r, c, xml) => { if (!hang.has(r)) hang.set(r, new Map()); hang.get(r).set(c, xml); };
  const ref = (r, c) => sdCotChu(c) + r;
  const chu = (r, c, s, v) => dat(r, c, '<c r="' + ref(r, c) + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + sdXml(v) + "</t></is></c>");
  const so = (r, c, s, v) => dat(r, c, v == null || v === "" || isNaN(v) ? '<c r="' + ref(r, c) + '" s="' + s + '"/>' : '<c r="' + ref(r, c) + '" s="' + s + '"><v>' + Number(v) + "</v></c>");
  const ct = (r, c, s, f, v) => dat(r, c, v == null || v === "" ? '<c r="' + ref(r, c) + '" s="' + s + '" t="str"><f>' + sdXml(f) + "</f><v></v></c>" : '<c r="' + ref(r, c) + '" s="' + s + '"><f>' + sdXml(f) + "</f><v>" + Number(v) + "</v></c>");
  const trong = (r, c1, c2, s) => { for (let c = c1; c <= c2; c++) if (!hang.get(r)?.has(c)) so(r, c, s, null); };
  const gop = (a, b) => merge.push(a + ":" + b);
  // 4 dòng đầu
  chu(1, 1, 15, o.dong1 || ""); gop("A1", "F1"); chu(2, 1, 1, o.dong2 || ""); gop("A2", "F2");
  chu(3, 1, 2, "BẢNG ĐIỂM CHI TIẾT - MÔN " + String(o.mon || "").toUpperCase() + " - HỌC KỲ " + o.hk + " - NĂM HỌC " + o.nam); gop("A3", "N3");
  chu(4, 1, 3, "Khối " + (o.khoi || "") + " - Lớp " + (o.lop || "")); gop("A4", "N4");
  // tiêu đề 2 tầng
  [[1, "STT"], [2, "Mã học sinh"], [3, "Họ và tên"], [5, "Ngày sinh"], [6, "ĐĐGtx"], [11, "ĐĐGgk"], [12, "ĐĐGck"], [13, "ĐTB mhk"], [14, "Nhận xét"]].forEach(([c, t]) => chu(6, c, 4, t));
  ["TX1", "TX2", "TX3", "TX4", "TX5", "GK1", "CK1"].forEach((t, k) => chu(7, 6 + k, 4, t));
  trong(6, 1, 14, 4); trong(7, 1, 14, 4);
  gop("A6", "A7"); gop("B6", "B7"); gop("C6", "D7"); gop("E6", "E7"); gop("F6", "J6"); gop("M6", "M7"); gop("N6", "N7");
  // dữ liệu
  const dtbs = [];
  o.rows.forEach((x, k) => { const r = R0 + k, [hd, ten] = sdTachTen(x.ho_ten);
    so(r, 1, 6, x.stt ?? k + 1); chu(r, 2, 6, x.ma_hs || ""); chu(r, 3, 5, hd); chu(r, 4, 5, ten); chu(r, 5, 6, sdNgay(x.ngay_sinh));
    SD_COT.forEach((c, j) => so(r, 6 + j, 6, x[c] == null || x[c] === "" ? null : Number(x[c])));
    const d = sdDtb(x); dtbs.push(d);
    ct(r, 13, 8, 'IF(AND(K' + r + '<>"",L' + r + '<>"",COUNT(F' + r + ":J" + r + ")>0),ROUND((SUM(F" + r + ":J" + r + ")+2*K" + r + "+3*L" + r + ")/(COUNT(F" + r + ":J" + r + ")+5),1),\"\")", d);
    chu(r, 14, 14, x.nhan_xet || ""); });
  // thống kê
  chu(S, 1, 12, "THỐNG KÊ HỌC KỲ " + o.hk); gop("A" + S, "E" + S);
  const dem = SD_MUC.map(([, nguong], k) => dtbs.filter((d) => d != null && d >= nguong && (k === 0 || d < SD_MUC[k - 1][1])).length);
  dem.push(n - dem.reduce((a, b) => a + b, 0));
  const M = "M" + R0 + ":M" + RN;
  [["Tốt", "Số học sinh đạt"], ["Khá", "Số lượng - Tỉ lệ (%)"], ["Đạt", ""], ["Chưa Đạt", ""]].forEach(([nhan, dau], k) => {
    const r = S + 2 + k; chu(r, 1, 9, dau); trong(r, 2, 3, 9); gop("A" + r, "C" + r); chu(r, 4, 9, nhan); trong(r, 5, 5, 9); gop("D" + r, "E" + r);
    const f = !n ? String(dem[k]) : k === 0 ? "COUNTIF(" + M + ',">="&Q' + r + ")" : k < 3 ? "COUNTIFS(" + M + ',">="&Q' + r + "," + M + ',"<"&Q' + (r - 1) + ")" : n + "-SUM(F" + (S + 2) + ":F" + (S + 4) + ")";
    ct(r, 6, 10, f, dem[k]); trong(r, 7, 7, 10); gop("F" + r, "G" + r);
    chu(r, 8, 6, "-");
    ct(r, 9, 11, "IF(" + n + ">0,F" + r + "/" + n + ",0)", n ? dem[k] / n : 0); trong(r, 10, 10, 11); gop("I" + r, "J" + r);
    if (k < 3) so(r, 17, 13, SD_MUC[k][1]);
  });
  const last = S + 5;
  const rowsXml = [...hang.keys()].sort((a, b) => a - b).map((r) => { const cs = hang.get(r), h = r === 3 ? ' ht="21" customHeight="1"' : r === 6 || r === 7 ? ' ht="20" customHeight="1"' : "";
    return '<row r="' + r + '"' + h + ">" + [...cs.keys()].sort((a, b) => a - b).map((c) => cs.get(c)).join("") + "</row>"; }).join("");
  const W = [[1, 1, 5], [2, 2, 13], [3, 3, 20], [4, 4, 9], [5, 5, 12], [6, 12, 6], [13, 13, 8], [14, 14, 24], [17, 17, 6]];
  const sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
    + '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:Q' + last + '"/>'
    + '<sheetViews><sheetView workbookViewId="0"><pane ySplit="7" topLeftCell="A8" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
    + '<sheetFormatPr defaultRowHeight="15.75"/><cols>' + W.map(([a, b, w]) => '<col min="' + a + '" max="' + b + '" width="' + w + '" customWidth="1"/>').join("") + "</cols>"
    + "<sheetData>" + rowsXml + "</sheetData>"
    + '<mergeCells count="' + merge.length + '">' + merge.map((m) => '<mergeCell ref="' + m + '"/>').join("") + "</mergeCells>"
    + '<pageMargins left="0.4" right="0.3" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>';
  const F = (b, sz, x) => "<font>" + (b ? "<b/>" : "") + (x || "") + '<sz val="' + sz + '"/><name val="Times New Roman"/><family val="1"/></font>';
  const B = (s) => s ? '<border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border>' : "<border><left/><right/><top/><bottom/><diagonal/></border>";
  const X = (nf, font, bd, h, wrap) => '<xf numFmtId="' + nf + '" fontId="' + font + '" fillId="0" borderId="' + bd + '" xfId="0"' + (nf ? ' applyNumberFormat="1"' : "") + ' applyFont="1"' + (bd ? ' applyBorder="1"' : "") + ' applyAlignment="1"><alignment' + (h ? ' horizontal="' + h + '"' : "") + ' vertical="center"' + (wrap ? ' wrapText="1"' : "") + "/></xf>";
  const xfs = [X(0, 0, 0), X(0, 1, 0, "center"), X(0, 2, 0, "center"), X(0, 1, 0, "center"), X(0, 1, 1, "center", 1), X(0, 0, 1, "left"), X(0, 0, 1, "center"), X(0, 0, 1, "center"),
    X(164, 1, 1, "center"), X(0, 1, 1, "left"), X(1, 0, 1, "center"), X(9, 0, 1, "center"), X(0, 1, 0, "left"), X(2, 3, 0, "center"), X(0, 0, 1, "left", 1), X(0, 0, 0, "center")];
  const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts>'
    + '<fonts count="4">' + F(0, 12) + F(1, 12) + F(1, 14) + F(0, 10, '<i/><color rgb="FF808080"/>') + "</fonts>"
    + '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>'
    + '<borders count="2">' + B(0) + B(1) + "</borders>"
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
    + '<cellXfs count="' + xfs.length + '">' + xfs.join("") + "</cellXfs>"
    + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  const tenSheet = (String(o.lop || "So diem").replace(/[\[\]:*?/\\']/g, " ").trim() || "So diem").slice(0, 31);
  const z = new window.JSZip();
  z.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>');
  z.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  z.file("xl/workbook.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="' + sdXml(tenSheet) + '" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="0" fullCalcOnLoad="1"/></workbook>');
  z.file("xl/_rels/workbook.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  z.file("xl/styles.xml", styles); z.file("xl/worksheets/sheet1.xml", sheet);
  return await z.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
function sdTaiVe(bytes, ten) {
  const b = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), u = URL.createObjectURL(b), a = QT.el("a");
  a.href = u; a.download = ten; a.hidden = true; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
/* Mục Luyện tập: bài của đề luyện tập hoặc đề không gắn cột điểm. Chỉ để xem, không ghi vào cột TX/GK/CK. */
async function sdLuyenTap() {
  const b = Object.assign({}, SD.bo || {}, sdLoc());
  if (!b.lop) return QT.toast("Thầy chọn lớp trước rồi bấm Luyện tập.");
  QT.msg(QT.$("#sdMsg"), "Đang tải bài luyện tập...", true);
  const { data, error } = await QT.sb.rpc("so_luyen_tap", { p_lop: b.lop, p_mon: b.mon, p_hk: b.hk || null, p_nam: b.nam || null });
  QT.msg(QT.$("#sdMsg"), "");
  if (error) return QT.toast(/so_luyen_tap|does not exist|Could not find/.test(error.message || "") ? "Máy chủ chưa có mục Luyện tập. Chờ cập nhật CSDL." : QT.viErr(error));
  const rows = data || [], box = QT.el("div", "sd-lt");
  box.appendChild(QT.el("p", "hint", "Lớp " + b.lop + " · " + (QT.MON[b.mon] || b.mon) + " · Học kỳ " + b.hk + " · " + b.nam + ". Điểm quy về thang 10, chỉ để theo dõi, không tính vào điểm kiểm tra."));
  if (!rows.length) { box.appendChild(QT.el("p", "", "Chưa có bài luyện tập nào đã nộp trong học kỳ này. Bài vào mục này khi học sinh có trong danh sách lớp làm đề luyện tập, hoặc đề chưa gắn cột điểm.")); await QT.dialog("Luyện tập", box, [{ t: "Đóng", v: 0 }], true); return; }
  const des = [...new Map(rows.map((r) => [r.de_id, r.tieu_de])).entries()];
  const loc = QT.el("div", "row"); const sel = QT.el("select", "inp"); sel.id = "sdLtDe"; sel.setAttribute("aria-label", "Lọc theo đề");
  sel.appendChild(new Option("Mọi đề (" + des.length + ")", "")); des.forEach(([id, t]) => sel.appendChild(new Option(t, String(id))));
  const tim = QT.el("input", "inp"); tim.type = "search"; tim.placeholder = "Tìm học sinh"; tim.id = "sdLtTim"; tim.setAttribute("aria-label", "Tìm học sinh");
  loc.append(sel, tim); box.appendChild(loc);
  const tong = QT.el("p", "hint"); box.appendChild(tong);
  const wrap = QT.el("div", "tblwrap"), tb = QT.el("table", "sd-lt-tbl"); wrap.appendChild(tb); box.appendChild(wrap);
  const tr0 = QT.el("tr"); ["STT", "Họ và tên", "Đề", "Số lần", "Cao nhất", "Lần gần nhất", "Làm lúc"].forEach((t) => tr0.appendChild(QT.el("th", "", t)));
  const th = QT.el("thead"); th.appendChild(tr0); const body = QT.el("tbody"); tb.append(th, body);
  const ve = () => {
    const de = sel.value, q = QT.D.boDau(tim.value.trim()); body.innerHTML = "";
    const L = rows.filter((r) => (!de || String(r.de_id) === de) && (!q || QT.D.boDau(r.ho_ten || "").includes(q)));
    L.forEach((r) => { const tr = QT.el("tr");
      tr.append(QT.el("td", "num", r.stt == null ? "" : String(r.stt)), QT.el("td", "", r.ho_ten || ""), QT.el("td", "", (r.tieu_de || "") + (r.luyen_tap ? "" : " (chưa gắn cột điểm)")),
        QT.el("td", "num", String(r.so_lan)), QT.el("td", "num", sdSo(r.cao_nhat)), QT.el("td", "num", sdSo(r.gan_nhat)), QT.el("td", "", r.lan_cuoi ? QT.fmt(r.lan_cuoi) : ""));
      body.appendChild(tr); });
    const hs = new Set(L.map((r) => r.hs_id)).size, lan = L.reduce((a, r) => a + (r.so_lan || 0), 0);
    tong.textContent = hs + " học sinh · " + lan + " lượt làm" + (L.length ? "" : ". Không có dòng nào khớp.");
  };
  sel.addEventListener("change", ve); tim.addEventListener("input", ve); ve();
  const k = await QT.dialog("Luyện tập (không tính điểm)", box, [{ t: "⬇ Tải file CSV", v: 1, cls: "alt" }, { t: "Đóng", v: 0 }], true);
  if (k === 1) {
    const dong = [["STT", "Họ và tên", "Đề", "Số lần", "Cao nhất", "Lần gần nhất", "Làm lúc"]].concat(rows.filter((r) => !sel.value || String(r.de_id) === sel.value)
      .map((r) => [r.stt ?? "", r.ho_ten || "", r.tieu_de || "", r.so_lan, sdSo(r.cao_nhat), sdSo(r.gan_nhat), r.lan_cuoi ? QT.fmt(r.lan_cuoi) : ""]));
    const csv = "\ufeff" + dong.map((d) => d.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(",")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "luyen-tap-" + sdSlug(b.lop) + "-hk" + b.hk + ".csv";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    QT.toast("Đã tải file luyện tập lớp " + b.lop + ".");
  }
}
async function sdXuat() {
  const b = SD.bo; if (!b || !SD.rows.length) return QT.toast("Chưa có học sinh để xuất. Thầy chọn lớp trước.");
  const nho = (() => { try { return JSON.parse(localStorage.getItem(SD_LS_DAU) || "{}") || {}; } catch { return {}; } })();
  const f = QT.el("div"), [w1, d1] = QT.oNhap("Dòng 1 (đầu trang, ví dụ tên Sở)", nho.d1 || ""), [w2, d2] = QT.oNhap("Dòng 2 (đầu trang, ví dụ tên trường)", nho.d2 || "");
  d1.id = "sdDong1"; d2.id = "sdDong2"; d1.maxLength = d2.maxLength = 150;
  f.append(QT.el("p", "hint", "File theo đúng khung bảng điểm chi tiết: 4 dòng đầu, tiêu đề 2 tầng, cột ĐTB mhk có công thức, cuối bảng có thống kê Tốt, Khá, Đạt, Chưa đạt. Hai dòng đầu trang để trống cũng được, trang nhớ cho lần sau."), w1, w2);
  if (sdSoDoi()) f.appendChild(QT.el("p", "hint", "Bảng đang có " + sdSoDoi() + " ô chưa lưu: file xuất theo đúng những gì đang hiện trên màn hình (ô điểm sai được bỏ trống)."));
  if (!(await QT.dialog("Xuất Excel sổ điểm", f, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "⬇ Xuất file", v: 1 }]))) return;
  try { localStorage.setItem(SD_LS_DAU, JSON.stringify({ d1: d1.value.trim(), d2: d2.value.trim() })); } catch {}
  const monTen = QT.MON[b.mon] || b.mon;
  try {
    const bytes = await sdXlsx({ dong1: d1.value.trim(), dong2: d2.value.trim(), mon: monTen, hk: b.hk, nam: b.nam, khoi: sdKhoi(b.lop) || (b.khoi !== "khac" ? b.khoi : ""), lop: b.lop,
      rows: SD.rows.map((r) => ({ stt: r.stt, ma_hs: r.ma_hs, ho_ten: r.ho_ten, ngay_sinh: r.ngay_sinh, ...sdHang(r) })) });
    sdTaiVe(bytes, "so_diem_chi_tiet_lop_" + sdSlug(b.lop) + "_mon_" + sdSlug(monTen) + ".xlsx");
    QT.toast("Đã xuất file Excel sổ điểm lớp " + b.lop + ".");
  } catch (e) { QT.toast(QT.viErr(e)); }
}

/* Đợt M: Trợ lý học mục mới */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
  { t: "Xóa điểm trong sổ điểm", go: "sd",
    k: "xoa diem so diem xoa het diem nhap nham diem xoa diem hang loat xoa diem hoc sinh lam lai so diem",
    b: "Sổ điểm: xóa một ô thì bấm vào ô, xóa số rồi Enter. Xóa nhiều em: tích ô vuông đầu dòng các em > “🧹 Xóa điểm” > bấm 💾 Lưu. Ô đã khóa giữ nguyên (quản trị mở khóa trước)." },
]); } catch (e) {}
