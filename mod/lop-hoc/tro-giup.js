/* mod/lop-hoc/tro-giup.js — vai trò "HS trợ giúp" (23/12/2026). Module quản trị riêng, lỗi ở đây không làm hỏng phần khác.
   HS trợ giúp = học sinh được giáo viên/quản trị cấp quyền (bảng tro_giup, SQL mig26). Em vẫn là học sinh, thêm quyền:
   - vào trang quản trị, chỉ thấy: Danh sách đề (đề luyện tập của em), Soạn đề (giống trang soạn đề của thầy cô), Ngân hàng câu hỏi (xem cả ngân hàng chung, sửa câu của em),
     Nhắn quản trị (chat kiểu Zalo với quản trị viên, phần 3 bên dưới);
   - đề em soạn luôn là ĐỀ LUYỆN TẬP; từ 24/12 em tự bật "Hiện đề cho học sinh" như quản trị (SQL mig35), không soạn đề thi, không ghi sổ điểm;
   - không xem đề thi / câu hỏi của thầy cô, không xem điểm của học sinh khác (máy chủ chặn, không chỉ ẩn trên giao diện).
   Phần cho thầy cô: thẻ "⭐ Học sinh trợ giúp" trong mục Lớp học & học sinh → 🏫 Lớp học (cấp quyền, bỏ quyền, xem số đề chờ duyệt).
   Cần core/qt-khung.js đã vá (cổng đăng nhập cho HS trợ giúp, QT.laTG). */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
const TG = { ds: null, hs: [], lop: [], loi: "", chon: new Set(), dangTai: null };
const tgChuaCo = (e) => /does not exist|schema cache|not find|PGRST20[0-9]|42P01|42883/i.test((e && (e.message || e.code)) || "");
const TG_CHUA = "Máy chủ chưa có chức năng HS trợ giúp. Thầy duyệt thẻ Supabase (mig26) là dùng được.";
const tgSo = (a, b) => String(a || "").localeCompare(String(b || ""), "vi", { numeric: true });
const tgDN = (e) => { e = String(e || ""); return e.endsWith("@hs.hoccungthayphong.local") ? e.slice(0, -26) : e; };
const laTG = () => !!(QT.laTG || document.body.classList.contains("la-tg"));

/* ---------- giao diện chung ---------- */
(function tgCss() {
  if (document.getElementById("tgCss")) return;
  const s = document.createElement("style"); s.id = "tgCss";
  s.textContent = [
    /* HS trợ giúp: chỉ 3 nút Danh sách đề, Soạn đề mới, Ngân hàng */
    'body.la-tg .side button[data-v]:not([data-v="list"]):not([data-v="new"]):not([data-v="bank"]):not([data-v="tgtin"]){display:none!important}',
    "body.la-tg #vHome,body.la-tg #lChatBtn,body.la-tg #gvChat,body.la-tg #tgFm{display:none!important}",
    ".tg-bao{margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--accent,#e9801a) 40%,var(--line,#ddd));background:color-mix(in srgb,var(--accent,#e9801a) 9%,var(--surface,#fff));color:var(--ink,#14261c);font-size:.92rem;line-height:1.5}",
    ".tg-bao b{color:var(--ink,#14261c)}",
    "body:not(.la-tg) .tg-bao{display:none}",
    "body.la-tg .tg-an{display:none!important}",
    ".tg-sao{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;font-size:.78rem;font-weight:700;background:color-mix(in srgb,#f5b400 22%,var(--surface,#fff));color:var(--ink,#14261c);white-space:nowrap}",
    "#tgFm .tg-ds-chon{max-height:340px}",
    "#tgFm .fm-chan{gap:8px;flex-wrap:wrap}",
    "#tgFm .tg-quyen{margin:0 0 10px;padding-left:20px;font-size:.9rem;line-height:1.6}",
    "@media (max-width:699px){#tgFm .fm-chan .btn{flex:1 1 100%}#tgFm .tg-quyen{font-size:.86rem}}"
  ].join("\n");
  document.head.appendChild(s);
})();
function tgBao(sec, html) {
  const s = QT.$(sec); if (!s || s.querySelector(":scope > .tg-bao")) return;
  const d = document.createElement("div"); d.className = "tg-bao"; d.setAttribute("role", "note"); d.innerHTML = html;
  const head = s.querySelector(":scope > .head"); if (head) head.after(d); else s.prepend(d);
}

/* ---------- 1) HS trợ giúp: khóa các ô của trang soạn đề ---------- */
/* đề đang mở trong trang soạn là của em? (đề mới chưa lưu = của em) */
function tgDeCuaEm() { const c = QT.cur, toi = window.HCTP && window.HCTP.nguoi && window.HCTP.nguoi.id; return !c || !c.id || !c.tao_boi || c.tao_boi === toi; }
function tgChiXem() { const ed = QT.$("#vEdit"); if (!ed) return; const xem = laTG() && !tgDeCuaEm(); let b = ed.querySelector(":scope > .tg-xem");
  if (xem && !b) { b = document.createElement("div"); b.className = "tg-bao tg-xem"; b.setAttribute("role", "note"); b.innerHTML = "👁 <b>Đề của thầy cô: em chỉ xem.</b> Muốn sửa, em về Danh sách đề, bấm ⋯ → <b>Nhân bản đề để em sửa</b>."; const h = ed.querySelector(":scope > .head"); if (h) h.after(b); else ed.prepend(b); }
  if (!xem && b) b.remove(); const sv = QT.$("#btnSave"); if (sv) { if (xem) { sv.disabled = true; sv.dataset.tgKhoa = "1"; sv.title = "Đề của thầy cô, em chỉ xem"; } else if (sv.dataset.tgKhoa) { delete sv.dataset.tgKhoa; sv.disabled = false; sv.title = ""; } } }
function tgKhoaSoan() {
  if (!laTG()) return; tgChiXem();
  const cd = QT.$("#fCheDo");
  if (cd) { [...cd.options].forEach((o) => { o.disabled = o.value !== "luyen_tap"; });
    if (cd.value !== "luyen_tap") { cd.value = "luyen_tap"; cd.dispatchEvent(new Event("change", { bubbles: true })); }
    cd.disabled = true; cd.title = "HS trợ giúp chỉ soạn đề luyện tập"; }
  /* 24/12 (thầy Phong: "soạn đề của hs giống của quản trị chỉ khác là không được soạn đề thi"): em tự bật/tắt "Hiện đề cho học sinh" */
  const ck = QT.$("#fCongKhai"); if (ck && ck.dataset.tgKhoa) { ck.disabled = false; ck.title = ""; delete ck.dataset.tgKhoa; }
  const sd = QT.$("#fSoDiemCot"); if (sd) { sd.value = ""; const o = sd.closest(".field, .fm-o"); if (o) o.classList.add("tg-an"); }
  const mp = QT.$("#fMaPhong"); if (mp) { mp.value = ""; const o = mp.closest(".field, .fm-o"); if (o) o.classList.add("tg-an"); }
}
function tgGanHS() {
  tgBao("#vList", "🧑‍🎓 <b>Em đang dùng quyền HS trợ giúp.</b> Danh sách có mọi đề luyện tập (đề thi của thầy cô không hiện). Đề ghi “Đề của thầy cô” em chỉ xem; muốn sửa thì bấm ⋯ → Nhân bản. Em soạn đề luyện tập giống thầy cô: tick “Hiện đề cho học sinh” để mở cho các bạn, bỏ tick để ẩn; đề đang hiện em vẫn sửa, xóa được.");
  tgBao("#vEdit", "🧑‍🎓 <b>Soạn đề luyện tập (HS trợ giúp).</b> Đề luôn là đề luyện tập (em không soạn đề thi). Tick “Hiện đề cho học sinh” là các bạn thấy đề ngay. Em soạn câu, nhập Word/Excel, lấy câu từ ngân hàng giống trang của thầy cô.");
  tgBao("#vBank", "🧑‍🎓 <b>Ngân hàng câu hỏi (HS trợ giúp).</b> Em xem được cả ngân hàng câu hỏi chung để lấy câu vào đề luyện tập. Em chỉ sửa, xóa được câu em tải lên (câu của thầy cô ghi “Câu của thầy cô”). Thầy cô và quản trị xem được câu em tải lên để dùng chung.");
  tgKhoaSoan();
}
(function tgTheoDoi() {
  const ed = QT.$("#vEdit");
  if (ed && typeof MutationObserver === "function") new MutationObserver(() => { if (!ed.hidden && laTG()) { tgKhoaSoan(); setTimeout(tgKhoaSoan, 120); setTimeout(tgKhoaSoan, 450); setTimeout(tgKhoaSoan, 1000); setTimeout(tgKhoaSoan, 2000); } }).observe(ed, { attributes: true, attributeFilter: ["hidden"] });
  /* trước khi bấm Lưu đề: khóa lại lần nữa (pha bắt, chạy trước nút) */
  document.addEventListener("click", (e) => { if (!(laTG() && e.target && e.target.closest && e.target.closest("#btnSave"))) return;
    if (!tgDeCuaEm()) { e.preventDefault(); e.stopImmediatePropagation(); if (QT.toast) QT.toast("Đề này của thầy cô, em chỉ xem. Muốn sửa, em về Danh sách đề, bấm ⋯ → Nhân bản đề."); return; }
    tgKhoaSoan(); }, true);
  if (typeof MutationObserver === "function") new MutationObserver(() => { if (laTG()) tgGanHS(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  if (laTG()) tgGanHS();
})();

/* ---------- 2) Thầy cô: cấp / bỏ quyền HS trợ giúp ---------- */
function tgKhung() {
  const host = QT.$("#hsLopHoc"); if (!host || QT.$("#tgFm")) return;
  const fm = QT.el("div", "fm"); fm.id = "tgFm";
  fm.innerHTML = '<div class="fm-hd"><span class="fm-ic" aria-hidden="true">⭐</span><h2>Học sinh trợ giúp</h2></div>' +
    '<div class="fm-than"><ul class="tg-quyen">' +
    "<li>HS trợ giúp vẫn là học sinh (vẫn ở lớp, vẫn làm bài, điểm vào sổ như các bạn).</li>" +
    "<li>Được: vào trang quản trị để <b>soạn đề luyện tập</b> (giống trang soạn đề của thầy cô) và <b>tải câu lên ngân hàng</b>.</li>" +
    "<li>Em tự bật “Hiện đề cho học sinh” cho đề luyện tập của em (như thầy cô); thầy cô vẫn ẩn, sửa, xóa được đề em soạn.</li>" +
    "<li>Không được: xem đề thi, câu hỏi của thầy cô; xem điểm, bài làm của bạn khác.</li></ul>" +
    '<div class="fm-luoi"><div class="fm-o"><label for="tgLop">Lớp</label><select class="inp" id="tgLop"><option value="">Chọn lớp...</option></select></div>' +
    '<div class="fm-o"><label for="tgTim">Tìm tên hoặc tên đăng nhập</label><input class="inp" id="tgTim" type="search" placeholder="Gõ vài chữ của tên"></div></div>' +
    '<div class="tblwrap fm-bang tg-ds-chon"><table><thead><tr><th class="ck"><input type="checkbox" id="tgHet" aria-label="Chọn tất cả học sinh đang hiện"></th><th class="num">STT</th><th>Họ và tên</th><th>Tên đăng nhập</th></tr></thead><tbody id="tgChon"></tbody></table></div>' +
    '<div class="fm-chan"><button class="btn" type="button" id="tgCap" disabled>⭐ Cấp quyền HS trợ giúp</button><p class="hint" id="tgDem">Chọn lớp rồi tích các em cần cấp quyền.</p></div></div>' +
    '<div class="fm-kq"><p class="fm-nguon" id="tgTong">Đang tải...</p><div class="tblwrap fm-bang"><table><thead><tr><th class="num">STT</th><th>Họ và tên</th><th>Lớp</th><th>Cấp bởi</th><th class="num">Đề luyện tập</th><th class="num">Câu ngân hàng</th><th><span class="sr">Thao tác</span></th></tr></thead><tbody id="tgBody"></tbody></table></div></div>';
  host.appendChild(fm);
  QT.$("#tgLop").addEventListener("change", () => { TG.chon.clear(); tgVeChon(); });
  QT.$("#tgTim").addEventListener("input", tgVeChon);
  QT.$("#tgHet").addEventListener("change", (e) => { tgLoc().forEach((h) => (e.target.checked ? TG.chon.add(h.id) : TG.chon.delete(h.id))); tgVeChon(); });
  QT.$("#tgCap").addEventListener("click", tgCap);
}
async function tgTai() {
  if (TG.dangTai) return TG.dangTai;
  TG.dangTai = (async () => {
    tgKhung(); if (!QT.$("#tgFm")) return; QT.$("#tgTong").textContent = "Đang tải...";
    const [a, b, c] = await Promise.all([QT.sb.rpc("ds_tro_giup"), QT.sb.rpc("ds_hs_xep_lop", { p_lop: null }), QT.sb.from("lop_hoc").select("ten").order("ten")]);
    if (a.error) { TG.ds = null; TG.loi = tgChuaCo(a.error) ? TG_CHUA : QT.viErr(a.error); } else { TG.ds = a.data || []; TG.loi = ""; }
    TG.hs = b.error ? [] : (b.data || []).filter((x) => !x.vai_tro || x.vai_tro === "hoc_sinh");
    TG.lop = [...new Set([...(c.error ? [] : (c.data || []).map((x) => x.ten)), ...TG.hs.map((h) => h.lop).filter(Boolean)])].sort(tgSo);
    tgVeDs(); tgVeLop(); tgVeChon();
  })().finally(() => { TG.dangTai = null; });
  return TG.dangTai;
}
function tgVeDs() {
  const tb = QT.$("#tgBody"); if (!tb) return; tb.innerHTML = "";
  if (TG.loi) { QT.$("#tgTong").textContent = TG.loi; QT.emptyRow(tb, 7, "Chưa đọc được danh sách HS trợ giúp."); QT.$("#tgCap").disabled = true; return; }
  const ds = (TG.ds || []).slice().sort((x, y) => tgSo(x.lop, y.lop) || tgSo(x.ho_ten, y.ho_ten));
  const cho = ds.reduce((n, x) => n + (x.so_de_cho_duyet || 0), 0);
  QT.$("#tgTong").textContent = ds.length ? ds.length + " HS trợ giúp" + (cho ? " · " + cho + " đề luyện tập đang ẩn (xem ở Danh sách đề)" : "") : "Chưa có HS trợ giúp nào. Chọn lớp và tích các em ở trên để cấp quyền.";
  if (!ds.length) return QT.emptyRow(tb, 7, "Chưa có HS trợ giúp nào.");
  ds.forEach((x, i) => {
    const tr = QT.el("tr"), ten = QT.el("td", "fm-ten", x.ho_ten || tgDN(x.email)); ten.appendChild(QT.el("span", "tg-sao", "⭐ Trợ giúp"));
    ten.appendChild(QT.el("div", "hint", tgDN(x.email)));
    const de = QT.el("td", "num", String(x.so_de || 0)); if (x.so_de_cho_duyet) { de.append(" "); const a = QT.el("a", "pill o", x.so_de_cho_duyet + " đang ẩn"); a.href = "#list"; de.appendChild(a); }
    const cuoi = QT.el("td", "fm-cuoi");
    if (x.cua_toi) cuoi.appendChild(QT.btn("Bỏ quyền", "btn alt sm", () => tgBo(x), "Bỏ quyền HS trợ giúp của " + (x.ho_ten || tgDN(x.email))));
    else cuoi.appendChild(QT.el("span", "hint", "Thầy cô khác cấp"));
    tr.append(QT.el("td", "num", String(i + 1)), ten, QT.el("td", "", x.lop || "Khách"), QT.el("td", "hint", x.cap_boi_ten || "–"), de, QT.el("td", "num", String(x.so_cau_ngan_hang || 0)), cuoi);
    tb.appendChild(tr);
  });
}
function tgVeLop() {
  const s = QT.$("#tgLop"); if (!s) return; const v = s.value; s.innerHTML = ""; s.appendChild(new Option("Chọn lớp...", ""));
  const dem = new Map(); TG.hs.forEach((h) => { const l = h.lop || "__"; dem.set(l, (dem.get(l) || 0) + 1); });
  TG.lop.forEach((l) => s.appendChild(new Option("Lớp " + l + " (" + (dem.get(l) || 0) + ")", l)));
  if (dem.get("__")) s.appendChild(new Option("Chưa có lớp (" + dem.get("__") + ")", "__"));
  if ([...s.options].some((o) => o.value === v)) s.value = v;
}
function tgLoc() {
  const lop = QT.$("#tgLop")?.value || "", q = QT.D && QT.D.boDau ? QT.D.boDau((QT.$("#tgTim")?.value || "").trim()) : (QT.$("#tgTim")?.value || "").trim().toLowerCase();
  if (!lop) return [];
  const co = new Set((TG.ds || []).map((x) => x.hs_id));
  const bd = (t) => (QT.D && QT.D.boDau ? QT.D.boDau(t) : String(t).toLowerCase());
  return TG.hs.filter((h) => (h.lop || "__") === lop && !co.has(h.id) && (!q || bd((h.ho_ten || "") + " " + (h.email || "")).includes(q)))
    .sort((a, b) => tgSo(a.ho_ten, b.ho_ten));
}
function tgVeChon() {
  const tb = QT.$("#tgChon"); if (!tb) return; tb.innerHTML = ""; const rs = tgLoc(), het = QT.$("#tgHet");
  [...TG.chon].forEach((id) => { if (!rs.some((h) => h.id === id)) TG.chon.delete(id); });
  het.checked = rs.length > 0 && rs.every((h) => TG.chon.has(h.id)); het.indeterminate = !het.checked && rs.some((h) => TG.chon.has(h.id)); het.disabled = !rs.length;
  if (!QT.$("#tgLop").value) QT.emptyRow(tb, 4, "Chọn lớp để thấy học sinh.");
  else if (!rs.length) QT.emptyRow(tb, 4, "Không còn em nào để cấp quyền ở lớp này (các em đã là HS trợ giúp hoặc không khớp tìm kiếm).");
  rs.forEach((h, i) => {
    const tr = QT.el("tr", TG.chon.has(h.id) ? "chon" : ""), c0 = QT.el("td", "ck"), cb = QT.el("input"); cb.type = "checkbox"; cb.checked = TG.chon.has(h.id);
    cb.setAttribute("aria-label", "Chọn " + (h.ho_ten || tgDN(h.email)));
    cb.addEventListener("change", () => { cb.checked ? TG.chon.add(h.id) : TG.chon.delete(h.id); tr.classList.toggle("chon", cb.checked); tgNut(); });
    c0.appendChild(cb); tr.append(c0, QT.el("td", "num", String(i + 1)), QT.el("td", "fm-ten", h.ho_ten || "(chưa ghi tên)"), QT.el("td", "hint", tgDN(h.email))); tb.appendChild(tr);
  });
  tgNut();
}
function tgNut() {
  const n = TG.chon.size, b = QT.$("#tgCap"); if (!b) return;
  b.disabled = !n || !!TG.loi; b.textContent = "⭐ Cấp quyền HS trợ giúp" + (n ? " (" + n + " em)" : "");
  QT.$("#tgDem").textContent = TG.loi ? TG.loi : n ? "Đã chọn " + n + " em." : "Chọn lớp rồi tích các em cần cấp quyền.";
}
function tgHop(...ds) { const d = QT.el("div"); ds.forEach((t) => d.appendChild(QT.el("p", "", t))); return d; }
async function tgCap() {
  const rs = TG.hs.filter((h) => TG.chon.has(h.id)); if (!rs.length) return;
  const ten = rs.slice(0, 6).map((h) => h.ho_ten || tgDN(h.email)).join(", ") + (rs.length > 6 ? " và " + (rs.length - 6) + " em nữa" : "");
  if (!(await QT.dialog("Cấp quyền HS trợ giúp cho " + rs.length + " em?", tgHop(ten + ".",
    "Các em được soạn đề luyện tập (tự hiện, ẩn đề như thầy cô) và tải câu lên ngân hàng. Các em không xem được đề thi của thầy cô và điểm của bạn khác.",
    "Các em đăng nhập trang quản trị bằng tài khoản học sinh của mình."), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Cấp quyền", v: 1 }]))) return;
  const b = QT.$("#tgCap"); b.disabled = true;
  try {
    const { data, error } = await QT.sb.rpc("dat_tro_giup", { p_ids: rs.map((h) => h.id), p_bat: true });
    if (error) return QT.toast(tgChuaCo(error) ? TG_CHUA : QT.viErr(error));
    TG.chon.clear(); QT.$("#tgTim").value = "";
    QT.toast("Đã cấp quyền HS trợ giúp cho " + (Number(data) || 0) + " em: " + ten + ". Các em đã có trong danh sách HS trợ giúp bên dưới.");
    await tgTai(); const kq = QT.$("#tgTong"); if (kq && kq.scrollIntoView) try { kq.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
  } finally { tgNut(); }
}
async function tgBo(x) {
  const ten = x.ho_ten || tgDN(x.email);
  if (!(await QT.dialog("Bỏ quyền HS trợ giúp của " + ten + "?", tgHop("Em trở lại là học sinh bình thường, không vào trang quản trị được nữa.",
    "Đề luyện tập và câu ngân hàng em đã soạn vẫn giữ; thầy cô và quản trị vẫn thấy để dùng hoặc xóa."), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Bỏ quyền", v: 1, cls: "danger" }]))) return;
  const { error } = await QT.sb.rpc("dat_tro_giup", { p_ids: [x.hs_id], p_bat: false });
  if (error) return QT.toast(tgChuaCo(error) ? TG_CHUA : QT.viErr(error));
  QT.toast("Đã bỏ quyền HS trợ giúp của " + ten + "."); tgTai();
}
(function tgGanGV() {
  const sec = QT.$("#vHS"); if (!sec) return;
  const mo = () => { if (!sec.hidden && !laTG() && QT.$("#hsLopHoc") && !QT.$("#hsLopHoc").hidden) tgTai(); };
  if (typeof MutationObserver === "function") { new MutationObserver(mo).observe(sec, { attributes: true, attributeFilter: ["hidden"] });
    const lh = QT.$("#hsLopHoc"); if (lh) new MutationObserver(mo).observe(lh, { attributes: true, attributeFilter: ["hidden"] }); }
  if (!laTG()) tgKhung(); mo();
})();

/* ---------- 3) HS trợ giúp nhắn tin với quản trị viên (23/12 chiều) ----------
   Mục “Nhắn quản trị” chỉ hiện cho HS trợ giúp. Em vẫn là học sinh nên dùng chung bảng tin_nhan (hs = em, gv = quản trị viên):
   quản trị viên đọc và trả lời ngay trong mục Tin nhắn của mình như với học sinh khác.
   Khung chat kiểu Zalo (chat18_core.js bản C18Z): tệp PDF/Word, tin thoại, trả lời, thu hồi, ghim, tìm.
   Danh sách quản trị viên: RPC ds_quan_tri_nhan (SQL mig27). Máy chủ (RLS) chỉ cho em đọc, gửi tin của chính em. */
const TGT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/><path d="M12 8v5M12 16h.01"/></svg>';
const TGT = { uid: null, ds: null, qt: null, tin: [], k: null, kenh: null, go: null, loi: "", chua: false, dem: 0, phien: 0 };
(function tgtCss() {
  if (document.getElementById("tgtCss")) return;
  const s = document.createElement("style"); s.id = "tgtCss";
  s.textContent = [
    'body:not(.la-tg) .side button[data-v="tgtin"],body:not(.la-tg) a.hd-the[href="#tgtin"]{display:none!important}',
    "#vTgTin .tgt-wrap{display:flex;flex-direction:column;height:calc(100vh - 190px);height:calc(100dvh - 190px);min-height:420px;border:1px solid var(--line,#ddd);border-radius:18px;background:var(--surface,#fff);overflow:hidden}",
    "#vTgTin .tgt-hd{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line,#ddd)}",
    "#vTgTin .tgt-hd .tgt-ten{flex:1;min-width:0;display:flex;flex-direction:column}#vTgTin .tgt-hd b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "#vTgTin .tgt-hd small{color:var(--muted,#6b7a72);font-size:.8rem}",
    "#vTgTin .tgt-chon{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 0;scrollbar-width:none}#vTgTin .tgt-chon::-webkit-scrollbar{display:none}",
    "#vTgTin .tgt-chon button{flex:0 0 auto;border:1px solid var(--line,#ddd);background:transparent;color:inherit;border-radius:999px;padding:5px 12px;font:inherit;font-size:.86rem;cursor:pointer}",
    '#vTgTin .tgt-chon button[aria-pressed="true"]{background:var(--brand,#0f5a3c);border-color:var(--brand,#0f5a3c);color:#fff}',
    "#vTgTin .tgt-cho{margin:auto;max-width:340px;text-align:center;color:var(--muted,#6b7a72);padding:20px;line-height:1.55}",
    "#vTgTin .c18{flex:1}",
    "@media (max-width:699px){#vTgTin .tgt-wrap{height:calc(100dvh - 210px);min-height:400px;border-radius:14px}#vTgTin .tgt-hd{padding:8px 10px}#vTgTin .head p{display:none}}"
  ].join("\n");
  document.head.appendChild(s);
})();
const tgtSec = QT.dangKyTab ? QT.dangKyTab({ v: "tgtin", id: "vTgTin", title: "Nhắn quản trị", svg: TGT_SVG, sau: "bank", mo_tab: () => tgtMo() }) : null;
(function tgtNut() {
  const b = QT.$('.side button[data-v="tgtin"]'); if (!b) return;
  b.appendChild(QT.el("span", "", "Nhắn quản trị")); const d = QT.el("span", "cnt-do tgt-dem", "0"); d.hidden = true; b.appendChild(d);
})();
function tgtDem(n) {
  TGT.dem = Math.max(0, n || 0);
  document.querySelectorAll(".tgt-dem").forEach((d) => { d.textContent = TGT.dem > 99 ? "99+" : String(TGT.dem); d.hidden = !TGT.dem; });
}
function tgtKhung() {
  if (!tgtSec || tgtSec.querySelector(".tgt-wrap")) return;
  tgtSec.innerHTML = '<div class="head"><div><h1>Nhắn quản trị</h1><p>Hỏi, báo việc với quản trị viên: gửi chữ, ảnh, tệp PDF/Word, tin thoại.</p></div></div>' +
    '<div class="tgt-wrap"><div class="tgt-hd"><span class="tgt-av"></span><span class="tgt-ten"><b>Quản trị viên</b><small>Đang tải…</small></span></div><div class="tgt-chon" hidden></div><div class="tgt-than"><p class="tgt-cho">Đang tải…</p></div></div>';
  const C = window.Chat18; if (!C) return;
  TGT.k = C.tao({
    idList: "tgtMsgs", uid: TGT.uid, goTen: "Quản trị viên",
    rong: "Em chào thầy cô quản trị và nêu việc cần hỏi nhé 👋 Có thể gửi ảnh 📷, tệp PDF/Word 📎 hoặc tin thoại 🎤.", placeholder: "Nhắn quản trị viên, Enter để gửi",
    toi: (m) => !m.tu_gv, tenBen: () => (TGT.qt && TGT.qt.ho_ten) || "Quản trị viên", idBen: () => (TGT.qt && TGT.qt.id) || "qt", daXem: (m) => !!m.da_xem_luc,
    onGui: (t) => tgtChen({ noi_dung: t }),
    onAnh: async (f) => { const url = await C.taiAnh(QT.sb, TGT.uid, f);
      try { await tgtChen({ noi_dung: C.ANH_TXT, anh: url }); } catch (e) { try { await QT.sb.storage.from("tin-nhan").remove([url.slice(C.URL_ANH.length)]); } catch (x) {} throw e; } },
    onCam: async (m, e) => { const { error } = await QT.sb.rpc("tha_cam_xuc", { p_bang: "tin_nhan", p_id: m.id, p_emoji: e }); if (error) throw error; },
    onGo: (dung) => { if (TGT.go) TGT.go.bao(dung); },
    chen: (row) => tgtChen(row), sb: () => QT.sb, cuoc: () => (TGT.uid && TGT.qt ? { hs: TGT.uid, gv: TGT.qt.id } : null),
  });
  TGT.k.root.hidden = true; tgtSec.querySelector(".tgt-wrap").appendChild(TGT.k.root);
}
function tgtDau(t, phu) { const w = tgtSec && tgtSec.querySelector(".tgt-hd"); if (!w) return; w.querySelector("b").textContent = t; w.querySelector("small").textContent = phu || "";
  const av = w.querySelector(".tgt-av"); av.textContent = ""; if (window.Chat18 && TGT.qt) av.appendChild(window.Chat18.avatar(TGT.qt.ho_ten || "Quản trị", TGT.qt.id)); }
function tgtCho(t) { const th = tgtSec && tgtSec.querySelector(".tgt-than"); if (!th) return; th.hidden = !t; th.textContent = ""; if (t) th.appendChild(QT.el("p", "tgt-cho", t)); if (TGT.k) TGT.k.root.hidden = !!t; }
async function tgtTaiDs() {
  const { data, error } = await QT.sb.rpc("ds_quan_tri_nhan");
  if (error) { TGT.chua = tgChuaCo(error); TGT.loi = TGT.chua ? "Máy chủ chưa có chức năng nhắn quản trị. Thầy duyệt thẻ Supabase (mig27) là dùng được." : "Chưa tải được danh sách quản trị viên. " + QT.viErr(error); TGT.ds = []; return; }
  TGT.chua = false; TGT.loi = ""; TGT.ds = Array.isArray(data) ? data : [];
}
async function tgtMo() {
  if (!laTG()) { location.hash = "tin"; return; }
  if (!TGT.uid && QT.user && QT.user.id) tgtBatDau(QT.user.id);
  QT.show("vTgTin"); tgtKhung();
  if (!TGT.uid) { tgtCho("Em đăng nhập lại rồi mở mục này nhé."); return; }
  if (!window.Chat18) { tgtCho("Chưa tải được khung chat. Em tải lại trang nhé."); return; }
  const ph = ++TGT.phien;
  if (!TGT.ds) { tgtCho("Đang tải…"); await tgtTaiDs(); if (ph !== TGT.phien) return; }
  if (TGT.loi) { tgtDau("Quản trị viên", ""); tgtCho(TGT.loi); return; }
  if (!TGT.ds.length) { tgtDau("Quản trị viên", ""); tgtCho("Chưa có quản trị viên nào nhận tin nhắn."); return; }
  const chon = tgtSec.querySelector(".tgt-chon"); chon.hidden = TGT.ds.length < 2; chon.textContent = "";
  TGT.ds.forEach((q) => { const b = QT.el("button", "", q.ho_ten || "Quản trị viên"); b.type = "button"; b.setAttribute("aria-pressed", String(!!TGT.qt && TGT.qt.id === q.id)); b.addEventListener("click", () => tgtChonQT(q)); chon.appendChild(b); });
  if (!TGT.qt || !TGT.ds.some((q) => q.id === TGT.qt.id)) await tgtChonQT(TGT.ds[0]); else { tgtCho(""); TGT.k.ve(TGT.tin, true); tgtDaXem(); TGT.k.focus(); }
}
function tgtBoKenh() {
  if (TGT.kenh) { try { QT.sb.removeChannel(TGT.kenh); } catch (e) {} TGT.kenh = null; }
  if (TGT.go) { try { TGT.go.dong(); } catch (e) {} TGT.go = null; }
}
async function tgtChonQT(q) {
  TGT.qt = q; TGT.tin = []; TGT.k.loi(""); TGT.k.dangGo(false);
  tgtSec.querySelectorAll(".tgt-chon button").forEach((b, i) => b.setAttribute("aria-pressed", String(TGT.ds[i] && TGT.ds[i].id === q.id)));
  tgtDau(q.ho_ten || "Quản trị viên", "Quản trị viên"); tgtCho("");
  const uid = TGT.uid, gid = q.id;
  const { data, error } = await QT.sb.from("tin_nhan").select("*").eq("hs", uid).eq("gv", gid).order("tao_luc", { ascending: false }).limit(200);
  if (TGT.uid !== uid || !TGT.qt || TGT.qt.id !== gid) return;
  if (error) { TGT.k.loi(window.Chat18.chuaCai(error) ? window.Chat18.CHUA_CAI + "." : "Chưa tải được tin nhắn. " + QT.viErr(error)); }
  TGT.tin = (Array.isArray(data) ? data : []).slice().reverse(); TGT.k.ve(TGT.tin, true); tgtDaXem(); TGT.k.focus();
  if (TGT.go) { try { TGT.go.dong(); } catch (e) {} }
  TGT.go = window.Chat18.kenhGo(QT.sb, "chat:" + uid + ":" + gid, false, (x) => { if (TGT.qt && TGT.qt.id === gid) TGT.k.dangGo(x); });
}
function tgtNhan(m) {
  if (!m || m.hs !== TGT.uid) return;
  if (!TGT.qt || m.gv !== TGT.qt.id) { if (m.tu_gv && !m.da_xem_luc) tgtDemLai(); return; }
  const i = TGT.tin.findIndex((x) => x.id === m.id), moi = i < 0;
  if (moi) TGT.tin.push(m); else TGT.tin[i] = Object.assign({}, TGT.tin[i], m);
  TGT.tin.sort((a, b) => new Date(a.tao_luc) - new Date(b.tao_luc) || a.id - b.id);
  if (moi && m.tu_gv) { TGT.k.dangGo(false); if (!tgtDangMo() && QT.toast) QT.toast("💬 Quản trị viên vừa nhắn: " + window.Chat18.xemTruoc(m).slice(0, 80)); }
  TGT.k.ve(TGT.tin); if (moi && m.tu_gv) { if (tgtDangMo()) tgtDaXem(); else tgtDem(TGT.dem + 1); }
}
function tgtDangMo() { return !!tgtSec && !tgtSec.hidden && !document.hidden; }
function tgtDaXem() {
  if (!TGT.qt || !tgtDangMo()) return;
  const chua = TGT.tin.filter((m) => m.tu_gv && !m.da_xem_luc); if (!chua.length) return tgtDemLai();
  const now = new Date().toISOString(); chua.forEach((m) => (m.da_xem_luc = now));
  QT.sb.rpc("da_xem_tin", { p_hs: TGT.uid, p_gv: TGT.qt.id }).then(() => tgtDemLai(), () => {});
}
async function tgtDemLai() {
  const uid = TGT.uid; if (!uid) return tgtDem(0);
  try { if (!TGT.ds) await tgtTaiDs(); if (uid !== TGT.uid) return;
    const ids = (TGT.ds || []).map((q) => q.id); if (!ids.length) return tgtDem(0); /* chỉ đếm tin của quản trị viên (tin thầy cô khác em xem ở trang chủ) */
    const { count, error } = await QT.sb.from("tin_nhan").select("id", { count: "exact", head: true }).eq("hs", uid).in("gv", ids).eq("tu_gv", true).is("da_xem_luc", null);
    if (!error && uid === TGT.uid) tgtDem(count || 0); } catch (e) {}
}
async function tgtChen(row) {
  if (!TGT.qt || !TGT.uid) throw new Error("Em chọn quản trị viên trước nhé.");
  const { data, error } = await QT.sb.from("tin_nhan").insert(Object.assign({}, row, { hs: TGT.uid, gv: TGT.qt.id, tu_gv: false })).select().single();
  if (error) throw new Error(/nhanh|quá nhiều|chờ/i.test(error.message || "") ? error.message : window.Chat18 && window.Chat18.chuaCai(error) ? window.Chat18.CHUA_CAI + "." : "Chưa gửi được. " + QT.viErr(error));
  tgtNhan(data); return data;
}
function tgtBatDau(uid) {
  if (TGT.uid === uid) return; tgtDung(); TGT.uid = uid; if (TGT.k) TGT.k.uid = uid;
  try {
    TGT.kenh = QT.sb.channel("tn-tg-" + uid).on("postgres_changes", { event: "*", schema: "public", table: "tin_nhan", filter: "hs=eq." + uid }, (ev) => {
      if (ev.eventType === "DELETE") { const id = ev.old && ev.old.id; TGT.tin = TGT.tin.filter((x) => x.id !== id); if (TGT.k) TGT.k.ve(TGT.tin); } else tgtNhan(ev.new);
    }).subscribe(() => {});
  } catch (e) { TGT.kenh = null; }
  tgtDemLai();
}
function tgtDung() { tgtBoKenh(); TGT.uid = null; TGT.qt = null; TGT.ds = null; TGT.tin = []; TGT.loi = ""; tgtDem(0); if (TGT.k) { TGT.k.uid = null; TGT.k.ve([]); } }
addEventListener("hctp:nguoi", (e) => { const n = e.detail; if (n && n.id && n.tro_giup) tgtBatDau(n.id); else tgtDung(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && TGT.uid && tgtDangMo()) tgtDaXem(); });
(function tgtLucNap() { const n = window.HCTP && window.HCTP.nguoi; if (n && n.id && (n.tro_giup || laTG())) tgtBatDau(n.id); })();

/* ---------- 4) Trợ lý ---------- */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
  { t: "HS trợ giúp: cấp quyền cho học sinh soạn đề luyện tập", go: "hs",
    k: "doi vai tro hs tro giup hoc sinh tro giup cap quyen hoc sinh soan de nho hoc sinh upload ngan hang de luyen tap quan tri hoc sinh quyen tren hoc sinh duoi giao vien bo quyen",
    b: "HS trợ giúp là học sinh được thầy cô cấp thêm quyền (trên học sinh, dưới giáo viên).\nCấp quyền một em: “Người dùng” → bấm “Vai trò” ở dòng của em → chọn “⭐ HS trợ giúp” → Lưu. Cấp nhiều em một lúc: “Lớp học & học sinh” → “🏫 Lớp học” → thẻ “⭐ Học sinh trợ giúp”: chọn lớp, tích em, bấm “⭐ Cấp quyền HS trợ giúp”. Bỏ quyền: chọn lại “🎒 Học sinh” trong hộp Vai trò, hoặc bấm “Bỏ quyền” ở thẻ Học sinh trợ giúp.\nHS trợ giúp được: vào trang quản trị bằng tài khoản học sinh của mình, soạn đề luyện tập (giống trang soạn đề), tự bật “Hiện đề cho học sinh”, tải câu lên ngân hàng.\nKhông được: soạn đề thi, ghi sổ điểm, xem đề thi và câu hỏi của thầy cô, xem điểm và bài làm của bạn khác (máy chủ chặn).\nGiáo viên và quản trị đều cấp được; giáo viên chỉ bỏ được quyền mình đã cấp." },
  { t: "Duyệt đề luyện tập HS trợ giúp soạn", go: "list",
    k: "duyet de hs tro giup de cho duyet mo de hoc sinh soan cong khai de luyen tap cua hoc sinh kiem tra de hoc sinh soan cau ngan hang hoc sinh tai len",
    b: "Đề HS trợ giúp soạn luôn là đề luyện tập. Từ 24/12 em tự bật “Hiện đề cho học sinh” như thầy cô (không soạn được đề thi, không ghi sổ điểm).\n• Thẻ “⭐ Học sinh trợ giúp” ghi số đề đang ẩn của từng em.\n• Thầy cô mở “Danh sách đề”, bấm sửa đề của em để xem lại câu hỏi và đáp án; cần thì bỏ tick “Hiện đề cho học sinh” để ẩn, sửa hoặc xóa đề.\n• Câu em tải lên ngân hàng: thầy cô đã cấp quyền cho em và quản trị xem, sửa, dùng được trong ngân hàng." },
  { t: "Em là HS trợ giúp: làm được gì?", go: "list",
    k: "xem ngan hang chung hs tro giup khong thay ngan hang em la hs tro giup hoc sinh tro giup lam duoc gi soan de luyen tap tai cau ngan hang khong thay de thi khong sua duoc de",
    b: "Em vào trang quản trị bằng tài khoản học sinh của mình. Em thấy 4 mục:\n• Danh sách đề: mọi đề luyện tập (của thầy cô và của em); đề thi của thầy cô không hiện. Đề của thầy cô em chỉ xem, muốn sửa thì bấm ⋯ → Nhân bản.\n• Soạn đề: giống trang của thầy cô (soạn câu, nhập Word/Excel, lấy câu ngân hàng). Đề luôn là đề luyện tập (em không soạn đề thi); tick “Hiện đề cho học sinh” để các bạn thấy, bỏ tick để ẩn. Đề đang hiện em vẫn sửa, xóa được.\n• Ngân hàng câu hỏi: xem cả ngân hàng chung để lấy câu vào đề luyện tập; em chỉ sửa, xóa câu em tải lên.\n• Nhắn quản trị: nhắn tin với quản trị viên.\nEm không xem được đề thi của thầy cô và điểm của bạn khác." },
  { t: "HS trợ giúp nhắn tin với quản trị viên", go: "tgtin",
    k: "nhan quan tri nhan tin quan tri vien hs tro giup hoc sinh tro giup chat voi quan tri hoi quan tri bao viec gui tep pdf word tin thoai doc tin nhan hs tro giup",
    b: "HS trợ giúp: bấm “Nhắn quản trị” ở thanh bên trái (điện thoại: dải nút trên cùng) để nhắn với quản trị viên.\n• Gửi chữ, ảnh 📷, tệp PDF/Word 📎 (tối đa 10 MB), tin thoại 🎤; rê chuột hoặc nhấn giữ một tin để trả lời, chép, ghim, thu hồi (trong 24 giờ). Bấm 🔍 để tìm tin cũ.\n• Có nhiều quản trị viên thì chọn tên ở dòng trên khung chat.\n• Quản trị viên: tin của HS trợ giúp hiện trong mục “Tin nhắn” như tin của học sinh khác, trả lời ngay ở đó." },
]); } catch (e) {}
