/* Bảng dữ liệu trang quản trị (đợt V 25/12/2026, thầy Phong việc 31m):
   "mọi bảng: tiêu đề in đậm + nền, bấm tiêu đề sắp xếp tăng/giảm, kéo co giãn cột, vừa 1 khung không thanh cuộn ngang".
   - Tự gắn cho mọi bảng trong trang quản trị và hộp thoại, kể cả bảng vẽ lại sau khi lọc (theo dõi bằng MutationObserver).
   - Bấm (hoặc Enter) vào tiêu đề cột: tăng → giảm → về thứ tự gốc. Bảng vẽ lại thì giữ cách sắp đã chọn.
   - Kéo mép phải tiêu đề cột để co giãn; bề rộng nhớ trên máy (localStorage), bấm đúp mép để về như cũ.
   - Không sắp xếp: bảng có tiêu đề nhiều tầng, bảng có nút ↑ ↓ đổi thứ tự (các phần của đề), bảng có dòng gộp ô.
   Giao diện ở core/qt-dot-v.css. Lỗi trong tệp này chỉ làm mất sắp xếp, kéo cột; bảng vẫn hiện như cũ. */
const KHONG_SAP = new Set(["pBody"]);
const CHUA = new WeakSet();
const coMH = () => (innerWidth > 1024 ? "l" : innerWidth > 760 ? "m" : "s"); /* nhớ bề rộng cột riêng cho máy tính, máy tính bảng, điện thoại */
const nhoRong = (k) => { try { return JSON.parse(localStorage.getItem("hctp-cot:" + coMH() + ":" + k) || "{}") || {}; } catch (e) { return {}; } };
const luuRong = (k, v) => { try { localStorage.setItem("hctp-cot:" + coMH() + ":" + k, JSON.stringify(v)); } catch (e) {} };
const chu = (el) => String(el ? el.textContent : "").replace(/\s+/g, " ").trim();

function giaTri(td) {
  if (!td) return "";
  const o = td.querySelector("input:not([type=checkbox]):not([type=radio]),select,textarea");
  if (o && o.value !== undefined && !chu(td).replace(o.value, "").trim()) return String(o.value);
  if (td.dataset && td.dataset.sx !== undefined) return td.dataset.sx;
  return chu(td);
}
function khoa(t) {
  const s = String(t || "").trim(); if (!s || s === "–" || s === "-") return { r: 1 };
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ ,]+(\d{1,2}):(\d{2}))?/);
  if (m) return { n: new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime() };
  m = s.match(/^(\d{1,2}):(\d{2})(?:[ ,]+(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?)?$/);
  if (m && m[3]) return { n: new Date(+(m[5] || new Date().getFullYear()), +m[4] - 1, +m[3], +m[1], +m[2]).getTime() };
  const so = s.replace(/\s+/g, "").replace(/(điểm|câu|em|bài|lần|đề|phút|%)$/i, "");
  if (/^-?\d+([.,]\d+)?$/.test(so)) return { n: parseFloat(so.replace(",", ".")) };
  m = s.match(/^(-?\d+(?:[.,]\d+)?)\s*\/\s*\d+/); if (m) return { n: parseFloat(m[1].replace(",", ".")) };
  return { s };
}
function soSanh(a, b) {
  if (a.r || b.r) return (a.r ? 1 : 0) - (b.r ? 1 : 0);
  if (a.n !== undefined && b.n !== undefined) return a.n - b.n;
  if (a.n !== undefined) return -1; if (b.n !== undefined) return 1;
  return a.s.localeCompare(b.s, "vi", { numeric: true, sensitivity: "base" });
}
function dongThuong(tb, n) { const ds = [...tb.rows]; if (ds.length < 2) return null;
  if (ds.some((r) => [...r.cells].some((c) => c.colSpan > 1 || c.rowSpan > 1))) return null;
  if (ds.some((r) => r.cells.length !== n)) return null;
  if ([...tb.querySelectorAll("button")].some((b) => /^[↑↓]$/.test(chu(b)))) return null;
  return ds; }

function sapXep(tbl, th, giu) {
  const tb = tbl.tBodies[0], tr = tbl.tHead && tbl.tHead.rows[0]; if (!tb || !tr) return;
  const st = tbl._bg || (tbl._bg = {}); const i = [...tr.cells].indexOf(th); if (i < 0) return;
  if (!giu) { st.dir = st.col === i ? (st.dir === "asc" ? "desc" : st.dir === "desc" ? "" : "asc") : "asc"; st.col = st.dir ? i : -1; }
  [...tr.cells].forEach((c) => { if (c.classList.contains("bg-sx")) c.setAttribute("aria-sort", c === th && st.dir ? (st.dir === "asc" ? "ascending" : "descending") : "none"); });
  const ds = dongThuong(tb, tr.cells.length); if (!ds) { if (!giu && st.dir) { st.col = -1; st.dir = ""; th.setAttribute("aria-sort", "none"); } return; }
  ds.forEach((r, k) => { if (r._bgGoc === undefined) r._bgGoc = k; });
  let xep;
  if (!st.dir) xep = ds.slice().sort((a, b) => (a._bgGoc ?? 0) - (b._bgGoc ?? 0));
  else { const k = ds.map((r) => ({ r, k: khoa(giaTri(r.cells[i])), g: r._bgGoc ?? 0 }));
    k.sort((a, b) => { const c = soSanh(a.k, b.k); if (c) return st.dir === "asc" ? c : (a.k.r || b.k.r ? c : -c); return a.g - b.g; }); xep = k.map((x) => x.r); }
  if (xep.every((r, k) => r === ds[k])) return;
  st.dang = true; const f = document.createDocumentFragment(); xep.forEach((r) => f.appendChild(r)); tb.appendChild(f);
  Promise.resolve().then(() => { st.dang = false; });
}

function ganKeo(tbl, th, khoaBang, idx) {
  if (th.querySelector(".bg-keo")) return;
  if (getComputedStyle(th).position === "static") th.style.position = "relative";
  const k = document.createElement("span"); k.className = "bg-keo"; k.setAttribute("aria-hidden", "true"); k.title = "Kéo để co giãn cột, bấm đúp để về như cũ";
  k.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); });
  k.addEventListener("dblclick", (e) => { e.stopPropagation(); th.style.width = ""; th.style.minWidth = ""; const v = nhoRong(khoaBang); delete v[idx]; luuRong(khoaBang, v); });
  k.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return; e.preventDefault(); e.stopPropagation();
    const x0 = e.clientX, w0 = th.getBoundingClientRect().width; k.classList.add("dang"); tbl.classList.add("bg-keo-dang");
    try { k.setPointerCapture(e.pointerId); } catch (x) {}
    const di = (ev) => { const w = Math.max(44, Math.round(w0 + ev.clientX - x0)); th.style.width = w + "px"; th.style.minWidth = w + "px"; };
    const tha = () => { k.classList.remove("dang"); tbl.classList.remove("bg-keo-dang"); k.removeEventListener("pointermove", di); k.removeEventListener("pointerup", tha); k.removeEventListener("pointercancel", tha);
      if (th.style.width) { const v = nhoRong(khoaBang); v[idx] = parseInt(th.style.width, 10); luuRong(khoaBang, v); } tbl._bgVuaKeo = Date.now(); };
    k.addEventListener("pointermove", di); k.addEventListener("pointerup", tha); k.addEventListener("pointercancel", tha);
  });
  th.appendChild(k);
}

function ganBang(tbl) {
  if (CHUA.has(tbl)) return; const th0 = tbl.tHead; if (!th0 || th0.rows.length !== 1) { CHUA.add(tbl); return; }
  const tb = tbl.tBodies[0]; if (!tb) return; CHUA.add(tbl);
  if (tbl.closest(".phieu, .rt, .khong-sap") || tbl.classList.contains("khong-sap")) return;
  const tr = th0.rows[0], ths = [...tr.cells], khoaBang = (tb.id || "") + "|" + ths.map(chu).join("|").slice(0, 160);
  const sap = !KHONG_SAP.has(tb.id), rong = nhoRong(khoaBang);
  ths.forEach((th, i) => {
    if (rong[i]) { th.style.width = rong[i] + "px"; th.style.minWidth = rong[i] + "px"; }
    if (i < ths.length - 1) ganKeo(tbl, th, khoaBang, i);
    if (!sap || !chu(th) || th.querySelector("input,button,select")) return;
    th.classList.add("bg-sx"); th.tabIndex = 0; th.setAttribute("aria-sort", "none"); if (!th.title) th.title = "Bấm để sắp xếp theo " + chu(th).toLowerCase();
    th.addEventListener("click", (e) => { if (e.target.closest(".bg-keo") || (tbl._bgVuaKeo && Date.now() - tbl._bgVuaKeo < 300)) return; sapXep(tbl, th, false); });
    th.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); sapXep(tbl, th, false); } });
  });
  if (sap) new MutationObserver(() => { const st = tbl._bg; if (!st || st.dang || !st.dir || st.col < 0) return;
    const th = tr.cells[st.col]; if (th) { clearTimeout(st.hen); st.hen = setTimeout(() => { [...tb.rows].forEach((r) => { if (r._bgGoc === undefined) r._bgGoc = r.sectionRowIndex; }); sapXep(tbl, th, true); }, 0); } })
    .observe(tb, { childList: true });
}

function quet() { document.querySelectorAll(".main table, .dlg table, #dlgBack table").forEach((t) => { try { ganBang(t); } catch (e) {} }); }
let hen = 0;
new MutationObserver(() => { if (hen) return; hen = requestAnimationFrame(() => { hen = 0; quet(); }); }).observe(document.body, { childList: true, subtree: true });
quet();
