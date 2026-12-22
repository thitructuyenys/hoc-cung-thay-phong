/* Hình thẻ trò chơi trang chủ.
   Module quản trị "bo-hinh-qt" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_bh.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  bhGan: { get: () => bhGan, configurable: true, enumerable: true },
});
/* ===================== TRÒ CHƠI VÀ BÀI GIẢNG Ở TRANG CHỦ (19/12) — chỉ quản trị =====================
   Thẻ nằm ngay dưới phần soạn Trang chủ (tab Trang chủ). Sửa thẳng bảng bai_hoc, lưu ngay từng mục.
   Hình thẻ lưu ở cột anh: ảnh WebP nhỏ (480×270) dạng data:image..., hoặc địa chỉ https://. */
const BH = { ds: [], sua: null, loc: "tro_choi" };
const BH_ANH_MAX = 300000;
function bhAnhHopLe(v) {
  v = String(v || "").trim();
  if (/^data:image\/(webp|png|jpe?g|gif);base64,[A-Za-z0-9+/=]+$/.test(v)) return v.length <= BH_ANH_MAX ? v : "";
  return /^https:\/\/[^\s"'<>()\\]+$/i.test(v) ? v.slice(0, 500) : "";
}
function bhLienKet(v) { v = String(v || "").trim(); return /^https:\/\/[^\s"'<>()\\]+$/i.test(v) ? v.slice(0, 500) : ""; }
/* thu ảnh về 480×270 (cắt giữa cho vừa khung 16:9), WebP; trình duyệt không xuất WebP thì dùng JPEG */
function bhNenAnh(file) {
  return new Promise((ok, loi) => {
    if (!file || !/^image\//.test(file.type)) return loi(new Error("Tệp này không phải ảnh. Thầy chọn ảnh PNG, JPG hoặc WebP."));
    if (file.size > 15 * 1024 * 1024) return loi(new Error("Ảnh lớn quá 15 MB, thầy chọn ảnh nhỏ hơn."));
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      try {
        const W = 480, H = 270, c = document.createElement("canvas"); c.width = W; c.height = H;
        const g = c.getContext("2d"), r = Math.max(W / im.naturalWidth, H / im.naturalHeight);
        const w = im.naturalWidth * r, h = im.naturalHeight * r;
        g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
        let d = c.toDataURL("image/webp", 0.8);
        if (!/^data:image\/webp/.test(d)) d = c.toDataURL("image/jpeg", 0.82);
        URL.revokeObjectURL(u);
        if (d.length > BH_ANH_MAX) d = c.toDataURL("image/jpeg", 0.6);
        if (d.length > BH_ANH_MAX) return loi(new Error("Ảnh nén xong vẫn quá lớn, thầy thử ảnh khác."));
        ok(d);
      } catch (e) { URL.revokeObjectURL(u); loi(e); }
    };
    im.onerror = () => { URL.revokeObjectURL(u); loi(new Error("Không đọc được ảnh này.")); };
    im.src = u;
  });
}
function bhDung() {
  const k = QT.tbaFm("🎮", "Trò chơi và bài giảng ở trang chủ"); k.classList.add("chi-qt", "bh-khung"); k.id = "bhKhung";
  const than = QT.el("div", "fm-than");
  const hang = QT.el("div", "row bh-dau");
  const loc = QT.el("select", "inp"); loc.id = "bhLoc"; loc.setAttribute("aria-label", "Lọc theo loại");
  [["tro_choi", "Trò chơi"], ["bai_hoc", "Bài giảng"], ["", "Tất cả"]].forEach(([v, t]) => { const o = QT.el("option", "", t); o.value = v; loc.appendChild(o); });
  loc.value = BH.loc; loc.addEventListener("change", () => { BH.loc = loc.value; bhVe(); });
  hang.append(loc, QT.el("span", "sp"), QT.btn("➕ Thêm mục mới", "btn sm", () => bhMo(null)));
  const m = QT.el("span", "msg"); m.id = "bhMsg";
  than.append(QT.el("p", "hint bh-ca-khu", "Muốn ẩn cả khu Vừa học vừa chơi: ở phần “Bố cục” phía trên, bỏ tích khối “Vừa học vừa chơi (trò chơi)” rồi bấm Lưu. Muốn ẩn một trò: bấm “🙈 Ẩn” ở dòng của trò đó."), QT.el("p", "hint", "Đây là các thẻ ở mục Vừa học vừa chơi và Bài giảng trên trang chủ. Bấm ✏️ để sửa tên, mô tả, liên kết, ẩn hiện hoặc đổi hình. Mỗi mục lưu ngay, không cần bấm Lưu trang chủ."), hang, m);
  const ds = QT.el("div", "bh-ds"); ds.id = "bhDs";
  k.append(than, ds);
  return k;
}
async function bhGan() {
  const goc = QT.$("#tcWrap"); if (!goc) return;
  let k = QT.$("#bhKhung");
  if (!QT.laQT) { if (k) k.hidden = true; return; }
  if (!k) { k = bhDung(); goc.after(k); }
  k.hidden = false; await bhTai();
}
async function bhTai() {
  const m = QT.$("#bhMsg"); QT.msg(m, "Đang tải...", "tin");
  const { data, error } = await QT.sb.from("bai_hoc").select("id, tieu_de, mo_ta, loai, khoi, lien_ket, cong_khai, anh, created_at").order("created_at", { ascending: false });
  if (error) { BH.ds = []; bhVe(); return QT.msg(m, QT.viErr(error)); }
  QT.msg(m, ""); BH.ds = data || []; bhVe();
}
function bhNhanLop(l) { return l === "chung" ? "Chung" : "Lớp " + l; }
function bhVe() {
  const ds = QT.$("#bhDs"); if (!ds) return; ds.innerHTML = "";
  const list = BH.ds.filter((x) => !BH.loc || x.loai === BH.loc);
  if (BH.sua === "moi") ds.appendChild(bhForm(null));
  if (!list.length && BH.sua !== "moi") { ds.appendChild(QT.el("p", "hint bh-rong", "Chưa có mục nào. Bấm “➕ Thêm mục mới”.")); return; }
  list.forEach((x) => {
    if (BH.sua === x.id) { ds.appendChild(bhForm(x)); return; }
    const d = QT.el("div", "bh-dong");
    const hinh = QT.el("div", "bh-hinh"); const a = bhAnhHopLe(x.anh);
    if (a) { const im = QT.el("img"); im.src = a; im.alt = ""; im.loading = "lazy"; hinh.appendChild(im); } else hinh.textContent = x.loai === "tro_choi" ? "🎮" : "📘";
    const nd = QT.el("div", "bh-nd"); nd.append(QT.el("b", "", x.tieu_de || "(chưa có tên)"),
      QT.el("small", "", bhNhanLop(x.khoi) + " · " + (x.loai === "tro_choi" ? "Trò chơi" : "Bài giảng") + (x.cong_khai ? "" : " · Đang ẩn") + (a ? "" : " · Chưa có hình")));
    const nut = QT.el("div", "bh-nut");
    const fi = QT.el("input"); fi.type = "file"; fi.accept = "image/*"; fi.hidden = true;
    const lh = QT.el("label", "btn alt sm", "🖼 Đổi hình"); lh.title = "Đổi hình của " + (x.tieu_de || "mục này"); lh.appendChild(fi);
    fi.addEventListener("change", async () => { const f = fi.files[0]; fi.value = ""; if (f) bhDoiHinh(x, f); });
    const bAn = QT.btn(x.cong_khai ? "🙈 Ẩn" : "👁 Hiện", "btn alt sm bh-an", () => bhAnHien(x, bAn), (x.cong_khai ? "Ẩn " : "Hiện ") + (x.tieu_de || "mục này") + " trên trang chủ");
    bAn.setAttribute("aria-pressed", x.cong_khai ? "false" : "true"); d.classList.toggle("bh-tat", !x.cong_khai);
    nut.append(bAn, lh, QT.btn("✏️", "btn alt sm", () => bhMo(x.id), "Sửa " + (x.tieu_de || "mục này")), QT.btn("🗑", "btn danger sm", () => bhXoa(x), "Xóa " + (x.tieu_de || "mục này")));
    d.append(hinh, nd, nut); ds.appendChild(d);
  });
}
async function bhAnHien(x, b) {
  const moi = !x.cong_khai; b.disabled = true;
  const r = await QT.sb.from("bai_hoc").update({ cong_khai: moi }).eq("id", x.id).select("id");
  b.disabled = false;
  if (r.error) return QT.toast("Chưa đổi được: " + QT.viErr(r.error));
  if (!r.data || !r.data.length) return QT.toast("Chưa đổi được: thầy không có quyền sửa mục này.");
  x.cong_khai = moi; bhVe();
  QT.toast((moi ? "Đã hiện “" : "Đã ẩn “") + (x.tieu_de || "mục này") + (moi ? "” trên trang chủ." : "” khỏi trang chủ. Học sinh không thấy thẻ này nữa."));
}
function bhMo(id) { BH.sua = id === null ? "moi" : id; bhVe(); setTimeout(() => { const f = document.querySelector("#bhDs .bh-form input"); if (f) f.focus(); }, 30); }
function bhForm(x) {
  const moi = !x, v = x ? { ...x } : { tieu_de: "", mo_ta: "", loai: BH.loc || "tro_choi", khoi: "chung", lien_ket: "", cong_khai: true, anh: "" };
  const f = QT.el("div", "bh-form fm-than");
  f.appendChild(QT.el("b", "bh-ti", moi ? "➕ Mục mới" : "✏️ Sửa: " + (x.tieu_de || "")));
  const luoi = QT.el("div", "fm-luoi");
  const ten = QT.el("input", "inp"); ten.id = "bhTen"; ten.maxLength = 120; ten.value = v.tieu_de || "";
  const loai = QT.el("select", "inp"); loai.id = "bhLoai"; [["tro_choi", "Trò chơi"], ["bai_hoc", "Bài giảng"]].forEach(([a, t]) => { const o = QT.el("option", "", t); o.value = a; loai.appendChild(o); }); loai.value = v.loai;
  const lop = QT.el("select", "inp"); lop.id = "bhLop"; [["chung", "Chung"], ["10", "Lớp 10"], ["11", "Lớp 11"], ["12", "Lớp 12"]].forEach(([a, t]) => { const o = QT.el("option", "", t); o.value = a; lop.appendChild(o); }); lop.value = v.khoi || "chung";
  const mt = QT.el("textarea", "inp"); mt.id = "bhMoTa"; mt.rows = 3; mt.maxLength = 400; mt.value = v.mo_ta || "";
  const lk = QT.el("input", "inp"); lk.id = "bhLink"; lk.maxLength = 500; lk.placeholder = "https://..."; lk.value = v.lien_ket || ""; lk.inputMode = "url";
  luoi.append(QT.tbaO("Tên", ten), QT.tbaO("Loại", loai), QT.tbaO("Lớp", lop), QT.tbaO("Mô tả ngắn", mt, "fm-rong"), QT.tbaO("Liên kết (nút Chơi ngay hoặc Mở bài)", lk, "fm-rong"));
  const hien = QT.tbaHop("bhHien", "Hiện trên trang chủ"); hien.querySelector("input").checked = v.cong_khai !== false;
  // hình
  const kh = QT.el("div", "bh-anh-o");
  const xem = QT.el("div", "bh-hinh lon"); const veXem = () => { xem.innerHTML = ""; const a = bhAnhHopLe(v.anh); if (a) { const im = QT.el("img"); im.src = a; im.alt = "Hình thẻ"; xem.appendChild(im); } else xem.textContent = "Chưa có hình"; };
  veXem();
  const fi = QT.el("input"); fi.type = "file"; fi.accept = "image/*"; fi.hidden = true;
  const lh = QT.el("label", "btn alt sm", "📤 Chọn hình"); lh.appendChild(fi);
  fi.addEventListener("change", async () => { const fl = fi.files[0]; fi.value = ""; if (!fl) return; try { v.anh = await bhNenAnh(fl); veXem(); } catch (e) { QT.msg(QT.$("#bhMsgF"), e.message || QT.viErr(e)); } });
  const bo = QT.btn("Bỏ hình", "btn alt sm", () => { v.anh = ""; veXem(); });
  const cot = QT.el("div", "bh-anh-nut"); cot.append(lh, bo, QT.el("small", "hint", "Ảnh tự thu về 480×270 (khung 16:9) cho nhẹ."));
  kh.append(xem, cot);
  const chan = QT.el("div", "fm-chan"); const m = QT.el("span", "msg"); m.id = "bhMsgF"; m.dataset.giu = "1";
  const luu = QT.btn("💾 Lưu", "btn", () => bhLuu(x, v, { ten, loai, lop, mt, lk, hien: hien.querySelector("input") }, luu));
  chan.append(m, QT.el("span", "sp"), QT.btn("Hủy", "btn alt", () => { BH.sua = null; bhVe(); }), luu);
  f.append(luoi, kh, hien, chan);
  return f;
}
async function bhLuu(x, v, c, nut) {
  if (!QT.laQT) return; const m = QT.$("#bhMsgF");
  const tieu_de = c.ten.value.trim(), lien_ket = c.lk.value.trim();
  if (!tieu_de) return QT.msg(m, "Thầy nhập tên cho mục này.");
  if (lien_ket && !bhLienKet(lien_ket)) return QT.msg(m, "Liên kết phải bắt đầu bằng https://");
  const anh = v.anh ? bhAnhHopLe(v.anh) : "";
  if (v.anh && !anh) return QT.msg(m, "Hình không hợp lệ hoặc quá lớn, thầy chọn lại hình.");
  const dl = { tieu_de, mo_ta: c.mt.value.trim() || null, loai: c.loai.value, khoi: c.lop.value, lien_ket: lien_ket || null, cong_khai: c.hien.checked, anh: anh || null };
  nut.disabled = true; QT.msg(m, "Đang lưu...", "tin");
  const r = x ? await QT.sb.from("bai_hoc").update(dl).eq("id", x.id).select("id") : await QT.sb.from("bai_hoc").insert({ ...dl, tao_boi: QT.user.id }).select("id");
  nut.disabled = false;
  if (r.error) return QT.msg(m, QT.viErr(r.error));
  if (!r.data || !r.data.length) return QT.msg(m, "Chưa lưu được: mục này do giáo viên khác tạo, chỉ người tạo sửa được.");
  BH.sua = null; QT.toast((x ? "Đã lưu “" + tieu_de + "”." : "Đã thêm “" + tieu_de + "” lên trang chủ.") + " Khung sửa đã đóng."); bhTai();
}
async function bhDoiHinh(x, file) {
  if (!QT.laQT) return; const m = QT.$("#bhMsg");
  let anh; try { anh = await bhNenAnh(file); } catch (e) { return QT.msg(m, e.message || QT.viErr(e)); }
  QT.msg(m, "Đang lưu hình...", "tin");
  const r = await QT.sb.from("bai_hoc").update({ anh }).eq("id", x.id).select("id");
  if (r.error) return QT.msg(m, QT.viErr(r.error));
  if (!r.data || !r.data.length) return QT.msg(m, "Chưa đổi được hình: mục này do giáo viên khác tạo.");
  QT.msg(m, ""); QT.toast("Đã đổi hình “" + (x.tieu_de || "") + "”."); bhTai();
}
async function bhXoa(x) {
  if (!QT.laQT) return;
  const ok = await QT.dialog("Xóa “" + (x.tieu_de || "mục này") + "”?", "Thẻ này sẽ biến mất khỏi trang chủ. Trò chơi hoặc bài giảng gốc ở liên kết vẫn còn.", [{ t: "Hủy", v: 0 }, { t: "🗑 Xóa", v: 1, cls: "btn danger" }]);
  if (ok !== 1) return; const m = QT.$("#bhMsg");
  const r = await QT.sb.from("bai_hoc").delete().eq("id", x.id).select("id");
  if (r.error) return QT.msg(m, QT.viErr(r.error));
  if (!r.data || !r.data.length) return QT.msg(m, "Chưa xóa được: mục này do giáo viên khác tạo.");
  QT.toast("Đã xóa “" + (x.tieu_de || "") + "”."); bhTai();
}
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Ẩn hoặc hiện trò chơi trên trang chủ", go: "tc",
      k: "an tro choi hien tro choi an game hien game tat game tren trang chu khong hien thi tro choi an khu vua hoc vua choi an bai giang an hien",
      b: "Chỉ quản trị, ở tab “Trang chủ”:\n• Ẩn hoặc hiện một trò: kéo xuống thẻ “🎮 Trò chơi và bài giảng ở trang chủ”, bấm “🙈 Ẩn” (hoặc “👁 Hiện”) ở dòng của trò đó. Đổi ngay, không cần bấm Lưu. Dòng đang ẩn hiện mờ.\n• Ẩn cả khu Vừa học vừa chơi: ở phần “Bố cục”, bỏ tích khối “Vừa học vừa chơi (trò chơi)” rồi bấm Lưu. Tích lại để hiện.\nTrò bị ẩn không hiện trên trang chủ cho học sinh. Trang trò chơi /tro-choi/ và phòng thầy mở vẫn dùng bình thường." },
    { t: "Hình và thông tin thẻ trò chơi trên trang chủ", go: "tc",
      k: "hinh tro choi anh tro choi doi hinh the tro choi anh the hinh the game sua tro choi them tro choi xoa tro choi an tro choi vua hoc vua choi bai giang trang chu sua bai giang lien ket choi ngay",
      b: "Chỉ quản trị: mở tab “Trang chủ”, kéo xuống thẻ “🎮 Trò chơi và bài giảng ở trang chủ”:\n1. Ô lọc chọn Trò chơi, Bài giảng hoặc Tất cả.\n2. Bấm “🖼 Đổi hình” ở dòng trò chơi, chọn ảnh: ảnh tự thu về khung 16:9 (480×270) và lưu ngay.\n3. Bấm ✏️ để sửa tên, loại, lớp, mô tả, liên kết, tích “Hiện trên trang chủ” để ẩn hoặc hiện, chọn hoặc bỏ hình, rồi bấm “💾 Lưu”.\n4. Bấm “➕ Thêm mục mới” để thêm trò chơi hoặc bài giảng; bấm 🗑 để xóa thẻ (trò chơi gốc ở liên kết vẫn còn).\nMỗi mục lưu ngay vào bảng bai_hoc, không cần bấm Lưu trang chủ. Hình hiện ở đầu mỗi thẻ mục “Vừa học vừa chơi”; thẻ chưa có hình vẫn hiện bình thường." }
]); } catch (e) {}
