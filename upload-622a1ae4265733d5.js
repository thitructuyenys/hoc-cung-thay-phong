/* Soạn trang chủ.
   Module quản trị "trang-chu-qt" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_tc.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  openTC: { get: () => openTC, configurable: true, enumerable: true },
  tcDirty: { get: () => tcDirty, set: (v) => { tcDirty = v; }, configurable: true, enumerable: true },
  tcRoi: { get: () => tcRoi, configurable: true, enumerable: true },
});

/* ---------- việc 13: soạn trang chủ (chỉ quản trị) ---------- */
let tcCfg = null, tcLuu = null, tcLuuLuc = null, tcCu = [], tcDirty = false, tcHenXem = null;
const tcMo = new Set(["bo-cuc"]);
const TCK = "hctp-tc-xem";
const TC_KHOI = { chay: "Dải chữ chạy", hero: "Khung chào (tiêu đề, nút, khung lệnh)", the: "4 thẻ Bài giảng, Luyện tập, Công cụ, Hoạt động", "lo-trinh": "Lộ trình theo lớp",
  "tro-choi": "Vừa học vừa chơi (trò chơi)", "cach-hoc": "Cách học và bài Toán Bé Pi", "ve-thay": "Về thầy Phong" };
async function openTC() {
  QT.show("vTC"); QT.setNav("tc"); QT.msg(QT.$("#tcMsg"), "Đang tải...", true);
  const { data, error } = await QT.sb.from("cau_hinh").select("v, cap_nhat").eq("k", "trang_chu").maybeSingle();
  if (error) return QT.msg(QT.$("#tcMsg"), QT.viErr(error));
  tcLuu = data?.v || null; tcLuuLuc = data?.cap_nhat || null; tcCfg = TC.gop(tcLuu); tcDirty = false;
  const cu = await QT.sb.from("cau_hinh").select("v").eq("k", "trang_chu_cu").maybeSingle();
  tcCu = Array.isArray(cu.data?.v) ? cu.data.v.filter((x) => x && x.v && x.luc).slice(0, 5) : [];
  veTC();
  if (typeof QT.bhGan === "function") QT.bhGan().catch(() => {});
  QT.msg(QT.$("#tcMsg"), data ? "Bản đang dùng lưu lúc " + new Date(data.cap_nhat).toLocaleString("vi-VN") + "." : "Trang chủ đang dùng nội dung mặc định.", true);
}
function tcDoi() {
  tcDirty = true; QT.$("#tcTrang").textContent = "Có thay đổi chưa lưu"; QT.$("#tcTrang").className = "pill o";
  clearTimeout(tcHenXem); tcHenXem = setTimeout(() => { try { localStorage.setItem(TCK, JSON.stringify(tcCfg)); } catch (e) {} }, 300);
}
function tcO(label, get, set, o = {}) {
  const f = QT.el("label", "tc-o" + (o.rong ? " rong" : "")), s = QT.el("span", "", label), i = QT.el(o.dai ? "textarea" : "input", "inp");
  if (o.so) { i.type = "number"; i.min = o.min; i.max = o.max; } if (o.max && !o.so) i.maxLength = o.max; if (o.goiY) i.placeholder = o.goiY; if (o.dai) i.rows = o.dai;
  i.value = get(); i.addEventListener("input", () => { set(i.value); tcDoi(); }); f.append(s, i);
  if (o.ghi) f.appendChild(QT.el("small", "hint", o.ghi)); return f;
}
function tcHop(label, get, set) { const l = QT.el("label", "chk tc-chk"), c = QT.el("input"); c.type = "checkbox"; c.checked = get(); c.addEventListener("change", () => { set(c.checked); tcDoi(); }); l.append(c, document.createTextNode(" " + label)); return l; }
function tcPhan(tieu, mo, ...con) {
  const d = QT.el("details", "card tc-phan"), key = typeof mo === "string" ? mo : "";
  d.open = key ? tcMo.has(key) : !!mo; if (key) { d.dataset.k = key; d.addEventListener("toggle", () => { d.open ? tcMo.add(key) : tcMo.delete(key); }); }
  d.appendChild(QT.el("summary", "", tieu)); con.forEach((c) => c && d.appendChild(c)); return d;
}
function tcLuoi(...con) { const g = QT.el("div", "tc-luoi"); con.forEach((c) => g.appendChild(c)); return g; }
/* danh sách kéo thả, kèm nút ↑ ↓ cho điện thoại và bàn phím */
function tcKeo(ds, dong, lai) {
  const ul = QT.el("ul", "tc-keo"); let tu = -1;
  ds.forEach((x, i) => {
    const li = QT.el("li"); li.draggable = true; li.dataset.i = i;
    const cam = QT.el("span", "tc-cam", "⠿"); cam.title = "Kéo để đổi thứ tự"; cam.setAttribute("aria-hidden", "true");
    const len = QT.btn("↑", "btn alt sm", () => doi(i, i - 1), "Đưa lên"), xuong = QT.btn("↓", "btn alt sm", () => doi(i, i + 1), "Đưa xuống");
    len.disabled = i === 0; xuong.disabled = i === ds.length - 1;
    li.append(cam, dong(x, i), len, xuong);
    li.addEventListener("dragstart", (e) => { tu = i; li.classList.add("dang"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", String(i)); } catch (x) {} });
    li.addEventListener("dragend", () => li.classList.remove("dang"));
    li.addEventListener("dragover", (e) => { e.preventDefault(); li.classList.add("toi"); });
    li.addEventListener("dragleave", () => li.classList.remove("toi"));
    li.addEventListener("drop", (e) => { e.preventDefault(); li.classList.remove("toi"); if (tu >= 0) doi(tu, i); });
    ul.appendChild(li);
  });
  function doi(a, b) { if (b < 0 || b >= ds.length || a === b) return; const [x] = ds.splice(a, 1); ds.splice(b, 0, x); tcDoi(); lai(); }
  return ul;
}
const tcDong = (a) => a.join("\n"), tcTach = (t) => t.split("\n").map((x) => x.trim()).filter(Boolean);
function veTC() {
  const C = tcCfg, w = QT.$("#tcWrap"); w.innerHTML = "";
  QT.$("#tcTrang").textContent = tcDirty ? "Có thay đổi chưa lưu" : "Đã lưu"; QT.$("#tcTrang").className = tcDirty ? "pill o" : "pill";
  // khối
  const hopKhoi = QT.el("div"); const veKhoi = () => { hopKhoi.innerHTML = ""; hopKhoi.appendChild(tcKeo(C.khoi, (k) => {
    const s = QT.el("span", "tc-ten"); s.append(tcHop(tcTenKhoi(k), () => k.hien, (v) => (k.hien = v)));
    if (k.loai) { const g = QT.el("span", "tc-knut");
      g.append(QT.btn("✏️ Sửa", "btn alt sm", () => tcMoKhoi(k.id), "Sửa khối này"), QT.btn("⧉", "btn alt sm", () => tcNhanBan(k.id), "Nhân bản khối này"), QT.btn("🗑", "btn danger sm", () => tcXoaKhoi(k.id), "Xóa khối này"));
      s.appendChild(g); }
    return s; }, () => { veKhoi(); tcVeRieng(); })); };
  veKhoi();
  const them = QT.el("div", "row tc-them"); them.appendChild(QT.el("b", "", "➕ Thêm khối:"));
  Object.keys(TC.LOAI).forEach((l) => them.appendChild(QT.btn(TC_ICON[l] + " " + TC.LOAI[l], "btn alt sm", () => tcThemKhoi(l))));
  w.appendChild(tcPhan("Bố cục: thứ tự, ẩn hiện, thêm khối", "bo-cuc", QT.el("p", "hint", "Kéo ⠿ hoặc bấm ↑ ↓ để đổi thứ tự. Bỏ tích để ẩn khối. Khối có sẵn chỉ ẩn được; khối thầy tự thêm (🧩) thì sửa, nhân bản, xóa được."), hopKhoi, them));
  const hopRieng = QT.el("div"); hopRieng.id = "tcRieng"; w.appendChild(hopRieng); tcVeRieng();
  w.appendChild(tcBanCu());
  // menu
  const hopMenu = QT.el("div"); const veMenu = () => { hopMenu.innerHTML = ""; hopMenu.appendChild(tcKeo(C.menu, (m) => {
    const s = QT.el("span", "tc-ten"), i = QT.el("input", "inp"); i.maxLength = 30; i.value = m.chu; i.setAttribute("aria-label", "Tên mục menu");
    i.addEventListener("input", () => { m.chu = i.value; tcDoi(); }); s.appendChild(i);
    if (m.id !== "trang-chu") s.appendChild(tcHop("Hiện", () => m.hien, (v) => (m.hien = v))); else s.appendChild(QT.el("small", "hint", "luôn hiện"));
    return s; }, veMenu)); };
  veMenu();
  w.appendChild(tcPhan("Menu trên cùng", false, QT.el("p", "hint", "Đổi tên, đổi thứ tự, ẩn mục. Mục con của Tin học, Toán, Công cụ giữ nguyên."), hopMenu));
  // Đợt M (thầy Phong 23/12 "tất cả các tính năng đều có đáp ứng thêm xóa sửa"): ô chức năng trên điện thoại
  const hopDt = QT.el("div"); const veDt = () => { hopDt.innerHTML = ""; hopDt.appendChild(tcKeo(C.o_dt, (m) => {
    const s = QT.el("span", "tc-ten"), i = QT.el("input", "inp"); i.maxLength = 24; i.value = m.chu; i.setAttribute("aria-label", "Tên ô chức năng");
    i.addEventListener("input", () => { m.chu = i.value; tcDoi(); }); s.appendChild(i);
    s.appendChild(tcHop("Hiện", () => m.hien, (v) => (m.hien = v)));
    return s; }, veDt)); };
  veDt();
  w.appendChild(tcPhan("Ô chức năng trên điện thoại", false, QT.el("p", "hint", "Lưới ô vuông ở đầu trang chủ khi mở bằng điện thoại. Đổi tên, kéo đổi thứ tự, bỏ tích để ẩn ô. Máy tính không đổi. Ô Cài app, Bật thông báo, Quản trị vẫn tự ẩn khi không dùng được."), hopDt));
  // Đợt Q 24/12: bộ luyện tập mẫu 5 câu (Biết → Hiểu → Vận dụng) ở mục Luyện tập, mặc định tắt
  w.appendChild(tcPhan("Bộ luyện tập mẫu", false, QT.el("p", "hint", "Các bộ 5 câu có sẵn (Internet và mạng máy tính, Công dân số, Python cơ bản, Toán 10, 11, 12) ở mục Luyện tập trang chủ. Mặc định đang tắt; tích để hiện lại. Đề luyện tập thầy cô soạn không bị ảnh hưởng."), tcHop("Hiện các bộ luyện tập mẫu", () => !!C.bo_mau, (v) => (C.bo_mau = v))));
  // màu nền
  const mau = QT.el("input"); mau.type = "color"; mau.value = C.nen || "#dff1e7"; mau.disabled = !C.nen; mau.setAttribute("aria-label", "Màu nền trang chủ");
  mau.addEventListener("input", () => { C.nen = mau.value; tcDoi(); });
  const md = tcHop("Dùng nền mặc định (xanh bạc hà có chấm)", () => !C.nen, (v) => { C.nen = v ? "" : mau.value; mau.disabled = v; });
  w.appendChild(tcPhan("Màu nền", false, QT.el("p", "hint", "Chỉ đổi ở giao diện sáng. Giao diện tối giữ nền tối cho dễ đọc."), tcLuoi(md, mau)));
  // khung chào
  const d = C.dau;
  w.appendChild(tcPhan("Khung chào", false, tcLuoi(
    tcO("Nhãn nhỏ phía trên", () => d.nhan, (v) => (d.nhan = v), { max: 80 }),
    tcO("Tiêu đề", () => d.tieu_de, (v) => (d.tieu_de = v), { max: 60 }),
    tcO("Phần tô màu của tiêu đề", () => d.nhan_manh, (v) => (d.nhan_manh = v), { max: 60 }),
    tcO("Nút 1: chữ", () => d.nut1.chu, (v) => (d.nut1.chu = v), { max: 60 }), tcO("Nút 1: liên kết", () => d.nut1.link, (v) => (d.nut1.link = v), { max: 300, goiY: "#luyen-tap" }),
    tcO("Nút 2: chữ", () => d.nut2.chu, (v) => (d.nut2.chu = v), { max: 60 }), tcO("Nút 2: liên kết", () => d.nut2.link, (v) => (d.nut2.link = v), { max: 300, goiY: "#bai-giang" })),
    QT.el("p", "hint", "Liên kết: #bai-giang, #luyen-tap, #cong-cu, #hoat-dong, #lien-he, thi.html, thi.html?mon=toan, hoặc địa chỉ https://... Để trống chữ của nút thì nút ẩn.")));
  // thẻ
  w.appendChild(tcPhan("4 thẻ dưới khung chào", false, ...C.the.map((t, i) => { const g = tcLuoi(
    tcO("Thẻ " + (i + 1) + ": nhãn", () => t.nhan, (v) => (t.nhan = v), { max: 30 }), tcO("Tiêu đề", () => t.tieu_de, (v) => (t.tieu_de = v), { max: 60 }),
    tcO("Mô tả", () => t.mo_ta, (v) => (t.mo_ta = v), { max: 200, rong: 1 }), tcO("Liên kết", () => t.link, (v) => (t.link = v), { max: 300 }), tcHop("Hiện thẻ này", () => t.hien, (v) => (t.hien = v))); g.classList.add("tc-the"); return g; })));
  // lộ trình
  const L = C.lo_trinh;
  w.appendChild(tcPhan("Lộ trình", false, tcLuoi(tcO("Nhãn", () => L.nhan, (v) => (L.nhan = v), { max: 40 }), tcO("Tiêu đề", () => L.tieu_de, (v) => (L.tieu_de = v), { max: 100 })),
    tcLuoi(...L.cot.map((k, i) => { const b = QT.el("div"); b.append(tcO("Cột " + (i + 1) + ": tiêu đề", () => k.tieu_de, (v) => (k.tieu_de = v), { max: 40 }),
      tcO("Các dòng (mỗi dòng một ý)", () => tcDong(k.dong), (v) => (k.dong = tcTach(v).slice(0, 12)), { dai: 6, ghi: "Viết **Toán:** để in đậm chữ Toán:" })); return b; }))));
  // về thầy
  const V = C.ve_thay;
  w.appendChild(tcPhan("Về thầy", false, tcO("Tiêu đề", () => V.tieu_de, (v) => (V.tieu_de = v), { max: 80 }), tcO("Nội dung", () => V.noi_dung, (v) => (V.noi_dung = v), { max: 1000, dai: 4 })));
  // chân trang
  const F = C.chan;
  w.appendChild(tcPhan("Chân trang", false,
    tcLuoi(...F.cot.map((k, i) => { const b = QT.el("div"); b.append(tcO("Cột " + (i + 1) + ": tiêu đề", () => k.tieu_de, (v) => (k.tieu_de = v), { max: 40 }),
      tcO("Liên kết, mỗi dòng: Chữ | liên kết", () => k.lien_ket.map((x) => x.chu + " | " + x.link).join("\n"), (v) => (k.lien_ket = tcTach(v).slice(0, 8).map((x) => { const j = x.indexOf("|"); return j < 0 ? { chu: x, link: "" } : { chu: x.slice(0, j).trim(), link: x.slice(j + 1).trim() }; })), { dai: 5 })); return b; })),
    tcLuoi(tcO("Tiêu đề ô mã QR", () => F.qr_tieu_de, (v) => (F.qr_tieu_de = v), { max: 40 }), tcO("Dòng dưới mã QR", () => F.qr_chu, (v) => (F.qr_chu = v), { max: 120 }),
      tcO("Tên ở dòng ©", () => F.ten, (v) => (F.ten = v), { max: 60 }), tcO("Facebook (https://...)", () => F.fb, (v) => (F.fb = v), { max: 300 }), tcO("Zalo (https://...)", () => F.zalo, (v) => (F.zalo = v), { max: 300 })),
    QT.el("p", "hint", "Điều khoản và Quyền riêng tư dùng #dieu-khoan/dk-dieu-khoan và #dieu-khoan/dk-rieng-tu. Ảnh mã QR giữ nguyên.")));
  // nội dung tự đổi
  const X = C.xoay;
  w.appendChild(tcPhan("Nội dung tự đổi theo giờ", false,
    tcO("Đổi sau mỗi (giờ)", () => String(X.chu_ky_gio), (v) => (X.chu_ky_gio = +v), { so: 1, min: 1, max: 168, ghi: "Từ 1 đến 168 giờ. Mọi máy thấy cùng một bộ trong cùng khung giờ." }),
    tcO("Câu giới thiệu (mỗi dòng một câu, mỗi khung giờ hiện một câu)", () => tcDong(X.gioi_thieu), (v) => (X.gioi_thieu = tcTach(v).slice(0, 24)), { dai: 6, rong: 1 }),
    tcO("Dải chữ chạy (mỗi dòng một tin, các bộ cách nhau một dòng trống)", () => X.chu_chay.map(tcDong).join("\n\n"), (v) => (X.chu_chay = v.split(/\n\s*\n/).map(tcTach).filter((b) => b.length).slice(0, 24)), { dai: 10, rong: 1 }),
    tcO("Đoạn code trong khung lệnh (các đoạn cách nhau một dòng ---)", () => X.code.join("\n---\n"), (v) => (X.code = v.split(/\n-{3,}\n/).map((x) => x.replace(/^\n+|\s+$/g, "")).filter(Boolean).slice(0, 24)), { dai: 12, rong: 1, ghi: "Dòng bắt đầu bằng # là chú thích, dòng >>> là kết quả. Bài Toán Bé Pi vẫn tự đổi như cũ." })));
}
function tcLoi(C) {
  const loi = [], lk = (t, h) => { if (h && !TC.link(h)) loi.push(t + ": liên kết “" + h + "” chưa đúng"); };
  lk("Nút 1", C.dau.nut1.link); lk("Nút 2", C.dau.nut2.link); C.the.forEach((t, i) => lk("Thẻ " + (i + 1), t.link));
  C.chan.cot.forEach((k, i) => k.lien_ket.forEach((x) => { if (!x.chu) loi.push("Chân trang cột " + (i + 1) + ": thiếu chữ cho " + x.link); lk("Chân trang cột " + (i + 1), x.link || "(trống)"); }));
  ["fb", "zalo"].forEach((k) => { if (C.chan[k] && !/^https?:\/\/[^\s"'<>]+$/i.test(C.chan[k])) loi.push((k === "fb" ? "Facebook" : "Zalo") + ": cần bắt đầu bằng https://"); });
  if (!(C.xoay.chu_ky_gio >= 1 && C.xoay.chu_ky_gio <= 168)) loi.push("Số giờ đổi nội dung phải từ 1 đến 168.");
  C.menu.forEach((m) => { if (!m.chu.trim()) loi.push("Có mục menu chưa có tên."); });
  C.khoi.filter((k) => k.loai).forEach((k) => {
    const t = tcTenKhoi(k);
    if (k.loai === "luoi") { if (!k.the.length) loi.push(t + ": chưa có thẻ nào."); k.the.forEach((x, i) => { lk(t + ", thẻ " + (i + 1), x.link); if (x.anh && !TC.https(x.anh)) loi.push(t + ", thẻ " + (i + 1) + ": ảnh cần là địa chỉ https://"); }); }
    if (k.loai === "anh") { if (!TC.https(k.anh)) loi.push(t + ": chưa có ảnh (tải ảnh lên hoặc dán địa chỉ https://)."); lk(t, k.link); }
    if (k.loai === "youtube" && !TC.ytId(k.video)) loi.push(t + ": link YouTube chưa đúng.");
    if (k.loai === "nut") { if (!k.nut.some((n) => n.chu.trim())) loi.push(t + ": chưa có nút nào."); k.nut.forEach((n, i) => { if (n.chu.trim()) lk(t + ", nút " + (i + 1), n.link || "(trống)"); }); }
    if ((k.loai === "chu" || k.loai === "code") && !k.noi_dung.trim()) loi.push(t + ": chưa có nội dung.");
  });
  return loi;
}
QT.$("#tcLuu").addEventListener("click", async () => {
  const loi = tcLoi(tcCfg); if (loi.length) { const u = QT.el("ul"); loi.slice(0, 8).forEach((x) => u.appendChild(QT.el("li", "", x))); return QT.dialog("Chưa lưu được", u, [{ t: "Sửa lại", v: 0, esc: 1 }]); }
  const v = TC.gop(tcCfg), b = QT.$("#tcLuu"), luc = new Date().toISOString(); b.disabled = true;
  const { data, error } = await QT.sb.from("cau_hinh").upsert({ k: "trang_chu", v, cap_nhat: luc }).select("k");
  b.disabled = false;
  if (error) return QT.toast(QT.viErr(error)); if (!data?.length) return QT.toast("Chỉ quản trị mới lưu được trang chủ.");
  await tcGhiCu(tcLuu, tcLuuLuc);
  tcLuu = v; tcLuuLuc = luc; tcCfg = TC.gop(v); tcDirty = false; tcMo.clear(); veTC(); // lưu xong: thu gọn các khối đang sửa, về đầu trang
  try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); }
  QT.toast("Đã lưu trang chủ. Em đã thu gọn các khối đang sửa. Học sinh tải lại trang là thấy bản mới.");
  QT.msg(QT.$("#tcMsg"), "Bản đang dùng lưu lúc " + new Date().toLocaleString("vi-VN") + ".", true);
});
QT.$("#tcXem").addEventListener("click", () => {
  try { localStorage.setItem(TCK, JSON.stringify(tcCfg)); } catch (e) { return QT.toast("Trình duyệt chặn bộ nhớ, chưa xem trước được."); }
  window.open("./?xem_truoc=1#trang-chu", "tc_xem");
});
QT.$("#tcMacDinh").addEventListener("click", async () => {
  const k = await QT.dialog("Khôi phục trang chủ mặc định?", "Mọi chữ, thứ tự khối, menu, màu nền và nội dung tự đổi thầy đã sửa sẽ về như lúc đầu. Học sinh tải lại trang là thấy.", [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Khôi phục", v: 1, cls: "danger" }]);
  if (!k) return;
  if (tcLuu) { const { error } = await QT.sb.from("cau_hinh").delete().eq("k", "trang_chu"); if (error) return QT.toast(QT.viErr(error)); await tcGhiCu(tcLuu, tcLuuLuc); }
  tcLuu = null; tcLuuLuc = null; tcCfg = TC.gop(null); tcDirty = false; veTC(); try { localStorage.setItem(TCK, JSON.stringify(tcCfg)); } catch (e) {}
  QT.toast("Đã khôi phục trang chủ mặc định."); QT.msg(QT.$("#tcMsg"), "Trang chủ đang dùng nội dung mặc định.", true);
});
QT.$("#tcBo").addEventListener("click", async () => {
  if (!tcDirty) return;
  const k = await QT.dialog("Bỏ các thay đổi chưa lưu?", "Trang chủ quay lại bản đang dùng.", [{ t: "Không", v: 0, cls: "alt", esc: 1 }, { t: "Bỏ thay đổi", v: 1, cls: "danger" }]);
  if (k) { tcCfg = TC.gop(tcLuu); tcDirty = false; veTC(); }
});
async function tcRoi() {
  if (QT.$("#vTC").hidden || !tcDirty) return true;
  const k = await QT.dialog("Rời trang soạn trang chủ?", "Thầy có thay đổi chưa lưu.", [{ t: "Ở lại", v: 0, cls: "alt", esc: 1 }, { t: "Bỏ thay đổi", v: 1, cls: "danger" }, { t: "Lưu rồi đi", v: 2 }]);
  if (k === 2) { QT.$("#tcLuu").click(); await new Promise((r) => setTimeout(r, 900)); return !tcDirty; }
  if (k === 1) { tcDirty = false; return true; } return false;
}
window.addEventListener("beforeunload", (e) => { if (!QT.$("#vTC").hidden && tcDirty) { e.preventDefault(); e.returnValue = ""; } });

/* ---------- việc 13 đợt 2: khối tự thêm, nhân bản, xóa, 5 bản lưu ---------- */
const TC_ICON = { chu: "📝", luoi: "🔲", anh: "🖼️", youtube: "▶️", nut: "🔘", code: "💻" };
function tcTenKhoi(k) { if (!k.loai) return TC_KHOI[k.id] || k.id; const t = (k.tieu_de || "").trim(); return "🧩 " + TC.LOAI[k.loai] + (t ? ": " + t : ""); }
function tcKhoiMau(l) {
  const b = { id: TC.idMoi(), loai: l, hien: true, tieu_de: "", mau: "", cach: "vua" };
  if (l === "chu") Object.assign(b, { tieu_de: "Tiêu đề mới", noi_dung: "Viết nội dung ở đây. Dùng **chữ đậm**, *chữ nghiêng*, [liên kết](thi.html).\n\n- Gạch đầu dòng 1\n- Gạch đầu dòng 2", can: "trai" });
  if (l === "luoi") Object.assign(b, { tieu_de: "Mục mới", cot: 3, kieu: "mau", the: [1, 2, 3].map((i) => ({ nhan: "Nhãn " + i, tieu_de: "Thẻ " + i, mo_ta: "Mô tả ngắn cho thẻ " + i + ".", link: "", anh: "" })) });
  if (l === "anh") Object.assign(b, { anh: "", chu_thich: "", link: "", rong: 100, can: "giua" });
  if (l === "youtube") Object.assign(b, { tieu_de: "Video bài học", video: "", chu_thich: "" });
  if (l === "nut") Object.assign(b, { nut: [{ chu: "Vào thi trắc nghiệm", link: "thi.html", kieu: "cam" }, { chu: "Xem bài giảng", link: "#bai-giang", kieu: "vien" }], can: "giua" });
  if (l === "code") Object.assign(b, { tieu_de: "Thử đoạn code", ngon_ngu: "Python", noi_dung: "# Chào các em\nprint(\"Xin chào\")\n>>> Xin chào\n>>>" });
  return b;
}
function tcSoRieng() { return tcCfg.khoi.filter((k) => k.loai).length; }
function tcThemKhoi(l) {
  if (tcSoRieng() >= TC.MAX_KHOI) return QT.toast("Tối đa " + TC.MAX_KHOI + " khối tự thêm.");
  const k = tcKhoiMau(l); tcCfg.khoi.push(k); tcMo.add(k.id); tcDoi(); veTC(); tcCuon(k.id);
  QT.toast("Đã thêm khối ở cuối trang. Kéo ⠿ hoặc bấm ↑ để đưa lên.");
}
function tcNhanBan(id) {
  if (tcSoRieng() >= TC.MAX_KHOI) return QT.toast("Tối đa " + TC.MAX_KHOI + " khối tự thêm.");
  const i = tcCfg.khoi.findIndex((k) => k.id === id); if (i < 0) return;
  const k = TC.sao(tcCfg.khoi[i]); k.id = TC.idMoi(); if (k.tieu_de) k.tieu_de = (k.tieu_de + " (bản sao)").slice(0, 120);
  tcCfg.khoi.splice(i + 1, 0, k); tcMo.add(k.id); tcDoi(); veTC(); tcCuon(k.id); QT.toast("Đã nhân bản, bản sao nằm ngay dưới.");
}
async function tcXoaKhoi(id) {
  const k = tcCfg.khoi.find((x) => x.id === id); if (!k) return;
  const ok = await QT.dialog("Xóa khối này?", tcTenKhoi(k) + "\nKhối mất khỏi trang chủ khi thầy bấm Lưu. Lỡ tay thì bấm Bỏ thay đổi, hoặc dùng lại một bản lưu trước.", [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Xóa khối", v: 1, cls: "danger" }]);
  if (!ok) return; tcCfg.khoi = tcCfg.khoi.filter((x) => x.id !== id); tcMo.delete(id); tcDoi(); veTC();
}
function tcMoKhoi(id) { tcMo.add(id); const d = document.querySelector('#tcRieng details[data-k="' + id + '"]'); if (d) d.open = true; tcCuon(id); }
function tcCuon(id) { setTimeout(() => { const d = document.querySelector('#tcRieng details[data-k="' + id + '"]'); if (d) { d.scrollIntoView({ behavior: "smooth", block: "start" }); const f = d.querySelector("input,textarea,select"); if (f) f.focus({ preventScroll: true }); } }, 60); }
function tcChon(label, ds, get, set) {
  const f = QT.el("label", "tc-o"), sel = QT.el("select", "inp"); f.append(QT.el("span", "", label), sel);
  ds.forEach(([v, t]) => { const o = QT.el("option", "", t); o.value = String(v); sel.appendChild(o); }); sel.value = String(get());
  sel.addEventListener("change", () => { set(sel.value); tcDoi(); }); return f;
}
function tcMau(k) {
  const f = QT.el("div", "tc-o"), hang = QT.el("div", "row"), m = QT.el("input"); m.type = "color"; m.value = k.mau || "#fff3c4"; m.disabled = !k.mau; m.setAttribute("aria-label", "Màu nền khối");
  m.addEventListener("input", () => { k.mau = m.value; tcDoi(); });
  hang.append(tcHop("Không tô nền", () => !k.mau, (v) => { k.mau = v ? "" : m.value; m.disabled = v; }), m);
  f.append(QT.el("span", "", "Màu nền khối"), hang, QT.el("small", "hint", "Màu chữ tự chọn trắng hoặc đen cho dễ đọc.")); return f;
}
async function tcTaiAnh(file) {
  const r = await QT.nenHinh(file), duong = "trang-chu/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + r.ext;
  const up = await QT.sb.storage.from(QT.BUCKET).upload(duong, r.blob, { contentType: r.blob.type || "image/" + r.ext, upsert: false });
  if (up.error) throw up.error;
  return QT.sb.storage.from(QT.BUCKET).getPublicUrl(duong).data.publicUrl;
}
function tcAnhO(label, get, set, lai) {
  const f = QT.el("div", "tc-o rong"), hang = QT.el("div", "row tc-anh-o"), i = QT.el("input", "inp"); i.placeholder = "https://... hoặc bấm Tải ảnh lên"; i.value = get(); i.maxLength = 500;
  i.addEventListener("input", () => { set(i.value.trim()); tcDoi(); });
  const nut = QT.el("label", "btn alt sm", "📤 Tải ảnh lên"), inp = QT.el("input"); inp.type = "file"; inp.accept = "image/*"; inp.hidden = true; nut.appendChild(inp);
  inp.addEventListener("change", async () => { const fi = inp.files[0]; inp.value = ""; if (!fi) return; QT.toast("Đang nén và tải ảnh lên...");
    try { const u = await tcTaiAnh(fi); set(u); i.value = u; tcDoi(); QT.toast("Đã tải ảnh lên."); if (lai) lai(); } catch (e) { QT.dialog("Chưa tải được ảnh", QT.viErr(e), [{ t: "Đã hiểu", v: 1 }]); } });
  hang.append(i, nut); f.append(QT.el("span", "", label), hang);
  if (get() && TC.https(get())) { const im = QT.el("img", "tc-anh-xem"); im.src = get(); im.alt = ""; f.appendChild(im); }
  return f;
}
function tcSuaKhoi(k, lai) {
  const can = [["trai", "Trái"], ["giua", "Giữa"], ["phai", "Phải"]];
  const chung = tcLuoi(tcO("Tiêu đề khối (để trống thì không hiện)", () => k.tieu_de, (v) => (k.tieu_de = v), { max: 120 }),
    tcChon("Khoảng cách phía trên", [["nho", "Nhỏ"], ["vua", "Vừa"], ["lon", "Lớn"]], () => k.cach, (v) => (k.cach = v)), tcMau(k));
  const box = QT.el("div"); box.appendChild(chung);
  if (k.loai === "chu") box.append(tcO("Nội dung", () => k.noi_dung, (v) => (k.noi_dung = v), { dai: 8, rong: 1, max: 4000, ghi: "**đậm**, *nghiêng*, [chữ](liên kết). Dòng bắt đầu bằng “- ” là gạch đầu dòng. Dòng trống để tách đoạn." }),
    tcLuoi(tcChon("Căn chữ", can, () => k.can, (v) => (k.can = v))));
  if (k.loai === "code") box.append(tcLuoi(tcO("Tên ngôn ngữ (hiện ở góc khung)", () => k.ngon_ngu, (v) => (k.ngon_ngu = v), { max: 20 })),
    tcO("Đoạn code", () => k.noi_dung, (v) => (k.noi_dung = v), { dai: 10, rong: 1, max: 4000, ghi: "Dòng bắt đầu bằng # là chú thích, dòng >>> là kết quả chạy." }));
  if (k.loai === "youtube") { const o = tcO("Link video YouTube", () => k.video, (v) => (k.video = v), { max: 300, goiY: "https://www.youtube.com/watch?v=...", ghi: "Dán link xem video, link youtu.be hoặc link Shorts đều được." });
    box.append(o, tcO("Chú thích dưới video", () => k.chu_thich, (v) => (k.chu_thich = v), { max: 200 })); }
  if (k.loai === "anh") box.append(tcAnhO("Ảnh", () => k.anh, (v) => (k.anh = v), lai),
    tcLuoi(tcO("Chú thích dưới ảnh", () => k.chu_thich, (v) => (k.chu_thich = v), { max: 200 }), tcO("Bấm vào ảnh thì mở (để trống nếu không cần)", () => k.link, (v) => (k.link = v), { max: 300 }),
      tcChon("Độ rộng ảnh", [[100, "Hết bề ngang"], [75, "3/4"], [50, "Một nửa"], [33, "1/3"]], () => k.rong, (v) => (k.rong = +v)), tcChon("Vị trí", can, () => k.can, (v) => (k.can = v))));
  if (k.loai === "nut") {
    box.appendChild(tcLuoi(tcChon("Căn hàng nút", can, () => k.can, (v) => (k.can = v))));
    k.nut.forEach((n, i) => { const g = tcLuoi(tcO("Nút " + (i + 1) + ": chữ", () => n.chu, (v) => (n.chu = v), { max: 60 }), tcO("Liên kết", () => n.link, (v) => (n.link = v), { max: 300, goiY: "thi.html" }),
      tcChon("Kiểu nút", [["cam", "Cam nổi bật"], ["xanh", "Xanh"], ["vien", "Chỉ viền"]], () => n.kieu, (v) => (n.kieu = v)));
      g.classList.add("tc-the"); g.appendChild(QT.btn("🗑 Bỏ nút này", "btn danger sm", () => { k.nut.splice(i, 1); tcDoi(); lai(); })); box.appendChild(g); });
    if (k.nut.length < 4) box.appendChild(QT.btn("+ Thêm nút", "btn alt sm", () => { k.nut.push({ chu: "Nút mới", link: "#trang-chu", kieu: "xanh" }); tcDoi(); lai(); }));
  }
  if (k.loai === "luoi") {
    box.appendChild(tcLuoi(tcChon("Số cột (máy tính)", [[2, "2 cột"], [3, "3 cột"], [4, "4 cột"]], () => k.cot, (v) => (k.cot = +v)),
      tcChon("Kiểu thẻ", [["mau", "Thẻ màu (vàng, xanh, cam, lam)"], ["trang", "Thẻ trắng"]], () => k.kieu, (v) => (k.kieu = v))));
    box.appendChild(QT.el("p", "hint", "iPad tự về 2 cột, điện thoại 1 cột."));
    k.the.forEach((t, i) => { const g = tcLuoi(tcO("Thẻ " + (i + 1) + ": nhãn", () => t.nhan, (v) => (t.nhan = v), { max: 30 }), tcO("Tiêu đề", () => t.tieu_de, (v) => (t.tieu_de = v), { max: 80 }),
      tcO("Mô tả", () => t.mo_ta, (v) => (t.mo_ta = v), { max: 300, rong: 1, dai: 2 }), tcO("Liên kết (để trống nếu không cần)", () => t.link, (v) => (t.link = v), { max: 300 }),
      tcAnhO("Ảnh trên thẻ (không bắt buộc)", () => t.anh, (v) => (t.anh = v), lai));
      g.classList.add("tc-the"); const h = QT.el("div", "row");
      const len = QT.btn("↑", "btn alt sm", () => { [k.the[i - 1], k.the[i]] = [k.the[i], k.the[i - 1]]; tcDoi(); lai(); }, "Đưa thẻ lên"); len.disabled = !i;
      const xu = QT.btn("↓", "btn alt sm", () => { [k.the[i + 1], k.the[i]] = [k.the[i], k.the[i + 1]]; tcDoi(); lai(); }, "Đưa thẻ xuống"); xu.disabled = i === k.the.length - 1;
      h.append(len, xu, QT.btn("⧉ Nhân bản thẻ", "btn alt sm", () => { if (k.the.length >= 12) return QT.toast("Tối đa 12 thẻ."); k.the.splice(i + 1, 0, TC.sao(t)); tcDoi(); lai(); }), QT.btn("🗑 Xóa thẻ", "btn danger sm", () => { k.the.splice(i, 1); tcDoi(); lai(); }));
      g.appendChild(h); box.appendChild(g); });
    if (k.the.length < 12) box.appendChild(QT.btn("+ Thêm thẻ", "btn alt sm", () => { k.the.push({ nhan: "", tieu_de: "Thẻ mới", mo_ta: "", link: "", anh: "" }); tcDoi(); lai(); }));
  }
  return box;
}
function tcVeRieng() {
  const hop = QT.$("#tcRieng"); if (!hop) return; hop.innerHTML = "";
  tcCfg.khoi.filter((k) => k.loai).forEach((k) => {
    const d = tcPhan(TC_ICON[k.loai] + " " + tcTenKhoi(k).replace(/^🧩 /, ""), k.id); d.classList.add("tc-rieng");
    const ve = () => { [...d.children].forEach((c) => { if (c.tagName !== "SUMMARY") c.remove(); });
      const nut = QT.el("div", "row tc-knut2"); nut.append(QT.btn("⧉ Nhân bản", "btn alt sm", () => tcNhanBan(k.id)), QT.btn("🗑 Xóa khối", "btn danger sm", () => tcXoaKhoi(k.id)));
      d.append(tcSuaKhoi(k, ve), nut); };
    ve(); hop.appendChild(d);
  });
}
async function tcGhiCu(v, luc) {
  if (!v) return;
  const ds = [{ luc: luc || new Date().toISOString(), v }, ...tcCu].slice(0, 5);
  const { error } = await QT.sb.from("cau_hinh").upsert({ k: "trang_chu_cu", v: ds, cap_nhat: new Date().toISOString() });
  if (error) QT.toast("Đã lưu trang chủ, nhưng chưa ghi được bản cũ: " + QT.viErr(error)); else tcCu = ds;
}
function tcBanCu() {
  const box = QT.el("div");
  if (!tcCu.length) box.appendChild(QT.el("p", "hint", "Chưa có bản cũ. Mỗi lần thầy bấm Lưu, bản đang dùng trước đó được giữ lại ở đây (tối đa 5 bản)."));
  else { box.appendChild(QT.el("p", "hint", "“Dùng lại” chỉ nạp bản cũ vào khung soạn. Thầy xem lại rồi bấm Lưu thì học sinh mới thấy."));
    const ul = QT.el("ul", "tc-keo");
    tcCu.forEach((x, i) => { const li = QT.el("li"), t = QT.el("span", "tc-ten"); t.append(QT.el("b", "", "Bản " + (i + 1)), QT.el("span", "hint", "lưu lúc " + new Date(x.luc).toLocaleString("vi-VN")));
      li.append(t, QT.btn("👁 Xem trước", "btn alt sm", () => { try { localStorage.setItem(TCK, JSON.stringify(TC.gop(x.v))); } catch (e) {} window.open("./?xem_truoc=1#trang-chu", "tc_xem"); }),
        QT.btn("↩ Dùng lại", "btn sm", async () => {
          if (tcDirty) { const k = await QT.dialog("Thay khung soạn bằng bản cũ?", "Các thay đổi chưa lưu sẽ mất.", [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Dùng bản cũ", v: 1 }]); if (!k) return; }
          tcCfg = TC.gop(x.v); tcDoi(); veTC(); QT.toast("Đã nạp bản " + (i + 1) + ". Bấm Lưu để áp dụng.");
        }));
      ul.appendChild(li); });
    box.appendChild(ul); }
  return tcPhan("🕘 Các bản lưu trước (" + tcCu.length + "/5)", "ban-cu", box);
}
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
  { t: "Sửa ô chức năng trên điện thoại", go: "tc",
    k: "o chuc nang dien thoai luoi bieu tuong man hinh dien thoai an o doi ten o sap xep o thu tu o app tren dien thoai",
    b: "Sửa trang chủ > mục “Ô chức năng trên điện thoại”: đổi tên ô, kéo ⠿ hoặc bấm ↑ ↓ để đổi thứ tự, bỏ tích “Hiện” để ẩn ô, rồi bấm Lưu. Chỉ đổi lưới ô vuông khi mở trang bằng điện thoại, máy tính giữ nguyên." },
    { t: "Thêm bài giảng hoặc trò chơi lên trang chủ", go: "",
      k: "them bai giang them tro choi dang bai len trang chu canva google drive youtube wordwall blooket lien ket bai hoc xoa bai giang",
      b: "1. Đăng nhập trang chủ bằng tài khoản giáo viên.\n2. Vào mục Bài giảng (menu Tin học hoặc Toán).\n3. Ở khung “Thêm bài giảng hoặc trò chơi” (chỉ thầy thấy): nhập tiêu đề, mô tả, loại, lớp, liên kết (Canva, Drive, YouTube, Wordwall, Blooket…).\n4. Bấm “Thêm vào trang”.\nMỗi bài có nút “Xóa” chỉ thầy thấy. Dữ liệu lưu ở bảng bai_hoc." },
    { t: "Luyện tập, công cụ, hoạt động, liên hệ ở trang chủ", go: "",
      k: "luyen tap trang chu bo cau hoi 5 cau cong cu doi he dem nhi phan thap luc phan pomodoro hoat dong cong dan so cuoc thi ai mos minecraft lien he hoi thay tin nhan",
      b: "• Luyện tập: các bộ 5 câu từ Biết đến Vận dụng, có điểm và lời giải, không cần đăng nhập.\n• Công cụ: Đổi hệ đếm (nhị phân, thập phân, thập lục phân) và Đồng hồ Pomodoro (học 25 phút, nghỉ 5 phút).\n• Hoạt động: Hành trình Công dân Số, Ôn luyện cuộc thi AI, Chứng chỉ MOS, CLB Lập trình Minecraft.\n• Liên hệ “Hỏi thầy”: học sinh soạn tin, bấm sao chép rồi tự gửi thầy qua email hoặc Zalo; trang không tự gửi thư." },
    { t: "Game Hành trình làm muối 3D", go: "",
      k: "game tro choi lam muoi hanh trinh lam muoi 3d lien hoan phim khoa hoc choi game xoa game du lieu game",
      b: "Game ở thư mục tro-choi/lam-muoi/ của trang web, ghi kết quả vào một dự án Supabase riêng (không chung với đề thi). Khi học sinh chơi xong, thầy nhắn để xóa game và dữ liệu của game." }
]); } catch (e) {}
