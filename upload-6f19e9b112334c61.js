/* Module thi: làm bài, mã phòng, giám sát chuyển tab, hết giờ tự nộp, hỏi giáo viên khi đang thi.
   Tách từ thi.html (đợt B, 21/12/2026). */
import { createClient } from "../../core/hctp.js?v=20261224p";
const sb = createClient("https://qoigfrlxvkekimkkzydk.supabase.co", "sb_publishable_7pQgfP01rwPhTF5JJsmgcw_4pFDj5Z0");
window.HCTP = Object.assign(window.HCTP || {}, { sb, trang: "thi", nguoi: null });
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const HT = window.HT;
const MON = { tin_hoc: "Tin học", toan: "Toán" };
const LOAI = { tn: "Trắc nghiệm nhiều lựa chọn", ds: "Trắc nghiệm đúng sai", tln: "Trắc nghiệm trả lời ngắn", tl: "Tự luận" };
const HUONG = { tn: "Mỗi câu chọn một phương án đúng.", ds: "Mỗi câu có các ý a, b, c, d. Em chọn Đúng hoặc Sai cho từng ý.", tln: "Em gõ đáp án vào ô trả lời (số hoặc từ ngắn).", tl: "Em viết bài làm vào ô. Có thể chụp ảnh bài làm trên giấy rồi gửi kèm." };
const LA = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"], L4 = ["A", "B", "C", "D"], ab = "abcd";
let user = null, profile = null, exams = [], run = null;
/* ---------- Giờ máy chủ: không phụ thuộc đồng hồ máy học sinh ---------- */
let lech = 0, lechLuc = 0;
const bayGio = () => Date.now() + lech;
async function dongBoGio() {
  try { const t0 = Date.now(); const { data, error } = await sb.rpc("gio_may_chu"); const t1 = Date.now();
    if (!error && data) { lech = new Date(data).getTime() - (t0 + t1) / 2; lechLuc = t1; } } catch {}
}
dongBoGio();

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
$("#saveMsg").dataset.giu = "1"; // dòng trạng thái lưu bài trong phòng thi
function viErr(e) {
  const m = (e && e.message) || String(e);
  if (/Invalid login credentials/i.test(m)) return "Email hoặc mật khẩu chưa đúng.";
  if (/Email not confirmed/i.test(m)) return "Email chưa được xác nhận. Em mở hộp thư để bấm link xác nhận nhé.";
  if (/already registered|already exists/i.test(m)) return "Email này đã có tài khoản. Em hãy đăng nhập.";
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "Không kết nối được máy chủ. Em kiểm tra mạng rồi thử lại.";
  if (/exceeded the maximum allowed size|Payload too large/i.test(m)) return "Ảnh quá lớn.";
  return m;
}
const fmt = (t) => t ? new Date(t).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "";
const num = (x) => (x == null || x === "" ? "" : Number(x).toLocaleString("vi-VN", { maximumFractionDigits: 2 }));
function show(v) { ["vAuth", "vList", "vRoom", "vResult"].forEach((id) => ($("#" + id).hidden = id !== v)); document.body.classList.toggle("o-phong", v === "vRoom"); window.scrollTo(0, 0); baoOnline(v); }
/* báo cho trang quản trị biết em đang làm gì (online.js, kênh Realtime presence, không lưu CSDL) */
function baoOnline(v) { try { const o = window.hctpOnline; if (!o) return;
  o.bao(v === "vRoom" && run ? "Đang làm: " + (run.de?.tieu_de || $("#roomTitle").textContent || "bài thi") : v === "vResult" ? "Xem kết quả: " + (lastRes?.tieu_de || "bài thi") : v === "vList" ? "Đang xem danh sách đề" : "Đang ở trang đăng nhập"); } catch (e) {} }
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
function rt(tag, cls, s) { const e = el(tag, cls); HT.vao(e, s); return e; }
function tenPhan(p, i) { const t = (p?.ten || "").trim(), so = "PHẦN " + (LA[i] || i + 1); return !t ? so + ". " + LOAI[p?.loai || "tn"] : /^phần\s/i.test(t) ? t : so + ". " + t; }
const loaiCua = (ct, q) => (ct[(q.phan || 1) - 1] || ct[0] || {}).loai || "tn";

/* ---------- Hộp thoại ---------- */
// Esc (đợt G 22/12): đóng hộp thoại bằng nút an toàn (Để sau, Thôi, Làm tiếp, Ở lại). Không bao giờ nộp bài hay đăng xuất bằng phím.
document.addEventListener("keydown", (e) => { if (e.key !== "Escape" || e.defaultPrevented || !$("#dlgBack").classList.contains("on")) return; const b = $("#dlgBtns")._esc; if (b) { e.preventDefault(); b.click(); } });
function dialog(title, body, btns, warn) {
  return new Promise((res) => {
    $("#dlgTitle").textContent = title; const b = $("#dlgBody"); b.innerHTML = "";
    if (typeof body === "string") b.appendChild(el("p", "", body)); else b.appendChild(body);
    $("#dlg").classList.toggle("warn", !!warn);
    const box = $("#dlgBtns"); box.innerHTML = "";
    box._esc = null; const fx = btns.findIndex((x) => x.focus);
    btns.forEach((x, i) => { const bt = el("button", "btn" + (x.cls ? " " + x.cls : ""), x.t); bt.type = "button"; if (!box._esc && (x.v === 0 || btns.length === 1)) box._esc = bt;
      bt.addEventListener("click", () => { $("#dlgBack").classList.remove("on"); res(x.v); }); box.appendChild(bt); if (fx >= 0 ? i === fx : i === btns.length - 1 && !x.noFocus) setTimeout(() => bt.focus(), 30); });
    $("#dlgBack").classList.add("on");
  });
}

/* ---------- Đăng nhập ---------- */
// "Email hoặc tên đăng nhập": không có "@" thì là tài khoản học sinh do thầy cô tạo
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
function emailDN(v) { v = String(v || "").trim(); if (!v) return v; return (function (e) { e = String(e || "").trim(); if (/^[\d\s.\-]+$/.test(e) && /\d/.test(e)) e = e.replace(/\D/g, ""); return e.includes("@") ? e : e.toLowerCase() + "@hs.hoccungthayphong.local"; })(v); }
{ const i = $("#inEmail"); if (i) { i.type = "text"; i.autocomplete = "username"; i.setAttribute("autocapitalize", "none"); i.setAttribute("spellcheck", "false"); i.placeholder = "Mã định danh, tên hoặc email"; const l = $('label[for="inEmail"]'); if (l) l.textContent = "Mã định danh hoặc tên đăng nhập";
  if (!document.getElementById("inEmailGoiY")) { const g = el("span", "hint", "Học sinh trong trường gõ mã định danh. Khách vãn lai (ngoài trường) gõ tên đăng nhập thầy cô cấp, ví dụ annv."); g.id = "inEmailGoiY"; g.style.display = "block"; g.style.marginTop = "4px"; i.setAttribute("aria-describedby", "inEmailGoiY"); (i.closest(".field") || i.parentNode).appendChild(g); } } }
$$("[data-t]").forEach((b) => b.addEventListener("click", () => {
  $$("[data-t]").forEach((o) => o.setAttribute("aria-pressed", o === b ? "true" : "false"));
  $("#fIn").hidden = b.dataset.t !== "in"; $("#fUp").hidden = b.dataset.t !== "up"; msg($("#authMsg"), "");
}));
$("#fIn").addEventListener("submit", async (ev) => {
  ev.preventDefault(); const f = new FormData(ev.target); msg($("#authMsg"), "Đang đăng nhập...", true);
  const { error } = await dangNhapMa(sb, f.get("email"), f.get("password"));
  if (error) msg($("#authMsg"), viErr(error)); else ev.target.reset();
});
$("#fUp").addEventListener("submit", async (ev) => {
  ev.preventDefault(); const f = new FormData(ev.target); msg($("#authMsg"), "Đang tạo tài khoản...", true);
  const { data, error } = await sb.auth.signUp({ email: f.get("email").trim(), password: f.get("password"),
    options: { data: { ho_ten: f.get("ho_ten").trim(), lop: (f.get("lop") || "").trim() }, emailRedirectTo: location.href.split("#")[0] } });
  if (error) return msg($("#authMsg"), viErr(error));
  ev.target.reset();
  if (!data.session) msg($("#authMsg"), "Đã tạo tài khoản. Em mở email và bấm link xác nhận, rồi quay lại đăng nhập nhé.", true);
});
$("#outBtn").addEventListener("click", async () => {
  if (run && !(await dialog("Đăng xuất?", "Em đang làm bài. Bài đã làm được lưu, nhưng đồng hồ vẫn chạy.", [{ t: "Ở lại", v: 0, cls: "alt", focus: true }, { t: "Đăng xuất", v: 1 }]))) return;
  stopRun(); await sb.auth.signOut({ scope: "local" });
});

async function refreshUser(session) {
  user = session?.user || null; profile = null;
  if (user) { const { data } = await sb.from("profiles").select("ho_ten, lop, vai_tro").eq("id", user.id).maybeSingle(); profile = data; }
  window.HCTP = Object.assign(window.HCTP || {}, { sb, trang: "thi", nguoi: user ? { id: user.id, email: user.email || "", ho_ten: profile?.ho_ten || "", lop: profile?.lop || null, vai_tro: profile?.vai_tro || "hoc_sinh" } : null });
  try { dispatchEvent(new CustomEvent("hctp:nguoi", { detail: window.HCTP.nguoi })); } catch (e) {}
  if (user && window.hctpDoiMK) window.hctpDoiMK(sb, user);
  $("#who").textContent = user ? (profile?.ho_ten || user.email) + (profile?.lop ? " · " + profile.lop : "") : "";
  $("#outBtn").hidden = !user; $("#adminLink").hidden = profile?.vai_tro !== "giao_vien";
  if (!user) { stopRun(); show("vAuth"); return; }
  if (!run) loadList();
}
sb.auth.onAuthStateChange((_e, s) => setTimeout(() => refreshUser(s), 0));

/* ---------- Danh sách đề ---------- */
const qsu = new URLSearchParams(location.search);
let monF = qsu.has("mon") ? qsu.get("mon") : qsu.has("de") ? "" : "tin_hoc", lopF = "all";
/* ĐỢT I-LT: danh sách ở đây chỉ có đề thi; đề luyện tập nằm ở mục Luyện tập trang chủ (thi.html?loai=luyen-tap vẫn xem được) */
const loaiF = /^luyen[-_]?tap$/i.test(qsu.get("loai") || "") ? "luyen_tap" : "thi";
if (loaiF === "luyen_tap") { try { const h = document.querySelector("#vList h1"); if (h) h.textContent = "Đề luyện tập"; const p = document.getElementById("ltDan"); if (p) p.innerHTML = '<a href="./#luyen-tap">← Về mục Luyện tập trang chủ</a> · <a href="thi.html">📝 Xem đề thi</a>'; } catch {} }
function setChips(sel, attr, val) { $$(sel + " .chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset[attr] === val ? "true" : "false")); }
setChips("#monChips", "mon", monF);
$("#monChips").addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c) return; monF = c.dataset.mon; setChips("#monChips", "mon", monF); loadList(); });
async function taiMonThi() {
  const { data, error } = await sb.from("mon_hoc").select("ma,ten,thu_tu").order("thu_tu").order("ten");
  if (error || !data?.length) return;
  Object.keys(MON).forEach((k) => delete MON[k]); data.forEach((m) => (MON[m.ma] = m.ten));
  const box = $("#monChips"); box.innerHTML = "";
  [...data.map((m) => [m.ma, m.ten]), ["", "Tất cả"]].forEach(([k, t]) => { const b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.dataset.mon = k; b.textContent = t; box.appendChild(b); });
  if (monF && !MON[monF]) { monF = ""; if (!run) loadList(); }
  setChips("#monChips", "mon", monF);
}
taiMonThi().catch(() => {});
/* Đợt J: ô tìm đề (không cần gõ dấu) */
function boDauJ(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
if ($("#deTim")) $("#deTim").addEventListener("input", () => renderList());
$$("#lopChips .chip").forEach((c) => c.addEventListener("click", () => { lopF = c.dataset.lop; setChips("#lopChips", "lop", lopF); renderList(); }));
/* Đợt L: vào phòng thi bằng mã thầy cô cho */
if ($("#maPhongF")) $("#maPhongF").addEventListener("submit", async (e) => {
  e.preventDefault(); const inp = $("#maPhongIn"), ma = inp.value.trim();
  if (ma.length < 3) { inp.focus(); return msg($("#listMsg"), "Mã phòng có ít nhất 3 ký tự.", "tin"); }
  msg($("#listMsg"), "Đang tìm phòng thi...", true);
  const { data, error } = await sb.rpc("tim_phong", { p_ma: ma });
  if (error) return msg($("#listMsg"), /tim_phong|does not exist|schema cache/i.test(error.message || "") ? "Máy chủ chưa có chức năng vào phòng bằng mã. Em chọn đề trong danh sách rồi nhập mã." : viErr(error));
  const ds = Array.isArray(data) ? data : [];
  if (!ds.length) return msg($("#listMsg"), "Không có phòng thi nào đang mở với mã này. Em kiểm tra lại mã thầy cô cho nhé.", "tin");
  ds.forEach((d) => { try { sessionStorage.setItem("hctp-ma-" + d.id, ma); } catch {} });
  let x = exams.find((z) => z.id === ds[0].id);
  if (!x && monF) { monF = ""; setChips("#monChips", "mon", ""); await loadList(); x = exams.find((z) => z.id === ds[0].id); }
  if (!x) return msg($("#listMsg"), "“" + ds[0].tieu_de + "”: đề chưa có câu hỏi hoặc chưa mở cho em.", "tin");
  inp.value = ""; msg($("#listMsg"), "");
  const st = stateOf(x);
  if (st.k === "open") confirmStart(x);
  else if (st.k === "wait") { choDe = x.id; msg($("#listMsg"), "“" + x.tieu_de + "”: chưa mở. Trang sẽ tự mở khi tới giờ, em không cần tải lại.", "tin"); }
  else if (st.k === "closed") msg($("#listMsg"), "“" + x.tieu_de + "”: đã đóng.", "tin");
  else startExam(x);
});

async function loadList(lang) {
  if (!lang) { show("vList"); msg($("#listMsg"), "Đang tải đề...", true); }
  if (!lechLuc || Date.now() - lechLuc > 300000) await dongBoGio();
  const { data, error } = await sb.rpc("danh_sach_de", { p_mon: monF || null });
  if (run || !user) return;
  if (error) { if (lang) return; exams = []; renderList(); return msg($("#listMsg"), viErr(error)); }
  if (!lang || /Đang tải|Không kết nối/.test($("#listMsg").dataset.tb || "")) msg($("#listMsg"), "");
  lanTai = Date.now(); exams = data || []; renderList(); taiXH();
  if (choDe) { const c = exams.find((e) => e.id === choDe); if (c && stateOf(c).k === "wait") msg($("#listMsg"), "“" + c.tieu_de + "”: chưa mở. Trang sẽ tự mở khi tới giờ, em không cần tải lại.", "tin"); }
  const want = +qsu.get("de");
  if (want && !loadList.done) { loadList.done = true; const x = exams.find((e) => e.id === want);
    if (!x) return msg($("#listMsg"), "Không tìm thấy đề trong mục này, hoặc đề chưa có câu hỏi.");
    const st = stateOf(x); if (st.k === "open") confirmStart(x); else if (st.k !== "wait" && st.k !== "closed") startExam(x);
    else { msg($("#listMsg"), "“" + x.tieu_de + "”: " + st.t.toLowerCase() + (st.k === "wait" ? ". Trang sẽ tự mở khi tới giờ, em không cần tải lại." : "."), "tin"); if (st.k === "wait") choDe = x.id; } }
}
/* ---------- Bảng xếp hạng: mở khi đề đóng (hoặc thầy cho xem sớm) ---------- */
let xhMo = new Set();
async function taiXH() {
  let data = null; try { ({ data } = await sb.rpc("xep_hang_mo")); } catch {}
  if (!data || run || !user) return;
  const moi = new Set(data.map(Number)), doi = moi.size !== xhMo.size || [...moi].some((id) => !xhMo.has(id));
  xhMo = moi; if (doi && dangXemDS()) renderList();
  if (!dangXemDS() || XH.mo_() || TB.mo()) return;
  const k = (id) => "xh-da-xem-" + user.id + "-" + id;
  const x = exams.find((e) => xhMo.has(e.id) && !(() => { try { return localStorage.getItem(k(e.id)); } catch { return "1"; } })());
  if (x) { try { localStorage.setItem(k(x.id), "1"); } catch {} moXH(x); }
}
async function moXH(x) {
  const { data, error } = await sb.rpc("xep_hang", { p_de: x.id });
  if (error) return TB.hien(viErr(error), "loi", null);
  if (!data?.length) return TB.hien("Chưa có bài nộp nào để xếp hạng.", "tin", null);
  XH.mo({ tieuDe: x.tieu_de, rows: data });
}
/* ---------- Tự cập nhật danh sách: tới giờ là mở, không cần tải lại trang ---------- */
let lanTai = 0, choDe = 0, dangHoi = false;
const dangXemDS = () => user && !run && !$("#vList").hidden;
function demNguoc(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  const p2 = (n) => String(n).padStart(2, "0");
  return h ? h + ":" + p2(m) + ":" + p2(ss) : p2(m) + ":" + p2(ss);
}
function nhipDS() {
  if (!dangXemDS()) return;
  const now = bayGio(); let doi = false, ganMo = false;
  exams.forEach((x) => {
    const st = stateOf(x), cu = nhipDS.trangThai.get(x.id); nhipDS.trangThai.set(x.id, st.k);
    if (cu && cu !== st.k) doi = true;
    if (cu === "wait" && st.k === "open" && x.can_ma && !x.ma_phong) lanTai = 0; /* Đợt Q: tới giờ mở thì tải lại ngay để lấy mã phòng */
    if (st.k === "wait") { const con = new Date(x.mo_tu).getTime() - now; if (con < 600000) ganMo = true;
      const b = document.querySelector('[data-cho="' + x.id + '"]'); if (b) b.textContent = con < 86400000 ? "Mở sau " + demNguoc(con) : "Chưa mở"; }
  });
  if (doi) { renderList();
    if (choDe && !dangHoi) { const x = exams.find((e) => e.id === choDe); if (x && stateOf(x).k === "open") { choDe = 0; msg($("#listMsg"), ""); confirmStart(x); } } }
  const coCho = exams.some((x) => stateOf(x).k === "wait");
  const chuKy = ganMo ? 10000 : coCho ? 20000 : 60000;
  if (!document.hidden && Date.now() - lanTai > chuKy && !nhipDS.dangTai) { nhipDS.dangTai = true; loadList(true).finally(() => { nhipDS.dangTai = false; }); }
}
nhipDS.trangThai = new Map();
setInterval(nhipDS, 1000);
const taiNgay = () => { if (dangXemDS()) { lanTai = 0; dongBoGio().then(nhipDS); } };
document.addEventListener("visibilitychange", () => { if (!document.hidden) taiNgay(); });
window.addEventListener("online", taiNgay);
const laLT = (x) => x.che_do === "luyen_tap";
function stateOf(x) {
  const now = bayGio();
  if (x.bai?.nop_luc) return { k: "done", t: "Đã nộp" + (x.bai.cho_cham ? " · chờ thầy chấm tự luận" : x.xem_diem === false || x.bai.diem == null ? "" : " · " + num(x.bai.diem) + "/" + num(x.thang_diem) + " điểm") + (laLT(x) && x.so_lan > 1 ? " · " + x.so_lan + " lần" : ""), c: "g" };
  if (x.bai && !x.bai.nop_luc && new Date(x.bai.han_nop).getTime() + 60000 > now) return { k: "doing", t: "Đang làm dở", c: "o" };
  if (x.bai) return { k: "late", t: "Hết giờ, chưa nộp", c: "r" };
  if (x.mo_tu && new Date(x.mo_tu).getTime() > now) return { k: "wait", t: "Chưa mở", c: "o" };
  if (x.dong_luc && new Date(x.dong_luc).getTime() <= now) return { k: "closed", t: "Đã đóng", c: "r" };
  return { k: "open", t: "Đang mở", c: "" };
}
function renderList() {
  const g = $("#examGrid"); g.innerHTML = "";
  const tq = boDauJ(($("#deTim") || {}).value || "").trim();
  const list = exams.filter((x) => (lopF === "all" || x.khoi === lopF || x.khoi === "chung") && laLT(x) === (loaiF === "luyen_tap")
    && (!tq || boDauJ([x.tieu_de, MON[x.mon] || x.mon, x.khoi === "chung" ? "moi lop" : "lop " + x.khoi].join(" ")).includes(tq)));
  if (!list.length) { g.appendChild(el("div", "empty", tq ? "Không có đề nào khớp “" + $("#deTim").value.trim() + "”." : loaiF === "luyen_tap" ? "Chưa có đề luyện tập nào ở mục này." : "Chưa có đề thi nào ở mục này.")); g.firstChild.style.gridColumn = "1/-1"; return; }
  list.forEach((x) => {
    const st = stateOf(x), c = el("article", "card exam" + (!x.bai && (st.k === "open" || st.k === "wait") ? " chua-lam" : ""));
    const p = el("div", "pills"); p.append(el("span", "pill", MON[x.mon] || x.mon), el("span", "pill", x.khoi === "chung" ? "Mọi lớp" : "Lớp " + x.khoi));
    if (laLT(x)) p.appendChild(el("span", "pill o", "Luyện tập"));
    if (x.can_ma) p.appendChild(el("span", "pill", "Cần mã phòng"));
    p.appendChild(el("span", "pill " + st.c, st.t));
    if (!x.cong_khai) p.appendChild(el("span", "pill r", "Đang ẩn"));
    const m = el("div", "meta");
    m.appendChild(el("span", "", x.so_cau + " câu · " + x.thoi_gian_phut + " phút · thang điểm " + num(x.thang_diem)));
    if (laLT(x)) m.appendChild(el("span", "", "Làm được " + (x.so_lan_toi_da ? "tối đa " + x.so_lan_toi_da + " lần" : "nhiều lần") + ", xem đáp án ngay sau khi nộp"));
    else if (x.so_lan_toi_da > 1) m.appendChild(el("span", "", "Được thi tối đa " + x.so_lan_toi_da + " lần" + (x.so_lan ? " · em đã làm " + x.so_lan + " lần" : "")));
    if (x.mo_tu) m.appendChild(el("span", "", "Mở từ " + fmt(x.mo_tu)));
    if (x.dong_luc) m.appendChild(el("span", "", "Đóng lúc " + fmt(x.dong_luc)));
    c.append(p, el("h3", "", x.tieu_de));
    /* Đợt Q 24/12 (thầy Phong): mã phòng tự hiện trong giờ mở đề, hết giờ tự ẩn; bấm vào là điền sẵn ô vào phòng */
    /* 24/12 (thầy Phong "mã của đề luyện chưa hiển thị lên cho hs"): đề luyện tập làm được nhiều lần, nên làm xong rồi vẫn hiện mã trong giờ mở */
    if (x.can_ma && x.ma_phong && (st.k === "open" || (laLT(x) && (st.k === "done" || st.k === "late")))) {
      const mp = el("button", "ma-the"); mp.type = "button"; mp.title = "Bấm để điền mã vào ô Vào phòng thi bằng mã";
      mp.append(el("span", "ma-nhan", "🔑 Mã phòng"), el("b", "ma-so", x.ma_phong), el("span", "ma-goi", "Bấm để điền"));
      mp.addEventListener("click", () => { const i = $("#maPhongIn"); if (!i) return; i.value = x.ma_phong; try { sessionStorage.setItem("hctp-ma-" + x.id, x.ma_phong); } catch {}
        i.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => i.focus({ preventScroll: true }), 300); msg($("#listMsg"), "Đã điền mã phòng. Em bấm “Vào phòng” để vào thi.", "tin"); });
      c.appendChild(mp);
    }
    if (x.mo_ta) c.appendChild(el("p", "", x.mo_ta));
    c.appendChild(m);
    const xong = st.k === "done" || st.k === "late";
    const b = el("button", "btn" + (xong ? " alt" : ""), xong ? "Xem kết quả" : st.k === "doing" ? "Làm tiếp" : "Bắt đầu làm bài");
    b.type = "button"; b.disabled = st.k === "wait" || st.k === "closed";
    if (st.k === "wait") { b.dataset.cho = x.id; const con = new Date(x.mo_tu).getTime() - bayGio(); if (con < 86400000) b.textContent = "Mở sau " + demNguoc(con); else b.textContent = "Chưa mở"; }
    else if (st.k === "closed") b.textContent = "Đã đóng";
    nhipDS.trangThai.set(x.id, st.k);
    b.addEventListener("click", () => (st.k === "open" ? confirmStart(x) : startExam(x)));
    c.appendChild(b);
    const conLan = !laLT(x) && x.so_lan_toi_da > 1 && st.k === "done" && (x.bai?.lan || x.so_lan || 1) < x.so_lan_toi_da && !(x.dong_luc && new Date(x.dong_luc).getTime() <= bayGio());
    if (conLan) { const b2 = el("button", "btn orange", "Thi lần " + ((x.bai?.lan || 1) + 1)); b2.type = "button"; b2.addEventListener("click", () => confirmStart(x, true)); c.appendChild(b2); }
    if (xhMo.has(x.id)) { const b3 = el("button", "btn orange", "🏆 Bảng xếp hạng"); b3.type = "button"; b3.addEventListener("click", () => moXH(x)); c.appendChild(b3); }
    g.appendChild(c);
  });
}

async function confirmStart(x, lamLai) {
  const body = el("div");
  body.appendChild(el("p", "", "Em đọc kỹ trước khi bắt đầu:"));
  const ul = el("ul");
  ul.appendChild(el("li", "", x.so_cau + " câu, làm trong " + x.thoi_gian_phut + " phút. Hết giờ, bài tự nộp."));
  if (laLT(x)) { ul.appendChild(el("li", "", "Đây là đề luyện tập: em làm được " + (x.so_lan_toi_da ? "tối đa " + x.so_lan_toi_da + " lần" : "nhiều lần") + " và xem đáp án ngay sau khi nộp."));
    ul.appendChild(el("li", "", "Bài luyện tập không theo dõi việc rời trang.")); }
  else {
    ul.appendChild(el("li", "", x.so_lan_toi_da > 1 ? "Em được thi tối đa " + x.so_lan_toi_da + " lần" + (lamLai ? ", đây là lần " + ((x.bai?.lan || 1) + 1) + "." : ".") : "Em chỉ được làm một lần."));
    ul.appendChild(el("li", "", "Không rời trang hoặc mở tab khác để tra cứu. Mỗi lần rời trang sẽ bị ghi lại và thầy xem được."));
    if (x.so_lan_roi_toi_da != null) ul.appendChild(el("li", "", x.so_lan_roi_toi_da === 0 ? "Rời trang một lần là bài tự nộp." : "Rời trang quá " + x.so_lan_roi_toi_da + " lần thì bài tự nộp."));
    ul.appendChild(el("li", "", "Bài sẽ mở ở chế độ toàn màn hình."));
  }
  if (x.can_ma) ul.appendChild(el("li", "", "Đề cần mã phòng thi do thầy đọc trên lớp."));
  if (x.bat_camera && !laLT(x)) ul.appendChild(el("li", "", "Đề này bắt buộc bật camera mới vào được. Camera chỉ dùng ngay trên máy em để nhận biết khi em quay đầu, chồm tới hay có người khác; không ghi hình, không gửi hình đi đâu. Thầy cô chỉ thấy giờ các lần vi phạm."));
  body.appendChild(ul);
  if (dangHoi) return; dangHoi = true;
  const ok = await dialog(x.tieu_de, body, [{ t: "Để sau", v: 0, cls: "alt" }, { t: lamLai ? "Làm lại" : "Bắt đầu", v: 1, cls: "orange" }]);
  dangHoi = false;
  if (ok) startExam(x, lamLai);
}
async function hoiMaPhong(x, sai) {
  const box = el("div"); box.appendChild(el("p", "", sai ? "Mã phòng chưa đúng. Em kiểm tra lại mã thầy đọc nhé." : "Em nhập mã phòng thi thầy cho để mở đề."));
  const inp = el("input", "inp"); inp.autocomplete = "off"; inp.maxLength = 40; inp.setAttribute("aria-label", "Mã phòng thi"); inp.style.marginTop = "10px"; inp.style.fontSize = "1.3rem"; inp.style.letterSpacing = ".15em"; box.appendChild(inp);
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $$("#dlgBtns button").pop().click(); } });
  setTimeout(() => inp.focus(), 60);
  const ok = await dialog("Mã phòng thi", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Vào thi", v: 1, cls: "orange", noFocus: true }], sai);
  return ok && inp.value.trim() ? inp.value.trim() : null;
}

/* ---------- Làm bài ---------- */
const LS = (id) => "hctp-thi-" + id;
async function startExam(x, lamLai, lamMoi) {
  const lt = laLT(x);
  if (!lamMoi && !lt && document.documentElement.requestFullscreen && !document.fullscreenElement) { try { await document.documentElement.requestFullscreen(); } catch {} }
  const canCam = !!x.bat_camera && !lt;
  if (canCam && !lamMoi && !(await moCamera())) { exitFs(); return; }
  if (!lamMoi) msg($("#listMsg"), "Đang mở đề...", true);
  let ma = null; try { ma = sessionStorage.getItem("hctp-ma-" + x.id); } catch {}
  let data = null, error = null, sai = false;
  for (;;) {
    for (let k = 0; k < 4; k++) {
      ({ data, error } = await sb.rpc("bat_dau_thi", { p_de: x.id, p_ma: ma, p_lam_lai: !!lamLai }));
      if (!(error && /chưa mở/i.test(error.message || "")) || k === 3) break;
      msg($("#listMsg"), "Sắp tới giờ mở đề, em chờ vài giây...", true); await new Promise((r) => setTimeout(r, 2500));
    }
    if (!(error && /CAN_MA_PHONG/.test(error.message || ""))) break;
    if (lamMoi) break;
    const daCo = !!ma; ma = await hoiMaPhong(x, sai || daCo); sai = true;
    if (!ma) { exitFs(); return msg($("#listMsg"), "Em cần mã phòng thi để vào đề này.", "tin"); }
  }
  if (error) { exitFs(); if (canCam) camTat(); return msg($("#listMsg"), viErr(error)); }
  if (ma) try { sessionStorage.setItem("hctp-ma-" + x.id, ma); } catch {}
  msg($("#listMsg"), "");
  if (data.da_nop) { exitFs(); if (canCam) camTat(); return showResult(data); }
  let saved = data.tra_loi || {};
  try { const l = JSON.parse(localStorage.getItem(LS(data.bai_lam_id)) || "{}"); saved = Object.assign({}, saved, l); } catch {}
  const ct = Array.isArray(data.cau_truc) && data.cau_truc.length ? data.cau_truc : [{ loai: "tn", diem: x.thang_diem }];
  let cau = (data.cau_hoi || []).slice();
  const ord = data.thu_tu?.cau; if (Array.isArray(ord) && ord.length) { const pos = new Map(ord.map((id, i) => [String(id), i])); cau.sort((a, b) => (a.phan || 1) - (b.phan || 1) || (pos.get(String(a.id)) ?? 1e9) - (pos.get(String(b.id)) ?? 1e9)); }
  cau.forEach((q) => { q.loai = loaiCua(ct, q); q.pa = (data.thu_tu?.pa?.[String(q.id)] || L4.filter((L) => !HT.rong(q[L])).join("")).split(""); });
  run = { id: data.bai_lam_id, de: x, lt: data.che_do === "luyen_tap" || lt, han: new Date(data.han_nop).getTime(), off: new Date(data.gio_may_chu).getTime() - Date.now(),
          ct, cau, tl: saved, flag: loadFlags(data.bai_lam_id), timer: null, saveT: null, away: false, busy: false, max: x.so_lan_roi_toi_da, ma_de: data.ma_de };
  run.chiTL = !!data.chi_tu_luan; run.tlRoiKT = data.tl_roi_tab_khong_tinh !== false || !!data.han_tn; run.tlTuDo = run.chiTL && run.tlRoiKT;
  /* đợt L: đề 2 phần, giờ trắc nghiệm và tự luận riêng; phần tự luận chỉ mở sau khi nộp (hoặc hết giờ) phần trắc nghiệm */
  run.hanTN = data.han_tn ? new Date(data.han_tn).getTime() : 0; run.phutTN = Number(data.phut_tn) || 0; run.phutTL = Number(data.phut_tl) || 0;
  run.haiPhan = !!data.hai_phan && !run.chiTL && run.hanTN > 0; run.coHaiPhan = !!data.hai_phan;
  run.tnNop = data.tn_nop_luc || null; run.nopTN = !run.chiTL && data.nop_tn_truoc === true && run.cau.some((q) => q.loai === "tl") && run.cau.some((q) => q.loai !== "tl");
  run.mon = data.mon || x.mon || ""; run.phut = Number(data.thoi_gian_phut || x.thoi_gian_phut) || 0;
  run.nopDuoc = !run.chiTL && Number(data.nop_sau_phut) > 0 && data.bat_dau ? Math.min(new Date(data.bat_dau).getTime() + Number(data.nop_sau_phut) * 60000, run.han) : 0;
  run.nhanNop = $("#submitBtn").textContent || "Nộp bài"; run.nopMo = !run.nopDuoc;
  const daCo = run.chiTL ? 0 : run.cau.filter((q) => daLam(q, saved[String(q.id)])).length;
  try { (window.HCTP = window.HCTP || {}).dangLamBai = true; } catch {}
  $("#roomTitle").textContent = data.tieu_de + (data.ma_de ? " · Mã đề " + data.ma_de : "") + ((data.lan || 1) > 1 ? " · Lần " + data.lan : "") + (run.chiTL ? (run.tnNop ? " · Phần tự luận" : " · Làm lại phần tự luận") : "");
  run.tong = Math.max(60000, (run.haiPhan ? run.hanTN : run.han) - (data.bat_dau ? new Date(data.bat_dau).getTime() : Date.now() + run.off)); veChip();
  buildRoom(); nutTN(); bangTin(daCo, Number(data.nop_sau_phut) || 0); show("vRoom"); tick(); run.timer = setInterval(tick, 500); run.nhipT = setInterval(() => { if (run && !run.busy) { sb.rpc("nhip", { p_bai: run.id }).then(() => {}, () => {}); capNhatHan(true); } }, 60000);
  if (run.tlTuDo) { armTuLuan(); exitFs(); } else if (!run.lt) armGuards(); else armNhe(); setNet(false);
  chatMo();
  if (canCam) camTheoDoi();
  ngheSuaDe(x);
  let cho = null; try { cho = JSON.parse(localStorage.getItem(LS(run.id) + "-nop") || "null"); } catch {}
  if (cho && !run.busy) submit(!!cho.auto, "Bài em đã bấm nộp trước khi mất điện hoặc mất mạng nay đã được nộp.");
  else if (Object.keys(saved).length) { run.dirty = true; guiLuu(); }
}
/* thanh thông báo đầu bài: làm tiếp bài dở, chỉ mở phần tự luận, số phút tối thiểu mới được nộp */
function gioPhut(t) { return t ? new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : ""; }
function boTin() { const cu = document.getElementById("roomTin"); if (cu && cu.parentNode) cu.parentNode.removeChild(cu); }
function bangTin(daCo, sauPhut) {
  const L = $("#qList"); boTin(); const dong = [];
  if (run.chiTL) dong.push((run.tnNop ? "Em đã nộp phần trắc nghiệm lúc " + new Date(run.tnNop).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) + ". Phần đó đã khóa. Em làm tiếp phần tự luận và bấm Nộp bài trước khi hết giờ."
      : "Thầy mở lại riêng phần tự luận. Trắc nghiệm, đúng sai và trả lời ngắn giữ nguyên bài em đã nộp, không sửa được nữa.")
    + (run.tlTuDo ? " Em được rời trang để chụp ảnh bài hay chép bài từ phần mềm khác; rời trang không tính lỗi, thầy chỉ xem số lần." : ""));
  else if (daCo) dong.push("Em đang làm tiếp bài dở: " + daCo + " câu đã làm vẫn giữ nguyên, đồng hồ tính tiếp từ lúc em vào.");
  if (run.haiPhan) dong.push("Đề này chia 2 phần. Phần trắc nghiệm" + (run.phutTN ? " " + run.phutTN + " phút" : "") + ", nộp trước " + gioPhut(run.hanTN)
    + "; hết giờ phần này tự nộp. Sau đó em làm phần tự luận" + (run.phutTL ? " " + run.phutTL + " phút" : "") + ", nộp trước " + gioPhut(run.han)
    + ". Lúc làm tự luận em được rời trang để chụp ảnh bài, rời trang không tính lỗi.");
  else if (run.nopTN) dong.push("Đề này có phần tự luận. Làm xong trắc nghiệm, em có thể bấm Nộp phần trắc nghiệm rồi làm tiếp tự luận, hoặc làm hết rồi bấm Nộp bài một lần.");
  if (run.nopDuoc && sauPhut) dong.push("Đề này em được nộp sau " + sauPhut + " phút kể từ lúc bắt đầu; nút Nộp bài mở khi tới giờ. Hết giờ làm bài thì bài tự nộp.");
  if (!dong.length) return; const b = el("div", "room-tin" + (run.chiTL ? " tl" : "")); b.id = "roomTin"; b.setAttribute("role", "status");
  dong.forEach((t) => b.appendChild(el("p", "", t))); L.insertBefore(b, L.firstChild);
  if (run.tlTuDo) L.classList.toggle("noselect", false);
}
function armTuLuan() { giu = "tl"; document.addEventListener("visibilitychange", G.tl); window.addEventListener("beforeunload", G.unload); }
function hinhBox(list) { const w = el("div", "qimgs");
  list.forEach((u, k) => { const b = el("button", "qimg-w"); b.type = "button"; b.setAttribute("aria-label", "Phóng to hình " + (k + 1)); const im = el("img", "qimg"); im.src = u; im.alt = "Hình " + (k + 1); im.loading = "lazy"; b.appendChild(im); b.addEventListener("click", () => phongTo(u)); w.appendChild(b); }); return w; }
/* ĐỢT I */ /* Phóng to hình (thầy Phong 22/12: "hình câu hỏi trên điện thoại nhỏ quá ko thấy"): chụm hai ngón, chạm đúp, nút + −, kéo để xem chỗ khác */
const Z = { s: 1, x: 0, y: 0, p: new Map(), d0: 0, s0: 1, keo: null, cham: 0 };
function zoomDat(s, x, y) { Z.s = Math.min(6, Math.max(1, s || 1)); if (Z.s === 1) { x = 0; y = 0; } Z.x = x || 0; Z.y = y || 0;
  const im = $("#zoomImg"); im.style.transform = "translate(" + Z.x + "px," + Z.y + "px) scale(" + Z.s + ")";
  const t = $("#zoomTyLe"); if (t) t.textContent = Math.round(Z.s * 100) + "%"; $("#zoomBack").classList.toggle("dang-to", Z.s > 1); }
function zoomDung() { const b = $("#zoomBack"); if (b._thanh) return; b._thanh = 1;
  const bar = el("div", "zoom-bar"); bar.addEventListener("click", (e) => e.stopPropagation());
  const nut = (t, lab, f) => { const x = el("button", "", t); x.type = "button"; x.title = lab; x.setAttribute("aria-label", lab); x.addEventListener("click", f); return x; };
  const ty = el("span", "zoom-ty", "100%"); ty.id = "zoomTyLe";
  bar.append(nut("−", "Thu nhỏ", () => zoomDat(Z.s / 1.5, Z.x, Z.y)), ty, nut("+", "Phóng to", () => zoomDat(Z.s * 1.5, Z.x, Z.y)), nut("↺", "Vừa màn hình", () => zoomDat(1)), nut("✕", "Đóng", zoomDong));
  b.append(bar, el("p", "zoom-goi", "Chụm hai ngón hoặc bấm + để phóng to, kéo để xem chỗ khác"));
  const im = $("#zoomImg"); im.draggable = false;
  im.addEventListener("click", (e) => e.stopPropagation());
  im.addEventListener("dblclick", (e) => { e.stopPropagation(); zoomDat(Z.s > 1 ? 1 : 2.5); });
  b.addEventListener("wheel", (e) => { e.preventDefault(); zoomDat(Z.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), Z.x, Z.y); }, { passive: false });
  im.addEventListener("pointerdown", (e) => { try { im.setPointerCapture(e.pointerId); } catch {} Z.p.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (Z.p.size === 2) { const [a, c] = [...Z.p.values()]; Z.d0 = Math.hypot(a.x - c.x, a.y - c.y); Z.s0 = Z.s; Z.keo = null; }
    else { Z.keo = { x: e.clientX - Z.x, y: e.clientY - Z.y }; if (e.pointerType === "touch") { const now = Date.now(); if (now - Z.cham < 300) zoomDat(Z.s > 1 ? 1 : 2.5); Z.cham = now; } } });
  im.addEventListener("pointermove", (e) => { if (!Z.p.has(e.pointerId)) return; Z.p.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (Z.p.size === 2 && Z.d0) { const [a, c] = [...Z.p.values()]; zoomDat(Z.s0 * Math.hypot(a.x - c.x, a.y - c.y) / Z.d0, Z.x, Z.y); }
    else if (Z.keo && Z.s > 1) zoomDat(Z.s, e.clientX - Z.keo.x, e.clientY - Z.keo.y); });
  const tha = (e) => { Z.p.delete(e.pointerId); if (Z.p.size < 2) Z.d0 = 0; if (!Z.p.size) Z.keo = null; else { const [a] = [...Z.p.values()]; Z.keo = { x: a.x - Z.x, y: a.y - Z.y }; } };
  im.addEventListener("pointerup", tha); im.addEventListener("pointercancel", tha); }
function phongTo(u) { zoomDung(); $("#zoomImg").src = u; $("#zoomBack").hidden = false; zoomDat(1); }
function zoomDong() { $("#zoomBack").hidden = true; $("#zoomImg").removeAttribute("src"); zoomDat(1); }
$("#zoomBack").addEventListener("click", zoomDong);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#zoomBack").hidden) zoomDong(); });
/* ---------- Đợt L: camera phòng thi (chỉ đề thi có bật camera). Không lưu, không gửi hình: chỉ ghi giờ vi phạm ---------- */
let CAM = null;
async function napCam() { if (!CAM) CAM = await import("./camera.js?v=20261223l"); return CAM; }
async function moCamera() {
  msg($("#listMsg"), "Đang mở camera...", true);
  let C; try { C = await napCam(); } catch (e) { msg($("#listMsg"), "Chưa tải được phần camera. Em kiểm tra mạng rồi bấm vào thi lại."); return false; }
  for (;;) {
    const r = await C.xinCamera(); if (r.ok) { msg($("#listMsg"), ""); return true; }
    const box = el("div"); box.appendChild(el("p", "", "Đề này bắt buộc bật camera mới được vào phòng thi.")); box.appendChild(el("p", "", C.huongDan(r.ly)));
    const lai = await dialog("Chưa bật được camera", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thử lại", v: 1, cls: "orange" }], true);
    if (!lai) { msg($("#listMsg"), "Em cần bật camera để vào đề này.", "tin"); return false; }
  }
}
function camTat() { try { if (CAM) CAM.tat(); } catch (e) {} }
function camCanhAn() { const b = document.getElementById("camCanh"); if (b && b.parentNode) b.parentNode.removeChild(b); }
function camCanh(t, nut) {
  let b = document.getElementById("camCanh");
  if (!b) { b = el("div", "cam-canh"); b.id = "camCanh"; b.setAttribute("role", "alert"); document.body.appendChild(b); }
  b.innerHTML = ""; b.appendChild(el("span", "", "⚠ " + t));
  if (nut) b.appendChild(nut); else { clearTimeout(b._h); b._h = setTimeout(camCanhAn, 6000); }
}
async function camTheoDoi() {
  const C = await napCam().catch(() => null); if (!C || !run) return;
  const r = run;
  const cb = (loai) => {
    if (run !== r || r.busy) return;
    sb.rpc("ghi_vi_pham", { p_bai: r.id, p_loai: loai }).then(() => {}, () => {});
    if (loai === "tat_camera") {
      const nb = el("button", "btn sm orange", "Bật lại camera"); nb.type = "button";
      nb.addEventListener("click", async () => { const k = await C.xinCamera(); if (k.ok && run === r) { camCanhAn(); C.batDau(cb); } else camCanh(C.huongDan(k.ly)); });
      camCanh("Camera đã tắt. Lần này đã được ghi lại, em bật lại camera ngay.", nb);
    } else camCanh(C.TEN[loai] + ". Lần này đã được ghi lại để thầy cô xem.");
  };
  const chay = await C.batDau(cb);
  if (chay === false && run === r) cb("tat_camera"); /* chưa có camera (thầy cô vừa bật camera lúc em đang làm): nhắc bật */
}
/* ---------- Đợt L: thầy cô sửa đề lúc em đang làm thì máy em cập nhật ngay, không cần tải lại trang ---------- */
let kenhDe = null, henSua = 0, henGio = 0;
/* đợt V: thầy cô cộng giờ thì máy em đọc lại hạn nộp của chính bài mình (không tin số gửi qua kênh), đồng hồ đổi ngay.
   Đề chia 2 phần: số phút cộng vào phần trắc nghiệm, phần tự luận lùi theo. Mỗi phút cũng tự đọc lại một lần. */
async function capNhatHan(bao) {
  const r = run; if (!r || !r.id || r.lt) return;
  try { const { data, error } = await sb.from("bai_lam").select("han_nop, han_tn, nop_luc").eq("id", r.id).maybeSingle();
    if (error || !data || run !== r || data.nop_luc) return;
    const h = new Date(data.han_nop).getTime(), ht = data.han_tn ? new Date(data.han_tn).getTime() : 0; let tang = 0;
    if (r.haiPhan && ht && ht !== r.hanTN) { tang = ht - r.hanTN; r.hanTN = ht; }
    if (isFinite(h) && h !== r.han) { if (!r.haiPhan) tang = h - r.han; r.han = h; if (r.nopDuoc) r.nopDuoc = Math.min(r.nopDuoc, h); }
    if (tang > 0) { r.tong = (r.tong || 0) + tang; tick();
      if (bao) TB.hien("Thầy cô đã cộng thêm " + Math.max(1, Math.round(tang / 60000)) + " phút" + (r.haiPhan ? " cho phần trắc nghiệm" : "") + ". Đồng hồ đã cập nhật.", "tin"); }
  } catch (e) {} }
function ngheSuaDe(x) {
  boNgheSuaDe();
  try { kenhDe = sb.channel("de-" + x.id).on("broadcast", { event: "cong-gio" }, () => { clearTimeout(henGio); henGio = setTimeout(() => capNhatHan(true), 400 + Math.random() * 1500); }).on("broadcast", { event: "sua-de" }, (m) => { const p = m && m.payload; if (run && p && typeof p.cam === "boolean") run.camMoi = p.cam; clearTimeout(henSua); henSua = setTimeout(lamMoiDe, 1200 + Math.random() * 2500); }).subscribe(); } catch (e) { kenhDe = null; }
}
function boNgheSuaDe() { clearTimeout(henSua); if (kenhDe) { try { sb.removeChannel(kenhDe); } catch (e) {} kenhDe = null; } }
async function lamMoiDe() {
  const r = run; if (!r || r.busy || r.warn) return;
  const x = r.de, camCu = !!x.bat_camera && !r.lt;
  if (typeof r.camMoi === "boolean") { x.bat_camera = r.camMoi; r.camMoi = undefined; }
  const cam = !!x.bat_camera && !r.lt;
  try { localStorage.setItem(LS(r.id), JSON.stringify(r.tl)); } catch {} saveFlags();
  if (r.dirty) { try { await sb.rpc("luu_tam", { p_bai: r.id, p_tra_loi: r.tl }); } catch (e) {} }
  if (run !== r || r.busy) return;
  const cuon = window.scrollY;
  stopRun(camCu && cam);
  if (cam && !camCu) { try { const C = await napCam(); if (!C.coCamera()) await C.xinCamera(); } catch (e) {} }
  await startExam(x, false, true);
  if (run) { window.scrollTo(0, cuon); TB.hien(cam === camCu ? "Thầy cô vừa sửa đề. Bài em đã làm vẫn giữ nguyên, em làm tiếp nhé."
    : cam ? "Thầy cô vừa bật camera cho đề này. Em giữ camera bật trong lúc làm bài. Bài em đã làm vẫn giữ nguyên."
    : "Thầy cô vừa tắt camera cho đề này nên camera đã tắt. Bài em đã làm vẫn giữ nguyên, em làm tiếp nhé.", "tin", null); }
  else { exitFs(); camTat(); }
}
/* ---------- mất mạng, mất điện ---------- */
const isNet = (e) => !navigator.onLine || /fetch|network|timeout|load failed|aborted|ECONN/i.test((e && e.message) || String(e || ""));
let netBad = false;
function setNet(bad) { netBad = !!bad; $("#netMsg").hidden = !(run && (!navigator.onLine || netBad)); }
window.addEventListener("offline", () => setNet(true));
window.addEventListener("online", () => { setNet(false); if (!run) return; if (run.busy) guiNop(); else if (run.dirty) guiLuu(); });

function daLam(q, v) {
  if (v == null || v === "") return false;
  if (q.loai === "ds") { const s = String(v); return q.pa.length > 0 && q.pa.every((L) => /[DS]/.test(s[L4.indexOf(L)] || "")); }
  if (q.loai === "tl") return typeof v === "object" ? !!((v.text || "").trim() || (v.hinh || []).length || (v.tep || []).length) : !!String(v).trim();
  return !!String(v).trim();
}
const LOAI_TEN = { tn: "Trắc nghiệm", ds: "Đúng sai", tln: "Trả lời ngắn", tl: "Tự luận" };
function phanCau(q) { const parts = run.ct; return parts[(q.phan || 1) - 1] ? q.phan || 1 : 1; }
function buildRoom() {
  const list = $("#qList"), nav = $("#qNav"); list.innerHTML = ""; nav.innerHTML = "";
  const nhieu = run.ct.length > 1;
  run.ct.forEach((p, pi) => {
    const L = run.cau.filter((q) => phanCau(q) === pi + 1); if (!L.length) return;
    if (run.haiPhan && L.every((q) => q.loai === "tl")) { const c = el("div", "card q tl-cho"); c.setAttribute("role", "note");
      c.append(el("b", "", tenPhan(p, pi)), el("p", "", "Phần tự luận mở sau khi em nộp phần trắc nghiệm, hoặc khi hết giờ phần trắc nghiệm lúc " + gioPhut(run.hanTN) + "."));
      list.appendChild(c); return; }
    if (nhieu || p.loai !== "tn") { const h = el("div", "phead"); h.append(el("b", "", tenPhan(p, pi)), el("span", "", L.length + " câu · " + num(p.diem) + " điểm. " + HUONG[p.loai])); list.appendChild(h); }
    if (nhieu) nav.appendChild(el("div", "navsep", "Phần " + (LA[pi] || pi + 1)));
    L.forEach((q, i) => {
      const c = el("article", "card q"); c.id = "q" + q.id;
      const h = el("div", "qh"); const body = el("div", "qbody"); body.appendChild(rt("div", "", q.noi_dung));
      c.dataset.loai = q.loai; const so = el("b", "qso", "Câu " + (i + 1) + ":");
      h.append(so, body); const chip = el("span", "qchip c-" + q.loai, LOAI_TEN[q.loai] || ""); h.insertBefore(chip, body);
      const fb = el("button", "flagbtn", "Xem lại sau"); fb.type = "button"; fb.setAttribute("aria-pressed", run.flag.has(String(q.id)) ? "true" : "false");
      fb.addEventListener("click", () => { const k = String(q.id); if (run.flag.has(k)) run.flag.delete(k); else run.flag.add(k); fb.setAttribute("aria-pressed", run.flag.has(k) ? "true" : "false"); saveFlags(); markNav(); });
      h.appendChild(fb); c.appendChild(h); if (q.hinh && q.hinh.length) c.appendChild(hinhBox(q.hinh));
      c.appendChild(oTraLoi(q, "Câu " + (i + 1) + (nhieu ? " phần " + (LA[pi] || pi + 1) : "")));
      if (run.chiTL && q.loai !== "tl") { c.classList.add("khoa-tl"); c.setAttribute("aria-disabled", "true"); c.title = "Phần này giữ nguyên bài em đã nộp";
        $$("input,textarea,select,button.flagbtn", c).forEach((x) => { x.disabled = true; x.tabIndex = -1; }); }
      list.appendChild(c);
      const nb = el("button", "", String(i + 1)); nb.type = "button"; nb.dataset.id = q.id; nb.setAttribute("aria-label", "Đến câu " + (i + 1) + (nhieu ? " phần " + (LA[pi] || pi + 1) : ""));
      nb.addEventListener("click", () => document.getElementById("q" + q.id).scrollIntoView({ behavior: "smooth", block: "start" }));
      nav.appendChild(nb);
    });
  });
  markNav();
}
function oTraLoi(q, ten) {
  const k = String(q.id);
  if (q.loai === "ds") {
    const w = el("div", "ds"); const cur = () => (String(run.tl[k] || "----") + "----").slice(0, 4).split("");
    q.pa.forEach((L, j) => { const idx = L4.indexOf(L); const row = el("div", "dsrow");
      const seg = el("div", "seg"); seg.setAttribute("role", "radiogroup"); seg.setAttribute("aria-label", ten + " ý " + ab[j]);
      [["D", "Đúng", "d"], ["S", "Sai", "s"]].forEach(([v, t, cl]) => { const lb = el("label", cl); const r = el("input"); r.type = "radio"; r.name = "d" + q.id + "_" + idx; r.value = v; r.checked = cur()[idx] === v;
        r.addEventListener("change", () => { const a = cur(); a[idx] = v; run.tl[k] = a.join(""); markNav(); queueSave(); }); lb.append(r, document.createTextNode(t)); seg.appendChild(lb); });
      row.append(el("span", "l", ab[j] + ")"), rt("div", "", q[L]), seg); w.appendChild(row); });
    return w;
  }
  if (q.loai === "tln") {
    const w = el("div"); const inp = el("input", "inp tln"); inp.value = run.tl[k] ?? ""; inp.maxLength = 100; inp.autocomplete = "off"; inp.spellcheck = false; inp.placeholder = "Đáp án của em"; inp.setAttribute("aria-label", "Trả lời " + ten);
    inp.addEventListener("input", () => { run.tl[k] = inp.value; markNav(); queueSave(1500); });
    w.append(inp, el("div", "hint", "Số thập phân em dùng dấu phẩy hoặc dấu chấm đều được.")); return w;
  }
  if (q.loai === "tl") {
    const w = el("div", "tl"); const v = () => { const x = run.tl[k]; return x && typeof x === "object" ? x : { text: x ? String(x) : "", hinh: [] }; };
    const ta = el("textarea"); ta.value = v().text || ""; ta.maxLength = 20000; ta.placeholder = "Em viết bài làm ở đây"; ta.setAttribute("aria-label", "Bài làm " + ten);
    ta.addEventListener("input", () => { run.tl[k] = { ...v(), text: ta.value }; markNav(); queueSave(1500); });
    const imgs = el("div", "tlimgs"); const ve = () => { imgs.innerHTML = ""; (v().hinh || []).forEach((u, i) => { const b = el("div", "tlimg"); const im = el("img"); im.src = u; im.alt = "Ảnh bài làm " + (i + 1); im.addEventListener("click", () => phongTo(u));
      const x = el("button", "", "×"); x.type = "button"; x.title = "Bỏ ảnh này"; x.setAttribute("aria-label", "Bỏ ảnh bài làm " + (i + 1));
      x.addEventListener("click", () => { const h = (v().hinh || []).filter((z) => z !== u); run.tl[k] = { ...v(), hinh: h }; ve(); markNav(); queueSave(); xoaAnh(u); }); b.append(im, x); imgs.appendChild(b); }); };
    const st = el("p", "msg");
    const choN = () => { if (run) run.picking = Date.now(); };
    const guiCacAnh = async (files) => { const co = (v().hinh || []).length; if (co + files.length > 6) { msg(st, "Mỗi câu gửi tối đa 6 ảnh."); return; }
      msg(st, "Đang gửi ảnh...", true);
      try { for (const f of files) { const u = await guiAnh(f); run.tl[k] = { ...v(), hinh: [...(v().hinh || []), u] }; ve(); markNav(); queueSave(); } msg(st, "Đã gửi ảnh.", true); }
      catch (e) { msg(st, "Chưa gửi được ảnh: " + viErr(e) + (isNet(e) ? " Ảnh cần có mạng mới gửi được." : "")); } };
    const teps = el("div", "tlteps"); const veTep = () => { teps.innerHTML = ""; (v().tep || []).forEach((t) => { const r = el("div", "tlt");
      const a = el("a", "", "📎 " + t.ten); a.href = t.u; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => { if (run) run.picking = Date.now(); });
      const x = el("button", "", "×"); x.type = "button"; x.title = "Bỏ tệp này"; x.setAttribute("aria-label", "Bỏ tệp " + t.ten);
      x.addEventListener("click", () => { run.tl[k] = { ...v(), tep: (v().tep || []).filter((z) => z.u !== t.u) }; veTep(); markNav(); queueSave(); xoaAnh(t.u); });
      r.append(a, el("span", "hint", " " + (t.kb >= 1024 ? (t.kb / 1024).toFixed(1) + " MB" : t.kb + " KB")), x); teps.appendChild(r); }); };
    const guiCacTep = async (files) => { if ((v().tep || []).length + files.length > 5) { msg(st, "Mỗi câu gửi tối đa 5 tệp."); return; }
      const lon = files.find((f) => f.size > 10 * 1024 * 1024); if (lon) { msg(st, "Tệp “" + lon.name + "” lớn hơn 10 MB, em nén lại hoặc chia nhỏ rồi gửi."); return; }
      msg(st, "Đang gửi tệp...", true);
      try { for (const f of files) { const t = await guiTep(f); run.tl[k] = { ...v(), tep: [...(v().tep || []), t] }; veTep(); markNav(); queueSave(); } msg(st, "Đã gửi tệp.", true); }
      catch (e) { msg(st, "Chưa gửi được tệp: " + viErr(e) + (isNet(e) ? " Tệp cần có mạng mới gửi được." : "")); } };
    const laAnh = (f) => /^image\//.test(f.type) || /\.(jpe?g|png|gif|webp|heic|heif|bmp)$/i.test(f.name);
    const nut = nutTaiLen({ accept: "image/*," + TEP_NHAN, multiple: true, cam: true, ten: ten, onPick: choN,
      onFiles: async (files) => { choN(); nut.dis(true); try { const a = files.filter(laAnh), t = files.filter((f) => !laAnh(f)); if (a.length) await guiCacAnh(a); if (t.length) await guiCacTep(t); } finally { nut.dis(false); choN(); } } });
    nut.classList.add("tlnut");
    ve(); veTep(); w.append(ta, imgs, teps, nut, st, el("div", "hint", "Chụp ảnh bài làm bằng điện thoại, hoặc tải ảnh và tệp từ máy tính. Ảnh tối đa 6 tấm. Tệp (Word, PDF, Excel, PowerPoint, mã nguồn, zip...) tối đa 5 tệp, mỗi tệp 10 MB.")); return w;
  }
  const o = el("div", "opts"); o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", ten);
  q.pa.forEach((L, j) => {
    const lab = el("label", "opt"); const r = el("input"); r.type = "radio"; r.name = "c" + q.id; r.value = L; r.checked = run.tl[k] === L;
    if (r.checked) lab.classList.add("sel");
    r.addEventListener("change", () => { run.tl[k] = L; $$("label", o).forEach((z) => z.classList.toggle("sel", $("input", z).checked)); markNav(); queueSave(); });
    lab.append(r, el("span", "l", L4[j] + "."), rt("span", "", q[L])); o.appendChild(lab);
  });
  if (q.pa.every((L) => { const t = String(q[L] || ""); return t.replace(/<[^>]*>/g, "").length <= 60 && !/<(img|table|pre)\b|\n/i.test(t); })) o.classList.add("ngan");
  return o;
}
async function nenAnh(f) {
  if (window.nenAnh) { try { const r = await window.nenAnh(f, { canh: 1600, q: 0.78, toiDa: 320 * 1024 }); if (r && r.blob && r.blob.size && /^image\/(webp|jpeg|png)$/.test(r.blob.type)) return r.blob; } catch (e) {} }
  const img = await new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error("Không đọc được ảnh này.")); }; i.src = u; });
  // Nén về khoảng 300 KB: thu nhỏ cạnh dài (1600 → 1280 → 1024 px) và giảm chất lượng dần, chữ viết tay vẫn đọc rõ
  const cv = document.createElement("canvas"), cx = cv.getContext("2d"), DICH = 320 * 1024;
  const ve = (m) => { const s = Math.min(1, m / Math.max(img.naturalWidth, img.naturalHeight));
    cv.width = Math.max(1, Math.round(img.naturalWidth * s)); cv.height = Math.max(1, Math.round(img.naturalHeight * s));
    cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height); };
  const blob = (t, qy) => new Promise((ok) => cv.toBlob(ok, t, qy));
  const lam = async (qy) => { let x = await blob("image/webp", qy); if (!x || x.type !== "image/webp") x = await blob("image/jpeg", qy); return x; };
  let b = null;
  for (const [m, qy] of [[1600, 0.78], [1600, 0.62], [1280, 0.62], [1024, 0.58], [900, 0.5]]) {
    ve(m); const x = await lam(qy); if (x) b = x; if (b && b.size <= DICH) break; }
  if (!b) throw new Error("Không nén được ảnh."); return b.size < f.size || !/^image\/(jpeg|png|webp)$/.test(f.type) ? b : f;
}
/* kho phụ: khi kho ảnh chính gần đầy và thầy đã bật kho phụ, ảnh và tệp mới đi sang dự án thứ hai */
const KHO_CHINH = "https://qoigfrlxvkekimkkzydk.supabase.co";
let khoPhuLuc = 0, khoPhuDung = false;
async function dungKhoPhu() {
  if (Date.now() - khoPhuLuc < 120000) return khoPhuDung; khoPhuLuc = Date.now(); khoPhuDung = false;
  try { const { data } = await sb.from("cau_hinh").select("v").eq("k", "kho_phu").maybeSingle();
    if (data?.v?.bat) { const r = await sb.rpc("kho_anh_day"); khoPhuDung = r.data === true; } } catch (e) {}
  return khoPhuDung;
}
async function taiKhoPhu(blob, duoi, ten, kieu) {
  if (!(await dungKhoPhu())) return null;
  try { const { data, error } = await sb.functions.invoke("kho-phu", { body: { hanh_dong: "tai_len", bai_lam_id: run.id, duoi, ten, kieu } });
    if (error || !data?.signedUrl) return null;
    const r = await fetch(data.signedUrl, { method: "PUT", headers: { "content-type": kieu, "x-upsert": "false" }, body: blob });
    return r.ok ? data.publicUrl : null; } catch (e) { return null; }
}
async function guiAnh(f) {
  if (!run || !user) throw new Error("Bài đã đóng.");
  const b = await nenAnh(f), ext = b.type === "image/webp" ? "webp" : b.type === "image/png" ? "png" : "jpg";
  const phu = await taiKhoPhu(b, ext, "anh", b.type); if (phu) return phu;
  const path = user.id + "/" + run.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
  const { error } = await sb.storage.from("bai-lam").upload(path, b, { contentType: b.type, upsert: false }); if (error) throw error;
  return sb.storage.from("bai-lam").getPublicUrl(path).data.publicUrl;
}
const TEP_NHAN = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.py,.c,.cpp,.h,.java,.pas,.js,.html,.htm,.css,.sql,.csv,.json,.zip,.sb3,.ipynb";
const KIEU_TEP = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", zip: "application/zip" };
const CHU_TEP = /^(txt|py|c|cpp|h|java|pas|js|html|htm|css|sql|csv|json|ipynb)$/;
async function guiTep(f) {
  if (!run || !user) throw new Error("Bài đã đóng.");
  if (/^image\/(jpeg|png|webp|bmp)$/.test(f.type || "") && window.nenAnh) { try { const r = await window.nenAnh(f, { canh: 1600, q: 0.8 }); if (r && r.nen) f = new File([r.blob], String(f.name).replace(/\.[^.]*$/, "") + "." + r.duoi, { type: r.blob.type }); } catch (e) {} }
  const ext = (String(f.name).match(/\.([A-Za-z0-9]{1,6})$/) || [, "bin"])[1].toLowerCase();
  const ct = (/^image\/(jpeg|png|webp)$/.test(f.type || "") ? f.type : "") || KIEU_TEP[ext] || (CHU_TEP.test(ext) ? "text/plain" : "application/octet-stream");
  const goc = String(f.name).replace(/\.[^.]*$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "tep";
  const phu = await taiKhoPhu(new Blob([f], { type: ct }), ext, goc, ct); if (phu) return { u: phu, ten: String(f.name).slice(0, 120), kb: Math.max(1, Math.round(f.size / 1024)) };
  const path = user.id + "/" + run.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 6) + "-" + goc + "." + ext;
  // Gói lại với kiểu đã chọn: tệp .html/.py... trình duyệt gắn kiểu text/html, text/x-python nên kho từ chối (lỗi 400)
  const goi = new Blob([f], { type: ct });
  const { error } = await sb.storage.from("bai-lam").upload(path, goi, { contentType: ct, upsert: false }); if (error) throw error;
  return { u: sb.storage.from("bai-lam").getPublicUrl(path).data.publicUrl, ten: String(f.name).slice(0, 120), kb: Math.max(1, Math.round(f.size / 1024)) };
}
function xoaAnh(u) { const m = String(u).split("/bai-lam/")[1]; if (!m) return;
  if (String(u).startsWith(KHO_CHINH)) sb.storage.from("bai-lam").remove([decodeURIComponent(m)]).then(() => {}, () => {});
  else sb.functions.invoke("kho-phu", { body: { hanh_dong: "xoa", paths: [decodeURIComponent(m)] } }).then(() => {}, () => {}); }
function markNav() {
  let n = 0; const byId = new Map(run.cau.map((q) => [String(q.id), q]));
  $$("#qNav button").forEach((b) => { const q = byId.get(b.dataset.id), v = run.tl[b.dataset.id]; const d = daLam(q, v), mot = !d && q.loai === "ds" && /[DS]/.test(String(v || ""));
    b.classList.toggle("done", d); b.classList.toggle("part", mot); b.classList.toggle("flag", run.flag.has(b.dataset.id)); if (d) n++; });
  const tong = $$("#qNav button").length || run.cau.length;
  $("#doneCount").textContent = "(" + n + "/" + tong + ")"; { const a = document.getElementById("navMoSo"); if (a) a.textContent = n + "/" + tong; const p = document.getElementById("progTxt"); if (p) p.textContent = Math.round((n / (tong || 1)) * 100) + "%"; }
  veTienTrinh(byId);
}
/* Thanh tiến trình chia đoạn: mỗi phần của đề một đoạn; đề một phần thì chia tối đa 4 đoạn đều nhau */
function veTienTrinh(byId) {
  const box = $("#progSeg"); if (!box) return;
  const ids = $$("#qNav button").map((b) => b.dataset.id); let nhom = [];
  if (run.ct && run.ct.length > 1) run.ct.forEach((p, pi) => { const L = ids.filter((id) => byId.get(id) && phanCau(byId.get(id)) === pi + 1); if (L.length) nhom.push(L); });
  if (nhom.length < 2) { const k = Math.min(4, Math.max(1, ids.length)), c = Math.ceil(ids.length / k) || 1; nhom = []; for (let i = 0; i < ids.length; i += c) nhom.push(ids.slice(i, i + c)); }
  if (!nhom.length) nhom = [[]];
  if (box.children.length !== nhom.length) box.innerHTML = nhom.map(() => "<span><i></i></span>").join("");
  nhom.forEach((L, i) => { const d = L.filter((id) => daLam(byId.get(id), run.tl[id])).length, sp = box.children[i];
    const t = L.length ? d / L.length : 0; sp.classList.toggle("done", t >= 1); sp.classList.toggle("cur", t > 0 && t < 1); sp.firstChild.style.width = Math.round(t * 100) + "%"; });
}
function loadFlags(id) { try { return new Set(JSON.parse(localStorage.getItem(LS(id) + "-xl") || "[]")); } catch { return new Set(); } }
function saveFlags() { try { localStorage.setItem(LS(run.id) + "-xl", JSON.stringify([...run.flag])); } catch {} }
function queueSave(ms) {
  try { localStorage.setItem(LS(run.id), JSON.stringify(run.tl)); } catch {}
  run.dirty = true; clearTimeout(run.saveT); msg($("#saveMsg"), "Đang lưu...", true);
  run.saveT = setTimeout(guiLuu, ms || 700);
}
async function guiLuu() {
  const r = run; if (!r || r.busy) return; clearTimeout(r.saveT); const snap = JSON.stringify(r.tl); let error = null;
  try { ({ error } = await sb.rpc("luu_tam", { p_bai: r.id, p_tra_loi: r.tl })); } catch (e) { error = e; }
  if (run !== r || r.busy) return;
  if (!error) { if (JSON.stringify(r.tl) === snap) r.dirty = false; setNet(false); msg($("#saveMsg"), "Đã lưu lên máy chủ lúc " + new Date().toLocaleTimeString("vi-VN"), true); return; }
  setNet(isNet(error)); msg($("#saveMsg"), "Chưa lưu được lên máy chủ, bài vẫn giữ trên máy em. Trang đang thử lại...");
  clearTimeout(r.saveT); r.saveT = setTimeout(guiLuu, 8000);
}
function tick() {
  if (!run) return;
  const left = Math.max(0, Math.round(((run.haiPhan ? run.hanTN : run.han) - (Date.now() + run.off)) / 1000));
  { const lb = document.querySelector("#clockCard .clabel"); if (lb) lb.textContent = run.haiPhan ? "Phần trắc nghiệm còn" : run.coHaiPhan ? "Phần tự luận còn" : "Thời gian còn lại"; }
  const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
  $("#clock").textContent = (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  $("#clock").classList.toggle("low", left <= 60);
  { const cc = document.getElementById("clockCard"); if (cc && run.tong) { const p = Math.max(0, Math.min(1, (left * 1000) / run.tong)); cc.style.setProperty("--p", p.toFixed(4)); cc.dataset.muc = left <= 60 ? "gap" : (left <= 300 || p <= 0.2) ? "sap" : "ok"; } }
  if (run.nopDuoc && !run.busy && !run.nopMo) { const b = $("#submitBtn"), con = Math.ceil((run.nopDuoc - (Date.now() + run.off)) / 1000);
    if (con > 0) { b.disabled = true; b.textContent = run.nhanNop + " (còn " + Math.floor(con / 60) + ":" + String(con % 60).padStart(2, "0") + ")"; b.title = "Chưa tới giờ được nộp"; }
    else { run.nopMo = true; b.disabled = false; b.textContent = run.nhanNop; b.title = ""; } }
  const bt = document.getElementById("submitTnBtn"); if (bt && !bt.hidden && !run.tnBusy) bt.disabled = !!(run.busy || (run.nopDuoc && !run.nopMo));
  if (left <= 0 && run.haiPhan) { if (!run.tnBusy && !run.busy && (!run.tnThu || Date.now() - run.tnThu > 5000)) { run.tnThu = Date.now(); nopTN(true); } return; }
  if (left <= 0 && !run.busy) submit(true, "Hết giờ làm bài. Bài của em đã được nộp.");
}
$("#submitBtn").addEventListener("click", async () => {
  if (!run || (run.nopDuoc && !run.nopMo)) return;
  const n = run.cau.filter((q) => (!run.chiTL || q.loai === "tl") && !daLam(q, run.tl[String(q.id)])).length, f = run.flag.size;
  const t = (n ? "Em còn " + n + " câu chưa làm xong. " : "") + (f ? "Em đang đánh dấu " + f + " câu để xem lại. " : "") + "Nộp bài là không sửa được nữa.";
  const ok = await dialog("Nộp bài?", t, [{ t: "Làm tiếp", v: 0, cls: "alt", focus: true }, { t: "Nộp bài", v: 1, cls: "orange" }]);
  if (ok) submit(false);
});
function veChip() {
  const w = document.getElementById("roomChips"); if (!w || !run) return; w.innerHTML = "";
  const nTL = run.cau.filter((q) => q.loai === "tl").length;
  [MON[run.mon] || "", run.cau.length + " câu", run.phut ? run.phut + " phút" : "", nTL ? nTL + " câu tự luận" : "", run.ma_de ? "Mã đề " + run.ma_de : ""].filter(Boolean)
    .forEach((t) => w.appendChild(el("span", "rchip", t)));
  const dc = document.getElementById("deCard"); if (!dc) return; dc.innerHTML = ""; dc.appendChild(el("div", "dehd", "Thông tin đề"));
  const dl = el("dl", "dedl"); [["Môn", MON[run.mon] || run.mon || ""], ["Số câu", run.cau.length + (nTL ? " (" + nTL + " tự luận)" : "")], ["Thời gian", run.phut ? run.phut + " phút" : ""], ["Mã đề", run.ma_de ? String(run.ma_de) : ""]]
    .filter((x) => x[1]).forEach(([a, b]) => dl.append(el("dt", "", a), el("dd", "", b))); dc.appendChild(dl);
  dc.appendChild(el("p", "denote", run.lt ? "Bài luyện tập: em được xem đáp án sau khi nộp." : "Mỗi câu tự lưu ngay. Bấm “Xem lại sau” để đánh dấu câu còn phân vân."));
}
/* bảng câu kéo lên (điện thoại, iPad dọc) */
function navMo(mo) { const v = $("#vRoom"); if (!v) return; v.classList.toggle("nav-mo", !!mo); const b = $("#navMo"); if (b) b.setAttribute("aria-expanded", mo ? "true" : "false"); const n = $("#navNen"); if (n) n.hidden = !mo; }
$("#navMo")?.addEventListener("click", () => navMo(!$("#vRoom").classList.contains("nav-mo")));
$("#navNen")?.addEventListener("click", () => navMo(false)); $("#navDong")?.addEventListener("click", () => navMo(false));
$("#qNav")?.addEventListener("click", (e) => { if (e.target.closest("button")) navMo(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#vRoom")?.classList.contains("nav-mo")) navMo(false); });
/* ---------- Nộp phần trắc nghiệm trước (chỉ đề có cả tự luận) ---------- */
function nutTN() {
  let b = document.getElementById("submitTnBtn"); const nop = $("#submitBtn");
  if (!b) { b = el("button", "btn alt", "Nộp phần trắc nghiệm"); b.type = "button"; b.id = "submitTnBtn"; b.style.width = "100%"; b.style.marginTop = "12px";
    b.addEventListener("click", nopTN); nop.parentNode.insertBefore(b, nop); }
  b.hidden = !(run && run.nopTN && !run.chiTL); b.disabled = !!(run && run.nopDuoc && !run.nopMo);
  if (run && run.nopTN && !run.chiTL) { nop.textContent = run.nopMo ? "Nộp cả bài" : nop.textContent; run.nhanNop = "Nộp cả bài"; }
  nop.hidden = !!(run && run.haiPhan); if (run && run.haiPhan) b.classList.remove("alt");
}
async function nopTN(tuDong) {
  tuDong = tuDong === true;
  if (!run || run.busy || run.tnBusy || run.chiTL || (!tuDong && run.nopDuoc && !run.nopMo)) return;
  const tn = run.cau.filter((q) => q.loai !== "tl"), con = tn.filter((q) => !daLam(q, run.tl[String(q.id)])).length;
  const t = (con ? "Em còn " + con + " câu trắc nghiệm chưa làm xong. " : "") + "Nộp xong, phần trắc nghiệm, đúng sai và trả lời ngắn khóa lại, không sửa được nữa. Em làm tiếp phần tự luận và bấm Nộp bài trước khi hết giờ."
    + (run.tlRoiKT ? " Từ lúc này em được rời trang để chụp ảnh hay chép bài, rời trang không tính lỗi." : "");
  const ok = tuDong || await dialog("Nộp phần trắc nghiệm?", t, [{ t: "Làm tiếp", v: 0, cls: "alt", focus: true }, { t: "Nộp phần trắc nghiệm", v: 1, cls: "orange" }]);
  if (!ok || !run || run.busy || run.chiTL) return;
  const r = run, b = document.getElementById("submitTnBtn"); r.tnBusy = true; b.disabled = true; clearTimeout(r.saveT); msg($("#saveMsg"), "Đang nộp phần trắc nghiệm...", true);
  let data = null, error = null;
  try { localStorage.setItem(LS(r.id), JSON.stringify(r.tl)); } catch {}
  try { ({ data, error } = await sb.rpc("nop_phan_trac_nghiem", r.coHaiPhan ? { p_bai: r.id, p_tra_loi: r.tl, p_tu_dong: tuDong } : { p_bai: r.id, p_tra_loi: r.tl })); } catch (e) { error = e; }
  if (run !== r) return; r.tnBusy = false;
  if (error || !data) { b.disabled = false; setNet(isNet(error)); const m = isNet(error) ? "Chưa gửi được vì mất mạng. Bài vẫn giữ trên máy em, em bấm lại khi có mạng." : "Chưa nộp được phần trắc nghiệm: " + viErr(error);
    msg($("#saveMsg"), m); if (!tuDong) TB.hien(m, "loi", null); return; }
  r.chiTL = true; r.tnNop = data.tn_nop_luc || new Date().toISOString(); r.nopTN = false; r.nopDuoc = 0; r.nopMo = true;
  if (r.haiPhan) { r.haiPhan = false; r.tong = Math.max(60000, r.han - (Date.now() + r.off)); $("#submitBtn").hidden = false; }
  r.nhanNop = "Nộp bài"; $("#submitBtn").textContent = "Nộp bài"; $("#submitBtn").disabled = false; $("#submitBtn").title = "";
  if (r.tlRoiKT) r.tlTuDo = true;
  const y = window.scrollY; buildRoom(); nutTN(); bangTin(0, 0);
  $("#roomTitle").textContent = $("#roomTitle").textContent.replace(/ · (Làm lại phần|Phần) tự luận$/, "") + " · Phần tự luận";
  if (r.tlRoiKT) { disarmGuards(); armTuLuan(); exitFs(); }
  const dau = r.cau.find((q) => q.loai === "tl"); const o = dau && document.getElementById("q" + dau.id);
  if (o && o.scrollIntoView) o.scrollIntoView({ behavior: "smooth", block: "start" }); else window.scrollTo(0, y);
  msg($("#saveMsg"), "Đã nộp phần trắc nghiệm. Em làm tiếp phần tự luận.", true);
  TB.hien((tuDong ? "Hết giờ phần trắc nghiệm, phần đó đã tự nộp. " : "Đã nộp phần trắc nghiệm. ") + "Em làm tiếp phần tự luận rồi bấm Nộp bài trước " + gioPhut(r.han) + ".", "ok", null);
  if (r.dirty) guiLuu();
}
async function submit(auto, note) {
  if (!run || run.busy) return; run.busy = true; run.auto = !!auto; run.note = note || "";
  clearTimeout(run.saveT); $("#submitBtn").disabled = true; $("#qList").classList.add("locked");
  try { localStorage.setItem(LS(run.id), JSON.stringify(run.tl)); localStorage.setItem(LS(run.id) + "-nop", JSON.stringify({ auto: run.auto, luc: Date.now() })); } catch {}
  guiNop();
}
async function guiNop() { // chỉ báo “đã nộp” khi máy chủ xác nhận
  const r = run; if (!r || !r.busy) return; clearTimeout(r.nopT); msg($("#saveMsg"), "Đang nộp bài...", true);
  let data = null, error = null;
  try { ({ data, error } = await sb.rpc("nop_bai", { p_bai: r.id, p_tra_loi: r.tl, p_tu_dong: r.auto })); } catch (e) { error = e; }
  if (run !== r) return;
  if (!error && data) {
    try { ["", "-xl", "-nop"].forEach((k) => localStorage.removeItem(LS(r.id) + k)); } catch {}
    const note = r.note, lt = r.lt; stopRun(); exitFs();
    if (!lt) { TB.hien((note || "Đã nộp bài. Bài của em đã lưu trên máy chủ.") + "\nTrang sẽ về trang chủ.", "ok", null); setTimeout(() => { location.href = "./"; }, 2600); return; }
    showResult(data); if (note) dialog("Đã nộp bài", note, [{ t: "Xem kết quả", v: 1 }]); return; }
  if (isNet(error) || (r.nopTry = (r.nopTry || 0) + 1) <= 2) { setNet(isNet(error)); msg($("#saveMsg"), "Chưa gửi được bài lên máy chủ. Bài đã khóa và giữ trên máy em, trang tự gửi lại khi có mạng."); r.nopT = setTimeout(guiNop, 5000); return; }
  r.busy = false; r.nopTry = 0; $("#submitBtn").disabled = false; $("#qList").classList.remove("locked");
  try { localStorage.removeItem(LS(r.id) + "-nop"); } catch {}
  msg($("#saveMsg"), "Chưa nộp được: " + viErr(error) + " Em bấm Nộp bài lại."); TB.hien("Chưa nộp được: " + viErr(error) + " Em bấm Nộp bài lại.", "loi", null);
}
function stopRun(giuCam) { if (!run) return; boNgheSuaDe(); if (!giuCam) camTat(); camCanhAn(); navMo(false); $("#submitBtn").hidden = false; { const bt = document.getElementById("submitTnBtn"); if (bt) bt.hidden = true; } try { if (window.HCTP) window.HCTP.dangLamBai = false; } catch {} if (run.nhanNop) { $("#submitBtn").textContent = run.nhanNop; $("#submitBtn").title = ""; } boTin(); $("#qList").classList.add("noselect"); clearInterval(run.timer); clearInterval(run.nhipT); clearTimeout(run.saveT); clearTimeout(run.nopT); run = null; disarmGuards(); chatDong(); $("#submitBtn").disabled = false; $("#qList").classList.remove("locked"); $("#netMsg").hidden = true; }
function exitFs() { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); }

/* ---------- Chống rời trang ---------- */
const dangChonAnh = () => run && run.picking && Date.now() - run.picking < 180000;
async function onLeave(why) {
  if (!run || run.busy || run.away || dangChonAnh()) return;
  run.away = true;
  const { data } = await sb.rpc("bao_roi_tab", { p_bai: run.id, p_ly_do: why });
  if (!run) return;
  run.lan = data?.so_lan ?? (run.lan || 0) + 1;
  if (data?.phai_nop) { run.away = false; return submit(true, "Em đã rời trang làm bài quá số lần cho phép, nên bài được tự nộp."); }
}
async function onBack() {
  if (run && run.picking && !run.away) { setTimeout(() => { if (run && run.picking && Date.now() - run.picking > 1500) run.picking = 0; }, 2000); }
  if (!run || !run.away || run.busy || run.warn) return;
  run.warn = true;
  await new Promise((z) => setTimeout(z, 250));
  if (!run || run.busy) { if (run) run.warn = false; return; }
  const lan = run.lan || 1, con = run.max == null ? null : Math.max(0, run.max - lan);
  const t = "Em vừa rời trang làm bài (lần " + lan + "). Thầy sẽ thấy điều này trong bảng điểm." +
    (con == null ? "" : con === 0 ? " Nếu rời thêm một lần nữa, bài sẽ tự nộp." : " Em còn " + con + " lần trước khi bài tự nộp.");
  await dialog("Cảnh báo rời trang", t, [{ t: "Em hiểu, làm tiếp", v: 1, cls: "orange" }], true);
  if (run) { run.away = false; run.warn = false; if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }
}
const G = {
  vis: () => (document.hidden ? onLeave("roi_tab") : onBack()),
  blur: () => setTimeout(() => { if (run && !document.hasFocus() && !document.hidden) onLeave("mat_tieu_diem"); }, 400),
  focus: () => onBack(),
  fs: () => { if (run && !run.busy && !document.fullscreenElement && !dangChonAnh()) { onLeave("thoat_toan_man_hinh").then(onBack); } },
  block: (e) => { if (run && !e.target.closest?.("input,textarea")) e.preventDefault(); },
  dan: (e) => { if (run) e.preventDefault(); },
  key: (e) => { if (!run) return; const k = (e.key || "").toLowerCase();
    if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && ["c", "x", "v", "u", "s", "p", "a", "f"].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(k))) e.preventDefault(); },
  unload: (e) => { if (run) { e.preventDefault(); e.returnValue = ""; } },
  // chỉ mở phần tự luận: rời trang chỉ ghi lại cho thầy xem, không cảnh báo, không tự nộp
  tl: () => { if (run && !run.busy && document.hidden) sb.rpc("bao_roi_tab", { p_bai: run.id, p_ly_do: "roi_tab" }).then(() => {}, () => {}); },
};
let giu = "";
function armGuards() {
  giu = "full";
  document.addEventListener("visibilitychange", G.vis); window.addEventListener("blur", G.blur); window.addEventListener("focus", G.focus);
  document.addEventListener("fullscreenchange", G.fs);
  ["contextmenu", "selectstart", "dragstart"].forEach((t) => document.addEventListener(t, G.block));
  ["copy", "cut", "paste", "drop"].forEach((t) => document.addEventListener(t, G.dan));
  document.addEventListener("keydown", G.key); window.addEventListener("beforeunload", G.unload);
}
function armNhe() { giu = "nhe"; window.addEventListener("beforeunload", G.unload); }
function disarmGuards() {
  if (giu === "tl") document.removeEventListener("visibilitychange", G.tl);
  if (giu === "full") {
    document.removeEventListener("visibilitychange", G.vis); window.removeEventListener("blur", G.blur); window.removeEventListener("focus", G.focus);
    document.removeEventListener("fullscreenchange", G.fs);
    ["contextmenu", "selectstart", "dragstart"].forEach((t) => document.removeEventListener(t, G.block));
    ["copy", "cut", "paste", "drop"].forEach((t) => document.removeEventListener(t, G.dan));
    document.removeEventListener("keydown", G.key);
  }
  window.removeEventListener("beforeunload", G.unload); giu = "";
}

/* ---------- Kết quả ---------- */
let lastRes = null;
function showResult(r) {
  lastRes = r; const ct = Array.isArray(r.cau_truc) && r.cau_truc.length ? r.cau_truc : [{ loai: "tn", diem: r.thang_diem }];
  const cho = r.cho_cham > 0;
  const anDiem = r.xem_diem === false; r.__anDiem = anDiem;
  $("#rScore").textContent = anDiem ? "Đã nộp" : r.diem == null ? "…" : num(r.diem); $("#rScale").textContent = anDiem ? "Thầy cô chưa cho xem điểm đề này" : "trên " + num(r.thang_diem) + " điểm";
  $("#rScore").classList.toggle("an-diem", anDiem);
  $("#rTitle").textContent = (r.tieu_de || "") + (r.ma_de ? " · Mã đề " + r.ma_de : "") + ((r.lan || 1) > 1 ? " · Lần " + r.lan : "");
  $("#rInfo").textContent = (cho ? "Còn " + r.cho_cham + " câu tự luận chờ thầy chấm, điểm sẽ cập nhật sau. " : "") + "Nộp lúc " + fmt(r.nop_luc) + (r.he_thong_nop ? " · hết giờ, máy chủ tự nộp các câu em đã lưu" : r.tu_dong_nop ? " · bài tự nộp" : "") + (r.ghi_chu ? " · Thầy ghi chú: " + r.ghi_chu : "");
  const rr = $("#rRetake"); rr.hidden = !r.lam_lai_duoc;
  const L = $("#rList"); L.innerHTML = "";
  if (!anDiem && ct.length > 1 && Array.isArray(r.diem_phan) && r.diem_phan.length) {
    const g = el("div", "parts");
    ct.forEach((p, i) => { const x = r.diem_phan.find((z) => z.phan === i + 1); const c = el("div", "card");
      c.append(el("span", "hint", tenPhan(p, i)), el("b", "", x ? (x.cho_cham ? "Chờ chấm" : num(x.diem) + " / " + num(x.toi_da)) : "–")); g.appendChild(c); });
    L.appendChild(g);
  }
  const ds = r.chi_tiet || [];
  if (!ds.length) { L.appendChild(el("div", "empty", r.dap_an_sau_dong ? "Đáp án sẽ mở sau khi đề đóng" + (r.dong_luc ? " lúc " + fmt(r.dong_luc) : "") + "." : "Thầy chưa mở phần xem đáp án cho đề này.")); show("vResult"); return; }
  ct.forEach((p, pi) => {
    const Q = ds.filter((q) => (q.phan || 1) === pi + 1); if (!Q.length) return;
    if (ct.length > 1 || p.loai !== "tn") L.appendChild(el("div", "phead")).appendChild(el("b", "", tenPhan(p, pi)));
    Q.forEach((q, i) => L.appendChild(cauKetQua(q, i, q.loai || p.loai, r)));
  });
  show("vResult"); HT.veTrong(L);
}
function diemPill(q, lo, r) {
  if (r && r.__anDiem) return el("span", "");
  if (lo === "tl" && q.diem == null) return el("span", "pt o", "Chờ thầy chấm");
  const d = Number(q.diem || 0), m = Number(q.toi_da || 0); return el("span", "pt " + (m && d >= m - 1e-9 ? "g" : d > 0 ? "o" : "r"), num(d) + "/" + num(m) + " đ");
}
function cauKetQua(q, i, lo, r) {
  const c = el("article", "card q");
  const h = el("div", "qh"); const body = el("div", "qbody"); body.appendChild(rt("div", "", q.noi_dung)); h.append(el("b", "", "Câu " + (i + 1) + ":"), body, diemPill(q, lo, r)); c.appendChild(h);
  if (q.hinh && q.hinh.length) c.appendChild(hinhBox(q.hinh));
  if (lo === "tn") {
    const o = el("div", "opts");
    L4.forEach((Lt) => { if (HT.rong(q[Lt])) return; const d = el("div", "opt"); if (Lt === q.dap_an) d.classList.add("ok"); else if (Lt === q.chon) d.classList.add("bad");
      d.append(el("span", "l", Lt + "."), rt("span", "", q[Lt])); if (Lt === q.chon) d.appendChild(el("span", "hint", " (em chọn)")); o.appendChild(d); });
    c.appendChild(o);
    const kq = el("p", "", q.chon ? (q.dung ? "Đúng" : "Sai, đáp án đúng là " + q.dap_an) : "Em chưa chọn, đáp án đúng là " + q.dap_an); kq.style.cssText = "margin-top:8px;font-weight:700;color:" + (q.dung ? "var(--good)" : "var(--bad)"); c.appendChild(kq);
  } else if (lo === "ds") {
    const da = String(q.dap_an || "").replace(/Đ|đ/g, "D").toUpperCase(), em = String(q.chon || "").toUpperCase(), w = el("div", "ds"); let j = 0;
    L4.forEach((Lt, idx) => { if (HT.rong(q[Lt])) return; const row = el("div", "dsrow " + (em[idx] === da[idx] ? "ok" : "bad"));
      const t = (x) => (x === "D" ? "Đúng" : x === "S" ? "Sai" : "bỏ trống");
      row.append(el("span", "l", ab[j++] + ")"), rt("div", "", q[Lt]), el("span", "hint", "Em: " + t(em[idx]) + " · Đáp án: " + t(da[idx]))); w.appendChild(row); });
    c.appendChild(w);
  } else if (lo === "tln") {
    const a = el("div", "ans"); a.append(el("div", "lb", "Em trả lời"), el("div", "", q.chon == null || q.chon === "" ? "(bỏ trống)" : String(q.chon)), el("div", "lb", "Đáp án"), el("div", "", String(q.dap_an || "").split(/\s*[;|]\s*/).join(" hoặc ")));
    a.style.borderLeft = "5px solid " + (q.dung ? "var(--good)" : "var(--bad)"); c.appendChild(a);
  } else {
    const v = q.chon && typeof q.chon === "object" ? q.chon : { text: q.chon ? String(q.chon) : "", hinh: [] };
    const a = el("div", "ans"); a.appendChild(el("div", "lb", "Bài làm của em"));
    const tx = el("div", "", (v.text || "").trim() || "(không viết)"); tx.style.whiteSpace = "pre-wrap"; a.appendChild(tx);
    if ((v.hinh || []).length) { const g = el("div", "tlimgs"); v.hinh.forEach((u, k) => { const im = el("img"); im.src = u; im.alt = "Ảnh bài làm " + (k + 1); im.style.cssText = "max-width:180px;max-height:140px;border-radius:10px;cursor:zoom-in"; im.addEventListener("click", () => phongTo(u)); g.appendChild(im); }); a.appendChild(g); }
    if ((v.tep || []).length) { const g = el("div", "tlteps"); v.tep.forEach((t) => { const x = el("a", "", "📎 " + t.ten); x.href = t.u; x.target = "_blank"; x.rel = "noopener"; g.appendChild(x); }); a.appendChild(g); }
    c.appendChild(a);
    if (!HT.rong(q.dap_an)) { const g = el("div", "ans"); g.append(el("div", "lb", "Gợi ý đáp án"), rt("div", "", q.dap_an)); c.appendChild(g); }
  }
  if (q.ghi_chu_gv) c.appendChild(el("p", "gcgv", "Thầy ghi chú: " + q.ghi_chu_gv));
  if (q.loi_giai && !HT.rong(q.loi_giai)) { const d = el("details", "lg"); d.open = !!(r && r.che_do === "luyen_tap"); const sm = el("summary", "", "💡 Lời giải chi tiết"); d.append(sm, rt("div", "lg-nd", q.loi_giai));
    d.querySelectorAll("img").forEach((im) => { im.style.cursor = "zoom-in"; im.addEventListener("click", () => phongTo(im.src)); }); c.appendChild(d); }
  return c;
}
$("#backList").addEventListener("click", loadList);
$("#rRetake").addEventListener("click", () => { const r = lastRes; if (!r) return; const x = exams.find((e) => e.id === r.de_id) || { id: r.de_id, tieu_de: r.tieu_de, che_do: "luyen_tap", so_cau: (r.chi_tiet || []).length || "?", thoi_gian_phut: "?" }; confirmStart(x, true); });

const { data: { session } } = await sb.auth.getSession();
refreshUser(session);
/* (lõi khung trò chuyện chat18_core.js nạp riêng trước tệp này) */
/* ---------- Hỏi giáo viên (chat riêng khi đang thi) — 18/12: biểu tượng cảm xúc, thả cảm xúc, "đang soạn tin…", "Đã xem", gửi ảnh nén ----------
   Cần chat18_core.js (window.Chat18) ghép trước tệp này và chat18.css trong phần <style>. */
const CH = { de: null, ds: [], kenh: null, go: null, mo: false, dang: false, k: null };
const C18H = window.Chat18;
(function dungChat() {
  const b = document.createElement("button");
  b.type = "button"; b.id = "chatBtn"; b.hidden = true; b.title = "Nhắn riêng cho giáo viên khi gặp trục trặc";
  b.innerHTML = '<span aria-hidden="true">💬</span> Hỏi giáo viên <span class="dot" hidden>0</span>';
  const p = document.createElement("section");
  p.id = "chatPanel"; p.hidden = true; p.setAttribute("aria-label", "Hỏi giáo viên");
  p.innerHTML = '<div class="ch-h"><span class="c18-av" aria-hidden="true">🧑‍🏫</span><div class="ch-ti">Hỏi giáo viên<small>Chỉ em và thầy cô xem được. Chỉ nhắn khi gặp trục trặc.</small></div><button type="button" class="ch-x" aria-label="Đóng">×</button></div>';
  CH.k = C18H.tao({
    idList: "chatList", uid: null, goTen: "Thầy cô", chuBen: "🧑‍🏫", tenBen: () => "Thầy cô", idBen: () => "gv",
    rong: "Em chưa nhắn gì. Nếu đề bị lỗi hình, mất câu hay máy trục trặc, em nhắn ở đây nhé. Có thể gửi ảnh chụp màn hình 📷.",
    placeholder: "Em gõ câu hỏi, Enter để gửi",
    toi: (m) => !m.tu_gv, nhanBen: () => "Thầy cô · ", daXem: (m) => !!(m.da_xem_luc || m.da_doc),
    onGui: chatGuiText, onAnh: chatGuiAnh, onCam: chatCamXuc, onGo: (dung) => { if (CH.go) CH.go.bao(dung); },
  });
  p.appendChild(CH.k.root);
  document.body.append(p, b);
  b.addEventListener("click", () => (CH.mo ? chatAn() : chatHien()));
  p.querySelector(".ch-x").addEventListener("click", chatAn);
  p.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented) chatAn(); });
})();
function chatGio(t) { return C18H.gio(t); }
function chatVe() {
  CH.k.ve(CH.ds);
  const n = CH.ds.filter((m) => m.tu_gv && !m.da_doc).length, dot = $("#chatBtn .dot");
  dot.hidden = !n || CH.mo; dot.textContent = n;
}
function chatLoi(t) { CH.k.loi(t); }
async function chatDocHet() {
  if (!CH.de || !CH.ds.some((m) => m.tu_gv && !m.da_doc)) return;
  CH.ds.forEach((m) => { if (m.tu_gv) m.da_doc = true; }); chatVe();
  sb.rpc("doc_tin_thi", { p_de: CH.de, p_hs: user.id }).then(() => {}, () => {});
}
function chatHien() { CH.mo = true; $("#chatPanel").hidden = false; CH.k.ve(CH.ds, true); chatVe(); chatDocHet(); CH.k.focus(); }
function chatAn() { CH.mo = false; $("#chatPanel").hidden = true; if (CH.go) CH.go.bao(true); chatVe(); }
function chatNhan(m) {
  if (!m || String(m.de_id) !== String(CH.de)) return;
  const i = CH.ds.findIndex((x) => x.id === m.id);
  if (i >= 0) CH.ds[i] = Object.assign({}, CH.ds[i], m); else CH.ds.push(m);
  CH.ds.sort((a, b) => new Date(a.tao_luc) - new Date(b.tao_luc) || a.id - b.id);
  if (m.tu_gv && i < 0) CH.k.dangGo(false);
  if (m.tu_gv && !m.da_doc) { if (CH.mo) chatDocHet(); else { const b = $("#chatBtn"); b.classList.remove("moi"); void b.offsetWidth; b.classList.add("moi"); } }
  chatVe();
}
async function chatChen(row) {
  const { data, error } = await sb.from("tin_nhan_thi").insert(Object.assign({ de_id: CH.de, hoc_sinh: user.id }, row)).select().single();
  if (error) { const e = new Error(/nhanh/i.test(error.message || "") ? error.message : C18H.chuaCai(error) ? C18H.CHUA_CAI + "." : "Chưa gửi được. Em thử lại nhé."); e.goc = error; throw e; }
  chatNhan(data); return data;
}
async function chatGuiText(t) { if (!CH.de || !user) throw new Error("Bài đã đóng."); await chatChen({ noi_dung: t }); }
async function chatGuiAnh(f) {
  if (!CH.de || !user) throw new Error("Bài đã đóng.");
  const url = await C18H.taiAnh(sb, user.id, f);
  try { await chatChen({ noi_dung: C18H.ANH_TXT, anh: url }); }
  catch (e) { try { await sb.storage.from("tin-nhan").remove([url.slice(C18H.URL_ANH.length)]); } catch (x) {} throw e; }
}
async function chatCamXuc(m, emoji) {
  const { error } = await sb.rpc("tha_cam_xuc", { p_bang: "tin_nhan_thi", p_id: m.id, p_emoji: emoji });
  if (error) throw error;
}
async function chatMo() {
  if (!run || !user) return;
  const de = run.de.id;
  if (CH.de !== de) { chatDong(); CH.de = de; CH.ds = []; }
  // gán uid cho khung (để biết cảm xúc của em)
  CH.k.uid = user.id;
  $("#chatBtn").hidden = false; chatVe();
  const { data } = await sb.from("tin_nhan_thi").select("*").eq("de_id", de).eq("hoc_sinh", user.id).order("tao_luc").limit(300);
  if (CH.de !== de) return;
  CH.ds = Array.isArray(data) ? data : []; chatVe(); chungMo();
  if (!CH.kenh) {
    CH.go = C18H.kenhGo(sb, "thi:" + de + ":" + user.id, false, (x) => CH.k.dangGo(x));
    CH.kenh = sb.channel("hoi-gv-" + user.id + "-" + de)
      .on("postgres_changes", { event: "*", schema: "public", table: "tin_nhan_thi", filter: "hoc_sinh=eq." + user.id }, (ev) => {
        if (ev.eventType === "DELETE") { const id = ev.old?.id; CH.ds = CH.ds.filter((x) => x.id !== id); chatVe(); }
        else chatNhan(ev.new);
      }).subscribe();
  }
}
/* Tin nhắn thầy cô gửi ở mục "Tin nhắn" (ngoài phòng thi) cũng hiện trong phòng thi để em đọc được */
const CC = { kenh: null, ds: [] };
async function chungMo() { if (!user || CC.kenh) return;
  try { const { data } = await sb.from("tin_nhan").select("id, gv, tu_gv, noi_dung, anh, da_xem_luc, tao_luc").eq("hs", user.id).eq("tu_gv", true).is("da_xem_luc", null).order("tao_luc").limit(30);
    CC.ds = Array.isArray(data) ? data : []; } catch { CC.ds = []; }
  chungVe(false);
  try { CC.kenh = sb.channel("tn-hs-thi-" + user.id).on("postgres_changes", { event: "INSERT", schema: "public", table: "tin_nhan", filter: "hs=eq." + user.id }, (ev) => {
    const m = ev.new; if (m && m.tu_gv && !CC.ds.some((x) => x.id === m.id)) { CC.ds.push(m); chungVe(true); } }).subscribe(); } catch {} }
function chungVe(moi) { let b = document.getElementById("chungTin"); const chua = CC.ds.filter((m) => !m.da_xem_luc);
  if (!b) { b = el("div", "chung-tin"); b.id = "chungTin"; b.setAttribute("role", "status"); b.setAttribute("aria-live", "polite"); document.body.appendChild(b); }
  b.innerHTML = ""; b.hidden = !chua.length || !run; if (b.hidden) return;
  const m = chua[chua.length - 1], t = el("div", "ct-t");
  t.append(el("b", "", "📩 Thầy cô nhắn em" + (chua.length > 1 ? " (" + chua.length + " tin)" : "")), el("span", "", m.anh && (!m.noi_dung || m.noi_dung === C18H.ANH_TXT) ? "📷 Ảnh" : String(m.noi_dung || "").slice(0, 140)));
  const doc = el("button", "btn sm", "Đọc"); doc.type = "button"; doc.addEventListener("click", chungDoc); b.append(t, doc);
  if (moi) { b.classList.remove("moi"); void b.offsetWidth; b.classList.add("moi"); } }
async function chungDoc() { const chua = CC.ds.filter((m) => !m.da_xem_luc); if (!chua.length) return;
  const box = el("div", "chung-ds");
  chua.forEach((m) => { const r = el("div", "chung-m"); r.appendChild(el("small", "hint", fmt(m.tao_luc)));
    if (m.noi_dung && !(m.anh && m.noi_dung === C18H.ANH_TXT)) { const p = el("p", "", m.noi_dung); p.style.whiteSpace = "pre-wrap"; r.appendChild(p); }
    if (m.anh) { const im = el("img"); im.src = m.anh; im.alt = "Ảnh thầy cô gửi"; im.style.cssText = "max-width:100%;border-radius:10px;cursor:zoom-in"; im.addEventListener("click", () => phongTo(m.anh)); r.appendChild(im); }
    box.appendChild(r); });
  box.appendChild(el("p", "hint", "Em cần trả lời thì bấm “💬 Hỏi giáo viên”."));
  const now = new Date().toISOString(); chua.forEach((m) => (m.da_xem_luc = now)); chungVe(false);
  [...new Set(chua.map((m) => m.gv))].forEach((g) => { sb.rpc("da_xem_tin", { p_hs: user.id, p_gv: g }).then(() => {}, () => {}); });
  await dialog("Tin nhắn của thầy cô", box, [{ t: "Đã đọc", v: 1 }]); }
function chungDong() { if (CC.kenh) { try { sb.removeChannel(CC.kenh); } catch {} CC.kenh = null; } CC.ds = []; const b = document.getElementById("chungTin"); if (b) b.hidden = true; }
function chatDong() {
  chungDong();
  if (CH.kenh) { sb.removeChannel(CH.kenh); CH.kenh = null; }
  if (CH.go) { CH.go.dong(); CH.go = null; }
  CH.de = null; CH.ds = []; CH.mo = false; if (CH.k) CH.k.dangGo(false);
  const b = $("#chatBtn"), p = $("#chatPanel"); if (b) b.hidden = true; if (p) p.hidden = true; chatLoi("");
}
try { if (window.HCTP && typeof window.HCTP.dangKyModule === "function") window.HCTP.dangKyModule({ id: "thi", ten: "Thi trắc nghiệm" }); } catch (e) {}
