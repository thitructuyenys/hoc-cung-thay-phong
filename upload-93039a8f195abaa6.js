/* ---------- Lõi khung trò chuyện dùng chung (18/12; 23/12 thêm kiểu Zalo: tệp PDF/Word, tin thoại, trả lời, thu hồi, ghim, tìm — bật khi trang truyền sb, cuoc, chen): bong bóng, biểu tượng cảm xúc, thả cảm xúc, "đang soạn tin…", "Đã xem", gửi ảnh nén ----------
   Dùng ở: thi.html (chat_hs.js), quan-tri.html (qt_chat.js), trang chủ (idx_chat.js). Không dùng thư viện ngoài.
   An toàn: chữ của người dùng chỉ gán bằng textContent; không tự biến chữ thành liên kết; ảnh chỉ nhận từ kho tin-nhan của dự án. */
(function () {
  if (window.Chat18) return;
  const URL_ANH = "https://qoigfrlxvkekimkkzydk.supabase.co/storage/v1/object/public/tin-nhan/";
  const ANH_TXT = "📷 Ảnh";
  const CAM = ["👍", "❤️", "😂", "😮", "😢"];
  const EMOJI = ["😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "😉", "😊", "😇", "🥰", "😍", "🤩", "😘",
    "😋", "😜", "🤪", "🤗", "🤭", "🤔", "🤫", "😐", "🙄", "😏", "😴", "😌", "😮", "😲", "😳", "🥺",
    "😢", "😭", "😤", "😡", "🤯", "😱", "😰", "😓", "🤒", "👍", "👎", "👏", "🙌", "🙏", "💪", "👋",
    "✌️", "👌", "🤝", "❤️", "💯", "🔥", "⭐", "🎉", "✅", "❌", "❓", "💡", "📚", "✏️"];
  const NHOM_PHUT = 5 * 60 * 1000;
  /* đợt W 25/12 (thầy Phong: tin nhắn kiểu Zalo): nhãn dán gửi ngay, hiện to như Zalo */
  const NHAN_DAN = ["👍", "❤️", "😂", "🥰", "😮", "😢", "🙏", "👏", "🎉", "💯", "🔥", "😴", "🤔", "✅", "📚", "✍️"];
  function anCua(k) { try { return new Set(JSON.parse(localStorage.getItem("c18-an:" + k) || "[]")); } catch (e) { return new Set(); } }
  function luuAn(k, set) { try { localStorage.setItem("c18-an:" + k, JSON.stringify([...set].slice(-500))); } catch (e) {} }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function anhHopLe(u) {
    if (typeof u !== "string" || u.length > 600 || !u.startsWith(URL_ANH)) return false;
    const p = u.slice(URL_ANH.length); return !!p && p.indexOf("..") < 0 && /^[A-Za-z0-9._~\-\/%]+$/.test(p);
  }
  function gio(t) { const d = new Date(t); return isNaN(d) ? "" : d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }); }
  function ngayNhan(t) {
    const d = new Date(t); if (isNaN(d)) return "";
    const h = new Date(); h.setHours(0, 0, 0, 0); const x = new Date(d); x.setHours(0, 0, 0, 0);
    const k = Math.round((h - x) / 864e5);
    if (k === 0) return "Hôm nay"; if (k === 1) return "Hôm qua";
    return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
  }
  function ganDay(t) { // nhãn ngắn cho danh sách cuộc trò chuyện
    const d = new Date(t); if (isNaN(d)) return ""; return ngayNhan(t) === "Hôm nay" ? gio(t) : ngayNhan(t) === "Hôm qua" ? "Hôm qua" : String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
  }
  function chuCai(ten) { const w = String(ten || "").trim().split(/\s+/).pop() || "?"; return (Array.from(w)[0] || "?").toUpperCase(); }
  function mau(s) { let h = 0; String(s || "").split("").forEach((c) => (h = (h * 31 + c.charCodeAt(0)) >>> 0)); return "hsl(" + (h % 360) + " 52% 42%)"; }
  function avatar(ten, id, chu) { const a = el("span", "c18-av", chu || chuCai(ten)); a.style.background = mau(id || ten); a.setAttribute("aria-hidden", "true"); return a; }
  function xemTruoc(m) { if (!m) return ""; const t = String(m.noi_dung || ""); return m.anh && (!t || t === ANH_TXT) ? ANH_TXT : t; }
  /* bảng/RPC chưa cài (chưa chạy migration) */
  function chuaCai(e) {
    if (!e) return false; const c = String(e.code || ""), m = String(e.message || e);
    return ["42P01", "42883", "42703", "PGRST202", "PGRST204", "PGRST205", "PGRST200"].includes(c) || /does not exist|could not find|schema cache/i.test(m);
  }
  const CHUA_CAI = "Chức năng nhắn tin đang được cài đặt";

  /* ---- nén + tải ảnh vào kho tin-nhan/<uid>/... ---- */
  async function nenDuPhong(file) {
    if (file.size < 200 * 1024 && /^image\/(jpeg|png|webp)$/.test(file.type)) return file;
    const img = await new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error("Không đọc được ảnh này.")); }; i.src = u; });
    const s = Math.min(1, 1280 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)), cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(img.naturalWidth * s)); cv.height = Math.max(1, Math.round(img.naturalHeight * s));
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
    const lay = (t, q) => new Promise((ok) => cv.toBlob(ok, t, q));
    let b = await lay("image/webp", 0.8); if (!b || b.type !== "image/webp") b = await lay("image/jpeg", 0.8);
    if (!b) throw new Error("Không nén được ảnh."); return b.size < file.size ? b : file;
  }
  async function nen(file) {
    if (typeof window.nenAnh === "function") { try { const r = await window.nenAnh(file, { canh: 1280, q: 0.8, toiDa: 1800 * 1024 }); if (r && r.blob) return r.blob; } catch (e) {} }
    return nenDuPhong(file);
  }
  const DUOI = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif" };
  async function taiAnh(sb, uid, file) {
    if (!file || !/^image\//.test(file.type || "")) throw new Error("Em chọn tệp ảnh (JPG, PNG hoặc WebP) nhé.");
    if (!uid) throw new Error("Cần đăng nhập để gửi ảnh.");
    const b = await nen(file), kieu = b.type || file.type || "image/jpeg", duoi = DUOI[kieu];
    if (!duoi) throw new Error("Định dạng ảnh này chưa gửi được. Em chọn ảnh JPG hoặc PNG nhé.");
    if (b.size > 2 * 1024 * 1024) throw new Error("Ảnh vẫn lớn hơn 2 MB sau khi nén. Em chọn ảnh khác nhé.");
    const path = uid + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + duoi;
    const { error } = await sb.storage.from("tin-nhan").upload(path, b, { contentType: kieu, upsert: false, cacheControl: "31536000" });
    if (error) { if (chuaCai(error) || /bucket not found/i.test(error.message || "")) throw new Error(CHUA_CAI + " (kho ảnh)."); throw error; }
    return sb.storage.from("tin-nhan").getPublicUrl(path).data.publicUrl;
  }

  /* ---- "đang soạn tin…" qua Realtime broadcast, không lưu CSDL ---- */
  /* ===== C18Z (23/12): tệp, tin thoại, trả lời, thu hồi, ghim, tìm trong cuộc trò chuyện ===== */
  const KHO_TEP = "tin-nhan-tep", TEP_TOI_DA = 10 * 1024 * 1024;
  const DUOI_TEP = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    txt: "text/plain", zip: "application/zip" };
  const NHAN_TEP = { pdf: ["PDF", "#d93025"], doc: ["W", "#2b579a"], docx: ["W", "#2b579a"], xls: ["X", "#217346"], xlsx: ["X", "#217346"],
    ppt: ["P", "#d24726"], pptx: ["P", "#d24726"], txt: ["TXT", "#5f6368"], zip: ["ZIP", "#7b5ea7"] };
  function duoiTep(ten) { const m = /\.([a-z0-9]{1,5})$/i.exec(String(ten || "")); return m ? m[1].toLowerCase() : ""; }
  function coTep(n) { n = Number(n) || 0; return n < 1024 ? n + " B" : n < 1048576 ? Math.round(n / 1024) + " KB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB"; }
  function tenAnToan(ten) {
    const d = duoiTep(ten), goc = String(ten || "tep").replace(/\.[^.]*$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
    return ((goc.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "tep") + (d ? "." + d : "")).replace(/\.\.+/g, ".");
  }
  function maNgauNhien() { try { return crypto.randomUUID().replace(/-/g, "").slice(0, 16); } catch (e) { return Date.now().toString(16) + Math.random().toString(16).slice(2, 8); } }
  /* tải tệp (hoặc tin thoại) lên kho riêng tư; trả về đối tượng tep để lưu trong tin nhắn */
  async function taiTep(sb, hs, gv, f, loai, giay, tienTo) {
    if (!sb || (!tienTo && (!hs || !gv))) throw new Error("Em chọn người nhận trước nhé.");
    if (!f || !f.size) throw new Error("Tệp trống, em chọn tệp khác nhé.");
    if (f.size > TEP_TOI_DA) throw new Error("Tệp lớn hơn 10 MB. Em nén nhỏ lại hoặc gửi đường dẫn Google Drive nhé.");
    const ten = String(f.name || (loai === "thoai" ? "tin-nhan-thoai.webm" : "tep")).slice(0, 160), d = duoiTep(ten);
    let mime = loai === "thoai" ? String(f.type || "audio/webm").split(";")[0] : (DUOI_TEP[d] || "");
    if (loai !== "thoai" && !mime) throw new Error("Chỉ gửi được tệp PDF, Word, Excel, PowerPoint, TXT hoặc ZIP.");
    const duong = (tienTo ? tienTo : hs + "/" + gv) + "/" + maNgauNhien() + "-" + tenAnToan(ten);
    const { error } = await sb.storage.from(KHO_TEP).upload(duong, f, { contentType: mime, upsert: false, cacheControl: "3600" });
    if (error) throw new Error(chuaCai(error) || /bucket not found/i.test(error.message || "") ? CHUA_CAI + "." : /mime|type/i.test(error.message || "") ? "Loại tệp này chưa gửi được." : /size|large/i.test(error.message || "") ? "Tệp lớn hơn 10 MB." : "Chưa tải được tệp lên. Em thử lại nhé.");
    const t = { duong_dan: duong, ten, kich_thuoc: f.size, loai: loai === "thoai" ? "thoai" : "tep", mime };
    if (loai === "thoai") t.giay = Math.max(1, Math.round(giay || 0));
    return t;
  }
  async function linkTep(sb, duong, taiVe) {
    const { data, error } = await sb.storage.from(KHO_TEP).createSignedUrl(duong, 600, taiVe ? { download: taiVe } : undefined);
    if (error || !data || !data.signedUrl) throw new Error("Chưa mở được tệp. Tệp có thể đã bị thu hồi.");
    return data.signedUrl;
  }
  function cssW() {
    if (document.getElementById("c18wCss")) return;
    const st = document.createElement("style"); st.id = "c18wCss";
    st.textContent = ".c18-emo>.c18-nd,.c18-emo>.c18-nd-t{grid-column:1/-1}.c18-emo{max-height:260px}.c18-nd{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;padding-bottom:6px;border-bottom:1px solid var(--line,#e3e6ea)}" +
      ".c18-nd-t{display:block;width:100%;font-size:.72rem;font-weight:700;opacity:.7;margin:2px 2px 4px}" +
      ".c18-nde{font-size:1.7rem;line-height:1;border:0;background:transparent;border-radius:10px;padding:4px 5px;cursor:pointer}.c18-nde:hover,.c18-nde:focus-visible{background:rgba(0,0,0,.07)}" +
      ".c18-ten-tren{font-size:.72rem;font-weight:700;opacity:.75;margin:0 0 2px 4px}";
    document.head.appendChild(st);
  }
  function cssZ() {
    if (document.getElementById("c18zCss")) return;
    const st = document.createElement("style"); st.id = "c18zCss";
    st.textContent = [
      ".c18-tren{display:flex;align-items:center;gap:6px;padding:6px 8px;border-bottom:1px solid var(--line,#e3e8e5);min-height:0}",
      ".c18-tren[hidden]{display:none}",
      ".c18-ghim{flex:1;min-width:0;display:flex;align-items:center;gap:6px;border:0;background:color-mix(in srgb,#f5b400 14%,transparent);border-radius:10px;padding:6px 10px;font:inherit;font-size:.84rem;color:inherit;cursor:pointer;text-align:left}",
      ".c18-ghim span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.c18-ghim[hidden]{display:none}",
      ".c18-ic2{border:0;background:none;color:inherit;font-size:1rem;min-width:34px;min-height:34px;border-radius:10px;cursor:pointer}",
      ".c18-ic2:hover,.c18-ic2:focus-visible{background:color-mix(in srgb,currentColor 10%,transparent)}",
      ".c18-tim{flex:1;display:flex;align-items:center;gap:4px}.c18-tim[hidden]{display:none}.c18-tim input{flex:1;min-width:0;font:inherit;font-size:.9rem;padding:6px 10px;border-radius:999px;border:1px solid var(--line,#d5ddd8);background:transparent;color:inherit}",
      ".c18-tim small{font-size:.78rem;color:var(--muted,#6b7a72);white-space:nowrap}",
      ".c18-m.c18-trung .c18-b{outline:2px solid #f5b400;outline-offset:1px}.c18-m.c18-sang .c18-b{animation:c18sang 1.6s ease}",
      "@keyframes c18sang{0%,60%{box-shadow:0 0 0 4px color-mix(in srgb,#f5b400 60%,transparent)}100%{box-shadow:none}}",
      ".c18-tl{display:flex;align-items:center;gap:8px;margin:0 8px;padding:6px 10px;border-left:3px solid var(--brand,#0f5a3c);background:color-mix(in srgb,var(--brand,#0f5a3c) 7%,transparent);border-radius:8px;font-size:.84rem}",
      ".c18-tl[hidden]{display:none}.c18-tl span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".c18-trich{display:block;width:100%;text-align:left;border:0;border-left:3px solid currentColor;background:color-mix(in srgb,currentColor 10%,transparent);color:inherit;opacity:.85;border-radius:6px;padding:4px 8px;margin:0 0 6px;font:inherit;font-size:.8rem;line-height:1.35;cursor:pointer;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".c18-tep{display:flex;align-items:center;gap:10px;min-width:200px;max-width:280px;border:0;background:color-mix(in srgb,currentColor 8%,transparent);color:inherit;border-radius:10px;padding:8px 10px;font:inherit;text-align:left;cursor:pointer}",
      ".c18-tep i{flex:0 0 auto;display:grid;place-items:center;width:40px;height:44px;border-radius:6px;color:#fff;font-style:normal;font-weight:800;font-size:.72rem}",
      ".c18-tep b{display:block;font-size:.86rem;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:200px}.c18-tep small{font-size:.75rem;opacity:.75}",
      ".c18-thoai{display:flex;align-items:center;gap:8px;border:0;background:none;color:inherit;font:inherit;font-weight:700;cursor:pointer;padding:2px 0}",
      ".c18-thoai .c18-song{display:inline-block;width:90px;height:14px;background:repeating-linear-gradient(90deg,currentColor 0 3px,transparent 3px 6px);opacity:.55;border-radius:2px}",
      ".c18-b audio{display:block;width:220px;max-width:100%;height:36px;margin-top:4px}",
      ".c18-b.c18-thuhoi{font-style:italic;opacity:.65;background:transparent!important;border:1px dashed currentColor;color:inherit!important}",
      ".c18-thanh .c18-tac{font-size:.78rem;padding:4px 8px;border-radius:999px;white-space:nowrap}",
      ".c18-ghi{flex:1;display:flex;align-items:center;gap:8px;font-weight:700;color:#d93025}.c18-ghi[hidden]{display:none}.c18-ghi i{width:10px;height:10px;border-radius:50%;background:#d93025;animation:c18nhay 1s infinite}",
      "@keyframes c18nhay{50%{opacity:.25}}",
      ".c18.c18-keo{outline:3px dashed var(--brand,#0f5a3c);outline-offset:-6px}",
      "@media (max-width:699px){.c18-tep{min-width:0;max-width:72vw}.c18-tep b{max-width:46vw}.c18-trich{max-width:62vw}.c18-thanh{flex-wrap:wrap;max-width:86vw}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function kenhGo(sb, ten, laGv, cb) {
    let ch = null, san = false, luc = 0;
    try {
      ch = sb.channel(ten, { config: { broadcast: { self: false, ack: false } } });
      ch.on("broadcast", { event: "go" }, (p) => { const x = p && p.payload; if (!x || typeof x !== "object" || !!x.gv === !!laGv) return; cb(!x.dung); });
      ch.subscribe((s) => { san = s === "SUBSCRIBED"; });
    } catch (e) { ch = null; }
    return {
      bao(dung) { if (!ch || !san) return; const n = Date.now(); if (!dung && n - luc < 2500) return; luc = dung ? 0 : n;
        try { const r = ch.send({ type: "broadcast", event: "go", payload: { gv: !!laGv, dung: !!dung } }); if (r && r.catch) r.catch(() => {}); } catch (e) {} },
      dong() { if (ch) { try { sb.removeChannel(ch); } catch (e) {} ch = null; } },
    };
  }

  /* ---- khung trò chuyện ----
     o = { idList, idForm, rong, placeholder, uid, toi(m), tenBen(m), idBen(m), chuBen, nhanBen(m), daXem(m), goTen,
           onGui(text) (ném lỗi nếu chưa gửi được), onAnh(file), onCam(m, emoji|null), onGo(dung) } */
  function tao(o) {
    cssW(); const root = el("div", "c18");
    const list = el("div", "c18-list"); if (o.idList) list.id = o.idList; list.setAttribute("role", "log"); list.setAttribute("aria-live", "polite");
    const go = el("div", "c18-go"); go.hidden = true; go.setAttribute("aria-live", "polite");
    go.append(el("span", "c18-go-tx", (o.goTen || "Thầy cô") + " đang soạn tin"), el("span", "c18-cham")); go.lastChild.append(el("i"), el("i"), el("i"));
    const err = el("div", "c18-err ch-err"); err.hidden = true; err.setAttribute("role", "alert");
    const emo = el("div", "c18-emo"); emo.hidden = true; emo.setAttribute("role", "dialog"); emo.setAttribute("aria-label", "Chọn biểu tượng cảm xúc");
    { const nd = el("div", "c18-nd"); nd.appendChild(el("b", "c18-nd-t", "Nhãn dán (bấm là gửi)"));
      NHAN_DAN.forEach((e) => { const b = el("button", "c18-nde", e); b.type = "button"; b.setAttribute("aria-label", "Gửi nhãn dán " + e); b.addEventListener("click", () => guiNhanDan(e)); nd.appendChild(b); });
      emo.appendChild(nd); emo.appendChild(el("b", "c18-nd-t", "Biểu tượng (chèn vào tin)")); }
    EMOJI.forEach((e) => { const b = el("button", "c18-e", e); b.type = "button"; b.setAttribute("aria-label", "Chèn " + e); b.addEventListener("click", () => chen(e)); emo.appendChild(b); });
    const form = el("form", "c18-form"); if (o.idForm) form.id = o.idForm;
    const bEmo = el("button", "c18-ic c18-bemo", "😊"); bEmo.type = "button"; bEmo.title = "Biểu tượng cảm xúc"; bEmo.setAttribute("aria-label", "Biểu tượng cảm xúc"); bEmo.setAttribute("aria-expanded", "false");
    const lAnh = el("label", "c18-ic c18-banh"); lAnh.title = "Gửi ảnh (tự nén cho nhẹ)";
    lAnh.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>';
    const fin = el("input"); fin.type = "file"; fin.accept = "image/*"; fin.className = "c18-fin"; fin.setAttribute("aria-label", "Gửi ảnh"); lAnh.appendChild(fin);
    const ta = el("textarea"); ta.maxLength = 1000; ta.rows = 1; ta.placeholder = o.placeholder || "Nhập tin nhắn, Enter để gửi"; ta.setAttribute("aria-label", "Nội dung tin nhắn");
    const bGui = el("button", "c18-gui"); bGui.type = "submit"; bGui.setAttribute("aria-label", "Gửi"); bGui.title = "Gửi";
    bGui.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg><span class="c18-sr">Gửi</span>';
    const Z = !!(o.cuoc && o.chen && o.sb), zsb = () => (typeof o.sb === "function" ? o.sb() : o.sb);
    const RPC = Object.assign({ ghim: "ghim_tin", sua: "sua_tin", thu_hoi: "thu_hoi_tin" }, o.rpc || {});
    const nguoiCua = (m) => (o.nguoiGui ? o.nguoiGui(m) : (o.toi(m) ? "toi" : "ban"));
    const tren = el("div", "c18-tren"), bGhim = el("button", "c18-ghim"), oTim = el("div", "c18-tim"), iTim = el("input"), soTim = el("small"), bTim = el("button", "c18-ic2", "🔍");
    const tl = el("div", "c18-tl"), tlTx = el("span"), tlX = el("button", "c18-ic2", "✕");
    const lTep = el("label", "c18-ic c18-btep", "📎"), finTep = el("input"), bGhi = el("button", "c18-ic c18-bghi", "🎤"), ghi = el("div", "c18-ghi");
    let traLoi = null, timDs = [], timI = -1, ghiAm = null;
    if (Z) {
      cssZ(); tren.hidden = true; bGhim.type = "button"; bGhim.hidden = true; bGhim.title = "Tin đã ghim: bấm để xem";
      iTim.type = "search"; iTim.placeholder = "Tìm trong cuộc trò chuyện"; iTim.setAttribute("aria-label", "Tìm tin nhắn"); oTim.hidden = true;
      const bLen = el("button", "c18-ic2", "↑"), bXuong = el("button", "c18-ic2", "↓"); bLen.type = bXuong.type = "button"; bLen.setAttribute("aria-label", "Kết quả trước"); bXuong.setAttribute("aria-label", "Kết quả sau");
      oTim.append(iTim, soTim, bLen, bXuong); bTim.type = "button"; bTim.title = "Tìm tin nhắn"; bTim.setAttribute("aria-label", "Tìm tin nhắn");
      tren.append(bGhim, oTim, bTim); tren.hidden = false;
      bTim.addEventListener("click", () => { oTim.hidden = !oTim.hidden; bGhim.hidden = !oTim.hidden || !ghimDang(); bTim.textContent = oTim.hidden ? "🔍" : "✕"; if (!oTim.hidden) { try { iTim.focus(); } catch (x) {} } else { iTim.value = ""; timVe(); } });
      iTim.addEventListener("input", () => timVe(true));
      iTim.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); timDi(e.shiftKey ? -1 : 1); } });
      bLen.addEventListener("click", () => timDi(-1)); bXuong.addEventListener("click", () => timDi(1));
      bGhim.addEventListener("click", () => { const g = ghimDang(); if (g) cuonToi(g.id); });
      tl.hidden = true; tlX.type = "button"; tlX.setAttribute("aria-label", "Bỏ trả lời"); tl.append(el("b", "", "↩"), tlTx, tlX);
      tlX.addEventListener("click", () => datTraLoi(null));
      lTep.title = "Gửi tệp PDF, Word, Excel, PowerPoint (tối đa 10 MB)"; finTep.type = "file"; finTep.className = "c18-fin"; finTep.setAttribute("aria-label", "Gửi tệp");
      finTep.accept = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"; lTep.appendChild(finTep);
      finTep.addEventListener("change", () => { const f = finTep.files && finTep.files[0]; finTep.value = ""; if (f) guiTep(f); });
      bGhi.type = "button"; bGhi.title = "Ghi âm tin nhắn thoại"; bGhi.setAttribute("aria-label", "Ghi âm tin nhắn thoại");
      bGhi.hidden = !(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
      bGhi.addEventListener("click", () => (ghiAm ? dungGhi(true) : batGhi()));
      ghi.hidden = true; ghi.setAttribute("aria-live", "polite");
      /* kéo thả tệp vào khung */
      root.addEventListener("dragover", (e) => { if (e.dataTransfer && [...(e.dataTransfer.types || [])].includes("Files")) { e.preventDefault(); root.classList.add("c18-keo"); } });
      root.addEventListener("dragleave", (e) => { if (!root.contains(e.relatedTarget)) root.classList.remove("c18-keo"); });
      root.addEventListener("drop", (e) => { root.classList.remove("c18-keo"); const fs = [...((e.dataTransfer && e.dataTransfer.files) || [])]; if (!fs.length) return; e.preventDefault();
        (async () => { for (const f of fs.slice(0, 5)) { if (/^image\//.test(f.type) && o.onAnh) await guiAnh(f); else await guiTep(f); } })(); });
    }
    form.append(bEmo, lAnh);
    if (Z) form.append(lTep, bGhi, ghi);
    form.append(ta, bGui);
    root.append(...(Z ? [tren] : []), list, go, err, emo, ...(Z ? [tl] : []), form);
    if (!o.onAnh) lAnh.hidden = true;

    let ds = [], dang = false, henGo = null, thanh = null;
    function loi(t) { err.textContent = t || ""; err.hidden = !t; }
    function dongEmo() { emo.hidden = true; bEmo.setAttribute("aria-expanded", "false"); }
    function chen(e) {
      const a = ta.selectionStart == null ? ta.value.length : ta.selectionStart, b = ta.selectionEnd == null ? a : ta.selectionEnd;
      if (ta.value.length - (b - a) + e.length > ta.maxLength) return;
      ta.value = ta.value.slice(0, a) + e + ta.value.slice(b); const c = a + e.length;
      try { ta.setSelectionRange(c, c); } catch (x) {}
      ta.dispatchEvent(new Event("input", { bubbles: true })); try { ta.focus({ preventScroll: true }); } catch (x) {}
    }
    bEmo.addEventListener("click", () => { emo.hidden = !emo.hidden; bEmo.setAttribute("aria-expanded", String(!emo.hidden)); dongThanh(); });
    document.addEventListener("mousedown", (e) => { if (!emo.hidden && !emo.contains(e.target) && e.target !== bEmo) dongEmo(); if (thanh && !thanh.contains(e.target)) dongThanh(); });
    root.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!emo.hidden) { dongEmo(); ta.focus(); e.stopPropagation(); } else if (thanh) { dongThanh(); e.stopPropagation(); } } });
    ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(120, Math.max(40, ta.scrollHeight || 40)) + "px"; if (ta.value.trim() && o.onGo) o.onGo(false); });
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); gui(); } });
    ta.addEventListener("blur", () => { if (o.onGo) o.onGo(true); });
    ta.addEventListener("paste", (e) => { const f = [...((e.clipboardData && e.clipboardData.files) || [])].find((x) => /^image\//.test(x.type)); if (f && o.onAnh) { e.preventDefault(); guiAnh(f); } });
    form.addEventListener("submit", (e) => { e.preventDefault(); gui(); });
    fin.addEventListener("change", () => { const f = fin.files && fin.files[0]; fin.value = ""; if (f) guiAnh(f); });
    async function gui() {
      const t = ta.value.trim(); if (!t || dang) return;
      dang = true; loi(""); bGui.disabled = true;
      try { if (Z && traLoi) await o.chen({ noi_dung: t, tra_loi_id: traLoi.id }); else await o.onGui(t); ta.value = ""; ta.style.height = ""; dongEmo(); datTraLoi(null); if (o.onGo) o.onGo(true); }
      catch (e) { loi((e && e.message) || "Chưa gửi được. Em thử lại nhé."); }
      finally { dang = false; bGui.disabled = false; }
    }
    async function guiNhanDan(e) {
      if (dang) return; dang = true; loi(""); dongEmo();
      try { if (Z && traLoi) await o.chen({ noi_dung: e, tra_loi_id: traLoi.id }); else await o.onGui(e); datTraLoi(null); }
      catch (x) { loi((x && x.message) || "Chưa gửi được. Em thử lại nhé."); }
      finally { dang = false; }
    }
    async function guiAnh(f) {
      if (dang || !o.onAnh) return; dang = true; loi(""); root.classList.add("c18-dang"); bGui.disabled = true;
      const tam = el("div", "c18-tai", "Đang nén và gửi ảnh…"); list.appendChild(tam); list.scrollTop = list.scrollHeight;
      try { await o.onAnh(f); } catch (e) { loi((e && e.message) || "Chưa gửi được ảnh. Em thử lại nhé."); }
      finally { tam.remove(); dang = false; root.classList.remove("c18-dang"); bGui.disabled = false; }
    }

    /* thả cảm xúc: rê chuột hiện nút 😊+, điện thoại nhấn giữ bong bóng */
    function dongThanh() { if (thanh) { thanh.remove(); thanh = null; } }
    function moThanh(m, bb) {
      dongThanh(); const cua = (m.cam_xuc || {})[o.uid];
      thanh = el("div", "c18-thanh"); thanh.setAttribute("role", "toolbar"); thanh.setAttribute("aria-label", "Thả cảm xúc");
      CAM.forEach((e) => { const b = el("button", "c18-ce" + (cua === e ? " on" : ""), e); b.type = "button"; b.setAttribute("aria-label", (cua === e ? "Bỏ " : "Thả ") + e);
        b.addEventListener("click", (ev) => { ev.stopPropagation(); dongThanh(); camXuc(m, e); }); thanh.appendChild(b); });
      const tac2 = (t, nhan, f) => { const b = el("button", "c18-ce c18-tac", t); b.type = "button"; b.setAttribute("aria-label", nhan); b.addEventListener("click", (ev) => { ev.stopPropagation(); dongThanh(); f(); }); thanh.appendChild(b); };
      if (Z && !m.thu_hoi_luc) {
        const tac = (t, nhan, f) => { const b = el("button", "c18-ce c18-tac", t); b.type = "button"; b.setAttribute("aria-label", nhan); b.addEventListener("click", (ev) => { ev.stopPropagation(); dongThanh(); f(); }); thanh.appendChild(b); };
        tac("↩ Trả lời", "Trả lời tin này", () => datTraLoi(m));
        const chu = String(m.noi_dung || ""); if (chu && !m.tep && !(m.anh && chu === ANH_TXT)) tac("📋 Chép", "Sao chép nội dung", () => { try { navigator.clipboard.writeText(chu); } catch (x) {} });
        if (!o.ghimDuoc || o.ghimDuoc(m)) tac(m.ghim_luc ? "📌 Bỏ ghim" : "📌 Ghim", m.ghim_luc ? "Bỏ ghim tin này" : "Ghim tin này", () => ghimTin(m, !m.ghim_luc));
        if (o.onChuyen && !m.tep) tac("↪ Chuyển tiếp", "Chuyển tiếp tin này", () => o.onChuyen(m));
        if (o.toi(m) && Date.now() - new Date(m.tao_luc) < 864e5 && chu && !m.tep && !(m.anh && chu === ANH_TXT)) tac("✎ Sửa", "Sửa tin này", () => suaTin(m));
        if (o.thuHoiDuoc ? o.thuHoiDuoc(m) : (o.toi(m) && Date.now() - new Date(m.tao_luc) < 864e5)) tac("↶ Thu hồi", "Thu hồi tin này", () => thuHoi(m));
      }
      if (Z && o.khoaAn && m.id != null) tac2("🙈 Ẩn ở phía em", "Ẩn tin này ở máy em, người khác vẫn thấy", () => anTin(m));
      bb.appendChild(thanh); const f = thanh.querySelector("button"); if (f) try { f.focus({ preventScroll: true }); } catch (x) {}
    }
    async function camXuc(m, e) {
      if (!o.onCam) return;
      const cu = Object.assign({}, m.cam_xuc && typeof m.cam_xuc === "object" ? m.cam_xuc : {}), moi = cu[o.uid] === e ? null : e;
      const sau = Object.assign({}, cu); if (moi) sau[o.uid] = moi; else delete sau[o.uid];
      m.cam_xuc = sau; ve(ds); loi("");
      try { await o.onCam(m, moi); } catch (x) { m.cam_xuc = cu; ve(ds); loi(chuaCai(x) ? CHUA_CAI + "." : "Chưa thả được cảm xúc. Em thử lại nhé."); }
    }
    function anTin(m) {
      const k = typeof o.khoaAn === "function" ? o.khoaAn() : o.khoaAn; if (!k) return;
      const s2 = anCua(k); s2.add(String(m.id)); luuAn(k, s2); ve(ds);
    }
    function nhanGiu(node, f) {
      let t = null;
      node.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; clearTimeout(t); t = setTimeout(() => { t = null; f(); }, 450); });
      ["pointerup", "pointercancel", "pointerleave", "pointermove"].forEach((k) => node.addEventListener(k, (e) => { if (k === "pointermove" && !(Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0) > 6)) return; clearTimeout(t); t = null; }));
      node.addEventListener("contextmenu", (e) => { if (window.matchMedia && window.matchMedia("(hover:none)").matches) e.preventDefault(); });
    }

    function ve(moi, cuonXuong) {
      ds = Array.isArray(moi) ? moi : []; dongThanh();
      const kAn = typeof o.khoaAn === "function" ? o.khoaAn() : o.khoaAn, an = kAn ? anCua(kAn) : null;
      const dsGoc = ds; const hien = an && an.size ? ds.filter((x) => !an.has(String(x.id))) : ds;
      const cuoi = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
      list.textContent = "";
      if (!hien.length) { list.appendChild(el("p", "rong c18-rong", o.rong || "Chưa có tin nhắn.")); return; }
      let ngayTruoc = "", cuoiToi = -1;
      hien.forEach((m, i) => { if (o.toi(m)) cuoiToi = i; });
      hien.forEach((m, i) => {
        const nd = ngayNhan(m.tao_luc); if (nd && nd !== ngayTruoc) { list.appendChild(el("div", "c18-ngay", nd)); ngayTruoc = nd; }
        const toi = o.toi(m), sau = hien[i + 1], truoc = hien[i - 1], ai = nguoiCua(m);
        const cung = (x) => x && o.toi(x) === toi && nguoiCua(x) === ai && Math.abs(new Date(x.tao_luc) - new Date(m.tao_luc)) < NHOM_PHUT && ngayNhan(x.tao_luc) === nd;
        const row = el("div", "c18-m " + (toi ? "toi" : "ban") + (cung(truoc) ? " noi-tren" : "") + (cung(sau) ? " noi-duoi" : ""));
        row.dataset.id = m.id;
        if (!toi) { if (cung(sau)) row.appendChild(el("span", "c18-av c18-av0")); else row.appendChild(avatar(o.tenBen ? o.tenBen(m) : "", o.idBen ? o.idBen(m) : "", o.chuBen)); }
        const bb = el("div", "c18-bb"), b = el("div", "c18-b");
        if (o.tenTren && !toi && !cung(truoc)) bb.appendChild(el("div", "c18-ten-tren", o.tenBen ? o.tenBen(m) : ""));
        const t = String(m.noi_dung || "");
        if (Z && m.thu_hoi_luc) {
          b.classList.add("c18-thuhoi"); b.appendChild(el("span", "c18-tx", "Tin nhắn đã được thu hồi")); bb.appendChild(b);
          const tm0 = el("time", "c18-gio", gio(m.tao_luc)); tm0.dateTime = m.tao_luc || ""; bb.appendChild(tm0); row.appendChild(bb); list.appendChild(row); return;
        }
        if (Z && m.tra_loi_id != null) {
          const g = dsGoc.find((x) => x.id === m.tra_loi_id), q = el("button", "c18-trich"); q.type = "button";
          q.textContent = (g ? (o.toi(g) ? "Bạn" : (o.tenBen ? o.tenBen(g) : "")) + ": " + (g.thu_hoi_luc ? "Tin nhắn đã được thu hồi" : xemTruoc(g)) : "Tin nhắn gốc không còn");
          q.title = "Xem tin được trả lời"; if (g) q.addEventListener("click", () => cuonToi(g.id)); b.appendChild(q);
        }
        if (Z && m.tep && typeof m.tep === "object" && m.tep.duong_dan) {
          if (m.tep.loai === "thoai") {
            const nut = el("button", "c18-thoai"); nut.type = "button"; nut.setAttribute("aria-label", "Nghe tin nhắn thoại " + (m.tep.giay || 0) + " giây");
            nut.append(el("span", "", "▶"), el("span", "c18-song"), el("span", "", "0:" + String(Math.min(59, m.tep.giay || 0)).padStart(2, "0")));
            if ((m.tep.giay || 0) >= 60) nut.lastChild.textContent = Math.floor(m.tep.giay / 60) + ":" + String(m.tep.giay % 60).padStart(2, "0");
            nut.addEventListener("click", async () => { try { const u = await linkTep(zsb(), m.tep.duong_dan); const au = el("audio"); au.controls = true; au.src = u; au.preload = "auto"; nut.replaceWith(au); try { await au.play(); } catch (x) {} } catch (x) { loi(x.message); } });
            b.appendChild(nut);
          } else {
            const d = duoiTep(m.tep.ten), nh = NHAN_TEP[d] || ["TỆP", "#5f6368"], c = el("button", "c18-tep"); c.type = "button"; c.title = "Tải về " + (m.tep.ten || "");
            const ic = el("i", "", nh[0]); ic.style.background = nh[1]; const tx = el("span"); tx.append(el("b", "", m.tep.ten || "Tệp"), el("small", "", coTep(m.tep.kich_thuoc) + " · Bấm để tải về"));
            c.append(ic, tx); c.addEventListener("click", async () => { try { const u = await linkTep(zsb(), m.tep.duong_dan, m.tep.ten || true); window.open(u, "_blank", "noopener"); } catch (x) { loi(x.message); } });
            b.appendChild(c);
          }
          b.classList.add("co-tep");
        }
        if (m.anh) {
          if (anhHopLe(m.anh)) { const a = el("a", "c18-anh"); a.href = m.anh; a.target = "_blank"; a.rel = "noopener noreferrer"; a.title = "Mở ảnh cỡ lớn";
            const im = el("img"); im.src = m.anh; im.alt = "Ảnh gửi kèm"; im.loading = "lazy"; im.decoding = "async"; a.appendChild(im); b.appendChild(a); b.classList.add("co-anh"); }
          else b.appendChild(el("span", "c18-tx c18-mo", "(ảnh không hiển thị được)"));
        }
        if (t && !(m.anh && t === ANH_TXT) && !(Z && m.tep && /^(📎|🎤) /.test(t))) b.appendChild(el("span", "c18-tx", t));
        if (!m.anh && /^(\p{Extended_Pictographic}|\uFE0F|\u200D|\s){1,12}$/u.test(t) && Array.from(t.replace(/\s/g, "")).length <= 6) b.classList.add("chi-emo");
        bb.appendChild(b);
        const cx = m.cam_xuc && typeof m.cam_xuc === "object" ? m.cam_xuc : {}, dem = new Map();
        Object.values(cx).forEach((e) => { if (CAM.includes(e)) dem.set(e, (dem.get(e) || 0) + 1); });
        if (dem.size) {
          const w = el("div", "c18-cx");
          CAM.filter((e) => dem.has(e)).forEach((e) => { const p = el("button", "c18-pill" + (cx[o.uid] === e ? " on" : ""), e + (dem.get(e) > 1 ? " " + dem.get(e) : "")); p.type = "button";
            p.setAttribute("aria-label", e + " " + dem.get(e) + (cx[o.uid] === e ? ", bấm để bỏ" : ", bấm để thả")); if (o.onCam) p.addEventListener("click", () => camXuc(m, e)); else p.disabled = true; w.appendChild(p); });
          bb.appendChild(w); row.classList.add("co-cx");
        }
        if (o.onCam && m.id != null) {
          const nut = el("button", "c18-them", "☺"); nut.type = "button"; nut.title = "Thả cảm xúc"; nut.setAttribute("aria-label", "Thả cảm xúc cho tin này");
          nut.addEventListener("click", (e) => { e.stopPropagation(); if (thanh && thanh.parentNode === bb) dongThanh(); else moThanh(m, bb); });
          bb.appendChild(nut); nhanGiu(b, () => moThanh(m, bb));
        }
        const tm = el("time", "c18-gio", (o.nhanBen && !toi ? o.nhanBen(m) : "") + gio(m.tao_luc) + (m.sua_luc ? " · đã sửa" : "")); tm.dateTime = m.tao_luc || ""; bb.appendChild(tm);
        if (o.daXem && i === cuoiToi && i === hien.length - 1) bb.appendChild(el("div", "c18-xem" + (o.daXem && o.daXem(m) ? " da" : ""), o.daXem && o.daXem(m) ? "✓ Đã xem" + (m.da_xem_luc ? " lúc " + gio(m.da_xem_luc) : "") : "Đã gửi, chưa xem"));
        if (Z && m.ghim_luc) row.classList.add("c18-co-ghim");
        row.appendChild(bb); list.appendChild(row);
      });
      if (cuoi || cuonXuong) list.scrollTop = list.scrollHeight;
      if (Z) { const g = ghimDang(); bGhim.hidden = !g || !oTim.hidden; bGhim.textContent = ""; if (g) { bGhim.append(el("b", "", "📌"), el("span", "", (o.toi(g) ? "Bạn" : (o.tenBen ? o.tenBen(g) : "")) + ": " + xemTruoc(g))); }
        if (traLoi && !ds.some((x) => x.id === traLoi.id && !x.thu_hoi_luc)) datTraLoi(null); if (!oTim.hidden && iTim.value.trim()) timVe(false); }
    }
    /* ----- C18Z: các thao tác ----- */
    function ghimDang() { return ds.filter((x) => x.ghim_luc && !x.thu_hoi_luc).sort((a, c) => new Date(c.ghim_luc) - new Date(a.ghim_luc))[0] || null; }
    function cuonToi(id) {
      const r = [...list.querySelectorAll(".c18-m")].find((x) => String(x.dataset.id) === String(id)); if (!r) return;
      try { r.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (x) { list.scrollTop = r.offsetTop; }
      r.classList.remove("c18-sang"); void r.offsetWidth; r.classList.add("c18-sang"); setTimeout(() => r.classList.remove("c18-sang"), 1700);
    }
    function datTraLoi(m) {
      traLoi = m || null; tl.hidden = !traLoi;
      if (traLoi) { tlTx.textContent = "Trả lời " + (o.toi(m) ? "chính mình" : (o.tenBen ? o.tenBen(m) : "")) + ": " + xemTruoc(m); try { ta.focus({ preventScroll: true }); } catch (x) {} }
    }
    async function ghimTin(m, bat) {
      const cu = m.ghim_luc; loi("");
      ds.forEach((x) => { if (bat && x !== m && x.ghim_luc) x._ghimCu = x.ghim_luc, x.ghim_luc = null; }); m.ghim_luc = bat ? new Date().toISOString() : null; ve(ds);
      try { const { error } = await zsb().rpc(RPC.ghim, { p_id: m.id, p_bat: !!bat }); if (error) throw error; }
      catch (x) { m.ghim_luc = cu; ds.forEach((y) => { if (y._ghimCu) { y.ghim_luc = y._ghimCu; delete y._ghimCu; } }); ve(ds); loi(chuaCai(x) ? CHUA_CAI + "." : (x && x.message) || "Chưa ghim được."); }
      ds.forEach((y) => delete y._ghimCu);
    }
    /* Đợt M (thầy Phong 23/12 "tất cả các tính năng đều có đáp ứng thêm xóa sửa"): sửa tin đã gửi trong 24 giờ (RPC sua_tin, mig33) */
    async function suaTin(m) {
      const cu = String(m.noi_dung || ""), moi = window.prompt("Sửa tin nhắn (người nhận sẽ thấy “đã sửa”):", cu);
      if (moi == null) return; const v = moi.trim(); if (!v || v === cu) return;
      loi(""); m.noi_dung = v; m.sua_luc = new Date().toISOString(); ve(ds);
      try { const { error } = await zsb().rpc(RPC.sua, { p_id: m.id, p_noi_dung: v }); if (error) throw error; }
      catch (x) { m.noi_dung = cu; m.sua_luc = null; ve(ds); loi(chuaCai(x) ? CHUA_CAI + "." : (x && x.message) || "Chưa sửa được."); }
    }
    async function thuHoi(m) {
      if (!window.confirm(o.toi(m) ? "Thu hồi tin này? Mọi người trong cuộc trò chuyện sẽ thấy “Tin nhắn đã được thu hồi”." : "Gỡ tin này của " + (o.tenBen ? o.tenBen(m) : "người khác") + "? Mọi người sẽ thấy “Tin nhắn đã được thu hồi”.")) return;
      loi("");
      try {
        const { error } = await zsb().rpc(RPC.thu_hoi, { p_id: m.id }); if (error) throw error;
        if (m.tep && m.tep.duong_dan) { try { await zsb().storage.from(KHO_TEP).remove([m.tep.duong_dan]); } catch (x) {} }
        if (m.anh && anhHopLe(m.anh)) { try { await zsb().storage.from("tin-nhan").remove([m.anh.slice(URL_ANH.length)]); } catch (x) {} }
        Object.assign(m, { thu_hoi_luc: new Date().toISOString(), noi_dung: "Tin nhắn đã được thu hồi", anh: null, tep: null, cam_xuc: {}, ghim_luc: null }); ve(ds);
      } catch (x) { loi(chuaCai(x) ? CHUA_CAI + "." : (x && x.message) || "Chưa thu hồi được."); }
    }
    async function guiTep(f, loai, giay) {
      if (dang) return; const c = o.cuoc && o.cuoc(), tt = o.tienTep ? o.tienTep() : null; if (!tt && (!c || !c.hs || !c.gv)) { loi("Em chọn người nhận trước nhé."); return; }
      dang = true; loi(""); bGui.disabled = true; root.classList.add("c18-dang");
      const tam = el("div", "c18-tai", loai === "thoai" ? "Đang gửi tin nhắn thoại…" : "Đang tải tệp lên…"); list.appendChild(tam); list.scrollTop = list.scrollHeight;
      let tep = null;
      try {
        tep = await taiTep(zsb(), c && c.hs, c && c.gv, f, loai, giay, tt);
        const row = { noi_dung: (loai === "thoai" ? "🎤 Tin nhắn thoại" : "📎 " + tep.ten).slice(0, 1000), tep };
        if (traLoi) row.tra_loi_id = traLoi.id;
        await o.chen(row); datTraLoi(null);
      } catch (x) {
        if (tep) { try { await zsb().storage.from(KHO_TEP).remove([tep.duong_dan]); } catch (y) {} }
        loi((x && x.message) || "Chưa gửi được tệp. Em thử lại nhé.");
      } finally { tam.remove(); dang = false; bGui.disabled = false; root.classList.remove("c18-dang"); }
    }
    async function batGhi() {
      loi("");
      try {
        const luong = await navigator.mediaDevices.getUserMedia({ audio: true });
        const loaiAm = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((t) => window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(t)) || "";
        const rec = new window.MediaRecorder(luong, loaiAm ? { mimeType: loaiAm, audioBitsPerSecond: 32000 } : undefined), manh = [];
        ghiAm = { rec, luong, manh, bd: Date.now(), gui: false, hen: null };
        rec.ondataavailable = (e) => { if (e.data && e.data.size) manh.push(e.data); };
        rec.onstop = () => {
          luong.getTracks().forEach((t) => t.stop()); clearInterval(ghiAm && ghiAm.hen);
          const g = ghiAm; ghiAm = null; ghi.hidden = true; ta.hidden = false; bGhi.textContent = "🎤"; bGhi.title = "Ghi âm tin nhắn thoại";
          if (!g || !g.gui) return; const giay = (Date.now() - g.bd) / 1000; if (giay < 1) { loi("Tin thoại quá ngắn."); return; }
          const kieu = (rec.mimeType || loaiAm || "audio/webm").split(";")[0], duoi = /mp4|aac|m4a/.test(kieu) ? "m4a" : /ogg/.test(kieu) ? "ogg" : "webm";
          const blob = new Blob(manh, { type: kieu }); try { blob.name = "tin-nhan-thoai." + duoi; } catch (x) {}
          const f = (typeof File === "function") ? new File([blob], "tin-nhan-thoai." + duoi, { type: kieu }) : blob;
          guiTep(f, "thoai", giay);
        };
        rec.start(1000); ta.hidden = true; ghi.hidden = false; bGhi.textContent = "■"; bGhi.title = "Dừng và gửi";
        ghi.textContent = ""; const hy = el("button", "c18-ic2", "Hủy"); hy.type = "button"; hy.addEventListener("click", () => dungGhi(false));
        const dh = el("span", "", "0:00"); ghi.append(el("i"), dh, el("span", "", "Đang ghi âm"), hy);
        ghiAm.hen = setInterval(() => { const s2 = Math.floor((Date.now() - ghiAm.bd) / 1000); dh.textContent = Math.floor(s2 / 60) + ":" + String(s2 % 60).padStart(2, "0"); if (s2 >= 120) dungGhi(true); }, 250);
      } catch (x) { ghiAm = null; loi("Chưa ghi âm được: em cho phép trang dùng micrô rồi thử lại nhé."); }
    }
    function dungGhi(gui) { if (!ghiAm) return; ghiAm.gui = !!gui; try { ghiAm.rec.stop(); } catch (x) {} }
    function timVe(dauTien) {
      const q = iTim.value.trim().toLowerCase(), boDau = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
      list.querySelectorAll(".c18-trung").forEach((r) => r.classList.remove("c18-trung"));
      if (!q) { timDs = []; timI = -1; soTim.textContent = ""; return; }
      const qq = boDau(q);
      timDs = ds.filter((m) => !m.thu_hoi_luc && boDau(String((m.tep && m.tep.ten) || m.noi_dung || "").toLowerCase()).includes(qq)).map((m) => m.id);
      timDs.forEach((id) => { const r = [...list.querySelectorAll(".c18-m")].find((x) => String(x.dataset.id) === String(id)); if (r) r.classList.add("c18-trung"); });
      if (dauTien) timI = timDs.length - 1;
      soTim.textContent = timDs.length ? (timI + 1) + "/" + timDs.length : "Không thấy";
      if (dauTien && timDs.length) cuonToi(timDs[timI]);
    }
    function timDi(b) { if (!timDs.length) return; timI = (timI + b + timDs.length) % timDs.length; soTim.textContent = (timI + 1) + "/" + timDs.length; cuonToi(timDs[timI]); }
    function dangGo(x) { clearTimeout(henGo); go.hidden = !x; if (x) { henGo = setTimeout(() => (go.hidden = true), 4500); const c = list.scrollHeight - list.scrollTop - list.clientHeight < 80; if (c) list.scrollTop = list.scrollHeight; } }
    return { root, list, form, ta, err, emo, ve, loi, dangGo, cuon() { list.scrollTop = list.scrollHeight; }, focus() { setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (e) {} }, 50); }, get ds() { return ds; }, get uid() { return o.uid; }, set uid(v) { o.uid = v; } };
  }

  window.Chat18 = { URL_ANH, ANH_TXT, CAM, EMOJI, CHUA_CAI, el, anhHopLe, gio, ngayNhan, ganDay, chuCai, mau, avatar, xemTruoc, chuaCai, taiAnh, kenhGo, tao, taiTep, linkTep, tenAnToan, KHO_TEP };
})();
