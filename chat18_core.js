/* ---------- Lõi khung trò chuyện dùng chung (18/12): bong bóng, biểu tượng cảm xúc, thả cảm xúc, "đang soạn tin…", "Đã xem", gửi ảnh nén ----------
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
    const root = el("div", "c18");
    const list = el("div", "c18-list"); if (o.idList) list.id = o.idList; list.setAttribute("role", "log"); list.setAttribute("aria-live", "polite");
    const go = el("div", "c18-go"); go.hidden = true; go.setAttribute("aria-live", "polite");
    go.append(el("span", "c18-go-tx", (o.goTen || "Thầy cô") + " đang soạn tin"), el("span", "c18-cham")); go.lastChild.append(el("i"), el("i"), el("i"));
    const err = el("div", "c18-err ch-err"); err.hidden = true; err.setAttribute("role", "alert");
    const emo = el("div", "c18-emo"); emo.hidden = true; emo.setAttribute("role", "dialog"); emo.setAttribute("aria-label", "Chọn biểu tượng cảm xúc");
    EMOJI.forEach((e) => { const b = el("button", "c18-e", e); b.type = "button"; b.setAttribute("aria-label", "Chèn " + e); b.addEventListener("click", () => chen(e)); emo.appendChild(b); });
    const form = el("form", "c18-form"); if (o.idForm) form.id = o.idForm;
    const bEmo = el("button", "c18-ic c18-bemo", "😊"); bEmo.type = "button"; bEmo.title = "Biểu tượng cảm xúc"; bEmo.setAttribute("aria-label", "Biểu tượng cảm xúc"); bEmo.setAttribute("aria-expanded", "false");
    const lAnh = el("label", "c18-ic c18-banh"); lAnh.title = "Gửi ảnh (tự nén cho nhẹ)";
    lAnh.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>';
    const fin = el("input"); fin.type = "file"; fin.accept = "image/*"; fin.className = "c18-fin"; fin.setAttribute("aria-label", "Gửi ảnh"); lAnh.appendChild(fin);
    const ta = el("textarea"); ta.maxLength = 1000; ta.rows = 1; ta.placeholder = o.placeholder || "Nhập tin nhắn, Enter để gửi"; ta.setAttribute("aria-label", "Nội dung tin nhắn");
    const bGui = el("button", "c18-gui"); bGui.type = "submit"; bGui.setAttribute("aria-label", "Gửi"); bGui.title = "Gửi";
    bGui.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg><span class="c18-sr">Gửi</span>';
    form.append(bEmo, lAnh, ta, bGui);
    root.append(list, go, err, emo, form);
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
      try { await o.onGui(t); ta.value = ""; ta.style.height = ""; dongEmo(); if (o.onGo) o.onGo(true); }
      catch (e) { loi((e && e.message) || "Chưa gửi được. Em thử lại nhé."); }
      finally { dang = false; bGui.disabled = false; }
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
      bb.appendChild(thanh); const f = thanh.querySelector("button"); if (f) try { f.focus({ preventScroll: true }); } catch (x) {}
    }
    async function camXuc(m, e) {
      if (!o.onCam) return;
      const cu = Object.assign({}, m.cam_xuc && typeof m.cam_xuc === "object" ? m.cam_xuc : {}), moi = cu[o.uid] === e ? null : e;
      const sau = Object.assign({}, cu); if (moi) sau[o.uid] = moi; else delete sau[o.uid];
      m.cam_xuc = sau; ve(ds); loi("");
      try { await o.onCam(m, moi); } catch (x) { m.cam_xuc = cu; ve(ds); loi(chuaCai(x) ? CHUA_CAI + "." : "Chưa thả được cảm xúc. Em thử lại nhé."); }
    }
    function nhanGiu(node, f) {
      let t = null;
      node.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; clearTimeout(t); t = setTimeout(() => { t = null; f(); }, 450); });
      ["pointerup", "pointercancel", "pointerleave", "pointermove"].forEach((k) => node.addEventListener(k, (e) => { if (k === "pointermove" && !(Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0) > 6)) return; clearTimeout(t); t = null; }));
      node.addEventListener("contextmenu", (e) => { if (window.matchMedia && window.matchMedia("(hover:none)").matches) e.preventDefault(); });
    }

    function ve(moi, cuonXuong) {
      ds = Array.isArray(moi) ? moi : []; dongThanh();
      const cuoi = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
      list.textContent = "";
      if (!ds.length) { list.appendChild(el("p", "rong c18-rong", o.rong || "Chưa có tin nhắn.")); return; }
      let ngayTruoc = "", cuoiToi = -1;
      ds.forEach((m, i) => { if (o.toi(m)) cuoiToi = i; });
      ds.forEach((m, i) => {
        const nd = ngayNhan(m.tao_luc); if (nd && nd !== ngayTruoc) { list.appendChild(el("div", "c18-ngay", nd)); ngayTruoc = nd; }
        const toi = o.toi(m), sau = ds[i + 1], truoc = ds[i - 1];
        const cung = (x) => x && o.toi(x) === toi && Math.abs(new Date(x.tao_luc) - new Date(m.tao_luc)) < NHOM_PHUT && ngayNhan(x.tao_luc) === nd;
        const row = el("div", "c18-m " + (toi ? "toi" : "ban") + (cung(truoc) ? " noi-tren" : "") + (cung(sau) ? " noi-duoi" : ""));
        row.dataset.id = m.id;
        if (!toi) { if (cung(sau)) row.appendChild(el("span", "c18-av c18-av0")); else row.appendChild(avatar(o.tenBen ? o.tenBen(m) : "", o.idBen ? o.idBen(m) : "", o.chuBen)); }
        const bb = el("div", "c18-bb"), b = el("div", "c18-b");
        const t = String(m.noi_dung || "");
        if (m.anh) {
          if (anhHopLe(m.anh)) { const a = el("a", "c18-anh"); a.href = m.anh; a.target = "_blank"; a.rel = "noopener noreferrer"; a.title = "Mở ảnh cỡ lớn";
            const im = el("img"); im.src = m.anh; im.alt = "Ảnh gửi kèm"; im.loading = "lazy"; im.decoding = "async"; a.appendChild(im); b.appendChild(a); b.classList.add("co-anh"); }
          else b.appendChild(el("span", "c18-tx c18-mo", "(ảnh không hiển thị được)"));
        }
        if (t && !(m.anh && t === ANH_TXT)) b.appendChild(el("span", "c18-tx", t));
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
        const tm = el("time", "c18-gio", (o.nhanBen && !toi ? o.nhanBen(m) : "") + gio(m.tao_luc)); tm.dateTime = m.tao_luc || ""; bb.appendChild(tm);
        if (i === cuoiToi && i === ds.length - 1) bb.appendChild(el("div", "c18-xem" + (o.daXem && o.daXem(m) ? " da" : ""), o.daXem && o.daXem(m) ? "✓ Đã xem" + (m.da_xem_luc ? " lúc " + gio(m.da_xem_luc) : "") : "Đã gửi, chưa xem"));
        row.appendChild(bb); list.appendChild(row);
      });
      if (cuoi || cuonXuong) list.scrollTop = list.scrollHeight;
    }
    function dangGo(x) { clearTimeout(henGo); go.hidden = !x; if (x) { henGo = setTimeout(() => (go.hidden = true), 4500); const c = list.scrollHeight - list.scrollTop - list.clientHeight < 80; if (c) list.scrollTop = list.scrollHeight; } }
    return { root, list, form, ta, err, emo, ve, loi, dangGo, cuon() { list.scrollTop = list.scrollHeight; }, focus() { setTimeout(() => { try { ta.focus({ preventScroll: true }); } catch (e) {} }, 50); }, get ds() { return ds; }, get uid() { return o.uid; }, set uid(v) { o.uid = v; } };
  }

  window.Chat18 = { URL_ANH, ANH_TXT, CAM, EMOJI, CHUA_CAI, el, anhHopLe, gio, ngayNhan, ganDay, chuCai, mau, avatar, xemTruoc, chuaCai, taiAnh, kenhGo, tao };
})();
