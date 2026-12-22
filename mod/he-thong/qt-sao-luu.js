/* Sao lưu và khôi phục dữ liệu lên Google Drive (21/12/2026).
   Module quản trị "sao-luu". Chỉ tài khoản quản trị thấy tab này.
   - Bấm "Sao lưu lên Drive": lấy toàn bộ dữ liệu kho học tập (hàm sao_luu_xuat), kèm ảnh nếu chọn, gửi thẳng một tệp .json
     vào thư mục "Sao lưu Học cùng thầy Phong" trên Google Drive của thầy.
   - Khôi phục: chọn một bản trên Drive, xem số dòng từng bảng, gõ KHÔI PHỤC; web tự sao lưu bản hiện tại lên Drive trước,
     rồi ghi đè các bảng đã chọn (hàm khoi_phuc, chạy trong một lần: lỗi giữa chừng thì không đổi gì).
   - Quyền Google: chỉ drive.file (web chỉ thấy tệp do chính nó tạo). Mã Client ID lưu ở cau_hinh, khóa "google_drive".
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});

const SL_KHO = "qoigfrlxvkekimkkzydk";
const SL_THU_MUC = "Sao lưu Học cùng thầy Phong";
const SL_GSI = "https://accounts.google.com/gsi/client";
const SL_PHAM_VI = "https://www.googleapis.com/auth/drive.file";
const SL_DRIVE = "https://www.googleapis.com/drive/v3/";
const SL_TAI_LEN = "https://www.googleapis.com/upload/drive/v3/files";
const SL_ANH_TOI_DA = 40 * 1048576; // ảnh kèm tối đa khoảng 40 MB mỗi bản
const SL_TEN_BANG = {
  mon_hoc: "Môn học", cau_hinh: "Cấu hình trang (trang chủ, bộ đếm…)", luot_ghe_ngay: "Lượt ghé thăm", tep_cho_xoa: "Tệp chờ dọn",
  nhat_ky_xoa: "Nhật ký dọn dữ liệu", profiles: "Tài khoản (họ tên, lớp, vai trò)", lop_hoc: "Lớp học", danh_sach_hs: "Danh sách học sinh",
  ngan_hang: "Ngân hàng câu hỏi", de_thi: "Đề thi", cau_hoi: "Câu hỏi trong đề", bai_lam: "Bài làm", so_diem: "Sổ điểm",
  tin_nhan_thi: "Tin nhắn trong phòng thi", tin_nhan: "Tin nhắn", thong_bao: "Thông báo", bai_dang: "Bài đăng",
  bai_hoc: "Bài giảng, trò chơi ở trang chủ", kho_game: "Kho câu hỏi trò chơi", van_tro_choi: "Ván trò chơi", diem_tro_choi: "Điểm trò chơi",
};
const SL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1-.5 9.5"/><path d="M12 12v8"/><path d="m8.5 15.5 3.5-3.5 3.5 3.5"/></svg>';
const SL = { cid: "", tok: "", het: 0, tc: null, thuMuc: "", dang: false, cuoi: null };

const slSec = QT.dangKyTab({ v: "saoluu", id: "vSaoLuu", title: "Sao lưu dữ liệu", svg: SL_SVG, chiQT: true, nhom: "ql", mau: "kx", sau: "dl",
  mo: "Sao lưu lên Google Drive, khôi phục khi cần", mo_tab: () => slMoTab() });

/* ---------- tiện ích ---------- */
const slSo = (n) => Number(n || 0).toLocaleString("vi-VN");
function slCo(b) { b = Number(b || 0); return b >= 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
function slNgay(iso) { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }); }
function slTenTep(them) { const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return "hctp-sao-luu-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "_" + p(d.getHours()) + "-" + p(d.getMinutes()) + (them ? "-" + them : "") + ".json"; }
function slTaiScript(src) { return new Promise((ok, no) => { if (window.google?.accounts?.oauth2) return ok();
  const co = [...document.scripts].find((s) => s.src === src); const s = co || document.createElement("script");
  s.addEventListener("load", () => ok()); s.addEventListener("error", () => no(new Error("Không tải được phần đăng nhập Google. Thầy kiểm tra mạng rồi thử lại.")));
  if (!co) { s.src = src; s.async = true; document.head.appendChild(s); } }); }
function slB64(blob) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => no(r.error); r.readAsDataURL(blob); }); }
function slBlob(b64, kieu) { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: kieu || "application/octet-stream" }); }
function slBao(t, ok) { QT.msg(QT.$("#slMsg"), t, ok); }
function slViLoi(e) { const m = String(e?.message || e || "");
  if (/popup_closed|popup_failed|access_denied/i.test(m)) return "Thầy chưa cho phép Google Drive (cửa sổ Google bị đóng hoặc bị chặn). Thầy bấm lại và chọn Cho phép.";
  if (/idpiframe|origin|redirect_uri|invalid_client/i.test(m)) return "Google chưa nhận mã Client ID cho trang này. Thầy kiểm tra lại mã và địa chỉ https://thitructuyenys.github.io trong mục Authorized JavaScript origins.";
  if (/sao_luu_xuat|khoi_phuc|does not exist|Could not find the function/i.test(m)) return "Máy chủ chưa có chức năng sao lưu. Thầy duyệt thẻ Supabase là dùng được.";
  return QT.viErr ? QT.viErr(e) : m; }

/* ---------- Google Drive ---------- */
function slToken() {
  return new Promise((ok, no) => {
    if (SL.tok && Date.now() < SL.het - 60000) return ok(SL.tok);
    if (!SL.cid) return no(new Error("Chưa có mã Client ID của Google. Thầy dán mã ở khung Kết nối Google Drive bên dưới."));
    if (!window.google?.accounts?.oauth2) return no(new Error("Phần đăng nhập Google chưa tải xong. Thầy đợi vài giây rồi bấm lại."));
    if (!SL.tc || SL.tc._cid !== SL.cid) {
      SL.tc = window.google.accounts.oauth2.initTokenClient({ client_id: SL.cid, scope: SL_PHAM_VI, callback: () => {} }); SL.tc._cid = SL.cid; }
    SL.tc.callback = (r) => { if (r && r.access_token) { SL.tok = r.access_token; SL.het = Date.now() + (Number(r.expires_in) || 3600) * 1000; ok(SL.tok); } else no(new Error(r?.error || "access_denied")); };
    SL.tc.error_callback = (e) => no(new Error(e?.type || "popup_closed"));
    SL.tc.requestAccessToken({ prompt: SL.tok ? "" : "consent" });
  });
}
async function slGoi(url, opt) {
  opt = opt || {}; const tok = await slToken();
  const r = await fetch(url, { ...opt, headers: { ...(opt.headers || {}), Authorization: "Bearer " + tok } });
  if (r.status === 401) { SL.tok = ""; throw new Error("Phiên Google đã hết. Thầy bấm lại để cho phép."); }
  if (!r.ok) { let t = ""; try { t = (await r.json())?.error?.message || ""; } catch {} throw new Error("Google Drive báo lỗi " + r.status + (t ? ": " + t : "")); }
  return r;
}
async function slThuMuc() {
  if (SL.thuMuc) return SL.thuMuc;
  const q = encodeURIComponent("name = '" + SL_THU_MUC.replace(/'/g, "\\'") + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
  const r = await (await slGoi(SL_DRIVE + "files?q=" + q + "&fields=files(id,name)&spaces=drive")).json();
  if (r.files && r.files.length) return (SL.thuMuc = r.files[0].id);
  const t = await (await slGoi(SL_DRIVE + "files?fields=id", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: SL_THU_MUC, mimeType: "application/vnd.google-apps.folder" }) })).json();
  return (SL.thuMuc = t.id);
}
async function slTaiLenDrive(ten, chuoi) {
  const thu = await slThuMuc(), meta = { name: ten, parents: [thu], mimeType: "application/json", description: "Bản sao lưu dữ liệu trang Học cùng thầy Phong" };
  const noiDung = new Blob([chuoi], { type: "application/json" });
  if (noiDung.size < 4.5 * 1048576) {
    const ranh = "hctp" + Math.random().toString(36).slice(2), than = new Blob(["--" + ranh + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + JSON.stringify(meta) +
      "\r\n--" + ranh + "\r\nContent-Type: application/json\r\n\r\n", noiDung, "\r\n--" + ranh + "--"]);
    return (await slGoi(SL_TAI_LEN + "?uploadType=multipart&fields=id,name,size,createdTime", { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + ranh }, body: than })).json();
  }
  const r = await slGoi(SL_TAI_LEN + "?uploadType=resumable&fields=id,name,size,createdTime", { method: "POST", headers: { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "application/json" }, body: JSON.stringify(meta) });
  const noi = r.headers.get("Location"); if (!noi) throw new Error("Google Drive chưa nhận tệp lớn. Thầy bỏ tick Kèm ảnh rồi sao lưu lại.");
  return (await slGoi(noi, { method: "PUT", headers: { "Content-Type": "application/json" }, body: noiDung })).json();
}
async function slDsDrive() {
  const thu = await slThuMuc(), q = encodeURIComponent("'" + thu + "' in parents and trashed = false");
  const r = await (await slGoi(SL_DRIVE + "files?q=" + q + "&orderBy=createdTime%20desc&pageSize=50&fields=files(id,name,size,createdTime)&spaces=drive")).json();
  return r.files || [];
}

/* ---------- sao lưu ---------- */
async function slLayDuLieu(kemAnh, tienDo) {
  tienDo("Đang lấy dữ liệu từ máy chủ...");
  const { data, error } = await QT.sb.rpc("sao_luu_xuat"); if (error) throw error;
  if (!data || data.dinh_dang !== "hctp-sao-luu") throw new Error("Máy chủ trả về dữ liệu không đúng dạng.");
  data.anh = []; data.anh_thieu = 0;
  if (kemAnh) {
    let tong = 0; const ds = data.tep || [];
    for (let i = 0; i < ds.length; i++) {
      const t = ds[i]; if (tong + Number(t.size || 0) > SL_ANH_TOI_DA) { data.anh_thieu++; continue; }
      tienDo("Đang lấy ảnh " + (i + 1) + "/" + ds.length + "...");
      try { const u = QT.sb.storage.from(t.bucket).getPublicUrl(t.name).data.publicUrl, r = await fetch(u); if (!r.ok) throw 0;
        const b = await r.blob(); tong += b.size; data.anh.push({ bucket: t.bucket, name: t.name, type: t.type || b.type, b64: await slB64(b) }); }
      catch { data.anh_thieu++; }
    }
  }
  return data;
}
function slDemDong(bang) { return Object.values(bang || {}).reduce((s, r) => s + (Array.isArray(r) ? r.length : 0), 0); }
async function slSaoLuu(them, tienDo) {
  tienDo = tienDo || ((t) => slBao(t, true));
  const kemAnh = !!QT.$("#slKemAnh")?.checked;
  await slToken(); // xin quyền Google ngay trong lúc bấm, trước khi đọc dữ liệu
  const data = await slLayDuLieu(kemAnh, tienDo), ten = slTenTep(them);
  tienDo("Đang gửi lên Google Drive...");
  const tep = await slTaiLenDrive(ten, JSON.stringify(data));
  const cuoi = { luc: new Date().toISOString(), ten, co: Number(tep.size || 0), dong: slDemDong(data.bang), anh: data.anh.length };
  try { await QT.sb.from("cau_hinh").upsert({ k: "sao_luu_cuoi", v: cuoi, cap_nhat: cuoi.luc }); } catch {}
  SL.cuoi = cuoi; slVeCuoi();
  return { tep, data, cuoi };
}
async function slBamSaoLuu(nut) {
  if (SL.dang) return; SL.dang = true; nut.disabled = true;
  try {
    const { cuoi } = await slSaoLuu("");
    slBao("");
    QT.xongLuu("Đã sao lưu lên Google Drive: tệp " + cuoi.ten + ", " + slSo(cuoi.dong) + " dòng dữ liệu" + (cuoi.anh ? ", " + cuoi.anh + " ảnh" : "") + ". Tệp nằm trong thư mục “" + SL_THU_MUC + "”.", { cuon: "#slFmDs" });
    slVeDs().catch(() => {});
  } catch (e) { slBao(slViLoi(e)); }
  finally { SL.dang = false; nut.disabled = false; }
}

/* ---------- danh sách bản sao lưu trên Drive ---------- */
async function slVeDs() {
  const w = QT.$("#slDs"); if (!w) return; w.innerHTML = ""; w.appendChild(QT.el("p", "hint", "Đang đọc danh sách trên Google Drive..."));
  let ds; try { ds = await slDsDrive(); } catch (e) { w.innerHTML = ""; w.appendChild(QT.el("p", "hint", slViLoi(e))); return; }
  w.innerHTML = "";
  if (!ds.length) { w.appendChild(QT.el("div", "empty", "Chưa có bản sao lưu nào trên Drive. Thầy bấm “Sao lưu lên Drive” ở khung trên.")); return; }
  const bang = QT.el("div", "tblwrap fm-bang"), t = QT.el("table", "sl-bang"), hd = QT.el("tr");
  ["STT", "Tệp sao lưu", "Lúc tạo", "Cỡ", ""].forEach((h, i) => { const th = QT.el("th", i === 0 || i === 3 ? "num" : "", h); th.scope = "col"; hd.appendChild(th); });
  t.appendChild(QT.el("thead")).appendChild(hd); const tb = t.appendChild(QT.el("tbody"));
  ds.forEach((f, i) => { const tr = QT.el("tr"); const nut = QT.btn("↩ Khôi phục", "btn alt sm", () => slKhoiPhuc(f), "Khôi phục từ " + f.name);
    const c = QT.el("td"); c.appendChild(nut);
    tr.append(QT.el("td", "num", String(i + 1)), QT.el("td", "fm-ten sl-ten", f.name), QT.el("td", "nw", slNgay(f.createdTime)), QT.el("td", "num nw", slCo(f.size)), c); tb.appendChild(tr); });
  bang.appendChild(t); w.appendChild(bang);
}

/* ---------- khôi phục ---------- */
async function slKhoiPhuc(f) {
  if (SL.dang) return; SL.dang = true;
  try {
    slBao("Đang tải bản sao lưu " + f.name + " từ Drive...", true);
    const r = await slGoi(SL_DRIVE + "files/" + encodeURIComponent(f.id) + "?alt=media"); let data;
    try { data = await r.json(); } catch { throw new Error("Tệp này không đọc được (có thể đã hỏng)."); }
    slBao("");
    if (!data || data.dinh_dang !== "hctp-sao-luu" || !data.bang) throw new Error("Tệp này không phải bản sao lưu của trang. Em không khôi phục.");
    if (data.kho !== SL_KHO) throw new Error("Bản sao lưu này thuộc kho dữ liệu khác. Em không khôi phục.");
    const box = QT.el("div", "sl-kp"), ten = Object.keys(SL_TEN_BANG).filter((k) => Array.isArray(data.bang[k]));
    box.appendChild(QT.el("p", "", "Bản sao lưu lúc " + slNgay(data.luc) + ". Các bảng được chọn sẽ trở về đúng như lúc sao lưu: dòng thêm sau lúc đó sẽ bị xóa. Bảng bỏ chọn thì giữ nguyên."));
    const ls = QT.el("div", "sl-ds-bang"); const chk = {};
    ten.forEach((k) => { const l = QT.el("label", "sl-chon"), c = QT.el("input"); c.type = "checkbox"; c.checked = true; c.value = k; chk[k] = c;
      l.append(c, document.createTextNode(" " + SL_TEN_BANG[k] + " "), QT.el("span", "hint", "(" + slSo(data.bang[k].length) + " dòng)")); ls.appendChild(l); });
    box.appendChild(ls);
    let cAnh = null; if ((data.anh || []).length) { const l = QT.el("label", "sl-chon"); cAnh = QT.el("input"); cAnh.type = "checkbox"; cAnh.checked = true;
      l.append(cAnh, document.createTextNode(" Đưa lại ảnh còn thiếu (" + data.anh.length + " ảnh)")); box.appendChild(l); }
    box.appendChild(QT.el("p", "hint", "Trước khi khôi phục, em tự sao lưu dữ liệu hiện tại lên Drive (tên tệp có chữ “truoc-khoi-phuc”) để thầy quay lại được. Mật khẩu tài khoản không nằm trong bản sao lưu nên không đổi."));
    const oXN = QT.el("div", "fm-o"), lXN = QT.el("label", "", "Gõ KHÔI PHỤC để xác nhận"), iXN = QT.el("input", "inp"); iXN.id = "slXacNhan"; lXN.htmlFor = "slXacNhan"; iXN.autocomplete = "off"; oXN.append(lXN, iXN); box.appendChild(oXN);
    const loi = QT.el("p", "msg err"); loi.dataset.giu = "1"; box.appendChild(loi);
    const ok = await QT.dialog("Khôi phục dữ liệu?", box, [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Khôi phục", v: 1, cls: "danger", check: () => {
      const g = String(iXN.value || "").normalize("NFC").trim().toUpperCase();
      if (g !== "KHÔI PHỤC") { loi.textContent = "Thầy gõ đúng chữ KHÔI PHỤC (có dấu) để xác nhận."; iXN.focus(); return false; }
      if (!ten.some((k) => chk[k].checked) && !cAnh?.checked) { loi.textContent = "Thầy chọn ít nhất một bảng."; return false; }
      return true; } }], true);
    if (!ok) return;
    const chon = {}; ten.forEach((k) => { if (chk[k].checked) chon[k] = data.bang[k]; });
    // 1. sao lưu bản hiện tại trước
    let truoc; try { truoc = await slSaoLuu("truoc-khoi-phuc", (t) => slBao("Bước 1/3. " + t, true)); }
    catch (e) { slBao("Chưa khôi phục: em chưa sao lưu được dữ liệu hiện tại. " + slViLoi(e)); return; }
    // 2. ghi đè các bảng đã chọn (một lần, lỗi thì không đổi gì)
    let kq = {}; if (Object.keys(chon).length) { slBao("Bước 2/3. Đang khôi phục dữ liệu...", true);
      const { data: d2, error } = await QT.sb.rpc("khoi_phuc", { p_du_lieu: chon }); if (error) { slBao("Chưa khôi phục, dữ liệu giữ nguyên như cũ. " + slViLoi(error)); return; } kq = d2 || {}; }
    // 3. đưa lại ảnh còn thiếu
    let nAnh = 0, nLoiAnh = 0;
    if (cAnh?.checked) for (let i = 0; i < data.anh.length; i++) { const a = data.anh[i]; slBao("Bước 3/3. Đang đưa lại ảnh " + (i + 1) + "/" + data.anh.length + "...", true);
      try { const { error } = await QT.sb.storage.from(a.bucket).upload(a.name, slBlob(a.b64, a.type), { contentType: a.type || undefined, upsert: false });
        if (!error) nAnh++; else if (!/exist|duplicate|409/i.test(String(error.message || error.statusCode || ""))) nLoiAnh++; } catch { nLoiAnh++; } }
    slBao("");
    const tom = QT.el("div"); tom.appendChild(QT.el("p", "", "Đã khôi phục theo bản lúc " + slNgay(data.luc) + ". Bản dữ liệu ngay trước khi khôi phục đã lưu trên Drive: " + truoc.cuoi.ten + "."));
    const ul = QT.el("ul", "sl-kq"); Object.keys(kq).forEach((k) => { const x = kq[k] || {};
      ul.appendChild(QT.el("li", "", (SL_TEN_BANG[k] || k) + ": " + slSo(x.ghi) + " dòng" + (x.xoa ? ", xóa " + slSo(x.xoa) + " dòng mới hơn" : "") + (x.bo_qua ? ", bỏ qua " + slSo(x.bo_qua) + " dòng của tài khoản đã xóa" : ""))); });
    if (cAnh?.checked) ul.appendChild(QT.el("li", "", "Ảnh: đưa lại " + nAnh + " ảnh còn thiếu" + (nLoiAnh ? ", " + nLoiAnh + " ảnh chưa đưa lại được" : "")));
    tom.appendChild(ul); tom.appendChild(QT.el("p", "hint", "Em tải lại trang để mọi phần hiện dữ liệu vừa khôi phục."));
    QT.toast("Đã khôi phục dữ liệu theo bản " + f.name + ".");
    await QT.dialog("Đã khôi phục xong", tom, [{ t: "Tải lại trang", v: 1 }], true);
    location.reload();
  } catch (e) { slBao(slViLoi(e)); }
  finally { SL.dang = false; }
}

/* ---------- giao diện tab ---------- */
function slVeCuoi() {
  const e = QT.$("#slCuoi"); if (!e) return; const c = SL.cuoi;
  e.textContent = c ? "Lần sao lưu gần nhất: " + slNgay(c.luc) + " · " + slSo(c.dong) + " dòng" + (c.anh ? " · " + c.anh + " ảnh" : "") + " · " + slCo(c.co) : "Chưa có lần sao lưu nào.";
}
function slVeKetNoi() {
  const co = !!SL.cid; QT.$("#slBtnSaoLuu").disabled = !co; QT.$("#slBtnDs").disabled = !co;
  QT.$("#slChuaNoi").hidden = co; QT.$("#slCid").value = SL.cid;
}
let slDung = false;
function slDungTab() {
  if (slDung) return; slDung = true;
  const dau = QT.el("div", "sl-tieude"); dau.append(QT.el("span", "eyebrow", "Quản trị"), QT.el("h1", "", "Sao lưu dữ liệu"),
    QT.el("p", "hint", "Bấm một nút là toàn bộ dữ liệu (đề, câu hỏi, bài làm, sổ điểm, lớp, học sinh, bài đăng, thông báo, tin nhắn, cấu hình trang) được lưu thành một tệp trên Google Drive của thầy. Khi cần, thầy chọn một bản để khôi phục."));
  slSec.appendChild(dau);
  /* khung 1: sao lưu */
  const f1 = QT.el("div", "fm sl-fm"); const h1 = QT.el("div", "fm-hd"); h1.append(QT.el("span", "fm-ic", "☁️"), QT.el("h2", "", "Sao lưu lên Google Drive")); f1.appendChild(h1);
  const n1 = QT.el("div", "fm-than");
  const chua = QT.el("p", "sl-chua-noi", "Chưa kết nối Google Drive. Thầy dán mã Client ID ở khung “Kết nối Google Drive” bên dưới."); chua.id = "slChuaNoi"; chua.hidden = true;
  const cuoi = QT.el("p", "fm-nguon"); cuoi.id = "slCuoi"; cuoi.setAttribute("aria-live", "polite");
  const lAnh = QT.el("label", "sl-chon"), cbAnh = QT.el("input"); cbAnh.type = "checkbox"; cbAnh.id = "slKemAnh"; cbAnh.checked = true;
  lAnh.append(cbAnh, document.createTextNode(" Kèm ảnh trong đề, bài làm, bài đăng, tin nhắn (tối đa khoảng 40 MB)"));
  const chan = QT.el("div", "fm-chan"); const bSL = QT.btn("☁️ Sao lưu lên Drive", "btn", () => slBamSaoLuu(bSL)); bSL.id = "slBtnSaoLuu"; chan.appendChild(bSL);
  const m = QT.el("p", "msg"); m.id = "slMsg"; m.setAttribute("aria-live", "polite");
  n1.append(chua, cuoi, lAnh, chan, m); f1.appendChild(n1); slSec.appendChild(f1);
  /* khung 2: các bản trên Drive, khôi phục */
  const f2 = QT.el("div", "fm sl-fm"); f2.id = "slFmDs"; const h2 = QT.el("div", "fm-hd"); h2.append(QT.el("span", "fm-ic", "↩️"), QT.el("h2", "", "Các bản sao lưu trên Drive")); f2.appendChild(h2);
  const n2 = QT.el("div", "fm-than"); n2.appendChild(QT.el("p", "hint", "Bấm “Khôi phục” ở bản muốn quay về. Em hỏi lại trước khi làm và tự sao lưu bản hiện tại trước."));
  const c2 = QT.el("div", "fm-chan"); const bDs = QT.btn("↻ Xem các bản trên Drive", "btn alt sm", () => slVeDs()); bDs.id = "slBtnDs"; c2.appendChild(bDs); n2.appendChild(c2);
  const ds = QT.el("div", "sl-ds"); ds.id = "slDs"; n2.appendChild(ds); f2.appendChild(n2); slSec.appendChild(f2);
  /* khung 3: kết nối Google Drive (mã Client ID) */
  const f3 = QT.el("div", "fm sl-fm"); const h3 = QT.el("div", "fm-hd"); h3.append(QT.el("span", "fm-ic", "🔑"), QT.el("h2", "", "Kết nối Google Drive")); f3.appendChild(h3);
  const n3 = QT.el("div", "fm-than"); n3.appendChild(QT.el("p", "hint", "Dán mã Client ID tạo ở Google Cloud (dạng …apps.googleusercontent.com). Mã này được phép để công khai. Không dán Client secret."));
  const luoi = QT.el("div", "fm-luoi"); const o = QT.el("div", "fm-o fm-2"), l = QT.el("label", "", "Mã Client ID"), i = QT.el("input", "inp"); i.id = "slCid"; l.htmlFor = "slCid"; i.placeholder = "123456789-abc.apps.googleusercontent.com"; i.autocomplete = "off"; i.spellcheck = false;
  o.append(l, i); luoi.appendChild(o); n3.appendChild(luoi);
  const c3 = QT.el("div", "fm-chan"); const bLuu = QT.btn("💾 Lưu mã", "btn", () => slLuuCid(bLuu)); c3.appendChild(bLuu); n3.appendChild(c3); f3.appendChild(n3); slSec.appendChild(f3);
}
async function slLuuCid(nut) {
  const v = String(QT.$("#slCid").value || "").trim();
  if (v && !/^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(v)) return QT.toast("Mã Client ID chưa đúng dạng. Mã có dạng 123456789-abc.apps.googleusercontent.com.");
  nut.disabled = true;
  try { const { data, error } = await QT.sb.from("cau_hinh").upsert({ k: "google_drive", v: { client_id: v }, cap_nhat: new Date().toISOString() }).select("k");
    if (error) throw error; if (!data?.length) throw new Error("Chỉ quản trị mới lưu được mã này.");
    SL.cid = v; SL.tok = ""; SL.tc = null; SL.thuMuc = ""; slVeKetNoi(); if (v) slTaiScript(SL_GSI).catch(() => {});
    QT.xongLuu(v ? "Đã lưu mã Client ID. Giờ thầy bấm “Sao lưu lên Drive” ở khung trên được rồi." : "Đã xóa mã Client ID.", { cuon: ".sl-fm" });
  } catch (e) { QT.toast(slViLoi(e)); }
  finally { nut.disabled = false; }
}
async function slMoTab() {
  QT.show("vSaoLuu"); slDungTab();
  try { const { data } = await QT.sb.from("cau_hinh").select("k, v").in("k", ["google_drive", "sao_luu_cuoi"]);
    (data || []).forEach((r) => { if (r.k === "google_drive") SL.cid = String(r.v?.client_id || ""); if (r.k === "sao_luu_cuoi") SL.cuoi = r.v || null; }); } catch {}
  slVeCuoi(); slVeKetNoi();
  if (SL.cid) slTaiScript(SL_GSI).catch(() => {});
}

/* Trợ lý trang quản trị: mục hỏi đáp của phần này. Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Sao lưu dữ liệu lên Google Drive", go: "saoluu",
      k: "sao luu backup luu du lieu google drive drive luu tru du phong sao luu csdl co so du lieu tai len drive ban sao",
      b: "Chỉ quản trị dùng được. Vào Hệ thống → Sao lưu dữ liệu, bấm “☁️ Sao lưu lên Drive”. Lần đầu Google hỏi cho phép, thầy chọn tài khoản Gmail rồi Cho phép.\nEm lấy toàn bộ dữ liệu (đề, câu hỏi, bài làm, sổ điểm, lớp, học sinh, bài đăng, thông báo, tin nhắn, cấu hình trang), kèm ảnh nếu tick, lưu thành một tệp .json trong thư mục “Sao lưu Học cùng thầy Phong” trên Drive. Xong em báo tên tệp và số dòng.\nMật khẩu tài khoản không nằm trong bản sao lưu." },
    { t: "Khôi phục dữ liệu từ bản sao lưu", go: "saoluu",
      k: "khoi phuc restore quay lai ban cu lay lai du lieu mat du lieu xoa nham phuc hoi du lieu ban sao luu",
      b: "Vào Hệ thống → Sao lưu dữ liệu → “Xem các bản trên Drive”, bấm “Khôi phục” ở bản muốn quay về. Em hiện số dòng từng bảng để thầy chọn bảng, rồi thầy gõ KHÔI PHỤC.\nTrước khi khôi phục, em tự sao lưu bản hiện tại lên Drive (tên có “truoc-khoi-phuc”) để quay lại được. Bảng được chọn trở về đúng như lúc sao lưu (dòng thêm sau đó bị xóa); lỗi giữa chừng thì không đổi gì. Tài khoản đã bị xóa thì bài làm của tài khoản đó được bỏ qua." },
    { t: "Kết nối Google Drive (mã Client ID)", go: "saoluu",
      k: "client id google cloud ket noi drive ma client oauth tao du an google bat drive api chua ket noi drive",
      b: "Làm một lần: ở console.cloud.google.com tạo dự án, bật Google Drive API, tạo màn đồng ý (External, thêm Gmail của thầy vào Test users), tạo Client ID loại Web application với Authorized JavaScript origins là https://thitructuyenys.github.io. Chép Client ID dán vào khung “Kết nối Google Drive” trong Sao lưu dữ liệu rồi bấm Lưu mã. Không dán Client secret." },
  ]); } catch (e) {}
