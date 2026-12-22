/* Ngân hàng câu hỏi chia theo KHỐI → CHỦ ĐỀ → BÀI (module quản trị "ngan-hang", 22/12/2026).
   Thầy Phong 22/12: "phần ngân hàng câu hỏi sẽ tách ra theo khối", "phải thêm tiêu đề bài để biết câu đó bài này chứ",
   "trong lúc upload đề có thể có 1 chức năng cho câu hỏi trong đề qua ngân hàng đề".
   - Thay phần xem ngân hàng cũ (trong mod/thi/qt-quan-ly.js): dựng lại #vBank, ghi đè QT.openBank, QT.mBocChoDeMoi.
   - Dịch vụ cho phần soạn đề: QT.nhDuaCauVao(ds, mặc định) (hộp chọn khối/chủ đề/bài, bỏ câu trùng), QT.nhChonBai(...).
   - Ô "Đưa các câu này vào ngân hàng" trong khung xem trước khi tải đề lên; câu được đưa vào sau khi thầy bấm Lưu đề
     (nghe sự kiện "hctp:da-luu-de" do phần soạn đề phát).
   - Cần cột ngan_hang.bai (sql mig22). Chưa chạy mig22 thì trang vẫn chạy như cũ, chỉ ẩn phần "bài".
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const H = (window.HCTP = window.HCTP || {});
const QT = H.qt || (H.qt = {});
const KHOI = [["10", "Lớp 10"], ["11", "Lớp 11"], ["12", "Lớp 12"], ["chung", "Chung"]];
const tenKhoi = (k) => (KHOI.find((x) => x[0] === k) || [0, k ? "Lớp " + k : "Chưa chọn lớp"])[1];
const ss = (a, b) => String(a).localeCompare(String(b), "vi", { numeric: true, sensitivity: "base" });
const sach = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const khoaCau = (loai, nd) => loai + "|" + QT.HT.vanBan(nd || "").trim();
const choiDuoc = (c) => ["tn", "ds", "tln"].includes(c.loai);
const NH = { bank: [], dung: new Map(), sel: new Set(), coBai: true, coTroChoi: true,
  khoi: localStorage.getItem("hctp_nh_khoi") || "tat", cd: null, bai: null, mo: new Set(), vuaLuu: null };

/* ---------- giao diện riêng của module (mọi bộ chọn bắt đầu bằng .m-nh) ---------- */
(() => { if (document.getElementById("m-nh-css")) return; const s = document.createElement("style"); s.id = "m-nh-css"; s.textContent = `
.m-nh .nh-khoi{margin:10px 0 4px}
.m-nh .nh-khoi button b{font-weight:700;margin-left:4px;opacity:.75}
.m-nh .nh-loc{margin:6px 0 0;gap:8px}
.m-nh .nh-loc .inp{width:auto;max-width:100%}
.m-nh .nh-loc input[type=search]{flex:1 1 180px;min-width:0}
.m-nh .nh-cd-n{display:flex;flex-direction:column;gap:4px}
.m-nh .nh-cd .mo{color:var(--muted);font-size:.8rem;margin-right:2px}
.m-nh .nh-bai-ds{display:flex;flex-direction:column;gap:4px;margin:0 0 4px 14px;padding-left:8px;border-left:2px solid var(--line)}
.m-nh .nh-bai-ds .nh-cd{padding:5px 9px}
.m-nh .nh-bai-ds .nh-cd b{font-weight:500}
.m-nh td.nh-tb b{display:block;font-weight:600}
.m-nh td.nh-tb small{display:block;color:var(--muted);font-size:.78rem}
.m-nh tr.vua-luu td{background:color-mix(in srgb,var(--brand) 14%,var(--surface))}
.m-nh-vao{margin:10px 0 0}
.m-nh-vao .fm-than{padding:12px 14px}
.m-nh-vao label.nh-bat{display:flex;gap:8px;align-items:center;font-weight:600;cursor:pointer}
.m-nh-vao label.nh-bat input{width:18px;height:18px;accent-color:var(--brand)}
@media (max-width:900px){.m-nh .nh-cay{flex-direction:column}.m-nh .nh-cd-n{width:100%}}
@media (max-width:699px){.m-nh .an-dt{display:none}.m-nh .nh-loc .inp{flex:1 1 140px}.m-nh .head .row .btn{flex:1 1 auto}.m-nh .fm-seg{display:flex;width:100%}.m-nh .fm-seg button{flex:1 1 auto;padding:7px 8px}}
`; document.head.appendChild(s); })();

/* ---------- ô nhập trong mẫu form quản trị (.fm-o: nhãn + ô) ---------- */
function oFm(nhan, inp, rong) { const o = QT.el("div", "fm-o" + (rong ? " fm-rong" : "")); const l = QT.el("label", "", nhan); const id = "nh" + Math.random().toString(36).slice(2, 8); inp.id = id; l.htmlFor = id; o.append(l, inp); return o; }
function selKhoi(v, coTat) { const s = QT.el("select", "inp"); if (coTat) s.appendChild(new Option("Mọi lớp", "tat")); KHOI.forEach(([k, t]) => s.appendChild(new Option(t, k))); s.value = v || (coTat ? "tat" : "10"); return s; }
function selMon(v) { const s = QT.el("select", "inp"); const ds = QT.monDuoc(); ds.forEach(([k, t]) => s.appendChild(new Option(t, k))); if (v && !ds.some(([k]) => k === v)) s.appendChild(new Option(QT.MON[v] || v, v)); s.value = v || QT.monDau(); if (!s.value && s.options.length) s.selectedIndex = 0; return s; }
let soDL = 0;
function oGoi(ds, v, ph, max) { const i = QT.el("input", "inp"); i.maxLength = max || 200; i.placeholder = ph || ""; i.value = v || ""; const dl = QT.el("datalist"); dl.id = "nhdl" + ++soDL; i.setAttribute("list", dl.id); i._dl = dl; datGoi(i, ds); return i; }
function datGoi(i, ds) { i._dl.innerHTML = ""; [...new Set(ds.filter(Boolean))].sort(ss).forEach((x) => i._dl.appendChild(new Option(x, x))); }
const chuDeCua = (khoi, mon) => NH.bank.filter((c) => (!khoi || khoi === "tat" || c.khoi === khoi) && (!mon || c.mon === mon)).map((c) => c.chu_de);
const baiCua = (khoi, mon, cd) => NH.bank.filter((c) => (!khoi || khoi === "tat" || c.khoi === khoi) && (!mon || c.mon === mon) && (!cd || (c.chu_de || "") === cd)).map((c) => c.bai);
/* bộ ba Lớp / Chủ đề / Bài, gợi ý theo nhau. Trả { el, lay() } */
function boKCB(o) { o = o || {};
  const kh = selKhoi(o.khoi || "10"), cd = oGoi([], o.chu_de, o.phCd || "Ví dụ: Chủ đề A. Máy tính và xã hội tri thức", 120), bai = oGoi([], o.bai, "Ví dụ: Bài 1. Thông tin và xử lí thông tin", 200);
  const goi = () => { const m = o.mon ? o.mon() : ""; datGoi(cd, chuDeCua(kh.value, m)); datGoi(bai, baiCua(kh.value, m, sach(cd.value))); };
  kh.addEventListener("change", goi); cd.addEventListener("input", goi); cd.addEventListener("change", goi); goi();
  const o1 = oFm("Lớp (khối)", kh), o2 = oFm("Chủ đề" + (o.ghiCd ? " " + o.ghiCd : ""), cd), o3 = oFm("Tiêu đề bài", bai);
  if (!NH.coBai) o3.hidden = true;
  return { o: [o1, o2, o3], kh, cd, bai, goi, lay: () => ({ khoi: kh.value, chu_de: sach(cd.value) || null, bai: NH.coBai ? sach(bai.value) || null : undefined }) };
}
function khungFm(tieuDe, ic, ...than) { const f = QT.el("div", "fm"); const hd = QT.el("div", "fm-hd"); hd.append(QT.el("span", "fm-ic", ic), QT.el("h3", "", tieuDe)); f.appendChild(hd); than.forEach((t) => f.appendChild(t)); return f; }
function luoi(...o) { const t = QT.el("div", "fm-than"); const l = QT.el("div", "fm-luoi"); o.flat().forEach((x) => x && l.appendChild(x)); t.appendChild(l); return t; }
const hang = (c) => { const r = { mon: c.mon, khoi: c.khoi, chu_de: c.chu_de || null }; if (NH.coBai) r.bai = c.bai || null; return r; };

/* ---------- dựng lại khung #vBank ---------- */
const V = {};
function dungKhung() {
  const sec = QT.$("#vBank"); if (!sec) return false; sec.classList.add("m-nh"); sec.innerHTML = "";
  const head = QT.el("div", "head"); const tt = QT.el("div"); tt.append(QT.el("span", "eyebrow", "Đề thi"), QT.el("h1", "", "Ngân hàng câu hỏi"));
  const nut = QT.el("div", "row");
  V.btnImp = QT.btn("⬆ Nhập câu hỏi theo bài", "btn alt", () => nhapNganHang()); V.btnNew = QT.btn("+ Thêm câu", "btn orange", () => suaBank(null));
  V.btnDe = QT.btn("📑 Lấy câu từ nhiều đề", "btn alt", () => layTuNhieuDe()); V.btnDe.title = "Tích nhiều đề đã có, đưa hết câu vào ngân hàng một lần";
  nut.append(V.btnDe, V.btnImp, V.btnNew); head.append(tt, nut); sec.appendChild(head);
  V.khoi = QT.el("div", "fm-seg nh-khoi"); V.khoi.setAttribute("role", "group"); V.khoi.setAttribute("aria-label", "Chọn khối lớp"); sec.appendChild(V.khoi);
  const loc = QT.el("div", "row nh-loc");
  V.tim = QT.el("input", "inp"); V.tim.type = "search"; V.tim.placeholder = "Tìm nội dung..."; V.tim.setAttribute("aria-label", "Tìm câu");
  V.mon = QT.el("select", "inp"); V.mon.setAttribute("aria-label", "Lọc môn");
  V.loai = QT.el("select", "inp"); V.loai.setAttribute("aria-label", "Lọc loại câu"); V.loai.appendChild(new Option("Mọi loại câu", "")); Object.entries(QT.LOAI).forEach(([k, v]) => V.loai.appendChild(new Option(v, k)));
  V.muc = QT.el("select", "inp"); V.muc.setAttribute("aria-label", "Lọc mức độ"); V.muc.appendChild(new Option("Mọi mức độ", "")); Object.entries(QT.MUC).forEach(([k, v]) => V.muc.appendChild(new Option(v, k)));
  loc.append(V.tim, V.mon, V.loai, V.muc); sec.appendChild(loc);
  [V.mon, V.loai, V.muc].forEach((x) => x.addEventListener("change", ve)); V.tim.addEventListener("input", ve);
  V.kpi = QT.el("div", "kpis"); sec.appendChild(V.kpi);
  const wrap = QT.el("div", "nh-wrap"); V.cay = QT.el("aside", "nh-cay"); V.cay.setAttribute("aria-label", "Chủ đề và bài");
  const main = QT.el("div", "nh-main"); V.chon = QT.el("div", "row nh-bar"); V.chon.hidden = true;
  const tw = QT.el("div", "tblwrap"); const tb = QT.el("table"); const th = QT.el("thead"); const tr = QT.el("tr");
  V.all = QT.el("input"); V.all.type = "checkbox"; V.all.setAttribute("aria-label", "Chọn tất cả câu đang lọc"); const t0 = QT.el("th"); t0.appendChild(V.all); tr.appendChild(t0);
  [["Loại"], ["Mức độ"], ["Chủ đề · Bài"], ["Nội dung"], ["Đã dùng", "an-dt"], ["Môn · Lớp", "an-dt"], [""]].forEach(([t, c]) => tr.appendChild(QT.el("th", c || "", t)));
  th.appendChild(tr); V.body = QT.el("tbody"); tb.append(th, V.body); tw.appendChild(tb); V.msg = QT.el("p", "msg");
  main.append(V.chon, tw, V.msg); wrap.append(V.cay, main); sec.appendChild(wrap);
  return true;
}
function napMon() { const v = V.mon.value; V.mon.innerHTML = ""; V.mon.appendChild(new Option("Mọi môn", ""));
  const co = new Set(NH.bank.map((c) => c.mon)); QT.monDuoc().forEach(([k]) => co.add(k));
  [...co].filter(Boolean).sort((a, b) => ss(QT.MON[a] || a, QT.MON[b] || b)).forEach((k) => V.mon.appendChild(new Option(QT.MON[k] || k, k))); V.mon.value = [...V.mon.options].some((o) => o.value === v) ? v : ""; }

/* ---------- tải và lọc ---------- */
async function openBank() {
  QT.show("vBank"); QT.setNav("bank"); if (!V.body || !V.body.isConnected) dungKhung();
  QT.msg(V.msg, "Đang tải...", true);
  const [a, b, c] = await Promise.all([QT.sb.from("ngan_hang").select("*").order("created_at", { ascending: false }).limit(5000), QT.sb.rpc("lich_su_ngan_hang"), QT.sb.from("ngan_hang").select("bai").limit(1)]);
  NH.coBai = !c.error; if (c.error && !/bai/i.test(String(c.error.message || ""))) NH.coBai = !a.error && (a.data || []).some((x) => "bai" in x);
  if (a.error) { NH.bank = []; QT.msg(V.msg, QT.viErr(a.error)); } else { NH.bank = a.data || []; QT.msg(V.msg, ""); }
  NH.coTroChoi = !NH.bank.length || NH.bank.some((x) => "cho_tro_choi" in x);
  NH.dung = new Map(); (Array.isArray(b.data) ? b.data : []).forEach((r) => { if (!NH.dung.has(r.nh_id)) NH.dung.set(r.nh_id, []); NH.dung.get(r.nh_id).push(r); });
  const ids = new Set(NH.bank.map((x) => x.id)); NH.sel.forEach((id) => { if (!ids.has(id)) NH.sel.delete(id); });
  napMon(); ve();
}
const theoKhoi = (c) => NH.khoi === "tat" || (c.khoi || "chung") === NH.khoi;
function locChung(c) { const kw = QT.D.boDau(V.tim.value);
  return (!V.mon.value || c.mon === V.mon.value) && (!V.loai.value || c.loai === V.loai.value) && (!V.muc.value || c.muc_do === V.muc.value) && (!kw || QT.D.boDau(QT.HT.vanBan(c.noi_dung)).includes(kw)); }
function locBank(boQuaCay) { return NH.bank.filter((c) => theoKhoi(c) && locChung(c) && (boQuaCay || NH.cd == null || ((c.chu_de || "") === NH.cd && (NH.bai == null || (c.bai || "") === NH.bai)))); }
function ve() { veKhoi(); veCay(); veBang(); }
function veKhoi() { V.khoi.innerHTML = "";
  const dem = (k) => NH.bank.filter((c) => (k === "tat" || (c.khoi || "chung") === k) && locChung(c)).length;
  [...KHOI, ["tat", "Tất cả"]].forEach(([k, t]) => { const b = QT.el("button", "", t); b.type = "button"; b.append(QT.el("b", "", String(dem(k)))); b.setAttribute("aria-pressed", String(NH.khoi === k));
    b.addEventListener("click", () => { NH.khoi = k; localStorage.setItem("hctp_nh_khoi", k); NH.cd = NH.bai = null; ve(); }); V.khoi.appendChild(b); }); }
const mucTom = (arr) => Object.entries(QT.MUC_NGAN).map(([k, v]) => [v, arr.filter((c) => c.muc_do === k).length]).filter(([, n]) => n).map(([v, n]) => v + " " + n).join(" · ");
function nutCay(ten, arr, on, fn, mo) { const b = QT.btn("", "nh-cd" + (on ? " on" : "")); const t = QT.el("b", ""); if (mo != null) t.appendChild(QT.el("span", "mo", mo ? "▾ " : "▸ ")); t.append(ten); t.title = ten;
  b.append(t, QT.el("span", "n", String(arr.length)), QT.el("small", "", mucTom(arr) || "trống"));
  const ntc = arr.filter((c) => c.cho_tro_choi).length; if (ntc) { b.title = ntc + " câu dùng cho trò chơi"; b.querySelector("small").append(" · 🎮 " + ntc); }
  b.addEventListener("click", fn); return b; }
function veCay() { const cay = V.cay; cay.innerHTML = ""; const ds = locBank(true), nhom = new Map();
  ds.forEach((c) => { const k = c.chu_de || ""; if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(c); });
  cay.appendChild(QT.el("div", "nh-cay-t", "📁 " + (NH.khoi === "tat" ? "Mọi lớp" : tenKhoi(NH.khoi)) + (NH.coBai ? ": chủ đề → bài" : ": chủ đề")));
  cay.appendChild(nutCay("Tất cả", ds, NH.cd == null, () => { NH.cd = NH.bai = null; ve(); }));
  const keys = [...nhom.keys()].sort((a, b) => (!a) - (!b) || ss(a, b));
  keys.forEach((k) => { const arr = nhom.get(k), wrap = QT.el("div", "nh-cd-n"), mo = NH.mo.has(k) || NH.cd === k;
    wrap.appendChild(nutCay(k || "Chưa có chủ đề", arr, NH.cd === k && NH.bai == null, () => { if (NH.cd === k && NH.bai == null && NH.mo.has(k)) NH.mo.delete(k); else NH.mo.add(k); NH.cd = k; NH.bai = null; ve(); }, NH.coBai ? mo : null));
    if (NH.coBai && mo) { const bd = QT.el("div", "nh-bai-ds"), nb = new Map();
      arr.forEach((c) => { const b = c.bai || ""; if (!nb.has(b)) nb.set(b, []); nb.get(b).push(c); });
      [...nb.keys()].sort((a, b) => (!a) - (!b) || ss(a, b)).forEach((b) => bd.appendChild(nutCay(b || "Chưa gắn bài", nb.get(b), NH.cd === k && NH.bai === b, () => { NH.cd = k; NH.bai = b; ve(); })));
      wrap.appendChild(bd); }
    cay.appendChild(wrap); });
  if (NH.cd != null) veHanhDong(cay, nhom.get(NH.cd) || []);
}
function veHanhDong(cay, arrCd) { const r = QT.el("div", "nh-cay-act"); const cd = NH.cd, bai = NH.bai;
  const arr = bai == null ? arrCd : arrCd.filter((c) => (c.bai || "") === bai);
  if (bai != null && bai !== "") r.appendChild(QT.btn("✎ Đổi tên bài", "btn alt sm", () => doiTen("bai", bai, arr)));
  if (cd !== "" && bai == null) r.appendChild(QT.btn("✎ Đổi tên chủ đề", "btn alt sm", () => doiTen("chu_de", cd, arrCd)));
  if (arr.length) r.appendChild(QT.btn(bai ? "📝 Tạo đề từ bài này" : "📝 Tạo đề từ chủ đề này", "btn sm", () => taoDe(arr)));
  if (NH.coTroChoi) { const tc = arr.filter(choiDuoc), het = tc.length && tc.every((c) => c.cho_tro_choi);
    if (tc.length) r.appendChild(QT.btn(het ? "🎮 Tắt trò chơi cho " + (bai != null ? "bài" : "chủ đề") + " này" : "🎮 Cho trò chơi dùng " + (bai != null ? "bài" : "chủ đề") + " này", "btn alt sm", async () => { if (await datTroChoi(arr, !het)) ve(); })); }
  cay.appendChild(r); }
function veBang() {
  const list = locBank(false); V.kpi.innerHTML = "";
  const tk = NH.bank.filter(theoKhoi);
  [[NH.khoi === "tat" ? "Câu trong ngân hàng" : "Câu " + tenKhoi(NH.khoi).toLowerCase(), tk.length], ...Object.entries(QT.LOAI_NGAN).map(([lo, t]) => [t, tk.filter((c) => c.loai === lo).length]),
    ...(NH.coBai ? [["Chưa gắn bài", tk.filter((c) => !c.bai).length]] : []), ...(NH.coTroChoi ? [["Dùng cho trò chơi", tk.filter((c) => c.cho_tro_choi).length]] : []), ["Đang lọc", list.length]]
    .forEach(([a, b]) => { const c = QT.el("div", "card kpi"); c.style.marginTop = "0"; c.append(QT.el("b", "", String(b)), QT.el("span", "", a)); V.kpi.appendChild(c); });
  veChon(); const tb = V.body; tb.innerHTML = "";
  V.all.checked = list.length > 0 && list.slice(0, 400).every((c) => NH.sel.has(c.id)); V.all.onchange = () => { list.slice(0, 400).forEach((c) => (V.all.checked ? NH.sel.add(c.id) : NH.sel.delete(c.id))); veBang(); };
  if (!list.length) return QT.emptyRow(tb, 8, NH.bank.length ? "Không có câu nào khớp bộ lọc." + (NH.khoi !== "tat" ? " Thầy cô bấm “Tất cả” ở hàng khối để xem mọi lớp." : "") : "Ngân hàng đang trống. Thầy cô bấm “⬆ Nhập câu hỏi theo bài” để nhập file Word/Excel, bấm “+ Thêm câu”, hoặc khi tải đề lên thì tích ô “Đưa các câu này vào ngân hàng”.");
  list.slice(0, 400).forEach((c) => { const tr = QT.el("tr"); tr.dataset.id = c.id; if (NH.vuaLuu === c.id) tr.classList.add("vua-luu");
    const nd = QT.el("td"); const v = QT.el("div"); QT.HT.vao(v, c.noi_dung); v.style.cssText = "max-height:5.5em;overflow:hidden"; nd.appendChild(v);
    if (c.hinh?.length) nd.appendChild(QT.el("span", "pill m", c.hinh.length + " hình"));
    if (c.cho_tro_choi) { const p = QT.el("span", "pill g", "🎮 Trò chơi"); p.title = "Câu này dùng cho trò chơi (học sinh tự luyện được)"; nd.appendChild(p); }
    const ck = QT.el("td"); const cb = QT.el("input"); cb.type = "checkbox"; cb.checked = NH.sel.has(c.id); cb.setAttribute("aria-label", "Chọn câu"); cb.addEventListener("change", () => { cb.checked ? NH.sel.add(c.id) : NH.sel.delete(c.id); veChon(); }); ck.appendChild(cb);
    const du = NH.dung.get(c.id) || [], dt = QT.el("td", "hint an-dt");
    if (du.length) { dt.textContent = du.length + " đề"; dt.title = du.map((r) => r.tieu_de + " (" + new Date(r.ngay).toLocaleDateString("vi-VN") + ")").join("\n"); } else dt.textContent = "Chưa dùng";
    const cbai = QT.el("td", "nh-tb"); cbai.append(QT.el("b", "", NH.coBai ? c.bai || "Chưa gắn bài" : c.chu_de || "")); if (NH.coBai && c.chu_de) cbai.append(QT.el("small", "", c.chu_de)); if (NH.coBai && !c.bai) cbai.firstChild.style.color = "var(--muted)";
    const act = QT.el("td"); const r = QT.el("div", "row"); r.style.flexWrap = "nowrap";
    r.append(QT.btn("Sửa", "btn alt sm", () => suaBank(c)), QT.btn("Xóa", "btn danger sm", () => xoaCau([c])));
    act.appendChild(r);
    tr.append(ck, QT.el("td", "", QT.LOAI_NGAN[c.loai] || c.loai), QT.el("td", "", QT.MUC_NGAN[c.muc_do] || ""), cbai, nd, dt, QT.el("td", "hint an-dt", (QT.MON[c.mon] || c.mon) + " · " + tenKhoi(c.khoi || "chung")), act); tb.appendChild(tr); });
  if (list.length > 400) QT.msg(V.msg, "Đang hiện 400/" + list.length + " câu. Thầy cô chọn chủ đề, bài hoặc lọc thêm để thấy câu khác.", true);
  if (NH.vuaLuu != null) { const e = tb.querySelector('tr[data-id="' + NH.vuaLuu + '"]'); NH.vuaLuu = null; if (e) QT.xongLuu("", { cuon: e }); }
}
function veChon() { const bar = V.chon; bar.hidden = !NH.sel.size; bar.innerHTML = ""; if (!NH.sel.size) return;
  const ds = () => NH.bank.filter((c) => NH.sel.has(c.id));
  bar.append(QT.el("b", "", "Đã chọn " + NH.sel.size + " câu"), QT.btn(NH.coBai ? "📁 Chuyển lớp · chủ đề · bài" : "📁 Chuyển lớp · chủ đề", "btn alt sm", chuyenBai), QT.btn("🎚 Đổi mức độ", "btn alt sm", doiMucDo),
    ...(NH.coTroChoi ? [QT.btn("🎮 Cho trò chơi dùng", "btn alt sm", async () => { if (await datTroChoi(ds(), true)) ve(); }), QT.btn("Tắt trò chơi", "btn alt sm", async () => { if (await datTroChoi(ds(), false)) ve(); })] : []),
    QT.btn("🗑 Xóa các câu đã chọn", "btn danger sm", () => xoaCau(ds())), QT.btn("Bỏ chọn", "btn alt sm", () => { NH.sel.clear(); veBang(); })); }

/* ---------- sửa hàng loạt ---------- */
async function capNhat(ids, patch) { for (let i = 0; i < ids.length; i += 200) { const { error } = await QT.sb.from("ngan_hang").update(patch).in("id", ids.slice(i, i + 200)); if (error) { QT.toast(QT.viErr(error)); return false; } }
  const set = new Set(ids); NH.bank.forEach((c) => { if (set.has(c.id)) Object.assign(c, patch); }); return true; }
async function datTroChoi(ds, bat) {
  const ids = ds.filter((c) => choiDuoc(c) && !!c.cho_tro_choi !== bat).map((c) => c.id), boQua = ds.filter((c) => !choiDuoc(c)).length;
  if (!ids.length) { QT.toast(bat ? "Các câu này đã dùng cho trò chơi rồi" + (boQua ? " (câu tự luận không dùng được)" : "") : "Các câu này đang không dùng cho trò chơi"); return false; }
  if (bat && !(await QT.dialog("Cho trò chơi dùng " + ids.length + " câu?", "Học sinh và khách sẽ tự luyện được các câu này trong trang Trò chơi (đáp án không gửi về máy, máy chủ chấm từng câu). Câu dành cho đề kiểm tra thì thầy cô đừng bật." + (boQua ? " " + boQua + " câu tự luận được bỏ qua." : ""), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Cho dùng", v: 1 }]))) return false;
  if (!(await capNhat(ids, { cho_tro_choi: bat }))) return false;
  QT.toast((bat ? "Đã cho trò chơi dùng " : "Đã tắt trò chơi cho ") + ids.length + " câu"); return true; }
async function chuyenBai() {
  const ds = NH.bank.filter((c) => NH.sel.has(c.id)), c0 = ds[0] || {}, cung = (k) => ds.every((c) => (c[k] || "") === (c0[k] || ""));
  const loi = QT.el("p", "msg"), k = boKCB({ khoi: cung("khoi") ? c0.khoi : NH.khoi !== "tat" ? NH.khoi : "10", chu_de: cung("chu_de") ? c0.chu_de : "", bai: cung("bai") ? c0.bai : "", mon: () => (cung("mon") ? c0.mon : "") });
  const box = khungFm("Chuyển " + ds.length + " câu sang lớp, chủ đề" + (NH.coBai ? ", bài" : ""), "📁", luoi(k.o)); box.appendChild(QT.el("p", "fm-nguon", "Để trống chủ đề hoặc bài là bỏ chủ đề hoặc bài của các câu này.")); box.appendChild(loi);
  const ok = await QT.dialog("Chuyển câu hỏi", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Chuyển", v: 1 }]); if (!ok) return;
  const p = k.lay(); if (!NH.coBai) delete p.bai;
  if (await capNhat(ds.map((c) => c.id), p)) { NH.sel.clear(); NH.khoi = p.khoi; localStorage.setItem("hctp_nh_khoi", p.khoi); NH.cd = p.chu_de || ""; NH.bai = NH.coBai ? p.bai || "" : null; NH.mo.add(NH.cd);
    ve(); QT.toast("Đã chuyển " + ds.length + " câu sang " + tenKhoi(p.khoi) + (p.bai ? " · " + p.bai : p.chu_de ? " · " + p.chu_de : "")); }
}
async function doiMucDo() {
  const s = QT.el("select", "inp"); Object.entries(QT.MUC).forEach(([k, v]) => s.appendChild(new Option(v, k)));
  const ok = await QT.dialog("Đổi mức độ", khungFm("Đặt mức độ cho " + NH.sel.size + " câu đã chọn", "🎚", luoi(oFm("Mức độ", s))), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đổi", v: 1 }]); if (!ok) return;
  if (await capNhat([...NH.sel], { muc_do: s.value })) { QT.toast("Đã đổi mức độ " + NH.sel.size + " câu"); NH.sel.clear(); ve(); } }
async function xoaCau(ds) {
  const dung = ds.filter((c) => NH.dung.has(c.id)).length;
  const ok = await QT.dialog("Xóa " + ds.length + " câu khỏi ngân hàng?", "Câu đã đưa vào các đề vẫn giữ nguyên trong đề" + (dung ? " (" + dung + " câu trong số này đã dùng ở đề)" : "") + ". Không khôi phục được.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa " + ds.length + " câu", v: 1, cls: "danger" }]); if (!ok) return;
  const ids = ds.map((c) => c.id); for (let i = 0; i < ids.length; i += 200) { const { error } = await QT.sb.from("ngan_hang").delete().in("id", ids.slice(i, i + 200)); if (error) return QT.toast(QT.viErr(error)); }
  const set = new Set(ids); NH.bank = NH.bank.filter((c) => !set.has(c.id)); ids.forEach((id) => NH.sel.delete(id)); QT.donHinh(ds.flatMap((c) => c.hinh || [])); ve(); QT.toast("Đã xóa " + ds.length + " câu"); }
async function doiTen(cot, cu, arr) {
  const i = QT.el("input", "inp"); i.value = cu; i.maxLength = cot === "bai" ? 200 : 120;
  const ten = cot === "bai" ? "bài" : "chủ đề";
  const box = khungFm("Đổi tên " + ten + " “" + cu + "”", "✎", luoi(oFm("Tên mới", i, true))); box.appendChild(QT.el("p", "fm-nguon", arr.length + " câu" + (NH.khoi !== "tat" ? " của " + tenKhoi(NH.khoi) : "") + ". Gõ trùng tên " + ten + " khác thì hai " + ten + " gộp làm một."));
  const ok = await QT.dialog("Đổi tên " + ten, box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đổi tên", v: 1 }]); if (!ok) return;
  const moi = sach(i.value); if (!moi || moi === cu) return;
  if (await capNhat(arr.map((c) => c.id), { [cot]: moi })) { if (cot === "bai") NH.bai = moi; else { NH.cd = moi; NH.mo.add(moi); } ve(); QT.toast("Đã đổi tên " + ten + " thành “" + moi + "”"); } }
function taoDe(arr) { const c = arr[0] || {};
  sessionStorage.setItem("hctp_boc_cd", NH.cd || ""); sessionStorage.setItem("hctp_boc_bai", NH.bai == null ? "" : NH.bai); sessionStorage.setItem("hctp_boc_khoi", c.khoi || ""); sessionStorage.setItem("hctp_boc_mon", c.mon || ""); sessionStorage.setItem("hctp_boc_co", "1");
  location.hash = "new"; }
async function mBocChoDeMoi() { // gọi sau khi mở trình soạn đề mới (qt-khung.js route "new")
  if (!sessionStorage.getItem("hctp_boc_co")) return; const cd = sessionStorage.getItem("hctp_boc_cd") || "", bai = sessionStorage.getItem("hctp_boc_bai") || "", khoi = sessionStorage.getItem("hctp_boc_khoi") || "", mon = sessionStorage.getItem("hctp_boc_mon") || "";
  ["hctp_boc_cd", "hctp_boc_bai", "hctp_boc_khoi", "hctp_boc_mon", "hctp_boc_co"].forEach((k) => sessionStorage.removeItem(k));
  if (mon && QT.$("#fMon") && QT.monDuoc().some(([k]) => k === mon)) QT.$("#fMon").value = mon; if (khoi && khoi !== "chung" && QT.$("#fKhoi")) QT.$("#fKhoi").value = khoi;
  if (QT.$("#fTieuDe") && !QT.$("#fTieuDe").value) QT.$("#fTieuDe").value = "Kiểm tra: " + (bai || cd || tenKhoi(khoi));
  setTimeout(() => window.layTuNganHang && window.layTuNganHang({ chu_de: cd, bai: bai || "", che: "boc" }), 50); }

/* ---------- thêm / sửa một câu ---------- */
async function suaBank(c) {
  const kMd = NH.khoi !== "tat" ? NH.khoi : "10";
  const q = c ? { ...QT.tuDong(c), mon: c.mon, khoi: c.khoi || "chung", loai: c.loai, bai: c.bai || "" } : { ...QT.blankQ(1, V.loai.value || "tn"), mon: V.mon.value || QT.monDau(), khoi: kMd, loai: V.loai.value || "tn", chu_de: NH.cd || "", bai: NH.bai || "" };
  const goc = QT.urlsCua([q]); const box = QT.el("div"); const loi = QT.el("p", "msg");
  const ve1 = () => { QT.dongEditors(); box.innerHTML = "";
    const lo = QT.el("select", "inp"); Object.entries(QT.LOAI).forEach(([k, v]) => lo.appendChild(new Option(v, k))); lo.value = q.loai;
    lo.addEventListener("change", () => { q.loai = lo.value; q.dap_an = q.loai === "ds" ? "----" : null; ve1(); });
    const mo = selMon(q.mon); mo.addEventListener("change", () => { q.mon = mo.value; k.goi(); });
    const k = boKCB({ khoi: q.khoi, chu_de: q.chu_de, bai: q.bai, mon: () => q.mon });
    k.kh.addEventListener("change", () => (q.khoi = k.kh.value)); k.cd.addEventListener("input", () => (q.chu_de = k.cd.value)); k.bai.addEventListener("input", () => (q.bai = k.bai.value));
    const md = QT.selMuc(q, "câu");
    box.appendChild(khungFm(c ? "Thông tin câu hỏi" : "Câu hỏi mới", "📚", luoi(k.o, oFm("Môn", mo), oFm("Loại câu", lo), oFm("Mức độ", md))));
    const tam = [{ loai: q.loai, diem: 1 }]; box.appendChild(QT.noiDungCau(q, QT.loaiOf({ phan: 1 }, tam), "câu", ve1)); box.appendChild(loi); };
  ve1(); const goc0 = JSON.stringify(q); let hoiHuy = false;
  const ok = await QT.dialog(c ? "Sửa câu trong ngân hàng" : "Thêm câu vào ngân hàng", box, [{ t: "✕ Hủy soạn", v: 0, cls: "alt", esc: 1, check: () => {
    if (JSON.stringify(q) === goc0 || hoiHuy) return true; hoiHuy = true; QT.msg(loi, "Câu đang có thay đổi chưa lưu. Bấm “✕ Hủy soạn” (hoặc Esc) lần nữa để bỏ thay đổi, hoặc bấm “Lưu câu”."); return false; } }, { t: "Lưu câu", v: 1, check: async () => {
    const e = QT.kiemCau(q, q.loai); if (e.length) { QT.msg(loi, "Cần sửa: " + e.join("; ")); return false; }
    try { await QT.taiHinhLen([q], "ngan-hang", loi); } catch (er) { QT.msg(loi, QT.viErr(er)); return false; }
    const cop = q.loai === "tn" || q.loai === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
    const row = { ...hang({ mon: q.mon, khoi: q.khoi, chu_de: sach(q.chu_de), bai: sach(q.bai) }), loai: q.loai, muc_do: q.muc_do, noi_dung: q.noi_dung, pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null,
      dap_an: q.loai === "tl" && QT.HT.rong(q.dap_an) ? null : q.dap_an ?? null, hinh: u.length ? u : null };
    const r = c ? await QT.sb.from("ngan_hang").update(row).eq("id", c.id).select("id").maybeSingle() : await QT.sb.from("ngan_hang").insert(row).select("id").maybeSingle();
    if (r.error) { QT.msg(loi, QT.viErr(r.error)); return false; } suaBank.id = (r.data && r.data.id) || (c && c.id) || null; suaBank.row = row; return true; } }], true);
  QT.dongEditors(); if (!ok) return;
  const con = QT.urlsCua([q]); QT.donHinh([...goc].filter((x) => !con.has(x)));
  const row = suaBank.row; NH.khoi = row.khoi || "chung"; localStorage.setItem("hctp_nh_khoi", NH.khoi); NH.cd = row.chu_de || ""; NH.bai = NH.coBai ? row.bai || "" : null; NH.mo.add(NH.cd); NH.vuaLuu = suaBank.id;
  QT.toast("Đã lưu câu vào " + tenKhoi(NH.khoi) + (row.bai ? " · " + row.bai : row.chu_de ? " · " + row.chu_de : ""));
  await openBank();
}

/* ---------- nhập file Word / Excel vào ngân hàng theo khối, chủ đề, bài ---------- */
async function docWordFile(f, md) {
  if (!/\.docx$/i.test(f.name)) throw new Error("Trang chỉ đọc được file .docx. Thầy cô mở file bằng Word rồi lưu thành .docx.");
  let buf = await f.arrayBuffer();
  try { const m = await QT.taiSoanThao(); const r = await m.docxDoiCongThuc(buf); buf = r.buf; } catch {}
  try { await QT.loadScript(QT.JSZIP_URL); const r2 = await QT.D.docxDanhDau(buf, window.JSZip); buf = r2.buf; } catch {}
  await QT.loadScript(QT.MAMMOTH_URL); const r = await window.mammoth.convertToHtml({ arrayBuffer: buf }, { styleMap: ["u => u", "highlight => mark"] });
  const imgs = []; return QT.D.parseText(QT.D.htmlToText(r.value, imgs), { mucDoMacDinh: md, imgs }); }
/* Excel: cột "Bài" (hoặc "Tiêu đề bài") riêng với cột "Chủ đề"; bộ đọc chung gộp hai cột nên tách ra ở đây */
function tachCotBai(rows) {
  const bd = QT.D.boDau; let hi = -1, cb = -1, nd = -1, ca = -1, cbb = -1;
  for (let i = 0; i < Math.min(rows.length, 15); i++) { const h = (rows[i] || []).map((x) => bd(String(x || "").trim()));
    if (h.findIndex((x) => /^(cau hoi|noi dung|de bai|question)/.test(x)) >= 0) { hi = i;
      h.forEach((x, j) => { if (/^(bai|tieu de bai|ten bai)\b/.test(x) && !/^bai lam/.test(x)) cb = j; if (/^(cau hoi|noi dung|de bai|question)/.test(x)) nd = j;
        if (/^(phuong an |pa |dap an |lua chon |y )?a$/.test(x)) ca = j; if (/^(phuong an |pa |dap an |lua chon |y )?b$/.test(x)) cbb = j; }); break; } }
  if (hi < 0 || cb < 0) return { rows, bai: null };
  const coCd = (rows[hi] || []).some((x, j) => j !== cb && /^(chu de|topic)/.test(bd(String(x || "").trim())));
  const r2 = rows.map((r) => (r || []).slice()); r2[hi][cb] = coCd ? "x-bai" : "Chủ đề";
  const bai = []; for (let r = hi + 1; r < r2.length; r++) { const g = (j) => (j < 0 ? "" : String((r2[r] || [])[j] ?? "").trim()); if (!g(nd) && !g(ca) && !g(cbb)) continue; bai.push(coCd ? g(cb) : ""); }
  return { rows: r2, bai: coCd ? bai : null, baiLaCd: !coCd }; }
async function docExcelFile(f, md) {
  await QT.loadScript(QT.XLSX_URL); const X = window.XLSX;
  const wb = /\.csv$/i.test(f.name) ? X.read(await f.text(), { type: "string" }) : X.read(await f.arrayBuffer(), { type: "array" });
  const t = tachCotBai(X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" }));
  const r = QT.D.parseRows(t.rows, { mucDoMacDinh: md });
  if (t.bai && t.bai.length === r.cau.length) r.cau.forEach((q, i) => { q.bai = sach(t.bai[i]) || null; });
  else if (t.baiLaCd) r.cau.forEach((q) => { q.bai = q.chu_de || null; q.chu_de = null; });
  return r; }
const MAU_NH = [["STT", "Loại", "Mức độ", "Chủ đề", "Bài", "Câu hỏi", "A", "B", "C", "D", "Đáp án", "Hình (link, nếu có)"],
  [1, "TN", "NB", "Chủ đề A. Máy tính và xã hội tri thức", "Bài 1. Thông tin và xử lí thông tin", "Đơn vị nhỏ nhất để biểu diễn thông tin trong máy tính là gì?", "Bit", "Byte", "KB", "MB", "A", ""],
  [2, "ĐS", "TH", "Chủ đề F. Giải quyết vấn đề với sự trợ giúp của máy tính", "Bài 17. Biến và lệnh gán", "Cho lệnh: x = 5; x = x + 2", "Sau lệnh, x bằng 7.", "x là một hằng số.", "Lệnh x = x + 2 là lệnh gán.", "x có kiểu số thực.", "ĐSĐS", ""],
  [3, "TLN", "VD", "Chủ đề A. Máy tính và xã hội tri thức", "Bài 2. Vai trò của thiết bị thông minh", "Số nhị phân 1011 bằng bao nhiêu ở hệ thập phân?", "", "", "", "", "11", ""]];
async function taiMauExcel() { try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new(); const ws = X.utils.aoa_to_sheet(MAU_NH);
  ws["!cols"] = [{ wch: 5 }, { wch: 6 }, { wch: 8 }, { wch: 28 }, { wch: 30 }, { wch: 50 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 10 }, { wch: 24 }];
  X.utils.book_append_sheet(wb, ws, "Ngan hang"); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Hướng dẫn"], ["Mỗi dòng một câu, giữ nguyên dòng tiêu đề."], ["Loại: TN (nhiều lựa chọn), ĐS (đúng sai), TLN (trả lời ngắn), TL (tự luận). Mức độ: NB, TH, VD, VDC."], ["Chủ đề, Bài: để trống thì lấy chủ đề và bài thầy cô chọn trong hộp nhập."], ["TN: đáp án A, B, C hoặc D. ĐS: 4 ý ở cột A–D, đáp án 4 chữ Đ/S, ví dụ ĐSĐĐ. TLN: nhiều đáp án cách nhau dấu chấm phẩy."]]), "Huong dan");
  X.writeFile(wb, "mau-ngan-hang-theo-bai.xlsx"); } catch (e) { QT.toast(QT.viErr(e)); } }
async function nhapNganHang() {
  let data = null, dang = false;
  const loi = QT.el("p", "msg"), kq = QT.el("div");
  const mo = selMon(V.mon.value || QT.monDau()), k = boKCB({ khoi: NH.khoi !== "tat" ? NH.khoi : "10", chu_de: NH.cd || "", bai: NH.bai || "", mon: () => mo.value });
  mo.addEventListener("change", k.goi);
  const md = QT.el("select", "inp"); Object.entries(QT.MUC).forEach(([kk, v]) => md.appendChild(new Option(v, kk))); md.value = "biet";
  const giuL = QT.el("label", "hint"); giuL.style.cssText = "display:flex;gap:6px;align-items:center;margin:10px 0 0"; const giu = QT.el("input"); giu.type = "checkbox"; giu.checked = true;
  giuL.append(giu, document.createTextNode("Câu nào trong file đã ghi chủ đề hoặc bài riêng (cột Chủ đề, cột Bài trong Excel) thì giữ của câu đó"));
  const than = luoi(k.o, oFm("Môn", mo), oFm("Mức độ cho câu không ghi mức độ", md)); than.appendChild(giuL);
  const nguon = QT.el("div", "fm-than");
  nguon.appendChild(QT.el("p", "fm-nguon", "Chọn lớp, chủ đề, bài ở trên rồi tải file Word (.docx) hoặc Excel (.xlsx, .xls, .csv), hoặc dán chữ. Trang đọc theo cùng mẫu với phần Tạo đề, kể cả mẫu Azota (đáp án gạch chân, in đậm, tô đỏ hoặc tô nền vàng)."));
  const up = QT.nutTaiLen({ accept: ".docx,.xlsx,.xls,.csv", ten: "file Word hoặc Excel câu hỏi", onFiles: async ([f]) => { QT.msg(loi, "Đang đọc " + f.name + "...", true);
      try { xem(await (/\.(xlsx|xls|csv)$/i.test(f.name) ? docExcelFile : docWordFile)(f, md.value), f.name); } catch (e) { data = null; kq.innerHTML = ""; QT.msg(loi, QT.viErr(e)); } } });
  up.appendChild(QT.el("p", "upl-hint", "File Word .docx hoặc Excel .xlsx, .xls, .csv. Có thể kéo thả file vào đây."));
  const pa = QT.el("div"); pa.hidden = true;
  const dan = QT.el("div", "paste"); dan.contentEditable = "true"; dan.setAttribute("role", "textbox"); dan.setAttribute("aria-multiline", "true"); dan.setAttribute("aria-label", "Ô dán câu hỏi"); dan.dataset.ph = "Dán (Ctrl+V) các câu hỏi vào đây, mỗi câu bắt đầu bằng “Câu 1:”...";
  const bDoc = QT.btn("Đọc chữ đã dán", "btn sm", () => { if (!dan.textContent.trim()) return QT.msg(loi, "Ô dán đang trống."); const imgs = []; xem(QT.D.parseText(QT.D.htmlToText(dan.innerHTML, imgs), { mucDoMacDinh: md.value, imgs }), "chữ đã dán"); });
  bDoc.style.marginTop = "6px"; pa.append(dan, bDoc);
  const src = QT.el("div", "fm-chan"); src.append(QT.btn("Dán chữ", "btn alt sm", () => { pa.hidden = !pa.hidden; if (!pa.hidden) dan.focus(); }), QT.btn("Tải file Excel mẫu (có cột Bài)", "btn alt sm", taiMauExcel));
  nguon.append(up, src, pa);
  const kqT = QT.el("div", "fm-kq"); kqT.append(kq, loi);
  const box = khungFm("Nhập câu hỏi vào ngân hàng", "⬆", than, nguon, kqT);
  function phanLoai(daCo) { const ph = QT.phanNhap(data), seen = new Set(daCo), moi = [], trung = [], thieu = [];
    data.cau.forEach((q) => { const lo = QT.loaiOf(q, ph), it = { q, lo, e: QT.kiemCau(q, lo) };
      if (it.e.length) thieu.push(it); else if (seen.has(khoaCau(lo, q.noi_dung))) trung.push(it); else { seen.add(khoaCau(lo, q.noi_dung)); moi.push(it); } });
    return { moi, trung, thieu }; }
  function xem(r, ten) { data = r; kq.innerHTML = ""; QT.msg(loi, "");
    if (!r.cau.length) { data = null; return QT.msg(loi, "Không tìm thấy câu nào trong " + ten + ". Mỗi câu cần bắt đầu bằng “Câu 1:” (hoặc dùng file Excel mẫu)."); }
    const { moi, trung, thieu } = phanLoai(NH.bank.map((c) => khoaCau(c.loai, c.noi_dung)));
    const dem = Object.entries(QT.LOAI_NGAN).map(([kk, t]) => [t, moi.filter((x) => x.lo === kk).length]).filter(([, n]) => n).map(([t, n]) => n + " " + t).join(", ");
    const nh = moi.reduce((a, x) => a + (x.q.hinh?.length || 0), 0), coBaiRieng = moi.filter((x) => x.q.bai).length;
    kq.appendChild(QT.el("p", "", "Đọc được " + r.cau.length + " câu từ " + ten + ". Sẽ thêm " + moi.length + " câu mới" + (dem ? " (" + dem + ")" : "") + (nh ? ", " + nh + " hình" : "") + (coBaiRieng ? ", " + coBaiRieng + " câu có ghi bài trong file" : "") + "."));
    if (trung.length) kq.appendChild(QT.el("p", "hint", "Bỏ qua " + trung.length + " câu đã có trong ngân hàng hoặc lặp lại trong file."));
    if (thieu.length) { kq.appendChild(QT.el("p", "hint", "Bỏ qua " + thieu.length + " câu còn thiếu, thầy cô sửa trong file rồi nhập lại:")); const ul = QT.el("ul", "hint");
      thieu.slice(0, 12).forEach((x) => ul.appendChild(QT.el("li", "", "Phần " + QT.LA[(x.q.phan || 1) - 1] + " câu " + x.q.so + ": " + x.e.join("; ")))); if (thieu.length > 12) ul.appendChild(QT.el("li", "", "... và " + (thieu.length - 12) + " câu khác")); kq.appendChild(ul); } }
  const ok = await QT.dialog("Nhập câu hỏi vào ngân hàng", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thêm vào ngân hàng", v: 1, check: async () => {
    if (dang) return false; if (!data) { QT.msg(loi, "Thầy cô chọn file hoặc dán chữ trước để trang đọc câu hỏi."); return false; }
    const p = k.lay(); if (!p.chu_de && !p.bai && !giu.checked) { QT.msg(loi, "Thầy cô gõ hoặc chọn chủ đề, bài cho các câu này."); k.cd.focus(); return false; }
    dang = true;
    try { QT.msg(loi, "Đang kiểm tra câu trùng...", true);
      const ex = await QT.sb.from("ngan_hang").select("noi_dung, loai").limit(20000); if (ex.error) throw ex.error;
      const { moi } = phanLoai((ex.data || []).map((c) => khoaCau(c.loai, c.noi_dung)));
      if (!moi.length) { QT.msg(loi, "Không có câu mới nào để thêm: các câu đều đã có trong ngân hàng hoặc còn thiếu."); return false; }
      const bad = [], ds = [];
      for (const x of moi) { const q = { ...x.q }; if ((x.q.hinh || []).length) QT.msg(loi, "Đang nén hình câu " + x.q.so + "...", true); q.hinh = await QT.hinhTuNguon(x.q.hinh, bad, "Phần " + QT.LA[(x.q.phan || 1) - 1] + " câu " + x.q.so); ds.push({ q, lo: x.lo }); }
      await QT.taiHinhLen(ds.map((x) => x.q), "ngan-hang", loi);
      const rows = ds.map(({ q, lo }) => { const cop = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
        const cd = giu.checked && sach(q.chu_de) ? sach(q.chu_de) : p.chu_de || sach(q.chu_de) || null, bai = giu.checked && sach(q.bai) ? sach(q.bai) : p.bai || sach(q.bai) || null;
        return { ...hang({ mon: mo.value, khoi: p.khoi, chu_de: cd, bai }), loai: lo, muc_do: q.muc_do || md.value, noi_dung: q.noi_dung,
          pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null, dap_an: lo === "tl" && QT.HT.rong(q.dap_an) ? null : q.dap_an ?? null, hinh: u.length ? u : null }; });
      let n = 0;
      for (let i = 0; i < rows.length; i += 200) { QT.msg(loi, "Đang lưu " + Math.min(i + 200, rows.length) + "/" + rows.length + " câu...", true);
        const r = await QT.sb.from("ngan_hang").insert(rows.slice(i, i + 200)); if (r.error) { QT.msg(loi, (n ? "Đã lưu " + n + " câu, phần còn lại bị lỗi: " : "") + QT.viErr(r.error)); return false; } n += Math.min(200, rows.length - i); }
      nhapNganHang.kq = { n, p, bad }; return true;
    } catch (e) { QT.msg(loi, QT.viErr(e)); return false; } finally { dang = false; } } }], true);
  if (!ok) return;
  const { n, p, bad } = nhapNganHang.kq; nhapNganHang.kq = null;
  NH.khoi = p.khoi; localStorage.setItem("hctp_nh_khoi", p.khoi); NH.cd = p.chu_de || null; NH.bai = NH.cd != null && p.bai ? p.bai : null; if (NH.cd) NH.mo.add(NH.cd);
  await openBank(); if (QT.taiChuDe) QT.taiChuDe().catch(() => {});
  const vao = tenKhoi(p.khoi) + (p.bai ? " · " + p.bai : p.chu_de ? " · " + p.chu_de : "");
  if (bad.length) QT.dialog("Đã thêm " + n + " câu, có hình chưa đưa vào được", bad.join("\n"), [{ t: "Đã hiểu", v: 1 }]);
  else QT.toast("Đã thêm " + n + " câu vào ngân hàng (" + vao + ")");
}

/* ---------- dịch vụ cho phần soạn đề: đưa câu của đề vào ngân hàng ---------- */
// ds: các câu dạng trình soạn đề ({ noi_dung, A..D, dap_an, muc_do, chu_de, hinh:[{url}], phan }); o: { mon, khoi, chu_de, bai, hoi (mặc định true), loaiOf }
async function nhDuaCauVao(ds, o) { o = o || {};
  const loaiOf = o.loaiOf || ((q) => QT.loaiOf(q)); const hopLe = ds.filter((q) => QT.kiemCau(q, loaiOf(q)).length === 0 && !(q.hinh || []).some((h) => h.blob && !h.url));
  if (!hopLe.length) { QT.toast("Không có câu đầy đủ nào để đưa vào ngân hàng"); return 0; }
  let p = { khoi: o.khoi || "10", chu_de: o.chu_de || null, bai: o.bai || null }, giuCd = true;
  if (o.hoi !== false) {
    if (!NH.bank.length) { try { const a = await QT.sb.from("ngan_hang").select("mon, khoi, chu_de" + (NH.coBai ? ", bai" : "")).limit(5000); if (!a.error) NH.bank = a.data || []; else if (/bai/i.test(a.error.message || "")) NH.coBai = false; } catch {} }
    const k = boKCB({ khoi: o.khoi && o.khoi !== "chung" ? o.khoi : o.khoi || "10", chu_de: "", bai: "", mon: () => o.mon || "", ghiCd: "(để trống: giữ chủ đề của từng câu)" });
    const box = khungFm("Đưa " + hopLe.length + " câu vào ngân hàng " + (QT.MON[o.mon] || ""), "📚", luoi(k.o));
    box.appendChild(QT.el("p", "fm-nguon", "Câu đã có trong ngân hàng (cùng loại, cùng nội dung) được bỏ qua. Mức độ đi theo từng câu."));
    const ok = await QT.dialog("Đưa câu vào ngân hàng", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đưa vào", v: 1 }]); if (!ok) return 0;
    p = k.lay(); giuCd = !p.chu_de; }
  const { data, error } = await QT.sb.from("ngan_hang").select("noi_dung, loai").limit(20000); if (error) { QT.toast(QT.viErr(error)); return 0; }
  const co = new Set((data || []).map((c) => khoaCau(c.loai, c.noi_dung))), rows = [];
  hopLe.forEach((q) => { const lo = loaiOf(q), kk = khoaCau(lo, q.noi_dung); if (co.has(kk)) return; co.add(kk);
    const cop = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
    rows.push({ ...hang({ mon: o.mon, khoi: p.khoi, chu_de: giuCd ? sach(q.chu_de) || null : p.chu_de, bai: p.bai || null }), loai: lo, muc_do: q.muc_do || "biet", noi_dung: q.noi_dung,
      pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null, dap_an: lo === "tl" && QT.HT.rong(q.dap_an) ? null : q.dap_an ?? null, hinh: u.length ? u : null }); });
  const vao = tenKhoi(p.khoi) + (p.bai ? " · " + p.bai : p.chu_de ? " · " + p.chu_de : "");
  if (!rows.length) { QT.toast("Các câu này đã có trong ngân hàng (" + vao + ")"); return 0; }
  for (let i = 0; i < rows.length; i += 200) { const r = await QT.sb.from("ngan_hang").insert(rows.slice(i, i + 200)); if (r.error) { QT.toast(QT.viErr(r.error)); return i; } }
  NH.bank = []; // lần mở ngân hàng sau tải lại
  QT.toast("Đã đưa " + rows.length + " câu vào ngân hàng (" + vao + ")" + (hopLe.length > rows.length ? ", bỏ qua " + (hopLe.length - rows.length) + " câu đã có" : ""));
  return rows.length;
}

/* ---------- ô "Đưa các câu này vào ngân hàng" khi tải đề lên (khung xem trước #impPrev) ---------- */
let choVao = null; // { texts:Set, khoi, chu_de, bai }
function dungOVao() {
  const prev = QT.$("#impPrev"); if (!prev || prev.querySelector(".m-nh-vao")) return;
  const chk = QT.el("input"); chk.type = "checkbox"; const lb = QT.el("label", "nh-bat"); lb.append(chk, document.createTextNode("Đưa các câu này vào ngân hàng câu hỏi (sau khi bấm Lưu đề)"));
  const k = boKCB({ khoi: (QT.$("#fKhoi") && QT.$("#fKhoi").value) || "10", mon: () => (QT.$("#fMon") && QT.$("#fMon").value) || "", ghiCd: "(để trống: giữ chủ đề của từng câu)" });
  const chiTiet = luoi(k.o); chiTiet.hidden = true;
  const ghi = QT.el("p", "fm-nguon", "Câu đã có trong ngân hàng được bỏ qua. Câu còn thiếu đáp án không được đưa vào."); ghi.hidden = true;
  chk.addEventListener("change", () => { chiTiet.hidden = ghi.hidden = !chk.checked; if (chk.checked) { const fk = QT.$("#fKhoi"); if (fk && fk.value) k.kh.value = fk.value; k.goi(); } });
  const t1 = QT.el("div", "fm-than"); t1.append(lb, ghi);
  const f = QT.el("div", "fm m-nh-vao"); f.append(t1, chiTiet);
  const nut = QT.$("#btnImpAdd"); const cho = nut && nut.parentNode && prev.contains(nut.parentNode) ? nut.parentNode : null;
  if (cho) prev.insertBefore(f, cho); else prev.appendChild(f);
  const bat = () => { if (!chk.checked || !QT.impData || !Array.isArray(QT.impData.cau)) return;
    if (!NH.bank.length) QT.sb.from("ngan_hang").select("mon, khoi, chu_de" + (NH.coBai ? ", bai" : "")).limit(5000).then((a) => { if (!a.error) NH.bank = a.data || []; }, () => {});
    const p = k.lay(); choVao = { texts: new Set(QT.impData.cau.map((q) => QT.HT.vanBan(q.noi_dung || "").trim())), ...p };
    QT.toast("Các câu vừa tải sẽ vào ngân hàng (" + tenKhoi(p.khoi) + (p.bai ? " · " + p.bai : "") + ") khi thầy cô bấm Lưu đề"); };
  ["#btnImpAdd", "#btnImpReplace"].forEach((s) => { const b = QT.$(s); if (b) b.addEventListener("click", bat, true); });
}
window.addEventListener("hashchange", () => { choVao = null; });
window.addEventListener("hctp:da-luu-de", async (e) => {
  if (!choVao) return; const c = choVao; choVao = null; const d = (e && e.detail) || {};
  const ds = (QT.qs || []).filter((q) => c.texts.has(QT.HT.vanBan(q.noi_dung || "").trim())); if (!ds.length) return;
  try { await nhDuaCauVao(ds, { mon: d.mon || (QT.$("#fMon") && QT.$("#fMon").value), khoi: c.khoi, chu_de: c.chu_de, bai: c.bai, hoi: false }); } catch (er) { QT.toast(QT.viErr(er)); }
});

/* ---------- gắn vào trang quản trị ---------- */
/* ---------- đợt G 22/12 (Phong: “ngân hàng đề cũng có thể cho chọn nhiều bộ đề thêm vào”) ----------
   Nút “📑 Lấy câu từ nhiều đề”: tích nhiều đề đã có, đưa hết câu của các đề đó vào ngân hàng một lần.
   Dùng lại hộp nhDuaCauVao (chọn khối, chủ đề, bài; bỏ câu đã có). Đề khác môn thì đưa lần lượt theo từng môn. */
async function layTuNhieuDe() {
  let r = await QT.sb.from("de_thi").select("id, tieu_de, mon, khoi, cau_truc, created_at, cau_hoi(count)").order("created_at", { ascending: false });
  if (r.error) r = await QT.sb.from("de_thi").select("id, tieu_de, mon, khoi, cau_truc, created_at").order("created_at", { ascending: false });
  if (r.error) return QT.toast(QT.viErr(r.error));
  const soCau = (d) => (Array.isArray(d.cau_hoi) && d.cau_hoi[0] ? Number(d.cau_hoi[0].count) || 0 : null);
  const des = (r.data || []).filter((d) => soCau(d) !== 0);
  if (!des.length) return QT.dialog("Chưa có đề nào", "Thầy cô chưa có đề nào có câu hỏi để đưa vào ngân hàng.", [{ t: "Đã hiểu", v: 0 }]);
  const chon = new Set(), box = QT.el("div", "lop-them-hs nh-nhieu-de");
  const tim = QT.el("input", "inp"); tim.type = "search"; tim.placeholder = "Tìm tên đề"; tim.setAttribute("aria-label", "Tìm đề");
  const cong = QT.el("div", "lop-them-cong"), hl = QT.el("label", "lop-them-het"), het = QT.el("input"); het.type = "checkbox"; hl.append(het, " Chọn tất cả đề đang hiện");
  const dem = QT.el("span", "hint"); cong.append(hl, dem);
  const list = QT.el("div", "lop-them-ds"); list.setAttribute("role", "group"); list.setAttribute("aria-label", "Các đề đã có");
  const dong = des.map((d) => { const lb = QT.el("label", "lop-them-dong"), cb = QT.el("input"); cb.type = "checkbox"; const n = soCau(d);
    lb.append(cb, QT.el("b", "", d.tieu_de || "(đề chưa có tên)"), QT.el("small", "", [QT.MON[d.mon] || d.mon || "", d.khoi ? "Lớp " + d.khoi : "", n != null ? n + " câu" : ""].filter(Boolean).join(" · ")));
    list.appendChild(lb); cb.addEventListener("change", () => { cb.checked ? chon.add(d.id) : chon.delete(d.id); lb.classList.toggle("chon", cb.checked); ve(); });
    return { d, lb, cb, k: QT.D.boDau(d.tieu_de || "") }; });
  const khop = QT.el("p", "hint", "Không có đề nào khớp."); khop.hidden = true;
  box.append(QT.el("p", "", "Tích các đề cần lấy câu, chọn được nhiều đề. Bước sau thầy cô chọn khối, chủ đề, bài; câu đã có trong ngân hàng tự bỏ qua."), tim, cong, list, khop);
  const hien = () => dong.filter((x) => !x.lb.hidden); let bt = null;
  const ve = () => { const v = hien(); het.checked = v.length > 0 && v.every((x) => chon.has(x.d.id)); het.indeterminate = !het.checked && v.some((x) => chon.has(x.d.id)); het.disabled = !v.length;
    const nc = dong.filter((x) => chon.has(x.d.id)).reduce((s, x) => s + (soCau(x.d) || 0), 0);
    dem.textContent = chon.size ? "Đã chọn " + chon.size + " đề" + (nc ? ", khoảng " + nc + " câu" : "") : "Chưa chọn đề nào";
    if (bt) bt.textContent = chon.size ? "Lấy câu từ " + chon.size + " đề" : "Lấy câu"; };
  tim.addEventListener("input", () => { const q = QT.D.boDau(tim.value.trim()); dong.forEach((x) => (x.lb.hidden = !!q && !x.k.includes(q))); khop.hidden = !q || hien().length > 0; ve(); });
  het.addEventListener("change", () => { hien().forEach((x) => { x.cb.checked = het.checked; het.checked ? chon.add(x.d.id) : chon.delete(x.d.id); x.lb.classList.toggle("chon", het.checked); }); ve(); });
  const p = QT.dialog("Lấy câu từ nhiều đề vào ngân hàng", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Lấy câu", v: 1, check: () => { if (!chon.size) { QT.toast("Chưa chọn đề nào. Tích ô vuông cạnh tên đề."); return false; } return true; } }], true);
  bt = QT.$("#dlgBtns")?.lastChild || null; ve(); setTimeout(() => tim.focus(), 60);
  if (!(await p)) return;
  // đọc câu của các đề đã chọn
  const ds = des.filter((d) => chon.has(d.id)), ids = ds.map((d) => d.id), cau = [];
  for (let i = 0; i < ids.length; i += 40) {
    const q = await QT.sb.from("cau_hoi").select("*").in("de_id", ids.slice(i, i + 40)).order("phan").order("thu_tu").order("id");
    if (q.error) return QT.toast(QT.viErr(q.error)); cau.push(...(q.data || [])); }
  const theoDe = new Map(ds.map((d) => [d.id, QT.ctOf(d)]));
  const nhom = new Map(); // môn -> { qs, khoi:Set }
  ds.forEach((d) => { const m = d.mon || ""; if (!nhom.has(m)) nhom.set(m, { qs: [], khoi: new Set() }); if (d.khoi) nhom.get(m).khoi.add(String(d.khoi)); });
  cau.forEach((c) => { const d = ds.find((x) => x.id === c.de_id); if (!d) return; const q = QT.tuDong(c), ct = theoDe.get(d.id);
    q.phan = Math.min(Math.max(q.phan || 1, 1), ct.length); q._lo = QT.loaiOf(q, ct); nhom.get(d.mon || "").qs.push(q); });
  if (!cau.length) return QT.toast("Các đề đã chọn chưa có câu hỏi nào.");
  let tong = 0;
  for (const [mon, g] of nhom) { if (!g.qs.length) continue;
    tong += (await nhDuaCauVao(g.qs, { mon, khoi: g.khoi.size === 1 ? [...g.khoi][0] : "10", loaiOf: (q) => q._lo })) || 0; }
  if (nhom.size > 1) QT.toast("Xong. Đã đưa tổng cộng " + tong + " câu mới từ " + ds.length + " đề vào ngân hàng.");
  if (!QT.$("#vBank")?.hidden) await openBank();
}

const xuat = { openBank, mBocChoDeMoi, nhDuaCauVao, nhBank: () => NH.bank, nhCoBai: () => NH.coBai };
Object.entries(xuat).forEach(([k, v]) => Object.defineProperty(QT, k, { value: v, configurable: true, enumerable: true, writable: true }));
QT.nhChonBai = (kho, cd) => [...new Set(kho.filter((c) => !cd || (c.chu_de || "") === cd).map((c) => c.bai || ""))].filter(Boolean).sort(ss);
/* Ô chọn "Chủ đề / Bài" gộp cho phần Lấy từ ngân hàng của trang soạn đề: mỗi chủ đề là một nhóm, trong nhóm có "Cả chủ đề" và từng bài.
   s.cd() / s.bai() trả chủ đề / bài đang chọn ("" = mọi). */
QT.nhSelCdBai = (kho, cd, bai) => { if (cd === "\u0002") cd = "__"; const s = QT.el("select", "inp"); s.appendChild(new Option("Mọi chủ đề, mọi bài", "")); const SEP = "\u0001";
  const nhom = new Map(); kho.forEach((c) => { const k = c.chu_de || ""; if (!nhom.has(k)) nhom.set(k, new Map()); const b = c.bai || ""; nhom.get(k).set(b, (nhom.get(k).get(b) || 0) + 1); });
  [...nhom.keys()].sort((a, b) => (!a) - (!b) || ss(a, b)).forEach((k) => { const bs = nhom.get(k), tong = [...bs.values()].reduce((a, b) => a + b, 0), ten = k || "Chưa có chủ đề";
    const baiCo = [...bs.keys()].filter(Boolean).sort(ss);
    if (!baiCo.length) { s.appendChild(new Option(ten + " (" + tong + ")", k || "__")); return; }
    const g = QT.el("optgroup"); g.label = ten; g.appendChild(new Option("Cả chủ đề (" + tong + " câu)", k || "__"));
    baiCo.forEach((b) => g.appendChild(new Option(b + " (" + bs.get(b) + ")", (k || "__") + SEP + b))); if (bs.has("")) g.appendChild(new Option("Chưa gắn bài (" + bs.get("") + ")", (k || "__") + SEP)); s.appendChild(g); });
  const v = cd || bai ? (cd || "__") + (bai === "\u0002" ? SEP : bai ? SEP + bai : "") : ""; s.value = [...s.options].some((o) => o.value === v) ? v : [...s.options].some((o) => o.value === (cd || "__")) && cd ? cd : "";
  s.cd = () => { const v = s.value.split(SEP)[0]; return v === "__" ? "\u0002" : v; }; // \u0002 = câu chưa có chủ đề
  s.bai = () => { const p = s.value.split(SEP); return p.length < 2 ? "" : p[1] === "" ? "\u0002" : p[1]; };
  s.hop = (c) => { const a = s.cd(), b = s.bai(); return (!a || (a === "\u0002" ? !c.chu_de : (c.chu_de || "") === a)) && (!b || (b === "\u0002" ? !c.bai : (c.bai || "") === b)); };
  s.ten = () => { const o = s.options[s.selectedIndex]; return s.value ? (o.parentNode.label ? o.parentNode.label + " · " : "") + o.text.replace(/ \(\d+( câu)?\)$/, "") : ""; };
  return s; };
dungKhung(); dungOVao();

/* Trợ lý trang quản trị: mục hỏi đáp của phần này. Sửa chức năng ngân hàng thì sửa luôn ở đây. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Lấy câu từ nhiều đề vào ngân hàng một lần", go: "bank",
      k: "lay cau tu nhieu de chon nhieu de nhieu bo de dua de vao ngan hang them nhieu de vao ngan hang gom cau hoi tu de cu de da co ngan hang de",
      b: "Mở “Ngân hàng câu hỏi” → bấm “📑 Lấy câu từ nhiều đề”:\n1. Tích các đề cần lấy câu (gõ tên để tìm; “Chọn tất cả đề đang hiện” để chọn hết).\n2. Bấm “Lấy câu từ … đề”.\n3. Chọn khối, chủ đề, tiêu đề bài cho các câu (để trống chủ đề thì giữ chủ đề sẵn có của từng câu), bấm “Đưa vào”.\nCâu đã có trong ngân hàng (cùng loại, cùng nội dung) tự bỏ qua; câu còn thiếu đáp án cũng bỏ qua. Đề khác môn thì trang hỏi lần lượt từng môn. Xong trang báo số câu đã thêm." },
    { t: "Ngân hàng câu hỏi chia theo khối và bài", go: "bank",
      k: "ngan hang cau hoi theo khoi lop 10 lop 11 lop 12 chung tach khoi tieu de bai ten bai chu de bai cay thu muc loc theo bai cau nay cua bai nao xem cau theo lop",
      b: "Mở “Ngân hàng câu hỏi”:\n• Hàng nút trên cùng: Lớp 10, Lớp 11, Lớp 12, Chung, Tất cả. Bấm một khối để chỉ xem câu của khối đó (số bên cạnh là số câu).\n• Cột trái: chủ đề, bấm chủ đề để mở ra các bài bên trong (▸/▾). Bấm một bài để xem câu của bài đó. Câu chưa gắn bài nằm ở “Chưa gắn bài”.\n• Cột “Chủ đề · Bài” trong bảng cho biết câu thuộc bài nào.\n• Chọn một bài rồi bấm “✎ Đổi tên bài”, “📝 Tạo đề từ bài này” hoặc “🎮 Cho trò chơi dùng bài này”." },
    { t: "Gắn bài cho câu hỏi, chuyển câu sang lớp hoặc bài khác", go: "bank",
      k: "gan bai cho cau hoi doi bai chuyen bai chuyen lop chuyen khoi chuyen chu de sua tieu de bai cau chua gan bai nhieu cau cung luc",
      b: "• Một câu: bấm “Sửa”, chọn Lớp (khối), gõ hoặc chọn Chủ đề và Tiêu đề bài, rồi bấm “Lưu câu”. Lưu xong hộp tự đóng, câu vừa lưu được tô sáng trong bảng.\n• Nhiều câu: tích ô đầu dòng các câu, bấm “📁 Chuyển lớp · chủ đề · bài”, chọn nơi mới rồi bấm “Chuyển”. Để trống bài là bỏ bài của các câu đó.\n• Đổi tên cả một bài: bấm bài ở cột trái rồi bấm “✎ Đổi tên bài”. Gõ trùng tên bài khác thì hai bài gộp làm một." },
    { t: "Nhập câu hỏi vào ngân hàng theo bài (Word, Excel)", go: "bank",
      k: "nhap cau hoi vao ngan hang theo bai nhap file word excel csv vao ngan hang file mau excel cot bai tai len ngan hang dan chu",
      b: "Ở “Ngân hàng câu hỏi” bấm “⬆ Nhập câu hỏi theo bài”:\n1. Chọn Lớp (khối), gõ hoặc chọn Chủ đề và Tiêu đề bài, chọn môn.\n2. Tải file Word (.docx) hoặc Excel/CSV (kéo thả được), hoặc bấm “Dán chữ”.\n3. Xem số câu đọc được rồi bấm “Thêm vào ngân hàng”. Câu đã có trong ngân hàng được bỏ qua.\nFile Excel có thể có cột “Chủ đề” và cột “Bài” riêng cho từng câu: bấm “Tải file Excel mẫu (có cột Bài)” để lấy mẫu." },
    { t: "Đưa câu hỏi của đề vào ngân hàng khi tải đề lên", go: "new",
      k: "dua cau hoi trong de vao ngan hang khi tai de len upload de vao ngan hang luu cau cua de vao ngan hang dua vao ngan hang chon khoi chon bai bo cau trung",
      b: "• Khi tải đề lên (file Word, Excel hoặc dán chữ) ở trang soạn đề, khung xem trước có ô “Đưa các câu này vào ngân hàng câu hỏi”. Tích ô, chọn Lớp, Chủ đề (để trống thì giữ chủ đề của từng câu) và Tiêu đề bài, rồi bấm “Thêm vào đề” hoặc “Thay toàn bộ”.\n• Các câu vào ngân hàng sau khi thầy cô bấm Lưu đề (để hình đã được tải lên). Câu đã có trong ngân hàng và câu còn thiếu đáp án được bỏ qua.\n• Với đề đã soạn: bấm “Đưa vào ngân hàng” trong trang soạn đề, chọn lớp, chủ đề, bài rồi bấm “Đưa vào”." },
    { t: "Trò chơi lấy câu hỏi ngẫu nhiên theo khối và bài", go: "bank",
      k: "tro choi lay cau hoi ngau nhien tu ngan hang theo khoi theo bai cho tro choi dung bai nay hoc sinh tu luyen",
      b: "Trò chơi chỉ lấy những câu thầy cô đã bật “🎮 Cho trò chơi dùng”. Trong Ngân hàng, chọn khối, chọn bài (hoặc chủ đề) ở cột trái rồi bấm “🎮 Cho trò chơi dùng bài này”. Trò chơi lấy câu ngẫu nhiên theo khối, chủ đề hoặc bài đó. Câu tự luận không dùng cho trò chơi. Đáp án không gửi về máy học sinh." },
  ]); } catch (e) {}
