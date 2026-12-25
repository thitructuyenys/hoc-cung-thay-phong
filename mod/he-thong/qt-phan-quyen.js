/* Phân quyền gọn một nơi (đợt P, 24/12/2026; Phong: "Làm chức năng phân quyền trên trang quản trị để sau này mình phân quyền cho dễ").
   Module quản trị "phan-quyen". Tab "Phân quyền" chỉ tài khoản quản trị thấy.
   - Bảng quyền theo vai trò: quản trị luôn có mọi mục; bật/tắt từng mục cho Giáo viên và HS trợ giúp.
   - Quyền riêng từng người: thêm, sửa, xóa ngoại lệ cho một giáo viên hoặc một HS trợ giúp.
   - Ai đang giữ vai trò nào: đếm và liệt kê quản trị, giáo viên, HS trợ giúp (đổi vai trò ở tab Người dùng).
   - Tự đăng xuất khi để yên: số phút cho học sinh và HS trợ giúp, số phút cho giáo viên (quản trị không tự đăng xuất).
   Lưu ở bảng cau_hinh (khóa "phan_quyen" và "tu_dang_xuat"): mọi tài khoản đăng nhập đọc được, chỉ quản trị sửa được (luật sẵn có).
   Áp quyền ở trang quản trị: ẩn nút, thẻ của mục bị tắt; mở thẳng đường dẫn thì về Danh sách đề. Máy đang mở nhận thay đổi ngay.
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});

/* Danh sách mục. gv/tg: mục đó có thể cấp cho Giáo viên / HS trợ giúp. luon: luôn có, không tắt được. qt: chỉ quản trị. */
const PQ_MUC = [
  { v: "list", ten: "Danh sách đề thi", gv: 1, tg: 1, luon: 1 },
  { v: "home", ten: "Tổng quan", gv: 1 },
  { v: "new", ten: "Tạo đề mới, nhập Word/Excel", gv: 1, tg: 1 },
  { v: "bank", ten: "Ngân hàng câu hỏi", gv: 1, tg: 1 },
  { v: "live", ten: "Giám sát phòng thi", gv: 1 },
  { v: "grade", ten: "Bảng điểm, chấm tự luận", gv: 1 },
  { v: "sd", ten: "Sổ điểm", gv: 1 },
  { v: "stats", ten: "Thống kê", gv: 1 },
  { v: "hs", ten: "Lớp học, tài khoản học sinh", gv: 1 },
  { v: "tkhs", ten: "Người dùng: tài khoản HS, đặt lại mật khẩu", gv: 1 },
  { v: "tin", ten: "Tin nhắn", gv: 1 },
  { v: "tb", ten: "Thông báo & bài đăng", gv: 1 },
  { v: "tgtin", ten: "Nhắn quản trị", tg: 1 },
  { v: "users", ten: "Người dùng, đổi vai trò", qt: 1 },
  { v: "pq", ten: "Phân quyền", qt: 1 },
  { v: "mon", ten: "Môn học", qt: 1 },
  { v: "tc", ten: "Sửa trang chủ", qt: 1 },
  { v: "dl", ten: "Dung lượng & lưu trữ", qt: 1 },
  { v: "saoluu", ten: "Sao lưu dữ liệu", qt: 1 },
];
const PQ_VAI = { giao_vien: { k: "gv", ten: "Giáo viên" }, tro_giup: { k: "tg", ten: "HS trợ giúp" } };
const PQ_KHOA = "phan_quyen", DX_KHOA = "tu_dang_xuat", DX_LS = "hctp-tu-dx-phut";
const PQ_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/></svg>';

const PQ = { cfg: null, dx: { hs: 15, gv: 15 }, sua: null, nguoi: [], tg: new Set(), kenh: null, dungTab: false };

/* ---------- cấu hình: đọc, chuẩn hóa ---------- */
/* đợt U 24/12 (Phong 15:27 "không cho thay đổi", 15:28 "đưa vào phân quyền"): quyền hồ sơ học sinh, máy chủ đọc cùng khóa này (mig38) */
const PQ_HS = [{ k: "hs_sua", ten: "Học sinh tự sửa hồ sơ (họ tên, ngày sinh, giới tính, email, ảnh)" },
  { k: "hs_chon_lop", ten: "Học sinh có mã định danh tự chọn lớp trong hồ sơ (khách vãng lai không chọn được)" },
  { k: "gv_doi_lop", ten: "Giáo viên đổi lớp của học sinh trong hộp Hồ sơ (quản trị luôn đổi được)" }];
function pqMacDinh() { return { vai: { giao_vien: {}, tro_giup: {} }, rieng: [], ho_so: {} }; }
function pqChuan(v) {
  const c = pqMacDinh(); if (!v || typeof v !== "object") return c;
  ["giao_vien", "tro_giup"].forEach((r) => { const s = v.vai && v.vai[r]; if (s && typeof s === "object") PQ_MUC.forEach((m) => { if (typeof s[m.v] === "boolean") c.vai[r][m.v] = s[m.v]; }); });
  if (Array.isArray(v.rieng)) v.rieng.forEach((x) => { if (!x || typeof x.id !== "string" || !x.id) return; const q = {};
    if (x.quyen && typeof x.quyen === "object") PQ_MUC.forEach((m) => { if (typeof x.quyen[m.v] === "boolean") q[m.v] = x.quyen[m.v]; });
    c.rieng.push({ id: x.id, ten: String(x.ten || "").slice(0, 80), vai: x.vai === "tro_giup" ? "tro_giup" : "giao_vien", quyen: q, luc: x.luc || null }); });
  if (v.ho_so && typeof v.ho_so === "object") PQ_HS.forEach((m) => { if (typeof v.ho_so[m.k] === "boolean") c.ho_so[m.k] = v.ho_so[m.k]; });
  if (v.luc) c.luc = v.luc;
  return c;
}
function dxChuan(v) { const so = (x, d) => { x = Math.round(Number(x)); return x >= 5 && x <= 240 ? x : d; }; return { hs: so(v && v.hs, 15), gv: so(v && v.gv, 15) }; }
/* mục có được dùng không, theo vai trò (và quyền riêng nếu có) */
function pqCoTheo(cfg, vai, m, id) {
  if (m.qt) return false; if (vai === "tro_giup" ? !m.tg : !m.gv) return false; if (m.luon) return true;
  const r = id && cfg.rieng.find((x) => x.id === id); if (r && typeof r.quyen[m.v] === "boolean") return r.quyen[m.v];
  const s = cfg.vai[vai][m.v]; return typeof s === "boolean" ? s : true;
}
async function pqTai() {
  try { const { data, error } = await QT.sb.from("cau_hinh").select("k, v").in("k", [PQ_KHOA, DX_KHOA]); if (error) throw error;
    const g = new Map((data || []).map((r) => [r.k, r.v])); PQ.cfg = pqChuan(g.get(PQ_KHOA)); PQ.dx = dxChuan(g.get(DX_KHOA));
  } catch (e) { if (!PQ.cfg) PQ.cfg = pqMacDinh(); }
  pqAp(); return PQ.cfg;
}

/* ---------- áp quyền cho tài khoản đang đăng nhập ---------- */
function pqVaiToi() { const n = window.HCTP && window.HCTP.nguoi; if (!n || QT.laQT) return null; return QT.laTG ? "tro_giup" : n.vai_tro === "giao_vien" ? "giao_vien" : null; }
function pqCam(v) {
  const vai = pqVaiToi(); if (!vai || !PQ.cfg) return false; const m = PQ_MUC.find((x) => x.v === v); if (!m || m.luon) return false;
  if (m.qt || (vai === "tro_giup" ? !m.tg : !m.gv)) return false; /* mục chỉ quản trị, mục không thuộc vai trò này: đã có chặn riêng */
  return !pqCoTheo(PQ.cfg, vai, m, window.HCTP.nguoi.id);
}
function pqAp() {
  let st = document.getElementById("pqAn"); if (!st) { st = document.createElement("style"); st.id = "pqAn"; document.head.appendChild(st); }
  const an = PQ_MUC.filter((m) => pqCam(m.v)).map((m) => m.v);
  st.textContent = an.map((v) => '.side button[data-v="' + v + '"],#vHome a.hd-the[href="#' + v + '"]').join(",") + (an.length ? "{display:none!important}" : "");
  const v = (location.hash.slice(1) || "home").split("/")[0], app = document.getElementById("app");
  if (an.includes(v) && app && !app.hidden) { QT.toast("Tài khoản này chưa được cấp quyền mở mục này."); location.hash = "list"; }
}
Object.defineProperties(QT, { pqCam: { get: () => pqCam, configurable: true, enumerable: true } });

/* ---------- tab Phân quyền ---------- */
const pqSec = QT.dangKyTab({ v: "pq", id: "vPQ", title: "Phân quyền", svg: PQ_SVG, chiQT: true, nhom: "ql", mau: "kc", sau: "users",
  mo: "Bật tắt từng mục cho giáo viên, HS trợ giúp; quyền riêng; số phút tự đăng xuất", mo_tab: () => pqMoTab() });

function pqCss() {
  if (document.getElementById("pqCss")) return; const s = document.createElement("style"); s.id = "pqCss";
  s.textContent = [
    ".pq-dau{margin:0 0 14px}.pq-dau h1{margin:2px 0 4px}",
    ".pq-bang td.pq-o,.pq-bang th.pq-o{text-align:center;width:120px}",
    ".pq-bang input[type=checkbox]{width:20px;height:20px;accent-color:var(--brand);cursor:pointer}",
    ".pq-khoa{color:var(--muted);font-size:.84rem}.pq-luon{color:var(--good);font-weight:700}",
    ".pq-ds{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 0}.pq-nhom{margin:0 0 12px}.pq-nhom:last-child{margin:0}",
    ".pq-nhom b{display:block;margin:0 0 4px}.pq-ten{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;background:var(--surface);border:1px solid var(--line);font-size:.86rem}",
    ".pq-khac{display:flex;flex-wrap:wrap;gap:4px}.pq-chon{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 16px;margin:8px 0 0}",
    ".pq-chon label{display:flex;gap:8px;align-items:center;cursor:pointer;min-height:36px}.pq-chon input{width:18px;height:18px;accent-color:var(--brand)}",
    ".pq-thay{font-size:.78rem;color:var(--accent);font-weight:700}",
    /* điện thoại: bảng thành từng thẻ, nhãn cột hiện trước ô */
    "@media (max-width:600px){.pq-bang table,.pq-bang tbody,.pq-bang tr,.pq-bang td{display:block;width:100%}.pq-bang thead{display:none}",
    ".pq-bang tr{border-bottom:1px solid var(--line);padding:8px 0}.pq-bang tr:last-child{border-bottom:0}.fm .pq-bang td{border:0;padding:4px 6px}",
    ".pq-bang td.pq-o{display:flex;justify-content:space-between;align-items:center;width:auto;text-align:left}.pq-bang td[data-nhan]::before{content:attr(data-nhan);color:var(--muted);font-size:.84rem}",
    ".pq-bang td.pq-stt{display:none}.pq-chon{grid-template-columns:minmax(0,1fr)}}",
  ].join("");
  document.head.appendChild(s);
}
function pqKhung(ic, tieuDe, phai) {
  const f = QT.el("div", "fm"), hd = QT.el("div", "fm-hd"); hd.append(QT.el("span", "fm-ic", ic), QT.el("h2", "", tieuDe)); if (phai) { const p = QT.el("div", "fm-phai"); p.append(...phai); hd.appendChild(p); }
  f.appendChild(hd); return f;
}
function pqDungTab() {
  if (PQ.dungTab) return; PQ.dungTab = true; pqCss();
  const dau = QT.el("div", "pq-dau"); dau.append(QT.el("span", "eyebrow", "Quản trị"), QT.el("h1", "", "Phân quyền"),
    QT.el("p", "hint", "Quản trị luôn có mọi mục. Thầy bật, tắt từng mục cho giáo viên và HS trợ giúp; người nào cần khác thì thêm quyền riêng. Lưu xong, máy đang mở áp dụng ngay."));
  /* 1) quyền theo vai trò */
  const f1 = pqKhung("🔐", "Quyền theo vai trò"), t1 = QT.el("div", "fm-than"), b1 = QT.el("div", "tbl-wrap fm-bang pq-bang");
  b1.innerHTML = '<table><thead><tr><th class="pq-stt">STT</th><th>Mục trong trang quản trị</th><th class="pq-o">Quản trị</th><th class="pq-o">Giáo viên</th><th class="pq-o">HS trợ giúp</th></tr></thead><tbody id="pqBody"></tbody></table>';
  const c1 = QT.el("div", "fm-chan"), g1 = QT.el("p", "hint", "Tắt một mục thì nút và thẻ của mục đó ẩn đi. Mục “Chỉ quản trị” không cấp cho vai trò khác.");
  c1.append(g1, QT.btn("↺ Về mặc định", "btn alt", pqVeMacDinh), QT.btn("💾 Lưu quyền", "btn", pqLuuVai));
  t1.append(b1, c1); f1.appendChild(t1);
  /* 2) quyền riêng từng người */
  const f2 = pqKhung("✳️", "Quyền riêng từng người", [QT.btn("＋ Thêm quyền riêng", "btn sm", () => pqSuaRieng(null))]), k2 = QT.el("div", "fm-kq");
  const b2 = QT.el("div", "tbl-wrap fm-bang"); b2.innerHTML = '<table><thead><tr><th>STT</th><th>Họ tên</th><th>Vai trò</th><th>Khác với vai trò</th><th></th></tr></thead><tbody id="pqRieng"></tbody></table>';
  k2.append(QT.el("p", "fm-nguon", "Quyền riêng đè lên quyền theo vai trò, chỉ cho người được chọn."), b2); f2.appendChild(k2);
  /* 3) ai giữ vai trò nào */
  const f3 = pqKhung("👥", "Ai đang giữ vai trò nào", [QT.btn("Đổi vai trò ở Người dùng", "btn alt sm", () => { location.hash = "users"; })]), k3 = QT.el("div", "fm-kq"); k3.id = "pqAi"; f3.appendChild(k3);
  /* 4) tự đăng xuất */
  const f4 = pqKhung("⏱", "Tự đăng xuất khi để yên"), t4 = QT.el("div", "fm-than"), l4 = QT.el("div", "fm-luoi");
  const o = (id, nhan, goi) => { const d = QT.el("div", "fm-o"), lb = QT.el("label", "", nhan), i = QT.el("input", "inp"); i.id = id; lb.htmlFor = id; i.type = "number"; i.min = "5"; i.max = "240"; i.step = "1"; i.inputMode = "numeric"; d.append(lb, i, QT.el("small", "", goi)); return d; };
  l4.append(o("pqDxHs", "Học sinh và HS trợ giúp (phút)", "Từ 5 đến 240 phút. Đang làm bài thi thì không tự đăng xuất."), o("pqDxGv", "Giáo viên (phút)", "Từ 5 đến 240 phút."),
    (() => { const d = QT.el("div", "fm-o"); d.append(QT.el("span", "fm-nhan", "Quản trị"), QT.el("p", "hint", "Tài khoản quản trị không tự đăng xuất.")); return d; })());
  const c4 = QT.el("div", "fm-chan"); c4.append(QT.el("p", "hint", "Trước 60 giây trang hỏi “Bạn còn đang dùng không?”. Máy học sinh nhận số phút mới khi mở lại trang hoặc quay lại thẻ."), QT.btn("💾 Lưu số phút", "btn", pqLuuDx));
  t4.append(l4, c4); f4.appendChild(t4);
  /* 5) hồ sơ học sinh */
  const f5 = pqKhung("👤", "Hồ sơ học sinh"), t5 = QT.el("div", "fm-than"), l5 = QT.el("div", "pq-chon"); l5.id = "pqHs"; l5.style.gridTemplateColumns = "minmax(0,1fr)";
  const c5 = QT.el("div", "fm-chan"); c5.append(QT.el("p", "hint", "Tắt thì máy chủ không cho sửa, cả khi mở trang cũ. Mọi lần đổi đều ghi ở “Lịch sử thay đổi”."), QT.btn("💾 Lưu quyền hồ sơ", "btn", pqLuuHs));
  t5.append(l5, c5); f5.appendChild(t5);
  pqSec.append(dau, f1, f2, f5, f4, f3);
}
function pqVeBang() {
  const tb = QT.$("#pqBody"); if (!tb) return; tb.innerHTML = ""; const cfg = PQ.sua;
  PQ_MUC.forEach((m, i) => {
    const tr = QT.el("tr"); tr.append(QT.el("td", "pq-stt", String(i + 1)), QT.el("td", "fm-ten", m.ten));
    const qt = QT.el("td", "pq-o"); qt.dataset.nhan = "Quản trị"; qt.appendChild(QT.el("span", "pq-luon", "✓")); tr.appendChild(qt);
    ["giao_vien", "tro_giup"].forEach((r) => {
      const td = QT.el("td", "pq-o"); td.dataset.nhan = PQ_VAI[r].ten; const duoc = r === "tro_giup" ? m.tg : m.gv;
      if (m.qt) td.appendChild(QT.el("span", "pq-khoa", "Chỉ quản trị"));
      else if (!duoc) td.appendChild(QT.el("span", "pq-khoa", "—"));
      else if (m.luon) td.appendChild(QT.el("span", "pq-luon", "✓ Luôn có"));
      else { const c = QT.el("input"); c.type = "checkbox"; c.checked = cfg.vai[r][m.v] !== false; c.setAttribute("aria-label", m.ten + " cho " + PQ_VAI[r].ten);
        c.addEventListener("change", () => { cfg.vai[r][m.v] = c.checked; }); td.appendChild(c); }
      tr.appendChild(td); });
    tb.appendChild(tr); });
}
function pqKhacVai(cfg, x) { return PQ_MUC.filter((m) => typeof x.quyen[m.v] === "boolean" && x.quyen[m.v] !== pqCoTheo({ vai: cfg.vai, rieng: [] }, x.vai, m, null)); }
function pqVeRieng() {
  const tb = QT.$("#pqRieng"); if (!tb) return; tb.innerHTML = ""; const cfg = PQ.cfg;
  if (!cfg.rieng.length) { QT.emptyRow(tb, 5, "Chưa có quyền riêng. Bấm “＋ Thêm quyền riêng” khi một người cần khác với vai trò của mình."); return; }
  cfg.rieng.forEach((x, i) => {
    const n = PQ.nguoi.find((p) => p.id === x.id), tr = QT.el("tr"), khac = QT.el("td"), d = QT.el("div", "pq-khac"), ds = pqKhacVai(cfg, x);
    ds.forEach((m) => d.appendChild(QT.el("span", x.quyen[m.v] ? "pill g" : "pill r", (x.quyen[m.v] ? "＋ " : "− ") + m.ten)));
    if (!ds.length) d.appendChild(QT.el("span", "hint", "Giống vai trò")); khac.appendChild(d);
    const act = QT.el("td"), ar = QT.el("div", "row"); ar.style.flexWrap = "nowrap";
    ar.append(QT.btn("✎ Sửa", "btn alt sm", () => pqSuaRieng(x), "Sửa quyền riêng của " + (x.ten || "")), QT.btn("🗑 Xóa", "btn danger sm", () => pqXoaRieng(x), "Xóa quyền riêng của " + (x.ten || "")));
    act.appendChild(ar);
    const ten = QT.el("td", "fm-ten", (n && n.ho_ten) || x.ten || "(không rõ tên)"); if (!n && PQ.nguoi.length) ten.appendChild(QT.el("div", "hint", "Tài khoản này không còn"));
    tr.append(QT.el("td", "", String(i + 1)), ten, QT.el("td", "", PQ_VAI[x.vai].ten), khac, act); tb.appendChild(tr); });
}
function pqVeAi() {
  const k = QT.$("#pqAi"); if (!k) return; k.innerHTML = "";
  if (!PQ.nguoi.length) { k.appendChild(QT.el("p", "hint", "Chưa đọc được danh sách người dùng.")); return; }
  const nhom = [["🛡 Quản trị", PQ.nguoi.filter((r) => r.vai_tro === "quan_tri")], ["👩‍🏫 Giáo viên", PQ.nguoi.filter((r) => r.vai_tro === "giao_vien")],
    ["⭐ HS trợ giúp", PQ.nguoi.filter((r) => r.vai_tro === "hoc_sinh" && PQ.tg.has(r.id))]];
  nhom.forEach(([ten, ds]) => { const g = QT.el("div", "pq-nhom"); g.appendChild(QT.el("b", "", ten + " · " + ds.length));
    const l = QT.el("div", "pq-ds"); ds.slice(0, 60).forEach((r) => l.appendChild(QT.el("span", "pq-ten" + (r.bi_khoa ? " nd-khoa" : ""), (r.ho_ten || r.email || "") + (r.bi_khoa ? " (đang khóa)" : ""))));
    if (ds.length > 60) l.appendChild(QT.el("span", "hint", "và " + (ds.length - 60) + " người nữa")); if (!ds.length) l.appendChild(QT.el("span", "hint", "Chưa có ai"));
    g.appendChild(l); k.appendChild(g); });
  const hs = PQ.nguoi.filter((r) => r.vai_tro === "hoc_sinh").length; k.appendChild(QT.el("p", "hint", "🎒 Học sinh: " + hs + " tài khoản (không vào được trang quản trị)."));
}
function pqVeHs() {
  const l = QT.$("#pqHs"); if (!l) return; l.innerHTML = ""; const hs = (PQ.sua && PQ.sua.ho_so) || {};
  PQ_HS.forEach((m) => { const lb = QT.el("label"), c = QT.el("input"); c.type = "checkbox"; c.checked = hs[m.k] !== false; c.dataset.k = m.k; lb.append(c, QT.el("span", "", m.ten)); l.appendChild(lb); });
}
async function pqLuuHs() {
  const cfg = pqChuan(JSON.parse(JSON.stringify(PQ.cfg))); cfg.ho_so = {};
  QT.$$("#pqHs input[data-k]").forEach((c) => { cfg.ho_so[c.dataset.k] = c.checked; });
  if (!(await pqGhi(cfg))) return;
  const tat = PQ_HS.filter((m) => cfg.ho_so[m.k] === false).length;
  QT.toast("Đã lưu quyền hồ sơ" + (tat ? ": tắt " + tat + " mục." : ": mọi mục đều bật.")); location.hash = "home";
}
function pqVeDx() { const a = QT.$("#pqDxHs"), b = QT.$("#pqDxGv"); if (a) a.value = PQ.dx.hs; if (b) b.value = PQ.dx.gv; }
async function pqMoTab() {
  pqDungTab(); QT.show("vPQ"); QT.setNav("pq");
  const [_, nd, tg] = await Promise.all([pqTai(), QT.sb.rpc("ds_nguoi_dung").then((x) => x, () => ({ error: 1 })), QT.sb.rpc("ds_tro_giup").then((x) => x, () => ({ error: 1 }))]);
  PQ.nguoi = nd && !nd.error && Array.isArray(nd.data) ? nd.data : []; PQ.tg = new Set(tg && !tg.error && Array.isArray(tg.data) ? tg.data.map((x) => x.hs_id) : []);
  PQ.sua = pqChuan(JSON.parse(JSON.stringify(PQ.cfg))); pqVeBang(); pqVeRieng(); pqVeAi(); pqVeDx(); pqVeHs();
}

/* ---------- lưu ---------- */
async function pqGhi(cfg) {
  const v = { vai: cfg.vai, rieng: cfg.rieng, ho_so: cfg.ho_so || {}, luc: new Date().toISOString() };
  const { error } = await QT.sb.from("cau_hinh").upsert({ k: PQ_KHOA, v, cap_nhat: v.luc }).select("k"); if (error) { QT.toast(QT.viErr(error)); return false; }
  PQ.cfg = pqChuan(v); pqBao({ pq: 1 }); return true;
}
async function pqLuuVai() {
  const cfg = pqChuan(JSON.parse(JSON.stringify(PQ.cfg))); cfg.vai = JSON.parse(JSON.stringify(PQ.sua.vai));
  const tat = []; ["giao_vien", "tro_giup"].forEach((r) => PQ_MUC.forEach((m) => { if (cfg.vai[r][m.v] === false && (r === "tro_giup" ? m.tg : m.gv) && !m.luon && !m.qt) tat.push(m.ten + " (" + PQ_VAI[r].ten + ")"); }));
  if (!(await pqGhi(cfg))) return;
  QT.toast("Đã lưu quyền theo vai trò" + (tat.length ? ": tắt " + tat.length + " mục" : ": mọi mục đều bật") + ". Máy đang mở áp dụng ngay.");
  location.hash = "home";
}
async function pqVeMacDinh() {
  const ok = await QT.dialog("Về quyền mặc định?", "Mọi mục được bật lại cho giáo viên và HS trợ giúp. Quyền riêng từng người giữ nguyên. Bấm “💾 Lưu quyền” để áp dụng.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Về mặc định", v: 1 }]);
  if (!ok) return; PQ.sua.vai = { giao_vien: {}, tro_giup: {} }; pqVeBang(); QT.toast("Đã bật lại mọi mục. Thầy bấm “💾 Lưu quyền” để áp dụng.");
}
async function pqSuaRieng(x) {
  const cfg = PQ.cfg, moi = !x, f = QT.el("div", "fm-o");
  let chon = null, vai = x ? x.vai : "giao_vien";
  const dsChon = PQ.nguoi.filter((r) => (r.vai_tro === "giao_vien" || (r.vai_tro === "hoc_sinh" && PQ.tg.has(r.id))) && !cfg.rieng.some((y) => y.id === r.id));
  const vung = QT.el("div");
  if (moi) {
    if (!dsChon.length) { QT.toast(PQ.nguoi.length ? "Chưa có giáo viên hay HS trợ giúp nào để thêm quyền riêng." : "Chưa đọc được danh sách người dùng."); return; }
    const lb = QT.el("label", "", "Người cần quyền riêng"), s = QT.el("select", "inp"); s.id = "pqChonNguoi"; lb.htmlFor = s.id;
    s.appendChild(QT.el("option", "", "— Chọn giáo viên hoặc HS trợ giúp —")).value = "";
    dsChon.forEach((r) => { const o = QT.el("option", "", (r.ho_ten || r.email) + " · " + (r.vai_tro === "giao_vien" ? "Giáo viên" : "HS trợ giúp")); o.value = r.id; s.appendChild(o); });
    s.addEventListener("change", () => { chon = dsChon.find((r) => r.id === s.value) || null; vai = chon && chon.vai_tro === "hoc_sinh" ? "tro_giup" : "giao_vien"; ve(); });
    f.append(lb, s); setTimeout(() => s.focus(), 60);
  } else f.appendChild(QT.el("p", "hint", PQ_VAI[vai].ten + ". Mục có dấu “khác” là khác với quyền theo vai trò."));
  const quyen = x ? Object.assign({}, x.quyen) : {};
  function ve() {
    vung.innerHTML = ""; if (moi && !chon) { vung.appendChild(QT.el("p", "hint", "Chọn người trước, rồi bật tắt từng mục.")); return; }
    const l = QT.el("div", "pq-chon");
    PQ_MUC.filter((m) => (vai === "tro_giup" ? m.tg : m.gv) && !m.luon && !m.qt).forEach((m) => {
      const goc = pqCoTheo({ vai: cfg.vai, rieng: [] }, vai, m, null), lb = QT.el("label"), c = QT.el("input"); c.type = "checkbox";
      c.checked = typeof quyen[m.v] === "boolean" ? quyen[m.v] : goc; const nh = QT.el("span", "", m.ten), th = QT.el("span", "pq-thay", "khác"); th.hidden = c.checked === goc;
      c.addEventListener("change", () => { if (c.checked === goc) delete quyen[m.v]; else quyen[m.v] = c.checked; th.hidden = c.checked === goc; });
      lb.append(c, nh, th); l.appendChild(lb); });
    vung.appendChild(l);
  }
  ve(); const than = QT.el("div"); than.append(f, vung);
  const ten = x ? x.ten : "";
  const ok = await QT.dialog(moi ? "＋ Thêm quyền riêng" : "✎ Sửa quyền riêng · " + ten, than, [{ t: "Thôi", v: 0, cls: "alt" },
    { t: "💾 Lưu", v: 1, check: () => { if (moi && !chon) { QT.toast("Chưa chọn người."); return false; } return true; } }], true);
  if (!ok) return;
  const sau = pqChuan(JSON.parse(JSON.stringify(cfg))), muc = { id: moi ? chon.id : x.id, ten: moi ? chon.ho_ten || chon.email || "" : x.ten, vai, quyen, luc: new Date().toISOString() };
  const i = sau.rieng.findIndex((y) => y.id === muc.id); if (i >= 0) sau.rieng[i] = muc; else sau.rieng.push(muc);
  if (!(await pqGhi(sau))) return; pqVeRieng();
  QT.toast((moi ? "Đã thêm" : "Đã sửa") + " quyền riêng của " + (muc.ten || "người này") + ". Máy đang mở áp dụng ngay.");
}
async function pqXoaRieng(x) {
  const ok = await QT.dialog("Xóa quyền riêng?", "Xóa quyền riêng của " + (x.ten || "người này") + ". Người này dùng lại quyền theo vai trò " + PQ_VAI[x.vai].ten + ".", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "🗑 Xóa", v: 1, cls: "danger" }]);
  if (!ok) return; const sau = pqChuan(JSON.parse(JSON.stringify(PQ.cfg))); sau.rieng = sau.rieng.filter((y) => y.id !== x.id);
  if (!(await pqGhi(sau))) return; pqVeRieng(); QT.toast("Đã xóa quyền riêng của " + (x.ten || "người này") + ".");
}
async function pqLuuDx() {
  const a = Math.round(Number(QT.$("#pqDxHs").value)), b = Math.round(Number(QT.$("#pqDxGv").value));
  if (!(a >= 5 && a <= 240) || !(b >= 5 && b <= 240)) { QT.toast("Số phút phải từ 5 đến 240."); return; }
  const v = { hs: a, gv: b, luc: new Date().toISOString() };
  const { error } = await QT.sb.from("cau_hinh").upsert({ k: DX_KHOA, v, cap_nhat: v.luc }).select("k"); if (error) { QT.toast(QT.viErr(error)); return; }
  PQ.dx = dxChuan(v); try { localStorage.setItem(DX_LS, JSON.stringify(PQ.dx)); dispatchEvent(new CustomEvent("hctp:tu-dx-doi", { detail: PQ.dx })); } catch (e) {}
  pqBao({ dx: PQ.dx });
  QT.toast("Đã lưu: học sinh và HS trợ giúp " + a + " phút, giáo viên " + b + " phút. Quản trị không tự đăng xuất.");
  location.hash = "home";
}

/* ---------- đồng bộ ngay giữa các máy đang mở trang quản trị ---------- */
function pqBao(p) { try { if (PQ.kenh) PQ.kenh.send({ type: "broadcast", event: "doi", payload: p || {} }); } catch (e) {} }
function pqNghe() {
  try { if (PQ.kenh || !QT.sb || typeof QT.sb.channel !== "function") return;
    PQ.kenh = QT.sb.channel("hctp-phan-quyen").on("broadcast", { event: "doi" }, (m) => {
      const p = (m && m.payload) || {};
      if (p.dx) { try { localStorage.setItem(DX_LS, JSON.stringify(dxChuan(p.dx))); dispatchEvent(new CustomEvent("hctp:tu-dx-doi", { detail: dxChuan(p.dx) })); } catch (e) {} }
      pqTai(); }).subscribe();
  } catch (e) {}
}
addEventListener("hctp:nguoi", () => { const n = window.HCTP && window.HCTP.nguoi; if (n && n.id) { pqTai(); pqNghe(); } else pqAp(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && window.HCTP && window.HCTP.nguoi) pqTai(); });
if (window.HCTP && window.HCTP.nguoi && window.HCTP.nguoi.id) { pqTai(); pqNghe(); }

/* Trợ lý trang quản trị: mục hỏi đáp của phần này. Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Phân quyền: bật tắt mục cho giáo viên, HS trợ giúp", go: "pq",
      k: "phan quyen cap quyen quyen han tat muc an muc giao vien hs tro giup khong cho xem khoa chuc nang vai tro quyen theo vai tro bang quyen",
      b: "Chỉ quản trị dùng được. Vào Quản lý → Phân quyền. Ở khung “Quyền theo vai trò”, tick hoặc bỏ tick từng mục ở cột Giáo viên, HS trợ giúp rồi bấm “💾 Lưu quyền”.\nMục bị tắt thì nút và thẻ của mục đó ẩn đi ở máy người đó, máy đang mở áp dụng ngay. Danh sách đề thi luôn có. Các mục “Chỉ quản trị” (Người dùng, Phân quyền, Môn học, Sửa trang chủ, Dung lượng, Sao lưu) không cấp cho vai trò khác.\n“↺ Về mặc định” bật lại mọi mục." },
    { t: "Quyền riêng cho một người", go: "pq",
      k: "quyen rieng ngoai le mot nguoi rieng giao vien rieng hs tro giup them quyen rieng sua quyen rieng xoa quyen rieng cho mot thay co",
      b: "Vào Phân quyền → khung “Quyền riêng từng người”, bấm “＋ Thêm quyền riêng”, chọn giáo viên hoặc HS trợ giúp, bật tắt từng mục rồi Lưu. Mục khác với vai trò có chữ “khác”.\nSửa: bấm “✎ Sửa” ở dòng người đó. Xóa: bấm “🗑 Xóa”, người đó dùng lại quyền theo vai trò." },
    { t: "Đổi vai trò, cấp quyền quản trị, HS trợ giúp", go: "pq",
      k: "doi vai tro cap quyen quan tri giao vien hoc sinh hs tro giup ai dang giu vai tro danh sach quan tri",
      b: "Khung “Ai đang giữ vai trò nào” trong Phân quyền liệt kê quản trị, giáo viên, HS trợ giúp. Đổi vai trò: bấm “Đổi vai trò ở Người dùng”, rồi bấm nút “⋯” ở dòng người đó → “Đổi vai trò”. Cấp HS trợ giúp ở Lớp học." },
    { t: "Quyền hồ sơ học sinh: cho hay không cho sửa, chọn lớp", go: "pq",
      k: "quyen ho so hoc sinh tu sua ho so khong cho sua ho so khoa sua ten hs chon lop tu chon lop doi lop trong ho so giao vien doi lop khach vang lai",
      b: "Chỉ quản trị chỉnh được. Vào Phân quyền → khung “Hồ sơ học sinh”, tick hoặc bỏ tick: học sinh tự sửa hồ sơ; học sinh có mã định danh tự chọn lớp; giáo viên đổi lớp trong hộp Hồ sơ. Bấm “💾 Lưu quyền hồ sơ”.\nKhách vãng lai (tự đăng ký, không có mã) không tự vào lớp được. Quản trị luôn đổi được lớp ở nút “👤 Hồ sơ” trong Người dùng." },
    { t: "Chỉnh số phút tự đăng xuất", go: "pq",
      k: "so phut tu dang xuat doi thoi gian tu dang xuat 15 phut 20 phut 30 phut het phien de yen bao lau dang xuat chinh phut",
      b: "Chỉ quản trị chỉnh được. Vào Phân quyền → khung “Tự đăng xuất khi để yên”, gõ số phút cho học sinh và HS trợ giúp, số phút cho giáo viên (từ 5 đến 240), bấm “💾 Lưu số phút”.\nTài khoản quản trị không tự đăng xuất. Đang làm bài thi thì không tự đăng xuất. Máy học sinh nhận số phút mới khi mở lại trang hoặc quay lại thẻ." },
  ]); } catch (e) {}
