/* mod/thi/qt-thu-muc.js — thư mục gom đề trong Quản trị > Đề thi (đợt L, 23/12/2026).
   Thầy Phong: "trong phần đề thi có thể cho thêm thư mục để gom đề vào thư mục cho gọn".
   - Tạo, đổi tên, chuyển, xóa thư mục; thư mục lồng nhau tối đa 3 cấp.
   - Đưa đề vào thư mục: "⋯" ở dòng đề > "📁 Chuyển vào thư mục", tick nhiều đề rồi bấm "📁 Chuyển vào thư mục" trên thanh chọn,
     hoặc kéo dòng đề thả vào thư mục (máy tính có chuột).
   - Mỗi thầy cô (và HS trợ giúp) thấy thư mục của mình; quản trị thấy mọi thư mục.
   - Xóa thư mục KHÔNG xóa đề: đề về "Chưa xếp", thư mục con lên một cấp.
   - Điện thoại: thanh chọn thư mục gọn một dòng thay cho cây thư mục bên trái.
   Cần SQL mig27 (bảng thu_muc_de, cột de_thi.thu_muc_id) và core/qt-khung.js có các móc QT.locDe / QT.sauVeDs / QT.themThaoTacDe / QT.ganDongDe / QT.veLaiDs / QT.chonDe.
   Máy chủ chưa có mig27 thì phần này tự ẩn, danh sách đề vẫn chạy như cũ. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
const TM = { ds: [], ten: {}, chon: "tat", co: true, daTai: false, dangTai: null };
const KHOA = "hctp-qt-thu-muc";
const tmChuaCo = (e) => /thu_muc|does not exist|schema cache|not find|PGRST20[0-9]|42P01|42703/i.test((e && (e.message || e.code)) || "");
const tmSo = (a, b) => (a.thu_tu - b.thu_tu) || String(a.ten).localeCompare(String(b.ten), "vi", { numeric: true });
try { TM.chon = localStorage.getItem(KHOA) || "tat"; } catch (e) {}
const E = (t, c, x) => QT.el(t, c, x);
const toiLa = () => QT.user && QT.user.id;
const timTM = (id) => TM.ds.find((t) => t.id === +id);
const conCua = (id, chu) => TM.ds.filter((t) => (t.cha_id || null) === (id || null) && (chu === undefined || t.tao_boi === chu)).sort(tmSo);
const capCua = (t) => { let n = 1, c = t; while (c && c.cha_id && (c = timTM(c.cha_id))) n++; return n; };
const caoCua = (t) => 1 + Math.max(0, ...conCua(t.id).map(caoCua));
const hoCua = (id) => { const s = new Set([+id]); let doi = [+id]; while (doi.length) { const n = []; doi.forEach((x) => conCua(x).forEach((c) => { s.add(c.id); n.push(c.id); })); doi = n; } return s; };
const tmCuaDe = (d) => (d && d.thu_muc_id && timTM(d.thu_muc_id) ? +d.thu_muc_id : null);
const duongDan = (t) => { const a = []; let c = t; while (c) { a.unshift(c.ten); c = c.cha_id ? timTM(c.cha_id) : null; } return a.join(" › "); };
const ganChu = (t) => t.tao_boi !== toiLa() ? " (" + (TM.ten[t.tao_boi] || "thầy cô khác") + ")" : "";
const duocSuaDe = (d) => !QT.laTG || d.tao_boi === toiLa();
const luuChon = (v) => { TM.chon = String(v); try { localStorage.setItem(KHOA, TM.chon); } catch (e) {} };

/* ---------- giao diện ---------- */
(function tmCss() {
  if (document.getElementById("tmCss")) return;
  const s = document.createElement("style"); s.id = "tmCss";
  s.textContent = [
    ".tm-bo{display:grid;grid-template-columns:232px minmax(0,1fr);gap:14px;align-items:start}",
    ".tm-bo.tat{display:block}.tm-bo.tat .tm-cay,.tm-bo.tat .tm-dt{display:none}",
    ".tm-cay{position:sticky;top:76px;border:1.5px solid var(--line);border-radius:16px;background:var(--surface);padding:10px;max-height:72vh;overflow:auto}",
    ".tm-dau{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 2px 8px}.tm-dau b{font-size:.92rem}",
    ".tm-muc{display:flex;align-items:center;gap:4px;border-radius:10px;margin:1px 0}",
    ".tm-muc>.tm-ten{flex:1;min-width:0;display:flex;align-items:center;gap:7px;border:0;background:transparent;text-align:left;padding:7px 8px;border-radius:10px;cursor:pointer;font-weight:600;color:var(--ink);font-size:.9rem}",
    ".tm-muc>.tm-ten span.t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".tm-muc>.tm-ten small{flex:none;color:var(--muted);font-weight:700;font-size:.78rem;min-width:18px;text-align:right}",
    ".tm-muc:hover{background:var(--soft)}.tm-muc.dang{background:color-mix(in srgb,var(--brand) 13%,transparent)}.tm-muc.dang>.tm-ten{color:var(--brand)}",
    ".tm-muc.tha{outline:2px dashed var(--accent);outline-offset:-2px;background:color-mix(in srgb,var(--accent) 12%,transparent)}",
    ".tm-muc .tm-them{flex:none;border:0;background:transparent;border-radius:8px;width:28px;height:28px;cursor:pointer;color:var(--muted);font-weight:800;opacity:.55}",
    ".tm-muc:hover .tm-them,.tm-muc.dang .tm-them,.tm-muc .tm-them:focus-visible{opacity:1}.tm-muc .tm-them:hover{background:var(--line)}",
    ".tm-nhom{margin:10px 4px 4px;font-size:.74rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}",
    ".tm-trong{margin:6px 8px;color:var(--muted);font-size:.84rem;line-height:1.4}",
    ".tm-dt{display:none}",
    ".pill.tm-nhan{background:color-mix(in srgb,var(--teal) 14%,transparent);color:var(--teal);cursor:pointer;border:0;font:inherit;font-size:.76rem;font-weight:700}",
    "#deBody tr[draggable=true]{cursor:grab}#deBody tr.tm-keo{opacity:.45}",
    ".tm-chon-ds{display:grid;gap:4px;max-height:46vh;overflow:auto;margin:6px 0}",
    ".tm-chon-ds label{display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid var(--line);border-radius:10px;cursor:pointer}",
    ".tm-chon-ds label:has(input:checked){border-color:var(--brand);background:color-mix(in srgb,var(--brand) 9%,transparent)}",
    ".tm-chon-ds input{accent-color:var(--brand)}",
    "@media (max-width:760px){.tm-bo{display:block}.tm-cay{display:none}",
    ".tm-dt{display:flex;gap:6px;align-items:center;margin:0 0 10px}.tm-dt select{flex:1;min-width:0}.tm-dt .btn{flex:none}}",
  ].join("\n");
  document.head.appendChild(s);
})();

let goc = null, cay = null, dtSel = null;
function dungKhung() {
  if (goc && document.contains(goc)) return true;
  const v = document.getElementById("vList"), bang = v && v.querySelector(".tblwrap"); if (!bang) return false;
  goc = E("div", "tm-bo"); cay = E("aside", "tm-cay"); cay.setAttribute("aria-label", "Thư mục đề");
  const phai = E("div", "tm-phai"); bang.parentNode.insertBefore(goc, bang);
  const dt = E("div", "tm-dt"); dtSel = E("select", "inp"); dtSel.setAttribute("aria-label", "Chọn thư mục đề");
  dtSel.addEventListener("change", () => chonTM(dtSel.value));
  const bMoi = QT.btn("+ Thư mục", "btn alt sm", () => taoTM(null), "Tạo thư mục mới");
  const bQl = QT.btn("⋯", "btn alt sm", () => { const t = timTM(TM.chon); if (t) moMenuTM(bQl, t); else QT.toast("Chọn một thư mục để đổi tên, chuyển hoặc xóa."); }, "Sửa thư mục đang chọn");
  dt.append(dtSel, bMoi, bQl);
  phai.append(dt, bang); goc.append(cay, phai);
  const bulk = document.getElementById("bulkBar"), bo = document.getElementById("btnBulkBo");
  if (bulk && !document.getElementById("btnBulkTM")) {
    const b = QT.btn("📁 Chuyển vào thư mục", "btn alt sm", () => { const ids = [...(QT.chonDe || [])]; const ds = (QT.des || []).filter((d) => ids.includes(d.id) && duocSuaDe(d)); hoiChuyen(ds); });
    b.id = "btnBulkTM"; bulk.insertBefore(b, bo || null);
  }
  return true;
}

function demDe() {
  const des = QT.des || [], dem = new Map(); let chua = 0;
  des.forEach((d) => { const m = tmCuaDe(d); if (!m) { chua++; return; } let c = timTM(m); while (c) { dem.set(c.id, (dem.get(c.id) || 0) + 1); c = c.cha_id ? timTM(c.cha_id) : null; } });
  return { tat: des.length, chua, dem };
}
function veCay() {
  if (!dungKhung()) return;
  goc.classList.toggle("tat", !TM.co);
  if (!TM.co) return;
  const { tat, chua, dem } = demDe(); cay.innerHTML = "";
  const dau = E("div", "tm-dau"); dau.append(E("b", "", "📁 Thư mục"), QT.btn("+ Mới", "btn alt sm", () => taoTM(null), "Tạo thư mục mới")); cay.appendChild(dau);
  const muc = (khoa, ten, so, ic, t, cap) => {
    const r = E("div", "tm-muc" + (String(TM.chon) === String(khoa) ? " dang" : "")); r.dataset.tm = khoa;
    const b = E("button", "tm-ten"); b.type = "button"; b.style.paddingLeft = 8 + (cap || 0) * 14 + "px";
    b.append(E("span", "", ic), E("span", "t", ten), E("small", "", String(so)));
    b.title = t ? duongDan(t) + ganChu(t) : ten; b.addEventListener("click", () => chonTM(khoa)); r.appendChild(b);
    if (t) { const m = E("button", "tm-them", "⋯"); m.type = "button"; m.title = "Đổi tên, thêm thư mục con, chuyển, xóa"; m.setAttribute("aria-label", "Sửa thư mục " + t.ten); m.setAttribute("aria-haspopup", "menu");
      m.addEventListener("click", (e) => { e.stopPropagation(); moMenuTM(m, t); }); r.appendChild(m); }
    if (khoa !== "tat") nhanTha(r, khoa === "chua" ? null : +khoa);
    return r;
  };
  cay.append(muc("tat", "Tất cả đề", tat, "📚"), muc("chua", "Chưa xếp", chua, "📥"));
  const veNhanh = (chu, cap, cha) => conCua(cha, chu).forEach((t) => { cay.appendChild(muc(t.id, t.ten, dem.get(t.id) || 0, cap ? "📂" : "📁", t, cap)); veNhanh(chu, cap + 1, t.id); });
  const cuaMinh = TM.ds.filter((t) => t.tao_boi === toiLa());
  if (!cuaMinh.length) cay.appendChild(E("p", "tm-trong", "Chưa có thư mục. Bấm “+ Mới” để tạo, rồi kéo đề vào hoặc dùng “⋯” ở dòng đề."));
  veNhanh(toiLa(), 0, null);
  const khac = [...new Set(TM.ds.filter((t) => t.tao_boi !== toiLa()).map((t) => t.tao_boi))];
  khac.forEach((chu) => { cay.appendChild(E("div", "tm-nhom", "Của " + (TM.ten[chu] || "thầy cô khác"))); veNhanh(chu, 0, null); });
  // điện thoại: một ô chọn
  if (dtSel) { dtSel.innerHTML = ""; const o = (v, t) => { const x = E("option", "", t); x.value = v; dtSel.appendChild(x); };
    o("tat", "📚 Tất cả đề (" + tat + ")"); o("chua", "📥 Chưa xếp (" + chua + ")");
    const di = (chu, cap, cha) => conCua(cha, chu).forEach((t) => { o(t.id, "\u00a0\u00a0".repeat(cap) + (cap ? "└ " : "📁 ") + t.ten + ganChu(t) + " (" + (dem.get(t.id) || 0) + ")"); di(chu, cap + 1, t.id); });
    di(toiLa(), 0, null); khac.forEach((chu) => di(chu, 0, null)); dtSel.value = String(TM.chon); }
}
function chonTM(v) { luuChon(v); veLaiDs(); }
const veLaiDs = () => { try { if (typeof QT.veLaiDs === "function") QT.veLaiDs(); else veCay(); } catch (e) { console.warn(e); } };

/* ---------- dữ liệu ---------- */
async function taiTM() {
  const r = await QT.sb.from("thu_muc_de").select("id, ten, cha_id, tao_boi, thu_tu").order("thu_tu").order("ten");
  if (r.error) { if (tmChuaCo(r.error)) { TM.co = false; TM.ds = []; return; } throw r.error; }
  TM.co = true; TM.ds = r.data || [];
  const khac = [...new Set(TM.ds.map((t) => t.tao_boi).filter((x) => x && x !== toiLa() && !TM.ten[x]))];
  if (khac.length) { try { const p = await QT.sb.from("profiles").select("id, ho_ten").in("id", khac); (p.data || []).forEach((x) => (TM.ten[x.id] = x.ho_ten || "thầy cô khác")); } catch (e) {} }
  if (!["tat", "chua"].includes(String(TM.chon)) && !timTM(TM.chon)) luuChon("tat");
}

/* ---------- móc vào danh sách đề (core/qt-khung.js gọi) ---------- */
QT.locDe = (d) => {
  if (!TM.co || TM.chon === "tat") return true;
  const m = tmCuaDe(d); if (TM.chon === "chua") return !m;
  return m != null && hoCua(TM.chon).has(m);
};
QT.sauVeDs = (list) => {
  if (!TM.daTai && !TM.dangTai) {
    TM.dangTai = taiTM().catch((e) => { console.warn("Thư mục đề:", e); }).finally(() => { TM.daTai = true; TM.dangTai = null; veLaiDs(); });
  }
  veCay();
  const tb = document.getElementById("deBody");
  if (TM.co && tb && !(list || []).length && TM.chon !== "tat" && (QT.des || []).length && !document.getElementById("qSearch").value) {
    const td = tb.querySelector("td"); if (td) td.textContent = TM.chon === "chua" ? "Mọi đề đều đã vào thư mục." : "Thư mục này chưa có đề. Kéo đề vào đây, hoặc bấm “⋯” ở dòng đề > “📁 Chuyển vào thư mục”.";
  }
};
QT.themThaoTacDe = (d, items) => {
  if (!TM.co || !duocSuaDe(d)) return items;
  const a = ["📁 Chuyển vào thư mục…", () => hoiChuyen([d])], i = items.findIndex((x) => /^🗑/.test(x[0]));
  const kq = items.slice(); kq.splice(i < 0 ? kq.length : i, 0, a); return kq;
};
QT.ganDongDe = (tr, d) => {
  if (!TM.co) return;
  const m = tmCuaDe(d), t = m && timTM(m), o = tr.children[1];
  if (t && o && TM.chon !== String(m)) { const p = E("button", "pill tm-nhan", "📁 " + t.ten); p.type = "button"; p.title = "Mở thư mục " + duongDan(t);
    p.addEventListener("click", () => chonTM(t.id));
    let hang = o.querySelector(".row"); if (!hang) { hang = E("div", "row"); hang.style.cssText = "gap:4px;margin-top:3px"; const mt = o.querySelector(".mota"); o.insertBefore(hang, mt || null); }
    hang.insertBefore(p, hang.firstChild); }
  if (!duocSuaDe(d) || matchMedia("(pointer:coarse)").matches) return; /* máy cảm ứng: không kéo thả, dùng menu */
  tr.draggable = true;
  tr.addEventListener("dragstart", (e) => {
    const chon = QT.chonDe; const ids = chon && chon.has(d.id) ? [...chon] : [d.id];
    e.dataTransfer.setData("text/x-hctp-de", JSON.stringify(ids)); e.dataTransfer.effectAllowed = "move"; tr.classList.add("tm-keo");
  });
  tr.addEventListener("dragend", () => tr.classList.remove("tm-keo"));
};
function nhanTha(r, idTM) {
  r.addEventListener("dragover", (e) => { if ([...e.dataTransfer.types].includes("text/x-hctp-de")) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; r.classList.add("tha"); } });
  r.addEventListener("dragleave", () => r.classList.remove("tha"));
  r.addEventListener("drop", (e) => { e.preventDefault(); r.classList.remove("tha"); let ids = []; try { ids = JSON.parse(e.dataTransfer.getData("text/x-hctp-de") || "[]"); } catch (x) {}
    const ds = (QT.des || []).filter((d) => ids.includes(d.id) && duocSuaDe(d)); if (ds.length) chuyenDe(ds, idTM); });
}
addEventListener("hashchange", () => { const h = location.hash.replace("#", ""); if (h === "list" || h === "") TM.daTai = false; });

/* ---------- chuyển đề ---------- */
async function chuyenDe(ds, idTM) {
  const can = ds.filter((d) => (tmCuaDe(d) || null) !== (idTM || null)); const t = idTM ? timTM(idTM) : null, noi = t ? "“" + t.ten + "”" : "Chưa xếp";
  if (!can.length) return QT.toast(ds.length === 1 ? "Đề đã ở " + noi + "." : "Các đề đã ở " + noi + ".");
  const ids = can.map((d) => d.id);
  const { data, error } = await QT.sb.from("de_thi").update({ thu_muc_id: idTM || null }).in("id", ids).select("id");
  if (error) return QT.toast(QT.viErr(error));
  const xong = new Set((data || []).map((x) => x.id)); (QT.des || []).forEach((d) => { if (xong.has(d.id)) d.thu_muc_id = idTM || null; });
  veLaiDs();
  if (!xong.size) return QT.toast("Không chuyển được: đề không thuộc về thầy cô.");
  QT.toast("Đã chuyển " + xong.size + " đề vào " + (t ? "thư mục " + noi : "Chưa xếp") + (xong.size < ids.length ? ". " + (ids.length - xong.size) + " đề không chuyển được." : "."));
}
function oChonTM(boQua, choGoc, hienMoi) { // danh sách ô chọn thư mục đích
  const w = E("div", "tm-chon-ds"); let dau = true;
  const them = (v, t, cap) => { const l = E("label"); const i = E("input"); i.type = "radio"; i.name = "tmDich"; i.value = v; if (dau) { i.checked = true; dau = false; }
    l.style.paddingLeft = 10 + (cap || 0) * 16 + "px"; l.append(i, E("span", "", t)); w.appendChild(l); };
  if (choGoc) them("", choGoc, 0);
  const di = (chu, cap, cha) => conCua(cha, chu).forEach((t) => { if (!boQua || !boQua(t)) them(t.id, (cap ? "📂 " : "📁 ") + t.ten + ganChu(t), cap); di(chu, cap + 1, t.id); });
  di(toiLa(), 0, null); [...new Set(TM.ds.filter((t) => t.tao_boi !== toiLa()).map((t) => t.tao_boi))].forEach((chu) => di(chu, 0, null));
  if (hienMoi) them("moi", "➕ Thư mục mới…", 0);
  return w;
}
async function hoiChuyen(ds) {
  if (!ds.length) return QT.toast("Chưa chọn đề nào thầy cô được sửa.");
  const body = E("div"); body.appendChild(E("p", "", ds.length === 1 ? "Đề “" + ds[0].tieu_de + "” vào thư mục:" : ds.length + " đề đã chọn vào thư mục:"));
  const w = oChonTM(null, "📥 Chưa xếp (bỏ khỏi thư mục)", true); body.appendChild(w);
  const oTen = E("input", "inp"); oTen.maxLength = 80; oTen.placeholder = "Tên thư mục mới, ví dụ: Khối 10 – Giữa kỳ I"; oTen.hidden = true; body.appendChild(oTen);
  const loi = E("p", "msg"); body.appendChild(loi);
  const tmHt = ds.length === 1 ? tmCuaDe(ds[0]) : null; const sanCo = w.querySelector(`input[value="${tmHt == null ? "" : tmHt}"]`); if (sanCo) sanCo.checked = true;
  w.addEventListener("change", () => { oTen.hidden = w.querySelector("input:checked")?.value !== "moi"; if (!oTen.hidden) oTen.focus(); });
  const ok = await QT.dialog("📁 Chuyển vào thư mục", body, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Chuyển", v: 1, focus: true,
    check: () => { const v = w.querySelector("input:checked")?.value; if (v === "moi" && !oTen.value.trim()) { loi.textContent = "Gõ tên thư mục mới."; oTen.focus(); return false; } return true; } }]);
  if (!ok) return;
  let v = w.querySelector("input:checked")?.value || "";
  if (v === "moi") { const t = await luuTM({ ten: oTen.value.trim(), cha_id: null }); if (!t) return; v = t.id; }
  await chuyenDe(ds, v ? +v : null);
}

/* ---------- thêm / sửa / xóa thư mục ---------- */
async function luuTM(row, id) {
  const r = id ? await QT.sb.from("thu_muc_de").update(row).eq("id", id).select("id, ten, cha_id, tao_boi, thu_tu").single()
               : await QT.sb.from("thu_muc_de").insert(row).select("id, ten, cha_id, tao_boi, thu_tu").single();
  if (r.error) { QT.toast(tmChuaCo(r.error) ? "Máy chủ chưa có chức năng thư mục. Thầy duyệt thẻ Supabase (mig27) là dùng được." : QT.viErr(r.error)); return null; }
  if (id) Object.assign(timTM(id) || {}, r.data); else TM.ds.push(r.data);
  return r.data;
}
async function hoiTen(tieuDe, cu, goiY) {
  const body = E("div"), o = E("input", "inp"); o.maxLength = 80; o.value = cu || ""; o.placeholder = goiY || "Ví dụ: Khối 10 – Giữa kỳ I"; o.setAttribute("aria-label", "Tên thư mục");
  const loi = E("p", "msg"); body.append(o, loi);
  o.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); document.querySelector("#dlgBtns .btn:last-child")?.click(); } });
  setTimeout(() => { o.focus(); o.select(); }, 60);
  const ok = await QT.dialog(tieuDe, body, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Lưu", v: 1,
    check: () => { const t = o.value.trim(); if (!t) { loi.textContent = "Gõ tên thư mục."; o.focus(); return false; }
      const trung = TM.ds.some((x) => x.ten.toLowerCase() === t.toLowerCase() && x.tao_boi === toiLa() && x.ten !== cu); if (trung) { loi.textContent = "Thầy cô đã có thư mục tên này."; return false; } return true; } }]);
  return ok ? o.value.trim() : null;
}
async function taoTM(cha) {
  if (!TM.co) return QT.toast("Máy chủ chưa có chức năng thư mục. Thầy duyệt thẻ Supabase (mig27) là dùng được.");
  if (cha && capCua(cha) >= 3) return QT.toast("Thư mục chỉ lồng nhau tối đa 3 cấp.");
  const ten = await hoiTen(cha ? "📂 Thư mục con trong “" + cha.ten + "”" : "📁 Thư mục mới"); if (!ten) return;
  const t = await luuTM({ ten, cha_id: cha ? cha.id : null, thu_tu: conCua(cha ? cha.id : null, toiLa()).length }); if (!t) return;
  luuChon(t.id); veLaiDs(); QT.toast("Đã tạo thư mục “" + t.ten + "”.");
}
async function doiTen(t) { const ten = await hoiTen("✏️ Đổi tên thư mục", t.ten); if (!ten || ten === t.ten) return; const x = await luuTM({ ten }, t.id); if (x) { veLaiDs(); QT.toast("Đã đổi tên thành “" + x.ten + "”."); } }
async function chuyenTM(t) {
  const ho = hoCua(t.id), cao = caoCua(t);
  const boQua = (x) => ho.has(x.id) || x.tao_boi !== t.tao_boi || capCua(x) + cao > 3;
  const body = E("div"); body.appendChild(E("p", "", "Đưa thư mục “" + t.ten + "” (cùng đề và thư mục con bên trong) vào:"));
  const w = oChonTM(boQua, "📚 Ngoài cùng (không nằm trong thư mục nào)", false); body.appendChild(w);
  const sanCo = w.querySelector(`input[value="${t.cha_id || ""}"]`); if (sanCo) sanCo.checked = true;
  const ok = await QT.dialog("↪ Chuyển thư mục", body, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Chuyển", v: 1 }]); if (!ok) return;
  const v = w.querySelector("input:checked")?.value || ""; if ((v ? +v : null) === (t.cha_id || null)) return;
  const x = await luuTM({ cha_id: v ? +v : null }, t.id); if (x) { veLaiDs(); QT.toast("Đã chuyển thư mục “" + t.ten + "”."); }
}
async function xoaTM(t) {
  const ho = hoCua(t.id), soDe = (QT.des || []).filter((d) => tmCuaDe(d) === t.id).length, con = conCua(t.id);
  const body = E("div");
  body.appendChild(E("p", "", "Xóa thư mục “" + t.ten + "”. Đề không bị xóa: " + (soDe ? soDe + " đề trong thư mục về mục “Chưa xếp”." : "thư mục đang trống.")));
  if (con.length) body.appendChild(E("p", "", con.length + " thư mục con (" + con.map((c) => c.ten).join(", ") + ") lên một cấp, đề bên trong giữ nguyên."));
  const ok = await QT.dialog("🗑 Xóa thư mục?", body, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa thư mục", v: 1, cls: "danger" }]); if (!ok) return;
  if (con.length) { const r = await QT.sb.from("thu_muc_de").update({ cha_id: t.cha_id || null }).in("id", con.map((c) => c.id)); if (r.error) return QT.toast(QT.viErr(r.error)); con.forEach((c) => (c.cha_id = t.cha_id || null)); }
  const { error } = await QT.sb.from("thu_muc_de").delete().eq("id", t.id); if (error) return QT.toast(QT.viErr(error));
  TM.ds = TM.ds.filter((x) => x.id !== t.id); (QT.des || []).forEach((d) => { if (+d.thu_muc_id === t.id) d.thu_muc_id = null; });
  if (ho.has(+TM.chon)) luuChon(t.cha_id || "tat");
  veLaiDs(); QT.toast("Đã xóa thư mục “" + t.ten + "”. Đề vẫn còn" + (soDe ? ", nằm ở “Chưa xếp”." : "."));
}
function moMenuTM(nut, t) {
  const items = [["✏️ Đổi tên", () => doiTen(t)]];
  if (t.tao_boi === toiLa() && capCua(t) < 3) items.push(["📂 Thêm thư mục con", () => taoTM(t)]);
  items.push(["↪ Chuyển vào thư mục khác", () => chuyenTM(t)], ["🗑 Xóa thư mục (giữ đề)", () => xoaTM(t)]);
  QT.moMenu(nut, items);
}

/* ---------- Trợ lý học mục mới ---------- */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
  { t: "Gom đề vào thư mục", go: "list",
    k: "thu muc gom de xep de sap xep de folder nhom de phan loai de tao thu muc doi ten thu muc xoa thu muc thu muc con chuyen de keo tha de chua xep gon danh sach de",
    b: "Trong Danh sách đề, cột “📁 Thư mục” bên trái (trên điện thoại là ô chọn thư mục ở đầu danh sách):\n1. Bấm “+ Mới” để tạo thư mục, ví dụ “Khối 10 – Giữa kỳ I”.\n2. Đưa đề vào: bấm “⋯” ở dòng đề > “📁 Chuyển vào thư mục”; hoặc tick nhiều đề rồi bấm “📁 Chuyển vào thư mục” trên thanh chọn; trên máy tính có thể kéo dòng đề thả vào tên thư mục.\n3. Bấm tên thư mục để chỉ xem đề trong đó; “Tất cả đề” để xem hết, “Chưa xếp” để xem đề chưa vào thư mục nào.\n4. Bấm “⋯” cạnh tên thư mục để đổi tên, thêm thư mục con (tối đa 3 cấp), chuyển hoặc xóa.\nXóa thư mục không xóa đề: đề về “Chưa xếp”, thư mục con lên một cấp. Mỗi thầy cô thấy thư mục của mình, quản trị thấy mọi thư mục." },
]); } catch (e) {}
