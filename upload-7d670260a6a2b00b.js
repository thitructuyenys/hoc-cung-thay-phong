/* core/hctp.js — lõi chung của "Học cùng Thầy Phong" (tách module bước B1, 20/12/2026).
   - MỘT Supabase client duy nhất cho cả trang (trang nào gọi createClient từ tệp này cũng nhận cùng client).
   - window.HCTP giữ nguyên hình dạng cũ { sb, trang, nguoi } để idx_*.js, chat, online... chạy như trước,
     thêm: datNguoi, nguoiDung, vaiTro, co, phat/nghe, dangKyModule, dichVu, loi, cauHinh, napThuVien, faqDs.
   - Không có biến toàn cục nào khác ngoài window.HCTP. */
/* đợt P 24/12: thư viện Supabase để ngay trên trang (1 tệp, máy nhớ lại), lỗi mới lấy từ jsdelivr */
let taoGoc;
try { ({ createClient: taoGoc } = await import("../thu-vien/supabase-2.121.0.js")); }
catch (e) { ({ createClient: taoGoc } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm")); }

const URL_KHO = "https://qoigfrlxvkekimkkzydk.supabase.co";
const KHOA_KHO = "sb_publishable_7pQgfP01rwPhTF5JJsmgcw_4pFDj5Z0"; // khóa công khai (publishable), không phải service_role

const H = (window.HCTP = window.HCTP || {});
const modules = (H._modules = H._modules || new Map());
const dvu = (H._dichVu = H._dichVu || new Map());
H.faqDs = H.faqDs || [];

/* Trả về client duy nhất. Tham số url/key giữ để các trang cũ gọi createClient(URL, KEY) không phải sửa. */
export function createClient(url, key, opts) {
  if (H.sb && typeof H.sb.from === "function") return H.sb;
  H.sb = taoGoc(url || URL_KHO, key || KHOA_KHO, opts);
  return H.sb;
}

const laGV = (n) => !!n && (n.vai_tro === "giao_vien" || n.vai_tro === "quan_tri" || !!n.quan_tri);

Object.assign(H, {
  phienLoi: "20261220a",
  /* Đặt người dùng hiện tại và báo cho mọi module (sự kiện cũ hctp:nguoi vẫn giữ). */
  datNguoi(trang, nguoi) {
    if (trang) H.trang = trang;
    H.nguoi = nguoi || null;
    try { dispatchEvent(new CustomEvent("hctp:nguoi", { detail: H.nguoi })); } catch (e) {}
  },
  nguoiDung() { return H.nguoi || null; },
  vaiTro() {
    const n = H.nguoi; if (!n) return "khach";
    if (n.quan_tri || n.vai_tro === "quan_tri") return "qt";
    if (n.vai_tro === "giao_vien") return "gv";
    return n.lop ? "hs" : "khach";
  },
  co(q) {
    const v = H.vaiTro();
    if (q === "qt") return v === "qt";
    if (q === "gv") return v === "qt" || v === "gv" || laGV(H.nguoi);
    if (q === "hs_co_lop") return v === "hs";
    if (q === "dang_nhap") return !!H.nguoi;
    return false;
  },
  /* Sự kiện giữa các module: tên có tiền tố module, ví dụ "thi:da-nop". */
  phat(ten, du) { try { dispatchEvent(new CustomEvent("hctp-su-kien:" + ten, { detail: du })); } catch (e) {} },
  nghe(ten, cb) { const f = (ev) => { try { cb(ev.detail); } catch (e) { H.loi(String(ten).split(":")[0], e); } }; addEventListener("hctp-su-kien:" + ten, f); return () => removeEventListener("hctp-su-kien:" + ten, f); },
  dichVu(id) { return dvu.get(id) || null; },
  /* Ghi lỗi của một module; module lỗi không làm hỏng các phần khác. */
  loi(id, e) {
    try { console.error("[module " + id + "]", e); } catch (x) {}
    (H._loi = H._loi || []).push({ id, luc: Date.now(), tb: String((e && e.message) || e).slice(0, 300) });
    try { dispatchEvent(new CustomEvent("hctp:module-loi", { detail: { id, loi: e } })); } catch (x) {}
  },
  /* Đăng ký module: { id, ten, trang:[...], khoi(ctx), doiNguoi(nguoi), faq:[...], dichVu:{...} } */
  dangKyModule(m) {
    if (!m || !m.id) return false;
    if (modules.has(m.id)) return false;
    if (Array.isArray(m.trang) && H.trang && !m.trang.includes(H.trang)) return false;
    modules.set(m.id, m);
    if (m.dichVu) dvu.set(m.id, m.dichVu);
    if (Array.isArray(m.faq) && m.faq.length) {
      m.faq.forEach((x) => H.faqDs.push(Object.assign({ module: m.id }, x)));
      try { dispatchEvent(new CustomEvent("hctp:faq", { detail: { id: m.id } })); } catch (e) {}
    }
    if (typeof m.khoi === "function") {
      try { m.khoi({ sb: H.sb, nguoi: H.nguoi, phat: H.phat, nghe: H.nghe, cauHinh: H.cauHinh }); } catch (e) { H.loi(m.id, e); }
    }
    return true;
  },
  dsModule() { return [...modules.keys()]; },
  /* Đọc cấu hình chung (bảng cau_hinh, chỉ đọc). */
  async cauHinh(khoa) {
    if (!H.sb) return null;
    try { const { data } = await H.sb.from("cau_hinh").select("gia_tri").eq("khoa", khoa).maybeSingle(); return data ? data.gia_tri : null; } catch (e) { return null; }
  },
  /* Nạp thư viện nặng khi cần (một lần). */
  napThuVien(src) {
    H._tv = H._tv || {};
    if (H._tv[src]) return H._tv[src];
    H._tv[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = () => ok(true); s.onerror = () => { delete H._tv[src]; no(new Error("Không tải được " + src)); }; document.head.appendChild(s); });
    return H._tv[src];
  },
});

createClient();
/* Trang cũ tự đặt HCTP.nguoi rồi phát hctp:nguoi: lõi chuyển tiếp cho các module đã đăng ký. */
if (!H._ngheNguoi) {
  H._ngheNguoi = true;
  addEventListener("hctp:nguoi", () => modules.forEach((m) => { if (typeof m.doiNguoi === "function") { try { m.doiNguoi(H.nguoi || null); } catch (e) { H.loi(m.id, e); } } }));
}
try { dispatchEvent(new CustomEvent("hctp:san-sang")); } catch (e) {}
export const sb = H.sb;
export const HCTP = H;
