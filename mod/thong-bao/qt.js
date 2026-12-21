/* Thông báo và bài đăng.
   Module quản trị "thong-bao-qt" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_tb.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  tbaFm: { get: () => tbaFm, configurable: true, enumerable: true },
  tbaHop: { get: () => tbaHop, configurable: true, enumerable: true },
  tbaO: { get: () => tbaO, configurable: true, enumerable: true },
  tbaThieuBang: { get: () => tbaThieuBang, configurable: true, enumerable: true },
});

/* ===== Thông báo & bài đăng (giáo viên và quản trị) =====
   Thông báo: bảng thong_bao (hiện ở khung bên phải trang chủ, điện thoại là chuông).
   Bài đăng: bảng bai_dang + kho ảnh bai-dang (hiện ở mục "Bài viết mới" trên trang chủ).
   Giáo viên thấy và sửa bài của mình; quản trị thấy và sửa tất cả, bật tắt khung thông báo. */
const TBA = { tab: "tb", tb: [], bd: [], lop: [], ten: {}, khung: true, suaTB: null, suaBD: null, anhMoi: null, anhUrl: "", boAnh: false, dangLuu: false, ghiMo: false };
const TBA_IC_LOA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10v4a1 1 0 0 0 1 1h3l5 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>';
const TBA_IC_BAI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><rect x="6" y="7.5" width="5" height="5" rx="1"/><path d="M14 8h4M14 11h4M6 16h12"/></svg>';
const TBA_THE = /^(b|i|u|strong|em|p|br|ul|ol|li|a|h3|blockquote)$/;
/* Lọc HTML: chỉ giữ b,i,u,strong,em,p,br,ul,ol,li,h3,blockquote và a (href http/https); mọi thứ khác hiện thành chữ. Gọi lại nhiều lần vẫn cho cùng kết quả. */
function tbaEsc(s) { return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function tbaLoc(s) {
  s = String(s ?? ""); let out = "", i = 0, m;
  const chu = (t) => t.replace(/&(?!(#\d{1,7}|#x[0-9a-fA-F]{1,6}|[a-zA-Z][a-zA-Z0-9]{1,31});)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^<>]*?)?)\s*(\/?)>/g;
  while ((m = re.exec(s))) {
    out += chu(s.slice(i, m.index)); i = re.lastIndex;
    const ten = m[2].toLowerCase();
    if (!TBA_THE.test(ten)) { out += chu(m[0]); continue; }
    if (ten === "br") { out += m[1] ? "" : "<br>"; continue; }
    if (m[1]) { out += "</" + ten + ">"; continue; }
    if (ten === "a") {
      const h = /(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(m[3] || ""); const u = (h ? (h[1] ?? h[2] ?? h[3]) : "").replace(/&amp;/gi, "&").trim();
      out += /^https?:\/\/[^\s<>"']+$/i.test(u) ? '<a href="' + tbaEsc(u) + '" target="_blank" rel="noopener noreferrer">' : "<a>"; continue;
    }
    out += "<" + ten + ">";
  }
  return out + chu(s.slice(i));
}
/* Ô soạn dùng chữ thường: dòng trống tách đoạn, "- " danh sách, "1. " danh sách số, "## " tiêu đề nhỏ, "> " trích dẫn; được gõ thêm <b>, <i>, <u>, <a href="...">. */
function tbaVanBanSangHTML(t) {
  t = String(t || "").replace(/\r/g, "").trim(); if (!t) return "";
  const doan = (ds) => {
    if (!ds.length) return "";
    if (/^\s*#{1,3}\s+/.test(ds[0])) return "<h3>" + ds[0].replace(/^\s*#{1,3}\s+/, "") + "</h3>" + doan(ds.slice(1));
    if (/^\s*<\/?(p|ul|ol|li|h3|blockquote)\b/i.test(ds[0]) && ds.length === 1) return ds[0];
    if (ds.every((x) => /^\s*[-•*]\s+/.test(x))) return "<ul>" + ds.map((x) => "<li>" + x.replace(/^\s*[-•*]\s+/, "") + "</li>").join("") + "</ul>";
    if (ds.every((x) => /^\s*\d{1,3}[.)]\s+/.test(x))) return "<ol>" + ds.map((x) => "<li>" + x.replace(/^\s*\d{1,3}[.)]\s+/, "") + "</li>").join("") + "</ol>";
    if (ds.every((x) => /^\s*>/.test(x))) return "<blockquote>" + ds.map((x) => x.replace(/^\s*>\s?/, "")).join("<br>") + "</blockquote>";
    return "<p>" + ds.join("<br>") + "</p>";
  };
  return t.split(/\n\s*\n/).map((d) => doan(d.split("\n").filter((x) => x.trim()))).join("");
}
function tbaHTMLSangVanBan(h) {
  h = tbaLoc(h);
  const t = h.replace(/<a href="([^"]*)" target="_blank" rel="noopener noreferrer">/g, '<a href="$1">')
    .replace(/<ul>([\s\S]*?)<\/ul>/g, (_m, x) => "\n\n" + x.replace(/<li>([\s\S]*?)<\/li>/g, "- $1\n") + "\n")
    .replace(/<ol>([\s\S]*?)<\/ol>/g, (_m, x) => { let n = 0; return "\n\n" + x.replace(/<li>([\s\S]*?)<\/li>/g, (_k, y) => ++n + ". " + y + "\n") + "\n"; })
    .replace(/<h3>([\s\S]*?)<\/h3>/g, "\n\n## $1\n\n")
    .replace(/<blockquote>([\s\S]*?)<\/blockquote>/g, (_m, x) => "\n\n" + x.split("<br>").map((l) => "> " + l).join("\n") + "\n\n")
    .replace(/<\/?p>/g, "\n\n").replace(/<br>/g, "\n").replace(/<\/?li>/g, "")
    .replace(/&lt;(\/?(?:b|i|u|strong|em|p|br|ul|ol|li|a|h3|blockquote)(?:(?:\s|\/)(?:(?!&gt;)[^<>])*)?)&gt;/gi, "\u0001$1\u0002")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\u0001/g, "&lt;").replace(/\u0002/g, "&gt;");
  return t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
const tbaHTML = (t) => tbaLoc(tbaVanBanSangHTML(t));
const tbaUrlAnh = (u) => (/^https:\/\/[^\s<>"']+$/i.test(String(u || "")) ? String(u) : "");
const tbaNgay = (t) => (t ? new Date(t).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "");
const tbaLaToi = (r) => !!(QT.user && r && r.tao_boi === QT.user.id);
const tbaDuocSua = (r) => QT.laQT || tbaLaToi(r);
function tbaThieuBang(e) { const m = String((e && (e.message || e.code)) || ""); return /does not exist|schema cache|42P01|PGRST205|Could not find the table/i.test(m); }
function tbaBaoLoi(e) { if (tbaThieuBang(e)) return "Chức năng này chưa sẵn sàng trên máy chủ (chưa tạo bảng dữ liệu). Thầy cô báo người quản trị trang."; return QT.viErr(e); }
// đường dẫn tệp trong kho bai-dang từ link công khai
function tbaDuongDan(url) { const m = /\/storage\/v1\/object\/public\/bai-dang\/([^?#]+)/.exec(String(url || "")); return m ? decodeURIComponent(m[1]) : ""; }
async function tbaXoaAnh(url) { const p = tbaDuongDan(url); if (!p || !QT.sb.storage) return; try { await QT.sb.storage.from("bai-dang").remove([p]); } catch (e) {} }

const TBA_SEC = QT.dangKyTab({ v: "tb", id: "vTB", title: "Thông báo & bài đăng", svg: TBA_IC_LOA, nhom: "hay", mau: "kc", sau: "hs",
  mo: "Thông báo cho học sinh, bài viết trên trang chủ", mo_tab: (id) => tbaMo(id) });
(() => { const b = QT.$('.side button[data-v="tb"]'); if (b && !b.querySelector("span")) b.appendChild(QT.el("span", "", "Thông báo")); })();

async function tbaMo(id) {
  QT.show("vTB"); QT.setNav("tb"); TBA.tab = id === "bai" ? "bai" : "tb";
  if (!TBA.dung) tbaDung();
  tbaChonTab();
  await tbaTaiLop();
  if (TBA.tab === "bai") await tbaTaiBD(); else await Promise.all([tbaTaiTB(), tbaTaiKhung()]);
  if (TBA.tab !== "bai" && typeof QT.demGan === "function") QT.demGan().catch(() => {});
}
function tbaDung() {
  TBA.dung = true; const v = TBA_SEC; v.innerHTML = ""; v.classList.add("tba");
  const head = QT.el("div", "head"), tt = QT.el("div"); tt.append(QT.el("span", "eyebrow", "Trang chủ"), QT.el("h1", "", "Thông báo & bài đăng")); head.appendChild(tt);
  const tabs = QT.el("div", "tabs tba-tabs"); tabs.setAttribute("role", "tablist"); tabs.setAttribute("aria-label", "Loại nội dung");
  [["tb", "📢 Thông báo"], ["bai", "📰 Bài đăng"]].forEach(([k, t]) => { const b = QT.el("button", "tab", t); b.type = "button"; b.setAttribute("role", "tab"); b.dataset.tba = k; b.id = "tbaTab_" + k;
    b.addEventListener("click", () => { location.hash = k === "bai" ? "tb/bai" : "tb"; }); tabs.appendChild(b); });
  const pTB = QT.el("div", "tba-pane"); pTB.id = "tbaPaneTB"; pTB.setAttribute("role", "tabpanel"); pTB.setAttribute("aria-labelledby", "tbaTab_tb");
  const pBD = QT.el("div", "tba-pane"); pBD.id = "tbaPaneBD"; pBD.setAttribute("role", "tabpanel"); pBD.setAttribute("aria-labelledby", "tbaTab_bai");
  v.append(head, tabs, pTB, pBD);
  tbaDungTB(pTB); tbaDungBD(pBD);
}
function tbaChonTab() {
  QT.$$("#vTB [data-tba]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tba === TBA.tab ? "true" : "false"));
  QT.$("#tbaPaneTB").hidden = TBA.tab !== "tb"; QT.$("#tbaPaneBD").hidden = TBA.tab !== "bai";
}
async function tbaTaiLop() {
  const { data, error } = await QT.sb.from("lop_hoc").select("ten").order("ten");
  TBA.lop = error ? [] : (data || []).map((x) => x.ten).filter(Boolean);
  const s = QT.$("#tbaPhamVi"); if (!s) return; const v = s.value; s.innerHTML = ""; s.appendChild(new Option("Chung (mọi người)", ""));
  TBA.lop.forEach((t) => s.appendChild(new Option("Lớp " + t, t)));
  if (v && ![...s.options].some((o) => o.value === v)) s.appendChild(new Option("Lớp " + v, v)); s.value = v || "";
}
async function tbaTaiTen(ids) {
  const can = [...new Set(ids.filter((x) => x && !(x in TBA.ten)))]; if (!can.length) return;
  const { data, error } = await QT.sb.from("profiles").select("id, ho_ten").in("id", can);
  if (!error) (data || []).forEach((p) => (TBA.ten[p.id] = p.ho_ten || ""));
}
const tbaNguoi = (id) => (QT.user && id === QT.user.id ? "Tôi" : TBA.ten[id] || "Thầy cô khác");

/* ---------- khung hình chung: một .fm ---------- */
function tbaFm(ic, tieu) { const f = QT.el("div", "fm tba-fm"), hd = QT.el("div", "fm-hd"); const i = QT.el("span", "fm-ic"); i.textContent = ic; i.setAttribute("aria-hidden", "true"); const h = QT.el("h2", "", tieu); hd.append(i, h); f.appendChild(hd); f._h = h; return f; }
function tbaO(nhan, ctl, cls, ghi) { const o = QT.el("div", "fm-o" + (cls ? " " + cls : "")), l = QT.el("label", "", nhan); if (ctl.id) l.htmlFor = ctl.id; o.append(l, ctl); if (ghi) o.appendChild(ghi); return o; }
function tbaDem(inp, max) { const s = QT.el("small", "hint tba-dem"); const cn = () => { s.textContent = inp.value.length + "/" + max; s.classList.toggle("vuot", inp.value.length > max); }; inp.addEventListener("input", cn); cn(); s._cn = cn; return s; }
function tbaHop(id, nhan) { const l = QT.el("label", "chk tba-chk"), c = QT.el("input"); c.type = "checkbox"; c.id = id; l.append(c, document.createTextNode(" " + nhan)); return l; }

/* ===================== THÔNG BÁO ===================== */
function tbaDungTB(p) {
  // công tắc khung (chỉ quản trị)
  const k = tbaFm("🧭", "Khung thông báo trên trang chủ"); k.classList.add("chi-qt", "tba-khung"); k.hidden = !QT.laQT; k.id = "tbaKhung";
  const kb = QT.el("div", "fm-than tba-khung-nd"); const sw = QT.el("label", "tba-sw"); const c = QT.el("input"); c.type = "checkbox"; c.id = "tbaKhungBat"; c.setAttribute("role", "switch");
  sw.append(c, QT.el("span", "tba-sw-nut"), QT.el("span", "tba-sw-chu", "Hiện khung thông báo"));
  c.addEventListener("change", () => tbaLuuKhung(c.checked));
  kb.append(sw, QT.el("p", "hint", "Máy tính: khung nằm bên phải trang chủ. Điện thoại, iPad: nút chuông trên thanh menu. Tắt thì học sinh không thấy khung, thông báo vẫn được giữ."));
  k.appendChild(kb);

  const f = tbaFm("📢", "Thêm thông báo"); f.id = "tbaFormTB";
  const luoi = QT.el("div", "fm-luoi");
  const tieu = QT.el("input", "inp"); tieu.id = "tbaTieuDe"; tieu.maxLength = 150; tieu.placeholder = "VD: Lịch kiểm tra giữa kỳ môn Tin học"; tieu.autocomplete = "off";
  const pv = QT.el("select", "inp"); pv.id = "tbaPhamVi"; pv.appendChild(new Option("Chung (mọi người)", ""));
  const hh = QT.el("input", "inp"); hh.id = "tbaHetHan"; hh.type = "date";
  luoi.append(tbaO("Tiêu đề *", tieu, "fm-2", tbaDem(tieu, 150)), tbaO("Gửi cho", pv), tbaO("Hết hạn (không bắt buộc)", hh, "", QT.el("small", "hint", "Sau ngày này thông báo tự ẩn.")));
  const nd = QT.el("textarea", "inp"); nd.id = "tbaNoiDung"; nd.rows = 5; nd.maxLength = 2000; nd.placeholder = "Nội dung thông báo...";
  luoi.appendChild(tbaO("Nội dung", nd, "fm-rong", tbaDem(nd, 2000)));
  const ghim = tbaHop("tbaGhim", "📌 Ghim lên đầu");
  const chan = QT.el("div", "fm-chan");
  const bL = QT.btn("💾 Đăng thông báo", "btn", () => tbaLuuTB()); bL.id = "tbaLuuTB";
  const bH = QT.btn("Hủy sửa", "btn alt", () => tbaFormTB(null)); bH.id = "tbaHuyTB"; bH.hidden = true;
  chan.append(ghim, QT.el("span", "sp"), bH, bL);
  const than = QT.el("div", "fm-than"); than.append(luoi, chan); f.appendChild(than);

  const ds = tbaFm("📋", "Thông báo đã đăng"); ds.id = "tbaDsTB";
  const loc = QT.el("div", "row tba-loc"); const q = QT.el("input", "inp"); q.type = "search"; q.id = "tbaTimTB"; q.placeholder = "Tìm thông báo..."; q.setAttribute("aria-label", "Tìm thông báo");
  q.addEventListener("input", () => tbaVeTB()); loc.appendChild(q);
  const bang = QT.el("div", "fm-bang tba-bangw"); bang.id = "tbaBangTB";
  const m = QT.el("p", "msg"); m.id = "tbaMsgTB"; m.dataset.giu = "1";
  const kq = QT.el("div", "fm-kq"); kq.append(loc, bang, m); ds.appendChild(kq);
  p.append(k, f, ds);
}
async function tbaTaiKhung() {
  if (!QT.laQT) { QT.$("#tbaKhung").hidden = true; return; }
  QT.$("#tbaKhung").hidden = false;
  const { data, error } = await QT.sb.from("cau_hinh").select("v").eq("k", "khung_thong_bao").maybeSingle();
  TBA.khung = error || !data || !data.v || data.v.bat !== false; QT.$("#tbaKhungBat").checked = TBA.khung;
}
async function tbaLuuKhung(bat) {
  if (!QT.laQT) return; const c = QT.$("#tbaKhungBat"); c.disabled = true;
  const { error } = await QT.sb.from("cau_hinh").upsert({ k: "khung_thong_bao", v: { bat: !!bat }, cap_nhat: new Date().toISOString() });
  c.disabled = false;
  if (error) { c.checked = TBA.khung; return QT.toast(tbaBaoLoi(error)); }
  TBA.khung = !!bat; QT.toast(bat ? "Đã bật khung thông báo trên trang chủ." : "Đã tắt khung thông báo trên trang chủ.");
}
async function tbaTaiTB() {
  const m = QT.$("#tbaMsgTB"); QT.msg(m, "Đang tải...", true);
  const { data, error } = await QT.sb.from("thong_bao").select("id, tieu_de, noi_dung, lop, ghim, het_han, tao_boi, tao_luc").order("ghim", { ascending: false }).order("tao_luc", { ascending: false }).limit(500);
  if (error) { TBA.tb = []; tbaVeTB(); return QT.msg(m, tbaBaoLoi(error)); }
  TBA.tb = (data || []).filter((r) => QT.laQT || tbaLaToi(r));
  if (QT.laQT) await tbaTaiTen(TBA.tb.map((r) => r.tao_boi));
  QT.msg(m, ""); tbaVeTB();
}
function tbaHang(cot) { const tr = QT.el("tr"); cot.forEach((c) => { const td = QT.el("td", c[2] || ""); td.dataset.nhan = c[0]; if (c[1] instanceof Node) td.appendChild(c[1]); else td.textContent = c[1] ?? ""; tr.appendChild(td); }); return tr; }
function tbaBang(dau, cls) { const t = QT.el("table", "tba-bang " + (cls || "")), th = QT.el("thead"), tr = QT.el("tr"); dau.forEach((x) => { const h = QT.el("th", "", x); h.scope = "col"; tr.appendChild(h); }); th.appendChild(tr); t.append(th, QT.el("tbody")); return t; }
function tbaNutDong(r, sua, xoa) {
  const w = QT.el("span", "tba-nut");
  if (tbaDuocSua(r)) { w.append(QT.btn("✏️", "iconbtn", () => sua(r), "Sửa “" + r.tieu_de + "”"), QT.btn("🗑", "iconbtn tba-xoa", () => xoa(r), "Xóa “" + r.tieu_de + "”")); }
  return w;
}
/* mũi tên mở dòng chi tiết bên dưới (theo mẫu form quản trị) */
function tbaMuiTen(tr, chiTiet, ten) {
  const b = QT.el("button", "fm-mo", "▾"); b.type = "button"; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", "Xem chi tiết " + ten); b.title = "Xem chi tiết";
  const ct = QT.el("tr", "fm-ct"); ct.hidden = true; const td = QT.el("td"); td.colSpan = 99; td.appendChild(chiTiet); ct.appendChild(td);
  b.addEventListener("click", () => { ct.hidden = !ct.hidden; b.setAttribute("aria-expanded", ct.hidden ? "false" : "true"); tr.classList.toggle("chon", !ct.hidden); });
  return [b, ct];
}
function tbaVeTB() {
  const w = QT.$("#tbaBangTB"); if (!w) return; w.innerHTML = "";
  const q = ((QT.$("#tbaTimTB") || {}).value || "").trim().toLowerCase();
  const ds = TBA.tb.filter((r) => !q || (r.tieu_de + " " + (r.noi_dung || "") + " " + (r.lop || "")).toLowerCase().includes(q));
  if (!ds.length) { w.appendChild(QT.el("div", "empty", TBA.tb.length ? "Không có thông báo khớp ô tìm." : "Chưa có thông báo nào. Thầy cô điền khung bên trên rồi bấm Đăng thông báo.")); return; }
  const t = tbaBang(["STT", "Tiêu đề", "Gửi cho", "Ghim", "Hết hạn", "Người tạo", "", ""]), tb = t.tBodies[0];
  const nay = Date.now();
  ds.forEach((r, i) => {
    const het = r.het_han && new Date(r.het_han).getTime() < nay;
    const hetHan = r.het_han ? QT.el("span", het ? "pill r" : "pill m", tbaNgay(r.het_han) + (het ? " · đã hết" : "")) : QT.el("span", "hint", "—");
    const tr = tbaHang([["STT", String(i + 1), "tba-stt"], ["Tiêu đề", r.tieu_de, "fm-ten tba-tt"], ["Gửi cho", QT.el("span", r.lop ? "pill o" : "pill", r.lop ? "Lớp " + r.lop : "Chung")],
      ["Ghim", r.ghim ? "📌" : "—"], ["Hết hạn", hetHan], ["Người tạo", tbaNguoi(r.tao_boi)], ["", tbaNutDong(r, (x) => tbaFormTB(x), (x) => tbaXoaTB(x)), "tba-hd"], ["", "", "fm-cuoi"]]);
    const ct = QT.el("div", "tba-ct"); ct.textContent = r.noi_dung || "(Thông báo chỉ có tiêu đề.)";
    const [mui, dong] = tbaMuiTen(tr, ct, r.tieu_de); tr.lastChild.appendChild(mui);
    tb.append(tr, dong); if (TBA.vuaLuu && r.id === TBA.vuaLuu) { TBA.vuaLuu = null; QT.xongLuu("", { cuon: tr }); }
  });
  w.appendChild(t);
}
function tbaFormTB(r) {
  TBA.suaTB = r ? r.id : null; const f = QT.$("#tbaFormTB");
  f._h.textContent = r ? "Sửa thông báo" : "Thêm thông báo"; f.classList.toggle("dang-sua", !!r);
  QT.$("#tbaTieuDe").value = r ? r.tieu_de : ""; QT.$("#tbaNoiDung").value = r ? r.noi_dung || "" : "";
  const pv = QT.$("#tbaPhamVi"); const lop = r?.lop || ""; if (lop && ![...pv.options].some((o) => o.value === lop)) pv.appendChild(new Option("Lớp " + lop, lop)); pv.value = lop;
  QT.$("#tbaHetHan").value = r?.het_han ? (() => { const d = new Date(r.het_han), p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); })() : "";
  QT.$("#tbaGhim").checked = !!r?.ghim; QT.$("#tbaHuyTB").hidden = !r; QT.$("#tbaLuuTB").textContent = r ? "💾 Lưu thay đổi" : "💾 Đăng thông báo";
  ["#tbaTieuDe", "#tbaNoiDung"].forEach((s) => QT.$(s).dispatchEvent(new Event("input")));
  if (r) { try { f.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} QT.$("#tbaTieuDe").focus({ preventScroll: true }); }
}
async function tbaLuuTB() {
  if (TBA.dangLuu) return;
  const tieu = QT.$("#tbaTieuDe").value.trim(), nd = QT.$("#tbaNoiDung").value.trim(), lop = QT.$("#tbaPhamVi").value || null, hh = QT.$("#tbaHetHan").value, ghim = QT.$("#tbaGhim").checked;
  if (!tieu) { QT.toast("Chưa có tiêu đề thông báo."); QT.$("#tbaTieuDe").focus(); return; }
  if (tieu.length > 150) return QT.toast("Tiêu đề dài quá 150 ký tự.");
  if (nd.length > 2000) return QT.toast("Nội dung dài quá 2000 ký tự.");
  let het = null; if (hh) { const d = new Date(hh + "T23:59:59"); if (isNaN(d)) return QT.toast("Ngày hết hạn chưa đúng."); if (d.getTime() < Date.now()) return QT.toast("Ngày hết hạn phải từ hôm nay trở đi."); het = d.toISOString(); }
  const row = { tieu_de: tieu, noi_dung: nd, lop, ghim, het_han: het };
  TBA.dangLuu = true; QT.$("#tbaLuuTB").disabled = true;
  try {
    const r = TBA.suaTB ? await QT.sb.from("thong_bao").update(row).eq("id", TBA.suaTB).select("id") : await QT.sb.from("thong_bao").insert(row).select("id");
    if (r.error) return QT.toast(tbaBaoLoi(r.error));
    if (TBA.suaTB && Array.isArray(r.data) && !r.data.length) return QT.toast("Chưa lưu được: thầy cô chỉ sửa được thông báo của mình.");
    TBA.vuaLuu = (r.data && r.data[0] && r.data[0].id) || TBA.suaTB;
    QT.toast((TBA.suaTB ? "Đã lưu thông báo “" + tieu + "”." : "Đã đăng thông báo “" + tieu + "”" + (lop ? " cho lớp " + lop : "") + ".") + " Khung soạn đã trống lại, thông báo nằm ở danh sách bên dưới.");
    tbaFormTB(null); await tbaTaiTB();
  } finally { TBA.dangLuu = false; QT.$("#tbaLuuTB").disabled = false; }
}
async function tbaXoaTB(r) {
  const k = await QT.dialog("Xóa thông báo?", "“" + r.tieu_de + "” sẽ bị xóa hẳn, học sinh không còn thấy nữa.", [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Xóa", v: 1, cls: "danger" }]);
  if (!k) return;
  const { data, error } = await QT.sb.from("thong_bao").delete().eq("id", r.id).select("id");
  if (error) return QT.toast(tbaBaoLoi(error));
  if (Array.isArray(data) && !data.length) return QT.toast("Chưa xóa được: thầy cô chỉ xóa được thông báo của mình.");
  if (TBA.suaTB === r.id) tbaFormTB(null);
  QT.toast("Đã xóa thông báo."); await tbaTaiTB();
}

/* ===================== BÀI ĐĂNG ===================== */
function tbaDungBD(p) {
  const f = tbaFm("📰", "Viết bài mới"); f.id = "tbaFormBD";
  const luoi = QT.el("div", "fm-luoi");
  const tieu = QT.el("input", "inp"); tieu.id = "tbaBDTieuDe"; tieu.maxLength = 200; tieu.placeholder = "VD: Lớp 11 đạt giải cuộc thi lập trình"; tieu.autocomplete = "off";
  luoi.append(tbaO("Tiêu đề *", tieu, "fm-rong", tbaDem(tieu, 200)));
  const tom = QT.el("textarea", "inp"); tom.id = "tbaBDTomTat"; tom.rows = 3; tom.maxLength = 500; tom.placeholder = "Hai, ba câu giới thiệu, hiện trên thẻ bài ở trang chủ.";
  luoi.append(tbaO("Tóm tắt", tom, "fm-rong", tbaDem(tom, 500)));
  // ảnh
  const anhO = QT.el("div", "fm-o fm-rong tba-anh-o"); anhO.appendChild(QT.el("label", "", "Ảnh đại diện"));
  const anhW = QT.el("div", "tba-anh-w"); const xem = QT.el("div", "tba-anh-xem"); xem.id = "tbaAnhXem";
  const nutAnh = QT.el("div", "tba-anh-nut");
  const up = QT.nutTaiLen({ accept: "image/*", cam: true, small: true, ten: "ảnh bài đăng", pcText: "Chọn ảnh", camText: "Chụp ảnh", onFiles: (fs) => tbaChonAnh(fs[0]) });
  const link = QT.el("input", "inp"); link.id = "tbaAnhLink"; link.type = "url"; link.placeholder = "hoặc dán link ảnh https://..."; link.setAttribute("aria-label", "Link ảnh (https)");
  link.addEventListener("input", () => { if (link.value.trim()) { TBA.anhMoi = null; TBA.boAnh = false; } tbaXemTruoc(); });
  const boA = QT.btn("Bỏ ảnh", "btn alt sm", () => { TBA.anhMoi = null; TBA.boAnh = true; link.value = ""; tbaXemTruoc(); }); boA.id = "tbaBoAnh";
  nutAnh.append(up, link, boA, QT.el("small", "hint", "Ảnh được nén trước khi tải lên (tối đa 2 MB). Nên dùng ảnh ngang."));
  anhW.append(xem, nutAnh); anhO.appendChild(anhW); luoi.appendChild(anhO);
  // nội dung
  const ndO = QT.el("div", "fm-o fm-rong"); const lb = QT.el("label", "", "Nội dung bài viết"); lb.htmlFor = "tbaBDNoiDung"; ndO.appendChild(lb);
  const nd = QT.el("textarea", "inp tba-nd"); nd.id = "tbaBDNoiDung"; nd.rows = 12; nd.placeholder = "Gõ nội dung. Để trống một dòng giữa hai đoạn.\n- Dòng bắt đầu bằng dấu gạch là danh sách\n## Dòng bắt đầu bằng ## là tiêu đề nhỏ";
  ndO.append(tbaThanhCong(nd), nd);
  const dem = QT.el("small", "hint tba-dem"); dem.id = "tbaBDDem"; ndO.appendChild(dem);
  nd.addEventListener("input", () => { const n = tbaHTML(nd.value).length; dem.textContent = n.toLocaleString("vi-VN") + "/20.000 ký tự (sau khi định dạng)"; dem.classList.toggle("vuot", n > 20000); tbaXemTruocHen(); });
  luoi.appendChild(ndO);
  [tieu, tom].forEach((x) => x.addEventListener("input", () => tbaXemTruocHen()));
  const chan = QT.el("div", "fm-chan");
  const ck = tbaHop("tbaBDCongKhai", "🌐 Công khai trên trang chủ"), gh = tbaHop("tbaBDGhim", "📌 Ghim lên đầu");
  ck.querySelector("input").checked = true;
  const bXem = QT.btn("👁 Xem toàn bài", "btn alt", () => tbaDocThu()); bXem.id = "tbaXemBai";
  const bH = QT.btn("Hủy sửa", "btn alt", () => tbaFormBD(null)); bH.id = "tbaHuyBD"; bH.hidden = true;
  const bL = QT.btn("💾 Đăng bài", "btn", () => tbaLuuBD()); bL.id = "tbaLuuBD";
  chan.append(ck, gh, QT.el("span", "sp"), bXem, bH, bL);
  const than = QT.el("div", "fm-than"); than.append(luoi, chan); f.appendChild(than);
  // xem trước
  const xt = tbaFm("👁", "Xem trước trên trang chủ"); xt.id = "tbaXemTruoc"; const xtNd = QT.el("div", "fm-kq tba-xt-nd"); xtNd.id = "tbaXT"; xt.appendChild(xtNd);
  // danh sách
  const ds = tbaFm("📋", "Bài đã đăng"); ds.id = "tbaDsBD";
  const loc = QT.el("div", "row tba-loc"); const q = QT.el("input", "inp"); q.type = "search"; q.id = "tbaTimBD"; q.placeholder = "Tìm bài..."; q.setAttribute("aria-label", "Tìm bài đăng");
  q.addEventListener("input", () => tbaVeBD()); loc.appendChild(q);
  const bang = QT.el("div", "fm-bang tba-bangw"); bang.id = "tbaBangBD"; const m = QT.el("p", "msg"); m.id = "tbaMsgBD"; m.dataset.giu = "1";
  const kq = QT.el("div", "fm-kq"); kq.append(loc, bang, m); ds.appendChild(kq);
  p.append(f, xt, ds);
  tbaFormBD(null);
}
function tbaThanhCong(ta) {
  const w = QT.el("div", "tba-tc"); w.setAttribute("role", "toolbar"); w.setAttribute("aria-label", "Định dạng nội dung");
  const boc = (a, b) => { const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value; const chon = v.slice(s, e) || "chữ";
    ta.value = v.slice(0, s) + a + chon + b + v.slice(e); ta.focus(); ta.setSelectionRange(s + a.length, s + a.length + chon.length); ta.dispatchEvent(new Event("input")); };
  const dau = (f) => { const v = ta.value; let s = ta.selectionStart, e = ta.selectionEnd; s = v.lastIndexOf("\n", s - 1) + 1; const k = v.indexOf("\n", e); const eh = k < 0 ? v.length : k;
    const doan = v.slice(s, eh).split("\n").map((l, i) => f(l.replace(/^\s*([-•*]|\d{1,3}[.)]|#{1,3}|>)\s?/, ""), i)).join("\n");
    ta.value = v.slice(0, s) + doan + v.slice(eh); ta.focus(); ta.setSelectionRange(s, s + doan.length); ta.dispatchEvent(new Event("input")); };
  [["B", "In đậm", () => boc("<b>", "</b>"), "tc-b"], ["I", "In nghiêng", () => boc("<i>", "</i>"), "tc-i"], ["U", "Gạch chân", () => boc("<u>", "</u>"), "tc-u"],
    ["Tiêu đề", "Tiêu đề nhỏ", () => dau((l) => "## " + l)], ["• Danh sách", "Danh sách gạch đầu dòng", () => dau((l) => "- " + l)], ["1. Danh sách", "Danh sách đánh số", () => dau((l, i) => i + 1 + ". " + l)],
    ["❝ Trích", "Trích dẫn", () => dau((l) => "> " + l)], ["🔗 Liên kết", "Chèn liên kết", () => tbaChenLink(ta, boc)]].forEach(([t, ti, f, c]) => { const b = QT.btn(t, "tba-tcb" + (c ? " " + c : ""), f, ti); w.appendChild(b); });
  return w;
}
async function tbaChenLink(ta, boc) {
  const s = ta.selectionStart, e = ta.selectionEnd; const box = QT.el("div", "field"); const l = QT.el("label", "", "Địa chỉ trang (bắt đầu bằng https://)"); const i = QT.el("input", "inp"); i.id = "tbaLinkUrl"; i.type = "url"; i.placeholder = "https://"; l.htmlFor = "tbaLinkUrl";
  const mm = QT.el("p", "msg"); box.append(l, i, mm);
  const k = await QT.dialog("Chèn liên kết", box, [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Chèn", v: 1, check: () => { const u = i.value.trim(); if (!/^https?:\/\/\S+$/i.test(u)) { QT.msg(mm, "Địa chỉ phải bắt đầu bằng http:// hoặc https://"); return false; } return true; } }]);
  if (!k) return; ta.setSelectionRange(s, e); boc('<a href="' + i.value.trim().replace(/"/g, "%22") + '">', "</a>");
}
async function tbaChonAnh(f) {
  if (!f) return; if (!/^image\//.test(f.type || "")) return QT.toast("Chỉ chọn được tệp ảnh (JPG, PNG, WebP).");
  let blob = f, duoi = ({ "image/webp": "webp", "image/png": "png", "image/gif": "gif" })[f.type] || "jpg";
  if (typeof window.nenAnh === "function") { try { const r = await window.nenAnh(f, { canh: 1600, q: 0.8, toiDa: 1900 * 1024 }); if (r && r.blob) { blob = r.blob; duoi = r.duoi || duoi; } } catch (e) {} }
  if (blob.size > 2 * 1024 * 1024) return QT.toast("Ảnh lớn hơn 2 MB. Thầy cô chọn ảnh nhỏ hơn hoặc chụp lại.");
  TBA.anhMoi = { blob, duoi, url: URL.createObjectURL(blob) }; TBA.boAnh = false; QT.$("#tbaAnhLink").value = ""; tbaXemTruoc();
}
function tbaAnhHienTai() { if (TBA.anhMoi) return TBA.anhMoi.url; const l = (QT.$("#tbaAnhLink")?.value || "").trim(); if (l) return tbaUrlAnh(l); return TBA.boAnh ? "" : tbaUrlAnh(TBA.anhUrl); }
/* thẻ bài giống trang chủ: ảnh trái, tiêu đề, tóm tắt, nút XEM CHI TIẾT */
function tbaThe(o, khiMo) {
  const a = QT.el("article", "tbb-the" + (o.anh ? "" : " khong-anh"));
  const h = QT.el("div", "tbb-anh"); if (o.anh) { const im = QT.el("img"); im.src = o.anh; im.alt = ""; im.loading = "lazy"; h.appendChild(im); } else { h.appendChild(QT.el("span", "tbb-anh-chu", "📰")); h.setAttribute("aria-hidden", "true"); }
  const nd = QT.el("div", "tbb-nd"); const meta = QT.el("div", "tbb-meta"); if (o.ghim) meta.appendChild(QT.el("span", "tbb-ghim", "📌 Ghim")); if (o.ngay) meta.appendChild(QT.el("span", "", o.ngay));
  nd.append(meta, QT.el("h3", "tbb-tt", o.tieu_de || "Tiêu đề bài viết"));
  if (o.tom_tat) nd.appendChild(QT.el("p", "tbb-tom", o.tom_tat));
  const b = QT.el("button", "tbb-nut"); b.type = "button"; b.append(QT.el("span", "", "XEM CHI TIẾT"), QT.el("span", "tbb-mui", "→")); b.setAttribute("aria-label", "Xem chi tiết: " + (o.tieu_de || "bài viết"));
  if (khiMo) b.addEventListener("click", khiMo); nd.appendChild(b);
  a.append(h, nd); return a;
}
let tbaHenXT = null; function tbaXemTruocHen() { clearTimeout(tbaHenXT); tbaHenXT = setTimeout(tbaXemTruoc, 200); }
function tbaDuLieuForm() { return { tieu_de: QT.$("#tbaBDTieuDe").value.trim(), tom_tat: QT.$("#tbaBDTomTat").value.trim(), anh: tbaAnhHienTai(), ghim: QT.$("#tbaBDGhim").checked, ngay: tbaNgay(new Date()), noi_dung: tbaHTML(QT.$("#tbaBDNoiDung").value) }; }
function tbaXemTruoc() {
  const o = tbaDuLieuForm(); const x = QT.$("#tbaAnhXem"); x.innerHTML = "";
  if (o.anh) { const im = QT.el("img"); im.src = o.anh; im.alt = "Ảnh đại diện đã chọn"; x.appendChild(im); } else x.appendChild(QT.el("span", "hint", "Chưa có ảnh"));
  QT.$("#tbaBoAnh").hidden = !o.anh;
  const w = QT.$("#tbaXT"); w.innerHTML = ""; w.appendChild(tbaThe(o, () => tbaDocThu()));
}
function tbaKhungDoc(o) {
  const w = QT.el("article", "tbb-doc-w");
  if (o.anh) { const im = QT.el("img", "tbb-doc-anh"); im.src = o.anh; im.alt = ""; w.appendChild(im); }
  const meta = QT.el("p", "hint", [o.ngay, o.tac_gia].filter(Boolean).join(" · ")); if (meta.textContent) w.appendChild(meta);
  if (o.tom_tat) w.appendChild(QT.el("p", "tbb-doc-tom", o.tom_tat));
  const nd = QT.el("div", "tbb-doc"); nd.innerHTML = tbaLoc(o.noi_dung || ""); if (!nd.textContent.trim()) nd.appendChild(QT.el("p", "hint", "(Bài chưa có nội dung.)"));
  w.appendChild(nd); return w;
}
function tbaDocThu() { const o = tbaDuLieuForm(); QT.dialog(o.tieu_de || "Bài viết", tbaKhungDoc(o), [{ t: "Đóng", v: 0 }], true); }
async function tbaTaiBD() {
  const m = QT.$("#tbaMsgBD"); QT.msg(m, "Đang tải...", true);
  const { data, error } = await QT.sb.from("bai_dang").select("id, tieu_de, tom_tat, noi_dung, anh, cong_khai, ghim, tao_boi, tao_luc, cap_nhat").order("ghim", { ascending: false }).order("tao_luc", { ascending: false }).limit(300);
  if (error) { TBA.bd = []; tbaVeBD(); return QT.msg(m, tbaBaoLoi(error)); }
  TBA.bd = (data || []).filter((r) => QT.laQT || tbaLaToi(r));
  if (QT.laQT) await tbaTaiTen(TBA.bd.map((r) => r.tao_boi));
  QT.msg(m, ""); tbaVeBD();
}
function tbaVeBD() {
  const w = QT.$("#tbaBangBD"); if (!w) return; w.innerHTML = "";
  const q = ((QT.$("#tbaTimBD") || {}).value || "").trim().toLowerCase();
  const ds = TBA.bd.filter((r) => !q || (r.tieu_de + " " + (r.tom_tat || "")).toLowerCase().includes(q));
  if (!ds.length) { w.appendChild(QT.el("div", "empty", TBA.bd.length ? "Không có bài khớp ô tìm." : "Chưa có bài đăng nào. Thầy cô viết bài ở khung bên trên.")); return; }
  const t = tbaBang(["STT", "Ảnh", "Tiêu đề", "Trạng thái", "Ngày đăng", "Người viết", "", ""], "co-anh"), tb = t.tBodies[0];
  ds.forEach((r, i) => {
    const u = tbaUrlAnh(r.anh), anh = QT.el("span", "tba-thu"); if (u) { const im = QT.el("img"); im.src = u; im.alt = ""; im.loading = "lazy"; anh.appendChild(im); } else anh.textContent = "📰";
    const st = QT.el("span", "row tba-st"); st.append(QT.el("span", r.cong_khai ? "pill g" : "pill m", r.cong_khai ? "Công khai" : "Ẩn")); if (r.ghim) st.append(QT.el("span", "pill o", "📌 Ghim"));
    const tr = tbaHang([["STT", String(i + 1), "tba-stt"], ["Ảnh", anh, "tba-c-anh"], ["Tiêu đề", r.tieu_de, "fm-ten tba-tt"], ["Trạng thái", st], ["Ngày đăng", tbaNgay(r.tao_luc)], ["Người viết", tbaNguoi(r.tao_boi)],
      ["", tbaNutDong(r, (x) => tbaFormBD(x), (x) => tbaXoaBD(x)), "tba-hd"], ["", "", "fm-cuoi"]]);
    const ct = QT.el("div", "tba-ct-bd"); ct.appendChild(QT.el("p", "tba-ct", r.tom_tat || "(Bài chưa có tóm tắt.)"));
    const doc = QT.btn("📖 Đọc toàn bài", "btn alt sm", () => QT.dialog(r.tieu_de, tbaKhungDoc({ ...r, anh: u, ngay: tbaNgay(r.tao_luc), tac_gia: tbaNguoi(r.tao_boi) }), [{ t: "Đóng", v: 0 }], true));
    ct.appendChild(doc);
    const [mui, dong] = tbaMuiTen(tr, ct, r.tieu_de); tr.lastChild.appendChild(mui);
    tb.append(tr, dong); if (TBA.vuaLuu && r.id === TBA.vuaLuu) { TBA.vuaLuu = null; QT.xongLuu("", { cuon: tr }); }
  });
  w.appendChild(t);
}
function tbaFormBD(r) {
  TBA.suaBD = r ? r.id : null; TBA.anhUrl = r?.anh || ""; TBA.anhMoi = null; TBA.boAnh = false;
  const f = QT.$("#tbaFormBD"); f._h.textContent = r ? "Sửa bài đăng" : "Viết bài mới"; f.classList.toggle("dang-sua", !!r);
  QT.$("#tbaBDTieuDe").value = r ? r.tieu_de : ""; QT.$("#tbaBDTomTat").value = r ? r.tom_tat || "" : ""; QT.$("#tbaBDNoiDung").value = r ? tbaHTMLSangVanBan(r.noi_dung || "") : "";
  QT.$("#tbaAnhLink").value = r && r.anh && !tbaDuongDan(r.anh) ? r.anh : "";
  QT.$("#tbaBDCongKhai").checked = r ? r.cong_khai !== false : true; QT.$("#tbaBDGhim").checked = !!r?.ghim;
  QT.$("#tbaHuyBD").hidden = !r; QT.$("#tbaLuuBD").textContent = r ? "💾 Lưu thay đổi" : "💾 Đăng bài";
  ["#tbaBDTieuDe", "#tbaBDTomTat", "#tbaBDNoiDung"].forEach((s) => QT.$(s).dispatchEvent(new Event("input")));
  tbaXemTruoc();
  if (r) { try { f.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} QT.$("#tbaBDTieuDe").focus({ preventScroll: true }); }
}
async function tbaLuuBD() {
  if (TBA.dangLuu) return;
  const tieu = QT.$("#tbaBDTieuDe").value.trim(), tom = QT.$("#tbaBDTomTat").value.trim(), nd = tbaHTML(QT.$("#tbaBDNoiDung").value);
  const link = (QT.$("#tbaAnhLink").value || "").trim();
  if (!tieu) { QT.toast("Chưa có tiêu đề bài viết."); QT.$("#tbaBDTieuDe").focus(); return; }
  if (tieu.length > 200) return QT.toast("Tiêu đề dài quá 200 ký tự.");
  if (tom.length > 500) return QT.toast("Tóm tắt dài quá 500 ký tự.");
  if (nd.length > 20000) return QT.toast("Nội dung dài quá 20.000 ký tự. Thầy cô rút gọn hoặc chia thành hai bài.");
  if (link && !tbaUrlAnh(link)) return QT.toast("Link ảnh phải bắt đầu bằng https://");
  if (!QT.user) return QT.toast("Chưa đăng nhập.");
  TBA.dangLuu = true; const bL = QT.$("#tbaLuuBD"); bL.disabled = true; const cu = TBA.anhUrl; let moiTai = "";
  try {
    let anh = TBA.boAnh ? null : cu || null;
    if (link) anh = link;
    if (TBA.anhMoi) {
      if (!QT.sb.storage) return QT.toast("Chưa tải được ảnh lên.");
      bL.textContent = "Đang tải ảnh...";
      const duong = QT.user.id + "/" + Date.now() + "-x." + TBA.anhMoi.duoi;
      const kieu = TBA.anhMoi.blob.type || (TBA.anhMoi.duoi === "webp" ? "image/webp" : TBA.anhMoi.duoi === "png" ? "image/png" : "image/jpeg");
      const up = await QT.sb.storage.from("bai-dang").upload(duong, TBA.anhMoi.blob, { contentType: kieu, upsert: false, cacheControl: "31536000" });
      if (up.error) return QT.toast("Chưa tải được ảnh: " + tbaBaoLoi(up.error));
      anh = QT.sb.storage.from("bai-dang").getPublicUrl(duong).data.publicUrl; moiTai = anh;
    }
    const row = { tieu_de: tieu, tom_tat: tom, noi_dung: nd, anh: anh || null, cong_khai: QT.$("#tbaBDCongKhai").checked, ghim: QT.$("#tbaBDGhim").checked };
    if (TBA.suaBD) row.cap_nhat = new Date().toISOString();
    bL.textContent = "Đang lưu...";
    const r = TBA.suaBD ? await QT.sb.from("bai_dang").update(row).eq("id", TBA.suaBD).select("id") : await QT.sb.from("bai_dang").insert(row).select("id");
    if (r.error || (TBA.suaBD && Array.isArray(r.data) && !r.data.length)) { if (moiTai) await tbaXoaAnh(moiTai);
      return QT.toast(r.error ? tbaBaoLoi(r.error) : "Chưa lưu được: thầy cô chỉ sửa được bài của mình."); }
    if (cu && cu !== (anh || "")) await tbaXoaAnh(cu); // ảnh cũ không dùng nữa: xóa cho nhẹ kho
    TBA.vuaLuu = (r.data && r.data[0] && r.data[0].id) || TBA.suaBD;
    QT.toast((TBA.suaBD ? "Đã lưu bài “" + tieu + "”." : row.cong_khai ? "Đã đăng bài “" + tieu + "” lên trang chủ." : "Đã lưu bài “" + tieu + "” (đang ẩn, chưa hiện trên trang chủ).") + " Khung viết bài đã trống lại, bài nằm ở danh sách bên dưới.");
    if (TBA.anhMoi) try { URL.revokeObjectURL(TBA.anhMoi.url); } catch (e) {}
    tbaFormBD(null); await tbaTaiBD();
  } finally { TBA.dangLuu = false; bL.disabled = false; bL.textContent = TBA.suaBD ? "💾 Lưu thay đổi" : "💾 Đăng bài"; }
}
async function tbaXoaBD(r) {
  const k = await QT.dialog("Xóa bài đăng?", "“" + r.tieu_de + "” và ảnh của bài sẽ bị xóa hẳn khỏi trang chủ.", [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Xóa", v: 1, cls: "danger" }]);
  if (!k) return;
  const { data, error } = await QT.sb.from("bai_dang").delete().eq("id", r.id).select("id");
  if (error) return QT.toast(tbaBaoLoi(error));
  if (Array.isArray(data) && !data.length) return QT.toast("Chưa xóa được: thầy cô chỉ xóa được bài của mình.");
  await tbaXoaAnh(r.anh);
  if (TBA.suaBD === r.id) tbaFormBD(null);
  QT.toast("Đã xóa bài đăng."); await tbaTaiBD();
}
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Thông báo cho học sinh", go: "tb",
      k: "thong bao dang thong bao gui thong bao thong bao lop thong bao chung ghim thong bao het han khung thong bao ben phai chuong thong bao tren dien thoai bat tat khung thong bao an khung thong bao sua xoa thong bao nhac lich",
      b: "Mở “Thông báo & bài đăng” (cột trái), phần Thông báo:\n1. Gõ Tiêu đề (tối đa 150 ký tự) và Nội dung (tối đa 2000 ký tự).\n2. “Gửi cho”: Chung (mọi người) hoặc một lớp.\n3. Tích “Ghim” để thông báo luôn nằm trên cùng; chọn “Hết hạn” nếu muốn tự ẩn sau một ngày.\n4. Bấm Đăng thông báo.\nTrên máy tính, thông báo hiện ở khung bên phải trang chủ; trên điện thoại hiện ở nút chuông 🔔 (có số tin mới). Học sinh chỉ thấy thông báo chung và thông báo của lớp mình.\nQuản trị bật/tắt cả khung bằng ô “Hiện khung thông báo”. Giáo viên sửa, xóa được thông báo của mình; quản trị sửa, xóa được tất cả." },
    { t: "Bài đăng trên trang chủ (ảnh, tóm tắt, XEM CHI TIẾT)", go: "tb",
      k: "bai dang viet bai bai viet tin tuc dang bai trang chu anh bai dang tom tat xem chi tiet the bai viet anh ben trai ghim bai cong khai an bai sua bai xoa bai dinh dang in dam chen lien ket",
      b: "Mở “Thông báo & bài đăng”, chọn Loại nội dung là Bài viết:\n1. Gõ Tiêu đề, Tóm tắt (vài câu hiện trên thẻ) và Nội dung (in đậm, nghiêng, danh sách, liên kết…).\n2. Ảnh: bấm “Chọn ảnh” hoặc “Chụp ảnh” (ảnh tự nén nhỏ), hoặc dán link ảnh https://.\n3. Tích “Công khai” để mọi người xem; “Ghim” để bài nằm đầu.\n4. Bấm Đăng.\nTrên trang chủ mỗi bài là một thẻ: ảnh bên trái, tiêu đề và tóm tắt bên phải, nút “XEM CHI TIẾT” mở toàn bài. Trên điện thoại ảnh nằm trên, chữ ở dưới. Giáo viên và quản trị đều đăng được; chỉ sửa, xóa bài của mình (quản trị sửa được tất cả)." }
]); } catch (e) {}
