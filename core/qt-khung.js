/* Khung quản trị: đăng nhập, danh sách đề, điều hướng tab, hộp thoại.
   Module quản trị "qt-khung" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_a.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
import { createClient } from "./hctp.js?v=20261224p";
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  $: { get: () => $, configurable: true, enumerable: true },
  $$: { get: () => $$, configurable: true, enumerable: true },
  laTG: { get: () => laTG, configurable: true, enumerable: true },
  BUCKET: { get: () => BUCKET, configurable: true, enumerable: true },
  D: { get: () => D, configurable: true, enumerable: true },
  DIEM_MD: { get: () => DIEM_MD, configurable: true, enumerable: true },
  HT: { get: () => HT, configurable: true, enumerable: true },
  L4: { get: () => L4, configurable: true, enumerable: true },
  LA: { get: () => LA, configurable: true, enumerable: true },
  LOAI: { get: () => LOAI, configurable: true, enumerable: true },
  LOAI_NGAN: { get: () => LOAI_NGAN, configurable: true, enumerable: true },
  MON: { get: () => MON, configurable: true, enumerable: true },
  MUC: { get: () => MUC, configurable: true, enumerable: true },
  MUC_NGAN: { get: () => MUC_NGAN, configurable: true, enumerable: true },
  THANG_DS: { get: () => THANG_DS, configurable: true, enumerable: true },
  btn: { get: () => btn, configurable: true, enumerable: true },
  chamCau: { get: () => chamCau, configurable: true, enumerable: true },
  chonBang: { get: () => chonBang, configurable: true, enumerable: true },
  copy: { get: () => copy, configurable: true, enumerable: true },
  ct: { get: () => ct, set: (v) => { ct = v; }, configurable: true, enumerable: true },
  ctOf: { get: () => ctOf, configurable: true, enumerable: true },
  cur: { get: () => cur, set: (v) => { cur = v; }, configurable: true, enumerable: true },
  dangKyTab: { get: () => dangKyTab, configurable: true, enumerable: true },
  datMon: { get: () => datMon, configurable: true, enumerable: true },
  dayHinh: { get: () => dayHinh, configurable: true, enumerable: true },
  des: { get: () => des, set: (v) => { des = v; }, configurable: true, enumerable: true },
  dialog: { get: () => dialog, configurable: true, enumerable: true },
  diemTungCau: { get: () => diemTungCau, configurable: true, enumerable: true },
  dirty: { get: () => dirty, set: (v) => { dirty = v; }, configurable: true, enumerable: true },
  donHinh: { get: () => donHinh, configurable: true, enumerable: true },
  dongEditors: { get: () => dongEditors, configurable: true, enumerable: true },
  dongMenu: { get: () => dongMenu, configurable: true, enumerable: true },
  el: { get: () => el, configurable: true, enumerable: true },
  emptyRow: { get: () => emptyRow, configurable: true, enumerable: true },
  fmt: { get: () => fmt, configurable: true, enumerable: true },
  fmtKB: { get: () => fmtKB, configurable: true, enumerable: true },
  fromLocalInput: { get: () => fromLocalInput, configurable: true, enumerable: true },
  hinhTuNguon: { get: () => hinhTuNguon, configurable: true, enumerable: true },
  hkHienTai: { get: () => hkHienTai, configurable: true, enumerable: true },
  huySoan: { get: () => huySoan, configurable: true, enumerable: true },
  impData: { get: () => impData, set: (v) => { impData = v; }, configurable: true, enumerable: true },
  khopTln: { get: () => khopTln, configurable: true, enumerable: true },
  laQT: { get: () => laQT, set: (v) => { laQT = v; }, configurable: true, enumerable: true },
  loadDes: { get: () => loadDes, configurable: true, enumerable: true },
  loaiOf: { get: () => loaiOf, configurable: true, enumerable: true },
  menuMo: { get: () => menuMo, set: (v) => { menuMo = v; }, configurable: true, enumerable: true },
  moMenu: { get: () => moMenu, configurable: true, enumerable: true },
  chamLaiDe: { get: () => chamLaiDe, configurable: true, enumerable: true },
  canChamLai: { get: () => canChamLai, configurable: true, enumerable: true },
  monDau: { get: () => monDau, configurable: true, enumerable: true },
  monDuoc: { get: () => monDuoc, configurable: true, enumerable: true },
  msg: { get: () => msg, configurable: true, enumerable: true },
  nenHinh: { get: () => nenHinh, configurable: true, enumerable: true },
  num: { get: () => num, configurable: true, enumerable: true },
  nutTaiLen: { get: () => nutTaiLen, configurable: true, enumerable: true },
  qs: { get: () => qs, set: (v) => { qs = v; }, configurable: true, enumerable: true },
  r2: { get: () => r2, configurable: true, enumerable: true },
  r4: { get: () => r4, configurable: true, enumerable: true },
  refresh: { get: () => refresh, configurable: true, enumerable: true },
  rtf: { get: () => rtf, configurable: true, enumerable: true },
  sb: { get: () => sb, configurable: true, enumerable: true },
  setNav: { get: () => setNav, configurable: true, enumerable: true },
  show: { get: () => show, configurable: true, enumerable: true },
  taiHinhLen: { get: () => taiHinhLen, configurable: true, enumerable: true },
  taiMon: { get: () => taiMon, configurable: true, enumerable: true },
  taiSoanThao: { get: () => taiSoanThao, configurable: true, enumerable: true },
  tenPhan: { get: () => tenPhan, configurable: true, enumerable: true },
  themHinh: { get: () => themHinh, configurable: true, enumerable: true },
  toLocalInput: { get: () => toLocalInput, configurable: true, enumerable: true },
  toast: { get: () => toast, configurable: true, enumerable: true },
  xongLuu: { get: () => xongLuu, configurable: true, enumerable: true },
  vuaLuuDe: { get: () => vuaLuuDe, set: (v) => { vuaLuuDe = v; }, configurable: true, enumerable: true },
  tom: { get: () => tom, configurable: true, enumerable: true },
  tongDiem: { get: () => tongDiem, configurable: true, enumerable: true },
  urlsCua: { get: () => urlsCua, configurable: true, enumerable: true },
  user: { get: () => user, set: (v) => { user = v; }, configurable: true, enumerable: true },
  viErr: { get: () => viErr, configurable: true, enumerable: true },
});
const sb = createClient("https://qoigfrlxvkekimkkzydk.supabase.co", "sb_publishable_7pQgfP01rwPhTF5JJsmgcw_4pFDj5Z0");
window.HCTP = Object.assign(window.HCTP || {}, { sb, trang: "qt", nguoi: null });
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const MUC = { biet: "Biết", hieu: "Hiểu", van_dung: "Vận dụng", van_dung_cao: "Vận dụng cao" };
const MUC_NGAN = { biet: "NB", hieu: "TH", van_dung: "VD", van_dung_cao: "VDC" };
const MON = { tin_hoc: "Tin học", toan: "Toán" };
let MON_DAY = [];
// môn GV được soạn: quản trị hoặc GV chưa gán môn thì mọi môn
const monDuoc = () => { const ds = Object.entries(MON); if (laQT || !MON_DAY.length) return ds; const c = ds.filter(([k]) => MON_DAY.includes(k)); return c.length ? c : ds; };
const monDau = () => monDuoc()[0]?.[0] || Object.keys(MON)[0] || "tin_hoc";
// đặt môn cho ô chọn, thêm môn đó nếu ô chưa có (đề cũ ở môn GV không còn được gán)
function datMon(e, v) { if (!e || !v) return; if (![...e.options].some((o) => o.value === v)) e.appendChild(new Option(MON[v] || v, v)); e.value = v; }
function veChonMon() {
  const ds = monDuoc();
  [["#qMon", "Mọi môn"], ["#bMon", "Mọi môn"], ["#gMon", "Mọi môn"], ["#fMon", null]].forEach(([s, tc]) => { const e = $(s); if (!e) return; const v = e.value; e.innerHTML = "";
    if (tc) e.appendChild(new Option(tc, "")); ds.forEach(([k, t]) => e.appendChild(new Option(t, k))); if (v && tc && !ds.some(([k]) => k === v)) e.appendChild(new Option(MON[v] || v, v));
    e.value = v && [...e.options].some((o) => o.value === v) ? v : (tc ? "" : monDau()); });
}
async function taiMon() {
  const { data, error } = await sb.from("mon_hoc").select("ma,ten,thu_tu").order("thu_tu").order("ten");
  if (error || !data?.length) return;
  Object.keys(MON).forEach((k) => delete MON[k]); data.forEach((m) => (MON[m.ma] = m.ten)); veChonMon();
}
const LOAI = { tn: "Trắc nghiệm nhiều lựa chọn", ds: "Trắc nghiệm đúng sai", tln: "Trả lời ngắn", tl: "Tự luận" };
const LOAI_NGAN = { tn: "TN", ds: "Đúng sai", tln: "Trả lời ngắn", tl: "Tự luận" };
const LA = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const THANG_DS = [0.1, 0.25, 0.5, 1];
const DIEM_MD = { tn: 0.25, ds: 1, tln: 0.5, tl: 1 };
const L4 = ["A", "B", "C", "D"];
const D = window.DocDe, HT = window.HT;
let vuaLuuDe = null; let laQT = false, laTG = false; /* laTG: HS trợ giúp (23/12) */ let user = null, des = [], cur = null, qs = [], ct = [], impData = null, dirty = false;

/* ---------- tiện ích ---------- */
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
/* Nút tải lên dùng chung: "Tải lên từ máy tính" và (tùy chọn) "Chụp ảnh bằng điện thoại", có kéo thả tệp vào khung */
const IC_UP = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4"/><path d="m7 9 5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';
const IC_CAM = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.6l1.6-2.2h6.6L16.9 7h2.6A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/><circle cx="12" cy="12.6" r="3.6"/></svg>';
function nutTaiLen(o) { // o: { accept, multiple, cam, pcText, camText, ten, small, onFiles(files, tuCamera), onPick() }
  const w = el("div", "upl2 kt" + (o.small ? " sm" : ""));
  const mk = (txt, ic, acc, cap) => { const l = el("label", "upl"); l.innerHTML = ic; l.append(el("span", "", txt));
    const i = el("input"); i.type = "file"; i.className = "upl-in"; if (acc) i.accept = acc; if (o.multiple) i.multiple = true; if (cap) i.setAttribute("capture", "environment");
    i.setAttribute("aria-label", txt + (o.ten ? " (" + o.ten + ")" : ""));
    i.addEventListener("click", () => { if (o.onPick) o.onPick(); });
    i.addEventListener("change", () => { const fs = [...i.files]; i.value = ""; if (o.onPick) o.onPick(); if (fs.length) o.onFiles(o.multiple ? fs : fs.slice(0, 1), !!cap); });
    l.appendChild(i); w.appendChild(l); return i; };
  const ins = [mk(o.pcText || "Tải lên từ máy tính", IC_UP, o.accept || "", false)];
  if (o.cam) ins.push(mk(o.camText || "Chụp ảnh bằng điện thoại", IC_CAM, "image/*", true));
  keoTha(w, (fs) => o.onFiles(o.multiple ? fs : fs.slice(0, 1), false));
  w.dis = (x) => ins.forEach((i) => { i.disabled = x; i.parentNode.classList.toggle("dis", x); });
  return w;
}
function keoTha(w, cb) {
  w.addEventListener("dragover", (e) => { if (!e.dataTransfer || ![...e.dataTransfer.types].includes("Files")) return; e.preventDefault(); w.classList.add("over"); });
  w.addEventListener("dragleave", (e) => { if (!w.contains(e.relatedTarget)) w.classList.remove("over"); });
  w.addEventListener("drop", (e) => { w.classList.remove("over"); const fs = [...(e.dataTransfer?.files || [])]; if (!fs.length) return; e.preventDefault(); cb(fs); });
}
document.querySelectorAll(".upl2.kt[data-kt]").forEach((w) => { const inp = document.getElementById(w.dataset.kt); if (!inp) return;
  keoTha(w, (fs) => { try { const dt = new DataTransfer(); dt.items.add(fs[0]); inp.files = dt.files; inp.dispatchEvent(new Event("change")); } catch {} }); });
function btn(t, cls, f, title) { const b = el("button", cls || "btn alt sm", t); b.type = "button"; if (title) { b.title = title; b.setAttribute("aria-label", title); } if (f) b.addEventListener("click", f); return b; }
/* ---------- hộp thoại thông báo (thay cho dòng chữ trên trang) ---------- */
const TB = (() => {
  const back = document.createElement("div"); back.className = "tb-back"; back.hidden = true;
  back.innerHTML = '<div class="tb" role="alertdialog" aria-modal="true" aria-labelledby="tbT" aria-describedby="tbP"><div class="tb-ic" aria-hidden="true"></div><div class="tb-nd"><b id="tbT"></b><p id="tbP"></p></div><div class="tb-btns"><button type="button" class="btn">Đã hiểu</button></div></div>';
  document.body.appendChild(back);
  const box = back.querySelector(".tb"), ic = back.querySelector(".tb-ic"), T = back.querySelector("#tbT"), P = back.querySelector("#tbP"), B = back.querySelector("button");
  let src = null, kieu = null, hen = null, truoc = null;
  const TEN = { loi: ["!", "Chưa được"], ok: ["✓", "Xong"], tin: ["i", "Thông báo"], cho: ["", "Vui lòng chờ"] };
  function an(nguon) { if (back.hidden || (nguon !== undefined && nguon !== src)) return; if (src && kieu !== "cho") src._daDong = P.textContent;
    back.hidden = true; clearTimeout(hen); src = null; kieu = null; if (truoc && truoc.focus && document.contains(truoc)) try { truoc.focus({ preventScroll: true }); } catch {} truoc = null; }
  function hien(t, k, nguon) {
    if (!back.hidden && src === nguon && P.textContent === t && kieu === k) return;
    if (nguon && nguon._daDong === t && k !== "cho") return; // em đã đóng đúng thông báo này
    clearTimeout(hen); if (back.hidden) truoc = document.activeElement;
    src = nguon || null; kieu = k; const [i, ten] = TEN[k] || TEN.tin;
    box.className = "tb tb-" + k; ic.textContent = i; T.textContent = ten; P.textContent = t;
    B.hidden = k === "cho"; B.textContent = k === "ok" ? "Đóng" : "Đã hiểu"; back.hidden = false;
    if (k !== "cho") setTimeout(() => B.focus({ preventScroll: true }), 30);
    if (k === "ok") hen = setTimeout(() => an(), Math.min(8000, 2200 + t.length * 45));
  }
  B.addEventListener("click", () => an());
  back.addEventListener("click", (e) => { if (e.target === back && kieu === "ok") an(); });
  document.addEventListener("keydown", (e) => { if (!back.hidden && kieu !== "cho" && (e.key === "Escape" || e.key === "Enter")) { e.preventDefault(); e.stopPropagation(); an(); } }, true);
  return { hien, an, mo: () => !back.hidden };
})();
// Lỗi và kết quả việc vừa làm hiện thành hộp thoại; dòng trạng thái (đang tải, đang lưu, tóm tắt) vẫn để trên trang.
function msg(e, t, ok) {
  if (!e) return; t = t || "";
  const giu = e.dataset.giu === "1" || !!e.closest("#dlgBack, .dlg-back");
  const k = !t || /^Chưa có đề nào/.test(t) ? "" : ok === "tin" ? "tin" : !ok ? "loi" : /^(Đã|Xong)/.test(t) ? "ok" : "";
  e.dataset.tb = t;
  if (giu || !k) { e.textContent = t; e.className = "msg" + (t ? (ok ? " ok" : " err") : ""); if (!t) { e._daDong = null; TB.an(e); } else if (!giu) TB.an(e); return; }
  e.textContent = ""; e.className = "msg"; if (e._daDong && e._daDong !== t) e._daDong = null;
  TB.hien(t, k, e);
}
// Lưu xong: báo rõ rồi đưa thầy ra khỏi chỗ đang soạn. o.ve: đổi sang trang (hash); o.cuon: cuộn tới và tô sáng phần tử vừa lưu.
function toSang(e) { if (!e || !e.classList) return; try { e.scrollIntoView({ block: "center", behavior: "smooth" }); } catch { try { e.scrollIntoView(); } catch {} }
  e.classList.remove("vua-luu"); void e.offsetWidth; e.classList.add("vua-luu"); setTimeout(() => e.classList.remove("vua-luu"), 2600); }
function xongLuu(chu, o) { o = o || {}; if (chu) toast(chu);
  if (o.ve) { const h = "#" + String(o.ve).replace(/^#/, ""); if (location.hash === h) route(); else location.hash = h; return; }
  const e = typeof o.cuon === "string" ? $(o.cuon) : o.cuon; if (e) setTimeout(() => toSang(e), 60); }
function toast(t) { t = String(t || ""); if (!t) return; TB.hien(t, /vượt/.test(t) || /^(Chưa|Không|Lỗi|Email|Tài khoản|Giờ|Điểm phải|Mỗi phần|Bài chưa|Chỉ giáo viên)/.test(t) ? "loi" : /^(Đã|Xong)/.test(t) ? "ok" : "tin", null); }
function viErr(e) { const m = (e && e.message) || String(e);
  if (/Invalid login credentials/i.test(m)) return "Email hoặc mật khẩu chưa đúng.";
  if (/Email not confirmed/i.test(m)) return "Email chưa được xác nhận.";
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "Không kết nối được máy chủ. Thầy kiểm tra mạng rồi thử lại.";
  if (/row-level security|permission denied/i.test(m)) return "Tài khoản này chưa có quyền giáo viên.";
  if (/de_thi_check|mo_tu/i.test(m)) return "Giờ đóng đề phải sau giờ mở đề.";
  return m; }
const fmt = (t) => t ? new Date(t).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "";
const num = (x, d = 2) => (x == null || x === "" || isNaN(x) ? "" : Number(x).toLocaleString("vi-VN", { maximumFractionDigits: d }));
const r2 = (x) => Math.round(Number(x) * 100) / 100;
const r4 = (x) => Math.round(Number(x) * 10000) / 10000;
/* đợt V 25/12 (Phong việc 31g: "giờ mở đề chưa đồng bộ theo giờ hệ thống"): trang quản trị lấy giờ máy chủ (rpc gio_may_chu),
   đồng hồ, giờ gợi ý Mở đề / Đóng đề và trạng thái đề tính theo giờ đó, không theo đồng hồ máy tính của thầy cô. */
let lechGio = 0;
function bayGio() { return Date.now() + lechGio; }
async function dongBoGio() { try { const t0 = Date.now(); const { data, error } = await sb.rpc("gio_may_chu"); const t1 = Date.now();
  if (!error && data) { const l = new Date(data).getTime() - (t0 + t1) / 2; if (isFinite(l)) { lechGio = Math.abs(l) < 15000 ? 0 : l; window.__lechGio = lechGio; } } } catch (e) {} }
QT.bayGio = bayGio; QT.dongBoGio = dongBoGio; dongBoGio(); setInterval(() => { if (!document.hidden) dongBoGio(); }, 600000);
function toLocalInput(iso) { if (!iso) return ""; const d = new Date(iso); const p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes()); }
function fromLocalInput(v) { return v ? new Date(v).toISOString() : null; }
function dialog(title, body, btns, wide) {
  return new Promise((res) => { $("#dlgTitle").textContent = title; const b = $("#dlgBody"); b.innerHTML = "";
    $(".dlg").style.maxWidth = wide ? "960px" : "";
    if (typeof body === "string") b.appendChild(el("p", "", body)); else b.appendChild(body);
    const box = $("#dlgBtns"); box.innerHTML = "";
    box._esc = null;
    let chonSan = null;
    btns.forEach((x) => { const bt = el("button", "btn" + (x.cls ? " " + x.cls : ""), x.t); bt.type = "button"; if (x.esc || (!box._esc && x.v === 0)) box._esc = bt; if (x.focus) chonSan = bt;
      bt.addEventListener("click", async () => { if (x.check && !(await x.check())) return; $("#dlgBack").classList.remove("on"); res(x.v); }); box.appendChild(bt); });
    if (!btns.length) box._esc = null; else if (!box._esc && btns.length === 1) box._esc = box.lastChild;
    if (!chonSan && box.lastChild && /\bdanger\b/.test(box.lastChild.className) && box._esc) chonSan = box._esc;
    $("#dlgBack").classList.add("on"); setTimeout(() => { const f = chonSan || box.lastChild; if (f) f.focus(); }, 30); });
}
function stateOf(d) { const now = bayGio();
  if (!d.cong_khai) return ["Đang ẩn", "m"];
  if (d.mo_tu && new Date(d.mo_tu) > now) return ["Chưa mở", "o"];
  if (d.dong_luc && new Date(d.dong_luc) <= now) return ["Đã đóng", "r"];
  return ["Đang mở", "g"]; }
function linkDe(id) { return new URL("thi.html?de=" + id, location.href).href; }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast("Đã chép"); } catch { prompt("Chép:", t); } }
function emptyRow(tb, cols, t) { const tr = el("tr"), td = el("td", "", t); td.colSpan = cols; td.style.textAlign = "center"; td.style.color = "var(--muted)"; tr.appendChild(td); tb.appendChild(tr); }
function tom(s, n) { const t = HT.vanBan(s || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n) + "…" : t; }
// HTML của bộ soạn thảo chỉ có một đoạn chữ trơn thì lưu thành chữ thường cho gọn
function gon(h) { h = (h || "").trim(); const m = /^<p>([^<]*)<\/p>$/.exec(h); if (m) { const t = document.createElement("textarea"); t.innerHTML = m[1]; return t.value; } return h; }

/* ---------- cấu trúc đề ---------- */
function ctOf(d) { if (d && Array.isArray(d.cau_truc) && d.cau_truc.length) return d.cau_truc.map((p) => ({ ten: p.ten || "", loai: p.loai || "tn", diem: Number(p.diem) || 0,
    so_cau: Number(p.so_cau) > 0 ? Math.floor(Number(p.so_cau)) : null, diem_cau: p.diem_cau != null && p.diem_cau !== "" && !isNaN(p.diem_cau) ? Number(p.diem_cau) : null,
    ...(p.loai === "ds" ? { thang_ds: Array.isArray(p.thang_ds) && p.thang_ds.length === 4 ? p.thang_ds.map(Number) : THANG_DS.slice() } : {}) }));
  return [{ ten: "", loai: "tn", diem: Number(d?.thang_diem) || 10 }]; }
function tenPhan(p, i) { const t = (p?.ten || "").trim(), so = "PHẦN " + (LA[i] || i + 1); return !t ? so + ". " + LOAI[p?.loai || "tn"] : /^phần\s/i.test(t) ? t : so + ". " + t; }
function loaiOf(q, c) { c = c || ct; return (c[(q.phan || 1) - 1] || c[0] || { loai: "tn" }).loai; }
function tongDiem(c) { return r2((c || ct).reduce((s, p) => s + (Number(p.diem) || 0), 0)); }
function diemTungCau(c, list) { // điểm tối đa từng câu, giống máy chủ
  const out = new Map();
  c.forEach((p, i) => { const L = list.filter((q) => Math.min(Math.max(q.phan || 1, 1), c.length) === i + 1);
    const fixed = L.filter((q) => q.diem != null && q.diem !== "").reduce((s, q) => s + Number(q.diem), 0), rest = L.filter((q) => q.diem == null || q.diem === "").length;
    const each = rest ? Math.max(Number(p.diem) - fixed, 0) / rest : 0;
    L.forEach((q) => out.set(q, q.diem != null && q.diem !== "" ? Number(q.diem) : each)); });
  return out;
}
const chuanTln = (t) => String(t ?? "").trim().toLowerCase().replace(/,/g, ".").replace(/\s+/g, "");
function khopTln(dap, tl) { const b = chuanTln(tl); if (!b) return false; const so = /^[-+]?[0-9]*\.?[0-9]+$/;
  return String(dap || "").split(/\s*[;|]\s*/).some((a) => { a = chuanTln(a); return a && (a === b || (so.test(a) && so.test(b) && Number(a) === Number(b))); }); }
// Chấm một câu giống hàm diem_cau trên máy chủ. Trả về { dat, dung } (dat = null với câu tự luận)
function chamCau(lo, q, td, tl, part) {
  const da = String(q.dap_an || "").trim().replace(/Đ|đ/g, "D").toUpperCase();
  if (lo === "tn") { const ok = !!da && String(tl || "").trim().toUpperCase() === da; return { dat: ok ? td : 0, dung: ok }; }
  if (lo === "ds") { const s = String(tl || "").toUpperCase(); let n = 0, k = 0; for (let i = 0; i < da.length; i++) { if ("DS".includes(da[i])) { k++; if (s[i] === da[i]) n++; } }
    const th = (part && part.thang_ds) || THANG_DS; const f = !k || !n ? 0 : n >= k ? 1 : Number(th[n - 1] || 0); return { dat: td * f, dung: k > 0 && n >= k, n, k }; }
  if (lo === "tln") { const ok = khopTln(q.dap_an, tl); return { dat: ok ? td : 0, dung: ok }; }
  return { dat: null, dung: null };
}

/* ---------- hình ảnh: nén trong trình duyệt rồi mới tải lên ---------- */
const BUCKET = "hinh-de", HMAX = 1600, HLIM = 3 * 1024 * 1024;
const fmtKB = (n) => n >= 1048576 ? num(n / 1048576, 1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
function canvasBlob(cv, type, q) { return new Promise((ok) => cv.toBlob((b) => ok(b && b.type === type ? b : null), type, q)); }
async function loadBitmap(blob) {
  if (window.createImageBitmap) { try { return await createImageBitmap(blob); } catch {} }
  return await new Promise((ok, no) => { const u = URL.createObjectURL(blob), im = new Image();
    im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error("Không đọc được hình này (định dạng trình duyệt chưa hỗ trợ).")); }; im.src = u; });
}
function laDoHoa(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h).data, step = Math.max(1, Math.floor(Math.sqrt((w * h) / 40000))), m = new Map(); let n = 0;
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) { const i = (y * w + x) * 4; const k = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3); m.set(k, (m.get(k) || 0) + 1); n++; }
  if (m.size < 512) return true;
  const top = [...m.values()].sort((a, b) => b - a).slice(0, 8).reduce((a, b) => a + b, 0); return top / n >= 0.5;
}
async function nenHinh(blob) {
  const truoc = blob.size, type = (blob.type || "").toLowerCase();
  if (/emf|wmf/.test(type)) throw new Error("hình dạng EMF/WMF (hình vẽ cũ của Word) trình duyệt không đọc được. Thầy chụp màn hình phần đó rồi thêm bằng nút “+ Hình”.");
  if (type === "image/gif") { if (truoc > HLIM) throw new Error("hình GIF lớn hơn 3 MB."); return { blob, truoc, sau: truoc, kieu: "giữ nguyên GIF", ext: "gif" }; }
  const bm = await loadBitmap(blob); const w0 = bm.width || bm.naturalWidth, h0 = bm.height || bm.naturalHeight;
  if (!w0 || !h0) throw new Error("hình rỗng.");
  const k = Math.min(1, HMAX / Math.max(w0, h0)), w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high"; ctx.drawImage(bm, 0, 0, w, h); if (bm.close) bm.close();
  const doHoa = laDoHoa(ctx, w, h); let out = [];
  if (doHoa) { out.push([await canvasBlob(cv, "image/webp", 1), "webp", "hình vẽ/chữ, WebP giữ nét"]); out.push([await canvasBlob(cv, "image/png"), "png", "hình vẽ/chữ, PNG giữ nét"]); }
  else out.push([await canvasBlob(cv, "image/webp", 0.8), "webp", "ảnh chụp, WebP"]);
  out = out.filter((x) => x[0]);
  if (!out.length) { const c2 = document.createElement("canvas"); c2.width = w; c2.height = h; const x2 = c2.getContext("2d"); x2.fillStyle = "#fff"; x2.fillRect(0, 0, w, h); x2.drawImage(cv, 0, 0);
    const j = await canvasBlob(c2, "image/jpeg", 0.85); if (j) out.push([j, "jpg", "ảnh chụp, JPEG"]); }
  if (!out.length) throw new Error("trình duyệt này không nén được hình.");
  const best = out.sort((a, b) => a[0].size - b[0].size)[0];
  if (k === 1 && truoc <= best[0].size && /^image\/(png|jpeg|webp)$/.test(type)) { if (truoc > HLIM) throw new Error("hình lớn hơn 3 MB."); return { blob, truoc, sau: truoc, kieu: "giữ nguyên, đã đủ gọn", ext: type === "image/jpeg" ? "jpg" : type.slice(6) }; }
  if (best[0].size > HLIM) throw new Error("hình sau khi nén vẫn lớn hơn 3 MB.");
  return { blob: best[0], truoc, sau: best[0].size, kieu: best[2] + (k < 1 ? ", thu về " + w + "×" + h : ""), ext: best[1] };
}
function moiHinh(r) { return { ...r, prev: URL.createObjectURL(r.blob) }; }
async function themHinh(q, files, after) {
  files = files.filter((f) => /^image\//i.test(f.type) || /\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name || "")); if (!files.length) return;
  const bad = []; toast("Đang nén " + files.length + " hình...");
  for (const f of files) { try { (q.hinh ||= []).push(moiHinh(await nenHinh(f))); } catch (e) { bad.push((f.name || "Hình") + ": " + viErr(e)); } }
  dirty = true; (after || QT.renderQs)();
  if (bad.length) dialog("Có hình chưa thêm được", bad.join("\n"), [{ t: "Đã hiểu", v: 1 }]); else toast("Đã nén. Hình được tải lên khi thầy bấm Lưu.");
}
async function hinhTuNguon(srcs, bad, so) {
  const out = [];
  for (const s of srcs || []) {
    try {
      if (/^data:/i.test(s)) out.push(moiHinh(await nenHinh(await (await fetch(s)).blob())));
      else if (/^https:\/\//i.test(s)) { let b = null; try { const r = await fetch(s); if (r.ok) b = await r.blob(); } catch {}
        if (b && /^image\//.test(b.type)) out.push(moiHinh(await nenHinh(b))); else out.push({ url: s, ngoai: true }); }
      else bad.push(so + ": hình dán từ máy (Word dán vào) trang không đọc được. Thầy dùng “File Word (.docx)” hoặc nút “+ Hình” ở câu đó.");
    } catch (e) { bad.push(so + ": " + viErr(e)); }
  }
  return out;
}
function xemHinh(src) { const im = el("img", "zoomimg"); im.src = src; im.alt = "Hình phóng to"; dialog("Xem hình", im, [{ t: "Đóng", v: 1 }]); }
function urlsCua(list) { return new Set(list.flatMap((q) => (q.hinh || []).map((h) => (typeof h === "string" ? h : h.url)).filter(Boolean))); }
async function taiHinhLen(list, thuMuc, msgEl) {
  const moi = list.flatMap((q) => (q.hinh || []).filter((h) => h.blob)); if (!moi.length) return;
  let k = 0;
  for (const h of moi) { k++; if (msgEl) msg(msgEl, "Đang tải hình " + k + "/" + moi.length + "...", true);
    const path = thuMuc + "/" + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)) + "." + h.ext;
    const { error } = await sb.storage.from(BUCKET).upload(path, h.blob, { contentType: h.blob.type || "image/" + h.ext, cacheControl: "31536000", upsert: false });
    if (error) throw new Error("Không tải được hình lên: " + viErr(error));
    h.url = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl; if (h.prev) URL.revokeObjectURL(h.prev); delete h.blob; delete h.prev; }
}
// ảnh chèn thẳng vào nội dung (bộ soạn thảo): nén rồi tải lên ngay, trả về link
async function taiAnhNoiDung(file) {
  const h = await nenHinh(file), path = "noi-dung/" + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)) + "." + h.ext;
  const { error } = await sb.storage.from(BUCKET).upload(path, h.blob, { contentType: h.blob.type || "image/" + h.ext, cacheControl: "31536000", upsert: false });
  if (error) throw new Error(viErr(error)); return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
async function donHinh(urls) { // xóa file hình không còn câu nào (trong đề hoặc ngân hàng) dùng
  try { const pre = sb.storage.from(BUCKET).getPublicUrl("x").data.publicUrl.slice(0, -1), paths = [];
    for (const u of new Set(urls)) { if (!u || !u.startsWith(pre)) continue;
      const [a, b] = await Promise.all([sb.from("cau_hoi").select("id", { count: "exact", head: true }).contains("hinh", [u]), sb.from("ngan_hang").select("id", { count: "exact", head: true }).contains("hinh", [u])]);
      if (!a.error && !b.error && !a.count && !b.count) paths.push(decodeURIComponent(u.slice(pre.length))); }
    if (paths.length) await sb.storage.from(BUCKET).remove(paths); } catch {}
}
function dayHinh(q, after, label) { // dải hình của một câu
  const hs = el("div", "hstrip");
  (q.hinh || []).forEach((h, k) => { const t = el("div", "hthumb"); const im = el("img"); im.src = h.prev || h.url; im.alt = "Hình " + (k + 1) + " " + label; im.loading = "lazy"; im.addEventListener("click", () => xemHinh(im.src));
    const x = btn("✕", "iconbtn", () => { q.hinh.splice(k, 1); if (h.prev) URL.revokeObjectURL(h.prev); dirty = true; after(); }, "Bỏ hình " + (k + 1) + " " + label);
    t.append(im, x, el("small", "", h.blob ? fmtKB(h.truoc) + " → " + fmtKB(h.sau) + " · " + h.kieu : h.ngoai ? "hình từ link ngoài" : "đã lưu")); hs.appendChild(t); });
  const add = nutTaiLen({ accept: "image/*", multiple: true, cam: true, small: true, pcText: "Tải hình lên từ máy tính", ten: label, onFiles: (fs) => themHinh(q, fs.filter((f) => /^image\//.test(f.type)), after) });
  add.title = "Thêm hình (hoặc dán hình thẳng vào ô nội dung)"; hs.appendChild(add);
  return hs;
}

/* ---------- bộ soạn thảo (tải khi cần) ---------- */
let tsP = null; const editors = new Set();
function taiSoanThao() { if (!tsP) tsP = import(new URL("soan-thao.js", document.baseURI).href).then((m) => { window.TrinhSoan = m; return m; }).catch((e) => { tsP = null; throw e; }); return tsP; }
function dongEditors() { editors.forEach((e) => { try { e.destroy(); } catch {} }); editors.clear(); }
// ô chữ có định dạng: hiện nội dung đã định dạng, bấm vào mới mở bộ soạn thảo
function rtf(get, set, o = {}) {
  const host = el("div", "rtf" + (o.big ? " big" : "")); host.tabIndex = 0; host.setAttribute("role", "textbox"); host.setAttribute("aria-label", o.label || o.ph || "Ô soạn thảo"); host.dataset.ph = o.ph || "";
  const v0 = get(); if (!HT.rong(v0)) HT.vao(host, v0);
  let on = false;
  const mo = async () => { if (on) return; on = true; host.classList.add("loading");
    try { const m = await taiSoanThao(); host.className = "rtf-on"; host.removeAttribute("tabindex"); host.removeAttribute("role");
      const ed = m.moTrinhSoan(host, get() || "", { placeholder: o.ph, big: o.big, autofocus: true, onChange: (h) => { set(gon(h)); dirty = true; o.onInput && o.onInput(); }, onImages: o.onImages, taiAnh: taiAnhNoiDung });
      editors.add(ed);
    } catch (e) { const ta = el("textarea", "inp"); ta.rows = o.big ? 3 : 1; ta.value = HT.vanBan(get()); ta.placeholder = o.ph || ""; ta.setAttribute("aria-label", o.label || o.ph || "");
      ta.addEventListener("input", () => { set(ta.value); dirty = true; o.onInput && o.onInput(); }); host.replaceWith(ta); ta.focus(); toast("Không tải được bộ soạn thảo, tạm dùng ô chữ thường."); } };
  host.addEventListener("click", mo); host.addEventListener("focus", mo);
  return host;
}

/* đợt R 24/12: em có mã định danh gắn vào tài khoản email cũ thì gõ mã cũng đăng nhập được (máy chủ kiểm mật khẩu rồi trả email) */
async function dangNhapMa(sb, v, mk) {
  let e = String(v || "").trim(); const so = /^[\d\s.\-]+$/.test(e) && /\d/.test(e) ? e.replace(/\D/g, "") : "";
  if (so) e = so; const email = e.includes("@") ? e : e.toLowerCase() + "@hs.hoccungthayphong.local";
  const r = await sb.auth.signInWithPassword({ email, password: mk });
  /* đợt U 24/12 (Phong: "bắt buộc hs đăng nhập bằng mã định danh"): học sinh đã có mã mà gõ email thì không cho vào */
  if (!r.error && e.includes("@")) { let bat = false; try { const k = await sb.rpc("phai_dung_ma"); bat = !k.error && k.data === true; } catch (x) {}
    if (bat) { try { await sb.auth.signOut({ scope: "local" }); } catch (x) {} return { data: null, error: { message: "Em là học sinh của trường nên đăng nhập bằng mã định danh (dãy số thầy cô cấp), không dùng email nữa. Mật khẩu vẫn như cũ." } }; } }
  if (!r.error || so.length < 6 || !/invalid|credentials/i.test(r.error.message || "")) return r;
  let q; try { q = await sb.rpc("email_dang_nhap", { p_ma: so, p_mk: mk }); } catch (x) { return r; }
  if (q.error) return /email_dang_nhap|schema cache|PGRST20|42883|Failed to fetch/i.test((q.error.message || "") + " " + (q.error.code || "")) ? r : { data: null, error: q.error };
  if (!q.data) return r;
  return sb.auth.signInWithPassword({ email: q.data, password: mk });
}
/* ---------- đăng nhập & quyền ---------- */
$("#fIn").addEventListener("submit", async (ev) => { ev.preventDefault(); const f = new FormData(ev.target); msg($("#gateMsg"), "Đang đăng nhập...", true);
  const dn = String(f.get("email") || "").trim(); // không có "@" là tên đăng nhập của học sinh do thầy cô tạo
  const { error } = await dangNhapMa(sb, dn, f.get("password"));
  if (error) msg($("#gateMsg"), viErr(error)); });
async function refresh(session) {
  user = session?.user || null; let prof = null;
  if (user) { let r = await sb.from("profiles").select("ho_ten, vai_tro, quan_tri, bi_khoa, mon_day").eq("id", user.id).maybeSingle();
    if (r.error) r = await sb.from("profiles").select("ho_ten, vai_tro, quan_tri, bi_khoa").eq("id", user.id).maybeSingle();
    if (r.error) r = await sb.from("profiles").select("ho_ten, vai_tro").eq("id", user.id).maybeSingle(); prof = r.data; }
  MON_DAY = Array.isArray(prof?.mon_day) ? prof.mon_day : [];
  let tg = false; /* HS trợ giúp: học sinh có dòng trong bảng tro_giup (máy chủ chưa có bảng thì bỏ qua) */
  if (user && prof && prof.vai_tro !== "giao_vien" && !prof.bi_khoa) { try { const t = await sb.from("tro_giup").select("hs_id").eq("hs_id", user.id).maybeSingle(); tg = !t.error && !!t.data; } catch (e) {} }
  $("#who").textContent = user ? (prof?.ho_ten || user.email) + (prof?.quan_tri ? " · Quản trị" : tg ? " · HS trợ giúp" : "") : "";
  const ok = (prof?.vai_tro === "giao_vien" && !prof?.bi_khoa) || tg;
  laTG = tg; document.body.classList.toggle("la-tg", laTG);
  laQT = ok && !!prof?.quan_tri; document.body.classList.toggle("la-qt", laQT);
  window.HCTP = Object.assign(window.HCTP || {}, { sb, trang: "qt", nguoi: user ? { id: user.id, email: user.email || "", ho_ten: prof?.ho_ten || "", lop: null, vai_tro: prof?.vai_tro || "hoc_sinh", quan_tri: laQT, tro_giup: laTG } : null });
  try { dispatchEvent(new CustomEvent("hctp:nguoi", { detail: window.HCTP.nguoi })); } catch (e) {}
  $$(".chi-qt").forEach((e) => (e.hidden = !laQT));
  { const tk = () => { try { if (typeof QT.capNhatTK === "function") { QT.capNhatTK(user, prof, ok); return true; } } catch (e) { console.warn(e); return true; } return false; }; if (!tk()) { let n = 0; const h = setInterval(() => { if (tk() || ++n > 40) clearInterval(h); }, 250); } } /* đợt X: phần tài khoản nạp chậm thì chờ, không làm hỏng đăng nhập */
  $("#gate").hidden = ok; $("#app").hidden = !ok; $("#fIn").hidden = !!user;
  if (window.TROLY) window.TROLY.hien(ok);
  if (!user) { $("#gateTitle").textContent = "Đăng nhập quản trị"; $("#gateText").textContent = "Chỉ tài khoản giáo viên mới vào được trang này."; }
  else if (prof?.bi_khoa) { $("#gateTitle").textContent = "Tài khoản này đang bị khóa"; $("#gateText").textContent = "Thầy cô liên hệ người quản trị trang để mở khóa."; }
  else if (!ok) { $("#gateTitle").textContent = "Tài khoản này chưa có quyền giáo viên"; $("#gateText").textContent = "Thầy đăng xuất rồi đăng nhập bằng tài khoản giáo viên. Học sinh làm bài ở Trang làm bài."; }
  if (ok && !refresh.started) { refresh.started = true; taiMon().catch(() => {}).then(route); /* đợt K: bộ soạn công thức (~2 MB) nạp sau khi trang đã hiện, lúc máy rảnh; mở Soạn đề/Sửa đề vẫn nạp ngay khi cần */ setTimeout(() => { const n = () => taiSoanThao().catch(() => {}); if ("requestIdleCallback" in window) requestIdleCallback(n, { timeout: 8000 }); else n(); }, 6000); setTimeout(() => { if (laQT && typeof QT.taiDungLuong === "function") QT.taiDungLuong(true).catch(() => {}); }, 1200); }
}
if (window.TROLY) window.TROLY.init({ mo: (h) => { if (h === "new" && /^#edit\//.test(location.hash)) return; if (location.hash.slice(1) !== h) location.hash = h; } });
sb.auth.onAuthStateChange((_e, s) => setTimeout(() => refresh(s), 0));

/* ---------- điều hướng ---------- */
const VIEWS = ["vHome", "vList", "vEdit", "vBank", "vLive", "vGrade", "vStats", "vHS", "vUsers", "vMon", "vTC", "vSD"];
/* Đăng ký tab mới cho các mô-đun (qt_lop.js, qt_tb.js...): tạo nút thanh dọc, thẻ ở Tổng quan, khung <section>, đường dẫn #v.
   o = { v:"lop", id:"vLop", title:"Lớp học", svg:"<svg…>", chiQT:false, nhom:"hay"|"ql"|"ti", mo:"Một dòng mô tả", mau:"kv"|"kx"|"kc"|"kl", sau:"hs" (đứng sau nút data-v này), mo_tab:(id)=>Promise } */
const ROUTES = {};
function dangKyTab(o) {
  VIEWS.push(o.id);
  const sec = document.createElement("section"); sec.id = o.id; sec.hidden = true; $("main.main").appendChild(sec);
  const b = document.createElement("button"); b.type = "button"; b.dataset.v = o.v; b.title = o.title; b.innerHTML = o.svg || "";
  if (o.chiQT) { b.className = "chi-qt"; b.hidden = !laQT; }
  b.addEventListener("click", () => { location.hash = o.v; });
  /* đợt R 24/12 (Phong: "không thấy có chữ phân quyền"): nút thanh bên nào chưa có chữ thì thêm tên ngắn dưới biểu tượng */
  setTimeout(() => { if (b.querySelector("span:not(.cnt-do)")) return; const NGAN = { "Dung lượng & lưu trữ": "Dung lượng", "Sao lưu dữ liệu": "Sao lưu", "Thông báo & bài đăng": "Thông báo" };
    const sp = document.createElement("span"); sp.textContent = o.nhan || NGAN[o.title] || o.title; b.appendChild(sp); }, 0);
  const truoc = o.sau && $('.side button[data-v="' + o.sau + '"]');
  if (truoc) truoc.after(b); else $(".side").appendChild(b);
  if (o.nhom) {
    const luoi = $$("#vHome .hd-luoi")[o.nhom === "hay" ? 0 : o.nhom === "ql" ? 1 : 2];
    if (luoi) { const a = document.createElement("a"); a.className = "hd-the " + (o.mau || "kv") + (o.chiQT ? " chi-qt" : ""); a.href = "#" + o.v; if (o.chiQT) a.hidden = !laQT;
      a.innerHTML = '<span class="hd-ic">' + (o.svg || "") + '</span><span class="hd-tx"><b></b><small></small></span>';
      a.querySelector("b").textContent = o.title; a.querySelector("small").textContent = o.mo || ""; luoi.appendChild(a); }
  }
  ROUTES[o.v] = (id) => { if (o.chiQT && !laQT) { location.hash = "list"; return; } return o.mo_tab(id); };
  return sec;
}
function show(v) { if (v !== "vLive") QT.boGiamSat(); if (v !== "vEdit") dongEditors(); VIEWS.forEach((id) => ($("#" + id).hidden = id !== v)); window.scrollTo(0, 0); }
const NAV_GOP = { new: "list", mon: "home" }; /* đợt V (31d, 31e): Tạo đề nằm trong Đề thi, Môn học nằm trong Tổng quan */
function setNav(v) { v = NAV_GOP[v] || v; $$(".side button").forEach((b) => b.setAttribute("aria-current", b.dataset.v === v ? "page" : "false"));
  // điện thoại: thanh biểu tượng là dải cuộn ngang, kéo nút đang chọn vào giữa
  try { const s = $(".side"), b = $('.side button[aria-current="page"]'); if (s && b && s.scrollWidth > s.clientWidth + 2) { const r = b.getBoundingClientRect(), q = s.getBoundingClientRect(); s.scrollLeft += r.left + r.width / 2 - (q.left + q.width / 2); } } catch (e) {} }
$$(".side button").forEach((b) => b.addEventListener("click", () => { location.hash = b.dataset.v; }));
window.addEventListener("hashchange", route);
function hoiThoatSoan() { return dialog("Thoát khỏi màn soạn đề?", "Đề đang có thay đổi chưa lưu. Thầy muốn làm gì?", [{ t: "Tiếp tục soạn", v: 0, cls: "alt", esc: 1 }, { t: "Bỏ thay đổi", v: 1, cls: "danger" }, { t: "Lưu rồi thoát", v: 2 }]); }
async function huySoan() { if ($("#vEdit").hidden) return; if (!dirty) { location.hash = "list"; return; }
  const k = await hoiThoatSoan(); if (!k) return;
  if (k === 2) { await QT.saveDe({ ve: false }); if (dirty) return; }
  dirty = false; dongEditors(); const truoc = location.hash; location.hash = "list"; if (truoc === "#list") route(); }
async function route() {
  if ($("#app").hidden) return;
  const [v, id] = (location.hash.slice(1) || "home").split("/");
  if (laTG && !["list", "new", "edit", "bank", "tgtin"].includes(v)) { history.replaceState(null, "", "#list"); setNav("list"); return openList(); }
  if (!laQT && typeof QT.pqCam === "function" && QT.pqCam(v)) { toast("Tài khoản này chưa được cấp quyền mở mục này."); history.replaceState(null, "", "#list"); setNav("list"); return openList(); } /* đợt P: Phân quyền */
  if (v !== "tc" && !(await QT.tcRoi())) { history.replaceState(null, "", "#tc"); setNav("tc"); return; }
  if (!$("#vEdit").hidden && dirty && !(v === "edit" && cur && +id === cur.id)) {
    const dich = location.hash, k = await hoiThoatSoan();
    const oLai = () => { history.replaceState(null, "", cur?.id ? "#edit/" + cur.id : "#new"); setNav(cur?.id ? "list" : "new"); };
    if (!k) return oLai();
    if (k === 2) { await QT.saveDe({ ve: false }); if (dirty) return oLai(); if (location.hash !== dich) history.replaceState(null, "", dich); }
    dirty = false; }
  setNav(v === "edit" ? "list" : v);
  if (v === "new") return QT.openEditor(null).then(() => { if (typeof QT.mBocChoDeMoi === "function") QT.mBocChoDeMoi(); });
  if (v === "edit" && id) return QT.openEditor(+id);
  if (v === "bank") return QT.openBank();
  if (v === "live") return QT.openLive(id ? +id : null);
  if (v === "grade") return QT.openGrade(id ? +id : null);
  if (v === "stats") return QT.openStats(id ? +id : null);
  if (v === "hs") return QT.openHS();
  if (v === "users") { if (!laQT) { location.hash = "list"; return; } return QT.openUsers(); }
  if (v === "mon") { if (!laQT) { location.hash = "list"; return; } return QT.openMon(); }
  if (v === "tc") { if (!laQT) { location.hash = "list"; return; } if (!$("#vTC").hidden && QT.tcDirty) return; return QT.openTC(); }
  if (v === "home") return QT.openHome();
  if (v === "sd") return QT.openSD();
  if (ROUTES[v]) return ROUTES[v](id);
  return openList();
}

/* ---------- danh sách đề ---------- */
async function loadDes() {
  // lượt làm = mọi bài đã bắt đầu; đã nộp = có giờ nộp; đang làm = chưa nộp và còn giờ làm bài
  let r; try { r = await sb.from("de_thi").select("*, cau_hoi(count), bai_lam(count), da_nop:bai_lam(count), dang_lam:bai_lam(count)")
    .not("da_nop.nop_luc", "is", null).is("dang_lam.nop_luc", null).gte("dang_lam.han_nop", new Date().toISOString()).order("created_at", { ascending: false }); } catch (e) { r = { error: e }; }
  if (r.error) r = await sb.from("de_thi").select("*, cau_hoi(count), bai_lam(count)").order("created_at", { ascending: false });
  if (r.error) throw r.error; des = (r.data || []).filter((d) => !laTG || d.che_do === "luyen_tap"); /* 23/12: HS trợ giúp thấy mọi đề luyện tập, không thấy đề thi */ return des;
}
// ô “Lượt làm” trong danh sách đề: tổng lượt, số em đang làm (chấm xanh), số bài đã nộp
function oLuot(d) {
  const tong = d.bai_lam?.[0]?.count ?? 0, td = el("td", "num luot-o"), w = el("div", "luot");
  w.appendChild(el("b", "luot-tong", String(tong))); w.lastChild.title = "Tổng lượt làm (cả bài đang làm)";
  if (d.da_nop || d.dang_lam) {
    const nop = d.da_nop?.[0]?.count ?? 0, dang = d.dang_lam?.[0]?.count ?? 0;
    const a = el("span", "luot-dang" + (dang ? " co" : ""), (dang ? "● " : "") + dang + " đang làm"); a.title = "Đã vào làm, chưa nộp và còn giờ";
    const b = el("span", "luot-nop", "✓ " + nop + " đã nộp"); b.title = "Bài đã nộp";
    w.append(a, b);
  }
  td.appendChild(w); return td;
}
let henLuot = null;
function tuCapNhatLuot() { clearInterval(henLuot); henLuot = setInterval(async () => {
  if ($("#vList").hidden) { clearInterval(henLuot); henLuot = null; return; } if (document.hidden) return;
  try { await loadDes(); renderList(); } catch {} }, 30000); }
async function openList() {
  show("vList"); tuCapNhatLuot(); msg($("#listMsg"), "Đang tải...", true);
  try { await loadDes(); msg($("#listMsg"), ""); } catch (e) { msg($("#listMsg"), viErr(e)); }
  renderList();
}
$("#qSearch").addEventListener("input", renderList); $("#qMon").addEventListener("change", renderList);
$("#btnNew").addEventListener("click", () => (location.hash = "new"));
/* chọn nhiều đề để xóa hàng loạt */
const chon = new Set(); QT.chonDe = chon; QT.veLaiDs = () => renderList(); /* đợt L: cho mod/thi/qt-thu-muc.js */
function capNhatChon(list) {
  [...chon].forEach((id) => { if (!des.some((d) => d.id === id)) chon.delete(id); });
  const ca = $("#chkAll"), hien = list || [], n = hien.filter((d) => chon.has(d.id)).length;
  ca.checked = !!hien.length && n === hien.length; ca.indeterminate = n > 0 && n < hien.length;
  $("#bulkBar").hidden = !chon.size; $("#bulkN").textContent = "Đã chọn " + chon.size + " đề";
}
$("#chkAll").addEventListener("change", (e) => { const kw = D.boDau($("#qSearch").value), mon = $("#qMon").value;
  des.filter((d) => (!mon || d.mon === mon) && (!kw || D.boDau(d.tieu_de).includes(kw)) && (!QT.locDe || QT.locDe(d))).forEach((d) => (e.target.checked ? chon.add(d.id) : chon.delete(d.id))); renderList(); });
$("#btnBulkBo").addEventListener("click", () => { chon.clear(); renderList(); });
$("#btnBulkDel").addEventListener("click", () => xoaDes(des.filter((d) => chon.has(d.id))));
async function xoaDes(ds) {
  if (!ds.length) return;
  const nb = ds.reduce((s, d) => s + (d.bai_lam?.[0]?.count || 0), 0), nc = ds.reduce((s, d) => s + (d.cau_hoi?.[0]?.count || 0), 0);
  const body = el("div"); body.appendChild(el("p", "", "Xóa " + ds.length + " đề cùng " + nc + " câu hỏi" + (nb ? " và " + nb + " bài làm của học sinh" : "") + ". Không khôi phục được. Câu đã đưa vào ngân hàng vẫn còn."));
  const ul = el("ul"); ul.style.cssText = "margin:4px 0 0;padding-left:20px;max-height:220px;overflow:auto";
  ds.forEach((d) => { const n = d.bai_lam?.[0]?.count || 0; ul.appendChild(el("li", "", d.tieu_de + (n ? " (" + n + " bài làm)" : ""))); }); body.appendChild(ul);
  if (nb) { const w = body.appendChild(el("p", "", "Có đề đã có học sinh làm bài. Thầy nên xuất bảng điểm trước khi xóa.")); w.style.cssText = "color:var(--bad);font-weight:700"; }
  const ok = await dialog(ds.length === 1 ? "Xóa đề này?" : "Xóa " + ds.length + " đề đã chọn?", body, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa hẳn " + ds.length + " đề", v: 1, cls: "danger" }]);
  if (!ok) return; const ids = ds.map((d) => d.id); msg($("#listMsg"), "Đang xóa...", true);
  try { let urls = new Set(); try { const { data } = await sb.from("cau_hoi").select("hinh").in("de_id", ids); urls = urlsCua(data || []); } catch {}
    const { error } = await sb.from("de_thi").delete().in("id", ids); if (error) throw error;
    ids.forEach((id) => chon.delete(id)); donHinh([...urls]); await loadDes(); msg($("#listMsg"), ""); renderList(); toast("Đã xóa " + ids.length + " đề");
  } catch (e) { msg($("#listMsg"), viErr(e)); }
}
/* Lịch mở ngắn gọn một dòng: "15/12 14:30–14:35", khác ngày thì ghi cả hai ngày */
function lichNgan(a, b) {
  const nam = new Date().getFullYear();
  const ngay = (x) => { const d = new Date(x); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + (d.getFullYear() !== nam ? "/" + d.getFullYear() : ""); };
  const gio = (x) => { const d = new Date(x); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  if (!a && !b) return "Mở ngay";
  if (!b) return "Từ " + ngay(a) + " " + gio(a);
  if (!a) return "Đến " + ngay(b) + " " + gio(b);
  return ngay(a) === ngay(b) ? ngay(a) + " " + gio(a) + "–" + gio(b) : ngay(a) + " " + gio(a) + " → " + ngay(b) + " " + gio(b);
}
/* Cho học sinh xem lại đề (câu hỏi, đáp án) sau khi thi, hoặc ẩn đi: đề giữa kỳ, cuối kỳ thường ẩn để các em không chép đề cho nhau */
/* ĐỢT I-QT: xem điểm tách riêng xem đáp án (thầy Phong 22/12: "có lúc cho coi điểm không cho coi đáp án") */
async function datXemDiem(d, xem) {
  const ok = await dialog(xem ? "Cho học sinh xem điểm?" : "Ẩn điểm với học sinh?", xem ? "Học sinh đã nộp đề “" + d.tieu_de + "” sẽ thấy điểm của mình." : "Học sinh nộp đề “" + d.tieu_de + "” chỉ thấy “Đã nộp”, không thấy điểm. Thầy cô vẫn xem điểm trong Bảng điểm và Sổ điểm." + (d.xem_dap_an ? " Đáp án vẫn hiện theo ô “Cho học sinh xem đáp án”." : ""),
    [{ t: "Thôi", v: 0, cls: "alt" }, { t: xem ? "Cho xem điểm" : "Ẩn điểm", v: 1 }]);
  if (!ok) return;
  const { error } = await sb.from("de_thi").update({ xem_diem: xem }).eq("id", d.id);
  if (error) return toast(viErr(error));
  d.xem_diem = xem; renderList();
  toast(xem ? "Đã cho học sinh xem điểm đề “" + d.tieu_de + "”." : "Đã ẩn điểm đề “" + d.tieu_de + "” với học sinh.");
}
/* 23/12 (Phong 22:10 "bật tắt camera tùy đề"): bật/tắt camera ngay ở danh sách đề, máy học sinh đang làm cập nhật ngay */
async function datCamera(d, bat) {
  const ok = await dialog(bat ? "Bật camera khi thi?" : "Tắt camera khi thi?", bat
    ? "Học sinh phải bật camera mới vào được đề “" + d.tieu_de + "”. Em nào đang làm sẽ được nhắc bật camera ngay. Camera chỉ chạy trên máy học sinh, không lưu hình."
    : "Học sinh làm đề “" + d.tieu_de + "” không cần bật camera nữa. Máy em nào đang bật camera sẽ tắt ngay. Các lần vi phạm đã ghi vẫn giữ.",
    [{ t: "Thôi", v: 0, cls: "alt" }, { t: bat ? "Bật camera" : "Tắt camera", v: 1 }]);
  if (!ok) return;
  const { error } = await sb.from("de_thi").update({ bat_camera: bat }).eq("id", d.id);
  if (error) return toast(viErr(error));
  d.bat_camera = bat; renderList();
  try { window.dispatchEvent(new CustomEvent("hctp:da-luu-de", { detail: { id: d.id, mon: d.mon, khoi: d.khoi, cam: bat } })); } catch (e) {}
  toast(bat ? "Đã bật camera cho đề “" + d.tieu_de + "”." : "Đã tắt camera cho đề “" + d.tieu_de + "”.");
}
async function datXemLai(d, xem) {
  const ok = await dialog(xem ? "Cho học sinh xem lại đề?" : "Ẩn đề với học sinh?", xem
    ? "Học sinh đã nộp bài sẽ thấy lại câu hỏi, đáp án em chọn và đáp án đúng của đề “" + d.tieu_de + "”."
    : "Học sinh nộp xong chỉ thấy điểm, không thấy lại câu hỏi của đề “" + d.tieu_de + "”.",
    [{ t: "Thôi", v: 0, cls: "alt" }, { t: xem ? "Cho xem lại" : "Ẩn đề", v: 1 }]);
  if (!ok) return;
  const { error } = await sb.from("de_thi").update(xem ? { xem_dap_an: true } : { xem_dap_an: false, dap_an_sau_dong: false }).eq("id", d.id);
  if (error) return toast(viErr(error));
  d.xem_dap_an = xem; if (!xem) d.dap_an_sau_dong = false; renderList();
  toast(xem ? "Đã cho học sinh xem lại đề “" + d.tieu_de + "”." : "Đã ẩn đề “" + d.tieu_de + "” với học sinh.");
}
/* 24/12: HS trợ giúp tự hiện, ẩn đề luyện tập của em ngay ở Danh sách đề (thầy Phong: soạn đề giống quản trị, trừ đề thi) */
async function datCongKhaiTG(d, hien) {
  const { error } = await sb.from("de_thi").update({ cong_khai: hien }).eq("id", d.id);
  if (error) return toast(/row-level security|violates/i.test(error.message || "") ? "Máy chủ chưa cho HS trợ giúp hiện đề. Thầy duyệt thẻ Supabase (mig35) là dùng được." : viErr(error));
  d.cong_khai = hien; renderList(); toast(hien ? "Đã hiện đề “" + d.tieu_de + "” cho học sinh." : "Đã ẩn đề “" + d.tieu_de + "” khỏi học sinh.");
}
/* Chấm lại: thầy sửa đề xong hết rồi mới bấm, không hỏi mỗi lần lưu. Đề đã có bài nộp mà vừa sửa thì nhớ (trên máy này) để hiện nhắc "Cần chấm lại" */
const KHOA_CL = "hctp_can_cham_lai";
function canChamLai(id, dat) { let a = []; try { a = JSON.parse(localStorage.getItem(KHOA_CL) || "[]"); } catch (e) {} if (!Array.isArray(a)) a = [];
  if (dat === undefined) return a.includes(+id);
  a = a.filter((x) => x !== +id); if (dat) a.push(+id); try { localStorage.setItem(KHOA_CL, JSON.stringify(a.slice(-50))); } catch (e) {} return !!dat; }
async function chamLaiDe(d, xong) {
  const ok = await dialog("Chấm lại đề “" + d.tieu_de + "”?", "Em chấm lại mọi bài đã nộp theo đáp án, điểm và cấu trúc đề hiện tại. Điểm thầy đã tự sửa tay và điểm tự luận đã chấm được giữ nguyên.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Chấm lại", v: 1 }]);
  if (!ok) return false;
  const { data, error } = await sb.rpc("cham_lai", { p_de: d.id, p_giu_diem_sua: true }); if (error) { toast(viErr(error)); return false; }
  canChamLai(d.id, false); toast("Đã chấm lại " + (data || 0) + " bài của đề “" + d.tieu_de + "”."); if (location.hash === "#list" || location.hash === "") renderList(); if (xong) xong(data); return true;
}
/* Menu nhỏ "⋯" cho các thao tác phụ */
let menuMo = null;
/* ô tích chọn nhiều dòng, dùng chung cho các bảng: chonBang(khóa, dòng đang hiện, lấy id, .tblwrap, [[nhãn, lớp nút, fn(dòng đã chọn)]], tên dòng, tên từng dòng) */
const CHON_BANG = {};
function chonBang(key, ds, layId, wrap, hanhDong, nhan, tenDong) {
  const s = CHON_BANG[key] || (CHON_BANG[key] = new Set());
  const ids = new Set(ds.map(layId)); [...s].forEach((id) => { if (!ids.has(id)) s.delete(id); });
  let bar = wrap.previousElementSibling; if (!bar || !bar.classList.contains("bulk")) { bar = el("div", "row bulk"); bar.hidden = true; wrap.parentNode.insertBefore(bar, wrap); }
  const all = el("input"); all.type = "checkbox"; all.setAttribute("aria-label", "Chọn tất cả " + nhan + " đang hiện");
  const th = el("th", "ck"); th.appendChild(all); const cbs = new Map();
  const chon = () => ds.filter((x) => s.has(layId(x)));
  const ve = () => { const n = chon().length; all.checked = !!ds.length && n === ds.length; all.indeterminate = n > 0 && n < ds.length;
    cbs.forEach(([cb, tr], id) => { cb.checked = s.has(id); if (tr) tr.classList.toggle("chon", s.has(id)); });
    bar._chon = chon; bar.hidden = !n; const sig = key + "|" + n + "|" + hanhDong.map((h) => h[0]).join("|"); if (bar._sig === sig) return; bar._sig = sig; bar.innerHTML = ""; if (!n) return;
    bar.appendChild(el("b", "", "Đã chọn " + n + " " + nhan));
    hanhDong.forEach(([t, cls, fn]) => bar.appendChild(btn(t, "btn sm " + (cls || "alt"), () => fn(bar._chon()))));
    bar.appendChild(btn("Bỏ chọn", "btn alt sm", () => { s.clear(); bar._ve && bar._ve(); })); };
  bar._ve = ve;
  all.addEventListener("change", () => { ds.forEach((x) => (all.checked ? s.add(layId(x)) : s.delete(layId(x)))); ve(); });
  const td = (x, tr) => { const id = layId(x), c = el("td", "ck"), cb = el("input"); cb.type = "checkbox"; cb.setAttribute("aria-label", "Chọn " + (tenDong ? tenDong(x) : "dòng này")); cbs.set(id, [cb, tr]);
    cb.addEventListener("change", () => { cb.checked ? s.add(id) : s.delete(id); ve(); }); c.appendChild(cb); return c; };
  return { th, td, ve, chon, boChon: () => { s.clear(); ve(); } };
}
function dongMenu() { if (menuMo) { menuMo.remove(); menuMo = null; } }
function moMenu(nut, items) {
  const cu = menuMo && menuMo._nut === nut; dongMenu(); if (cu) return;
  const m = el("div", "popmenu"); m.setAttribute("role", "menu"); m._nut = nut;
  items.forEach(([t, f]) => { const b = el("button", "", t); b.type = "button"; b.setAttribute("role", "menuitem"); b.addEventListener("click", () => { dongMenu(); f(); }); m.appendChild(b); });
  document.body.appendChild(m); const r = nut.getBoundingClientRect(), w = m.offsetWidth || 180, h = m.offsetHeight || 200;
  m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + "px";
  m.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + "px";
  menuMo = m; m.querySelector("button")?.focus();
}
document.addEventListener("click", (e) => { if (menuMo && !menuMo.contains(e.target) && e.target !== menuMo._nut) dongMenu(); }, true);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menuMo) { const n = menuMo._nut; dongMenu(); n?.focus(); } });
addEventListener("scroll", dongMenu, true); addEventListener("resize", dongMenu);
addEventListener("hashchange", dongMenu);
function renderList() {
  const kw = D.boDau($("#qSearch").value), mon = $("#qMon").value, tb = $("#deBody"); tb.innerHTML = "";
  const list = des.filter((d) => (!mon || d.mon === mon) && (!kw || D.boDau(d.tieu_de).includes(kw)) && (!QT.locDe || QT.locDe(d)));
  capNhatChon(list); if (QT.sauVeDs) setTimeout(() => { try { QT.sauVeDs(list); } catch (e) { console.warn(e); } }, 0);
  if (!list.length) return emptyRow(tb, 9, des.length ? "Không có đề nào khớp." : "Thầy chưa có đề nào. Bấm “Tạo đề mới” để bắt đầu.");
  list.forEach((d) => {
    const tr = el("tr"), st = stateOf(d); if (vuaLuuDe && d.id === vuaLuuDe) { vuaLuuDe = null; setTimeout(() => toSang(tr), 80); }
    const t = el("td"); const a = el("button", "dtitle", d.tieu_de); a.type = "button"; a.addEventListener("click", () => (location.hash = "edit/" + d.id)); t.appendChild(a);
    const tags = el("div", "row"); tags.style.cssText = "gap:4px;margin-top:3px";
    if (d.che_do === "luyen_tap") tags.appendChild(el("span", "pill", "Luyện tập"));
    if (d.ma_phong) tags.appendChild(el("span", "pill o", "Mã phòng " + d.ma_phong));
    if (d.bat_camera && d.che_do !== "luyen_tap") { const cm = el("span", "pill m", "📷 Camera"); cm.title = "Đề bắt buộc bật camera khi thi. Bấm “⋯” > “Tắt camera khi thi” để tắt."; tags.appendChild(cm); }
    if (Array.isArray(d.giao_lop) && d.giao_lop.length) { const gl = el("button", "pill", "🏫 Giao lớp " + d.giao_lop.join(", ")); gl.type = "button"; gl.title = "Chỉ học sinh các lớp này thấy và làm được đề. Bấm để sửa."; gl.addEventListener("click", () => (location.hash = "edit/" + d.id)); tags.appendChild(gl); } /* đợt X */
    if (d.so_ma_de > 0) tags.appendChild(el("span", "pill m", d.so_ma_de + " mã đề"));
    else if (d.tron_cau || d.tron_dap_an) tags.appendChild(el("span", "pill m", "Trộn đề"));
    if (canChamLai(d.id)) { const cl = el("button", "pill o can-cham-lai", "🔄 Cần chấm lại"); cl.type = "button"; cl.title = "Đề đã sửa sau khi có bài nộp. Sửa xong hết thì bấm để chấm lại."; cl.addEventListener("click", () => chamLaiDe(d)); tags.appendChild(cl); }
    if (d.xem_diem === false) { const ad = el("span", "pill m", "🙈 Ẩn điểm"); ad.title = "Học sinh nộp xong không thấy điểm. Bấm “⋯” > “Cho HS xem điểm” để mở."; tags.appendChild(ad); }
    if (!d.xem_dap_an && d.che_do !== "luyen_tap") { const an = el("span", "pill m", "🙈 Không cho xem lại đề"); an.title = "Học sinh nộp xong chỉ thấy điểm. Bấm “⋯” > “Cho HS xem lại đề” để mở."; tags.appendChild(an); }
    const ctd = ctOf(d); if (ctd.length > 1 || ctd[0].loai !== "tn") tags.appendChild(el("span", "pill m", ctd.length + " phần"));
    if (tags.children.length) t.appendChild(tags);
    if (d.mo_ta) { const mt = el("div", "hint mota", d.mo_ta); mt.title = d.mo_ta; t.appendChild(mt); }
    const lich = el("td", "hint nw", lichNgan(d.mo_tu, d.dong_luc)); lich.title = (d.mo_tu ? "Từ " + fmt(d.mo_tu) : "Mở ngay") + (d.dong_luc ? " đến " + fmt(d.dong_luc) : "");
    const stt = el("td"); stt.appendChild(el("span", "pill " + st[1], st[0]));
    const act = el("td"); const r = el("div", "acts");
    let items = [["✏️ Sửa đề", () => (location.hash = "edit/" + d.id)],
     ["📡 Giám sát phòng thi", () => (location.hash = "live/" + d.id)],
     ["📋 Bảng điểm, xem và in bài", () => (location.hash = "grade/" + d.id)],
     ["📊 Thống kê và phân tích", () => (location.hash = "stats/" + d.id)],
     ["🔄 Chấm lại các bài đã nộp", () => chamLaiDe(d)],
     [d.xem_dap_an ? "🙈 Ẩn đề với HS (không cho xem lại)" : "👁 Cho HS xem lại đề", () => datXemLai(d, !d.xem_dap_an)],
     ...("xem_diem" in d ? [[d.xem_diem === false ? "👁 Cho HS xem điểm" : "🙈 Ẩn điểm với HS", () => datXemDiem(d, d.xem_diem === false)]] : []),
     ...("bat_camera" in d && d.che_do !== "luyen_tap" ? [[d.bat_camera ? "🚫 Tắt camera khi thi" : "📷 Bật camera khi thi", () => datCamera(d, !d.bat_camera)]] : []),
     ...("giao_lop" in d ? [["🏫 Giao cho lớp…", () => { location.hash = "edit/" + d.id; setTimeout(() => { const w = document.getElementById("wGiaoLop"); if (w) { w.scrollIntoView({ block: "center" }); w.querySelector("input")?.focus(); } }, 700); }]] : []),
     ["🔗 Chép link cho học sinh", () => copy(linkDe(d.id))],
     ["⧉ Nhân bản đề", () => duplicate(d)],
     ["🗑 Xóa đề", () => xoaDes([d])]];
    const tgCuaEm = !laTG || d.tao_boi === user?.id;
    if (laTG) items = tgCuaEm ? [...items.filter((x) => /^(✏️ Sửa đề|👁 Cho HS xem lại|🙈 Ẩn đề với HS|🔗 Chép link|⧉ Nhân bản đề|🗑 Xóa đề)/.test(x[0])), /* 24/12: như quản trị, trừ phần đề thi và điểm */
        [d.cong_khai ? "🙈 Ẩn đề khỏi học sinh" : "👁 Hiện đề cho học sinh", () => datCongKhaiTG(d, !d.cong_khai)]]
      : [["👁 Xem đề (đề của thầy cô)", () => (location.hash = "edit/" + d.id)], ["⧉ Nhân bản đề để em sửa", () => duplicate(d)]];
    if (laTG && !tgCuaEm) tags.appendChild(el("span", "pill m", "Đề của thầy cô"));
    if (QT.themThaoTacDe) { try { items = QT.themThaoTacDe(d, items, tgCuaEm); } catch (e) {} }
    tr._acts = items;
    const bm = btn("", "btn alt sm act more", () => moMenu(bm, items), "Thao tác với đề “" + d.tieu_de + "”");
    bm.setAttribute("aria-haspopup", "menu"); bm.append(el("span", "ic", "⋯"));
    r.append(bm);
    act.appendChild(r);
    const ck = el("td"), cb = el("input"); cb.type = "checkbox"; cb.checked = chon.has(d.id); cb.setAttribute("aria-label", "Chọn đề " + d.tieu_de);
    if (!tgCuaEm) { cb.disabled = true; cb.checked = false; chon.delete(d.id); cb.title = "Đề của thầy cô: em chỉ xem hoặc nhân bản"; }
    cb.addEventListener("change", () => { cb.checked ? chon.add(d.id) : chon.delete(d.id); tr.classList.toggle("chon", cb.checked); capNhatChon(list); }); ck.appendChild(cb); if (cb.checked) tr.classList.add("chon");
    tr.append(ck, t, el("td", "nw", (MON[d.mon] || d.mon) + " · " + (d.khoi === "chung" ? "chung" : d.khoi)), el("td", "num", String(d.cau_hoi?.[0]?.count ?? 0)), el("td", "num nw", d.thoi_gian_phut + " phút"), lich, oLuot(d), stt, act);
    if (QT.ganDongDe) { try { QT.ganDongDe(tr, d); } catch (e) {} }
    tb.appendChild(tr);
  });
}
async function duplicate(d) {
  const ok = await dialog("Nhân bản đề?", "Tạo một bản sao “" + d.tieu_de + "” với toàn bộ câu hỏi và cấu trúc, ở trạng thái ẩn để thầy sửa trước khi mở.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Nhân bản", v: 1 }]);
  if (!ok) return;
  try {
    const { id, created_at, cau_hoi, bai_lam, da_nop, dang_lam, tao_boi, ...rest } = d; /* 23/12: bỏ cả số đã nộp/đang làm (lỗi "da_nop" khi Nhân bản) */
    /* 24/12 (thầy Phong "mã phòng chưa tự sinh ra nếu nhân bản"): đề gốc có mã phòng thì bản sao tự có mã phòng mới; HS trợ giúp nhân bản thì không chép cột sổ điểm */
    if (rest.ma_phong) { const a = new Uint32Array(1); crypto.getRandomValues(a); let m = String(100000 + (a[0] % 900000)); if (m === rest.ma_phong) m = String(100000 + ((a[0] + 1) % 900000)); rest.ma_phong = m; }
    if (laTG) { rest.so_diem_cot = null; rest.che_do = "luyen_tap"; }
    const { data: nd, error } = await sb.from("de_thi").insert({ ...rest, tieu_de: (d.tieu_de + " (bản sao)").slice(0, 200), cong_khai: false, cong_bo_xh: false }).select().single(); if (error) throw error;
    const { data: cs, error: e2 } = await sb.from("cau_hoi").select("thu_tu, phan, chu_de, muc_do, noi_dung, pa_a, pa_b, pa_c, pa_d, dap_an, diem, hinh, nh_id" + ("xem_diem" in d ? ", loi_giai" : "")).eq("de_id", id); if (e2) throw e2;
    if (cs.length) { const { error: e3 } = await sb.from("cau_hoi").insert(cs.map((c) => ({ ...c, de_id: nd.id }))); if (e3) throw e3; }
    toast(nd.ma_phong ? "Đã nhân bản. Bản sao có mã phòng mới " + nd.ma_phong + "." : "Đã nhân bản"); location.hash = "edit/" + nd.id;
  } catch (e) { msg($("#listMsg"), viErr(e)); }
}

/* Chuột phải trên một dòng bảng: mở cùng menu thao tác như nút ⋯ */
document.addEventListener("contextmenu", (e) => {
  const t = e.target; if (!(t instanceof Element)) return;
  if (t.closest("input,textarea,select,a,[contenteditable],.popmenu")) return;
  if (String(getSelection() || "").trim()) return;
  const tr = t.closest(".main tbody tr"); if (!tr) return;
  if (tr._acts) { e.preventDefault(); const x0 = e.clientX, y0 = e.clientY; return moMenu({ getBoundingClientRect: () => ({ left: x0, right: x0 + 190, top: y0, bottom: y0 }), focus() {} }, tr._acts); }
  const nuts = [...tr.querySelectorAll("td:last-child button")].filter((b) => !b.disabled && !b.closest("[hidden]"));
  if (!nuts.length) return;
  e.preventDefault();
  const x = e.clientX, y = e.clientY;
  const diem = { getBoundingClientRect: () => ({ left: x, right: x + 190, top: y, bottom: y }), focus() {} };
  moMenu(diem, nuts.map((b) => [((b.querySelector(".ic")?.textContent || "") + " " + (b.dataset.ten || b.textContent.trim() || b.title)).trim(), () => b.click()]));
});

/* ---------- phím Esc: đóng hộp thoại, hoặc hủy soạn đề ---------- */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented) return;
  if (document.querySelector(".st-dlg-back, .st-pop") || (typeof TB !== "undefined" && TB.mo())) return;
  if ($("#dlgBack").classList.contains("on")) { const b = $("#dlgBtns")._esc; if (b) { e.preventDefault(); b.click(); } return; }
  if (typeof menuMo !== "undefined" && menuMo) return;
  if (!$("#vEdit").hidden && !$("#app").hidden) { e.preventDefault(); huySoan(); return; }
  if ($("#app").hidden) return;
  const t = e.target; if (t && t.tagName === "INPUT" && t.type === "search" && t.value) return; // Esc trong ô tìm: trình duyệt tự xóa chữ
  const x = phimNutDong(t); if (x) { e.preventDefault(); phimDongKhung(x); }
});

/* ---------- đợt G 22/12 (Phong: “phím ESC để thoát tác vụ vừa làm, phím Enter”) ----------
   Esc: đóng hộp thoại (nút an toàn), hủy soạn đề, hoặc đóng khung đang mở (nút ✕, Hủy, Hủy sửa). Khung có chữ vừa gõ mà chưa lưu thì hỏi trước.
   Enter: trong hộp thoại, đang ở ô nhập một dòng thì bấm nút chính (nút cuối); trong khung nhập (.fm) không phải <form> thì bấm nút chính của khung.
   Không bắt Enter ở ô nhiều dòng, ô tìm, ô đánh dấu, nút, trình soạn thảo, và khi đang gõ dấu tiếng Việt (bộ gõ chưa chốt chữ). */
const PHIM_MOT_DONG = /^(text|number|email|tel|url|password|date|datetime-local|time|month|week)$/i;
const phimMotDong = (t) => !!t && t.tagName === "INPUT" && PHIM_MOT_DONG.test(t.type || "text");
const phimAn = (b) => !b || b.disabled || !!b.closest("[hidden], .dlg-back:not(.on), #dlgBack:not(.on)") || b.style.display === "none";
const phimGoc = new WeakMap(); // giá trị lúc mới bấm vào ô, để biết thầy cô đã sửa chữ hay chưa
document.addEventListener("focusin", (e) => { const t = e.target; if (!t || phimGoc.has(t)) return;
  if (t.isContentEditable) { const r = t.closest("[contenteditable=true], [contenteditable='']") || t; if (!phimGoc.has(r)) phimGoc.set(r, r.innerHTML); return; }
  if ((t.tagName === "INPUT" && PHIM_MOT_DONG.test(t.type || "text")) || t.tagName === "TEXTAREA" || t.tagName === "SELECT") phimGoc.set(t, t.value); }, true);
function phimCoSua(vung) {
  if (!vung) return false;
  return [...vung.querySelectorAll("input, textarea, select, [contenteditable=true], [contenteditable='']")].some((x) => phimGoc.has(x) && (x.isContentEditable ? x.innerHTML : x.value) !== phimGoc.get(x));
}
function phimNutDong(t) {
  const ds = [...document.querySelectorAll(".fm-x, .gc-x, #app button")].filter((b) => !phimAn(b) && !b.closest("#dlgBack, .popmenu") &&
    (b.matches(".fm-x, .gc-x") || /^(Hủy|Hủy sửa|Đóng)$/.test((b.textContent || "").trim())));
  if (!ds.length) return null;
  const chua = t && t !== document.body ? ds.filter((b) => { const v = b.closest(".fm, section, #gvChat, .card"); return v && v.contains(t); }) : [];
  return (chua.length ? chua : ds)[(chua.length ? chua : ds).length - 1];
}
async function phimDongKhung(x) {
  const vung = x.closest(".fm, #gvChat, .card, section") || x.parentElement;
  if (phimCoSua(vung) && !(await dialog("Bỏ phần vừa nhập?", "Khung này có chữ thầy cô vừa nhập mà chưa lưu. Đóng khung thì phần đó mất.", [{ t: "Ở lại", v: 0, cls: "alt", focus: true }, { t: "Bỏ và đóng", v: 1, cls: "danger" }]))) return;
  if (x.isConnected) x.click();
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
  if (document.querySelector(".st-dlg-back, .st-pop") || (typeof TB !== "undefined" && TB.mo())) return;
  const t = e.target;
  if ($("#dlgBack").classList.contains("on")) {
    if (!(phimMotDong(t) && $("#dlgBack").contains(t)) && t !== document.body && t !== $("#dlg")) return;
    const b = $("#dlgBtns").lastElementChild; if (b && !b.disabled) { e.preventDefault(); b.click(); } return;
  }
  if (!phimMotDong(t) || t.form || $("#app").hidden) return;
  let v = t.parentElement; while (v && !v.querySelector(".fm-chan") && !v.matches(".fm")) v = v.parentElement;
  if (!v || !v.closest(".fm")) return;
  const chinh = [...v.querySelectorAll(".fm-chan button.btn")].filter((b) => !phimAn(b) && !/\b(alt|danger|ghost)\b/.test(b.className));
  if (chinh.length === 1) { e.preventDefault(); chinh[0].click(); }
});

/* (đợt B) học kỳ hiện tại, dùng chung sổ điểm + soạn đề */
function hkHienTai(d) { d = d || new Date(); const m = d.getMonth() + 1; return m >= 2 && m <= 7 ? 2 : 1; }
