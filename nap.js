/* nap.js — bộ nạp module (tách module bước B3, 20/12/2026).
   Trang HTML chỉ cần một dòng <script type="module" src="nap.js?v=..."> đặt SAU script chính của trang.
   - Đọc phien.json (không qua bộ nhớ đệm), nạp đúng các tệp module của trang hiện tại theo số phiên bản ghi trong đó.
   - Sửa một module: tải tệp module đó + phien.json (đổi số phiên bản), không phải tải lại trang HTML.
   - "tat": danh sách module tắt khẩn cấp mà không phải sửa mã.
   - Mất mạng / không đọc được phien.json: dùng bản đã nhớ, rồi tới danh sách mặc định bên dưới.
   - Mỗi tệp nạp riêng; tệp lỗi chỉ báo lỗi của module đó (HCTP.loi), các module khác vẫn chạy. */
const MAC_DINH = {
  module: {
    "dich-vu": { ten: "Nén ảnh, người online", tep: { "nen_anh.js": "18", "online.js": "20261220a", "core/online-cham.js": "20261222g" } },
    "thong-bao": { ten: "Thông báo & bài đăng", tep: { "idx_tb.js": "20261220a" } },
    "chat": { ten: "Nhắn tin", tep: { "chat18_core.js": "18", "idx_chat.js": "20261220a" } },
    "tro-giup": { ten: "Câu hỏi thường gặp", tep: { "idx_faq18.js": "20261220a" } },
    "dem-luot": { ten: "Bộ đếm lượt ghé", tep: { "dem_luot.js": "20261220a" } }
  },
  trang: { chu: ["dich-vu", "thong-bao", "chat", "tro-giup", "dem-luot"] },
  tat: []
};
const KHOA_NHO = "hctp-phien";
const H = (window.HCTP = window.HCTP || {});
const TRANG = document.documentElement.getAttribute("data-trang") || H.trang || "chu";

function baoLoi(id, e) {
  if (typeof H.loi === "function") H.loi(id, e);
  else try { console.error("[module " + id + "]", e); } catch (x) {}
}

async function docPhien() {
  try {
    const r = await fetch("phien.json?khong-luu=1&t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    if (!j || typeof j !== "object" || !j.module || !j.trang) throw new Error("phien.json sai dạng");
    try { localStorage.setItem(KHOA_NHO, JSON.stringify(j)); } catch (e) {}
    return j;
  } catch (e) {
    try { const c = JSON.parse(localStorage.getItem(KHOA_NHO) || "null"); if (c && c.module && c.trang) return c; } catch (x) {}
    return MAC_DINH;
  }
}

/* Chỉ nạp tệp cùng thư mục trang, tên gọn (chữ, số, gạch, chấm, gạch chéo), không ra ngoài bằng "..". */
function tenHopLe(t) { return typeof t === "string" && /^[a-z0-9_\-./]+\.js$/i.test(t) && t.indexOf("..") < 0 && t[0] !== "/"; }

function napTep(src) {
  return new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = src; s.async = false;
    s.onload = () => ok(true);
    s.onerror = () => no(new Error("Không tải được " + src));
    document.body.appendChild(s);
  });
}

async function chay() {
  const p = await docPhien();
  const tat = new Set(Array.isArray(p.tat) ? p.tat : []);
  const ds = (p.trang && p.trang[TRANG]) || [];
  H.phienNap = { trang: TRANG, module: [], tat: [...tat] };
  for (const id of ds) {
    if (tat.has(id)) continue;
    const m = p.module[id]; if (!m || !m.tep) continue;
    let ok = true;
    for (const [tep, v] of Object.entries(m.tep)) {
      if (!tenHopLe(tep)) { baoLoi(id, new Error("Tên tệp không hợp lệ: " + tep)); ok = false; break; }
      try { await napTep(tep + "?v=" + encodeURIComponent(String(v))); } catch (e) { baoLoi(id, e); ok = false; break; }
    }
    if (ok) H.phienNap.module.push(id);
  }
  try { dispatchEvent(new CustomEvent("hctp:da-nap", { detail: H.phienNap })); } catch (e) {}
}

chay();
