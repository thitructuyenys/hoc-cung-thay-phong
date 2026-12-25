/* ---------- Trang chủ: "💬 Nhắn tin giáo viên" trong menu nổi Hỗ trợ (18/12) ----------
   Cần: chat18_core.js (window.Chat18) chạy trước; chat18.css + idx_chat.css trong <style>; window.HCTP (sb, nguoi) và sự kiện "hctp:nguoi" của trang chủ.
   Học sinh chọn thầy cô (rpc ds_giao_vien_nhan) rồi trò chuyện (bảng tin_nhan). Khách chưa đăng nhập thấy lời mời đăng nhập. */
(function () {
  "use strict";
  const C = window.Chat18; if (!C || window.__idxChat18) return; window.__idxChat18 = true;
  const el = C.el;
  const IX = { uid: null, nguoi: null, gv: null, dsGV: null, tomTat: [], tin: [], kenh: null, go: null, k: null, mo: false, chua: false, loi: "", mon: { tin_hoc: "Tin học", toan: "Toán" }, monTai: false, hen: null, dem: 0, phien: 0,
    nhom: null, dsNhom: [], nk: null, demNhom: 0 };
  /* đợt W 25/12: nhóm lớp kiểu Zalo (mod/chat/nhom.js, nạp khi cần) */
  let napNhomHua = null;
  function napNhom() {
    if (window.HctpNhom) return Promise.resolve(window.HctpNhom);
    if (!napNhomHua) napNhomHua = new Promise((res) => { const sc = document.createElement("script"); sc.src = "mod/chat/nhom.js?v=20261225w"; sc.async = true;
      sc.onload = () => res(window.HctpNhom || null); sc.onerror = () => { napNhomHua = null; res(null); }; document.head.appendChild(sc); });
    return napNhomHua;
  }
  let sheet, bd, hdTen, hdVe, hdAv;
  const sb = () => (window.HCTP && window.HCTP.sb) || null;
  const nguoi = () => (window.HCTP && window.HCTP.nguoi) || null;

  function dung() {
    const pop = document.getElementById("hsPop"), fab = document.getElementById("hsBtn");
    if (pop && !document.getElementById("hsNhanTin")) {
      const b = el("button", "hs-it hs-tn"); b.type = "button"; b.id = "hsNhanTin";
      b.innerHTML = '<span class="hs-i" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/><path d="M12 15.5s-3.5-2-3.5-4.3A1.9 1.9 0 0 1 12 10a1.9 1.9 0 0 1 3.5 1.2c0 2.3-3.5 4.3-3.5 4.3z" fill="currentColor" stroke="none"/></svg></span><span class="hs-t"><b>Nhắn tin</b><small>Nhóm lớp, hỏi bài thầy cô</small></span><span class="c18-dem" hidden>0</span>';
      const tl = document.getElementById("hsTroLy"); if (tl && tl.parentNode === pop) pop.insertBefore(b, tl); else pop.appendChild(b);
      b.addEventListener("click", mo);
    }
    if (fab && !fab.querySelector(".c18-fabdem")) { const d = el("span", "c18-fabdem", "0"); d.hidden = true; d.setAttribute("aria-hidden", "true"); fab.appendChild(d); }
    if (!document.getElementById("c18sNhomCss")) { const st = document.createElement("style"); st.id = "c18sNhomCss"; st.textContent = ".c18s-nhom-t{margin:10px 4px 4px;font-size:.74rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;opacity:.65}"; document.head.appendChild(st); }
    sheet = el("section", "c18-sheet"); sheet.id = "c18Sheet"; sheet.hidden = true; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "false"); sheet.setAttribute("aria-labelledby", "c18sTen");
    const hd = el("div", "c18s-hd");
    hdVe = el("button", "c18s-nut c18s-ve", "‹"); hdVe.type = "button"; hdVe.setAttribute("aria-label", "Về danh sách thầy cô"); hdVe.hidden = true;
    hdAv = el("span", "c18s-avw");
    hdTen = el("b", "c18s-ten"); hdTen.id = "c18sTen";
    const x = el("button", "c18s-nut c18s-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Đóng khung nhắn tin");
    hd.append(hdVe, hdAv, hdTen, x);
    bd = el("div", "c18s-bd");
    sheet.append(hd, bd);
    (document.getElementById("hoTro") || document.body).appendChild(sheet);
    hdVe.addEventListener("click", veDanhSach);
    x.addEventListener("click", () => dong(true));
    sheet.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); dong(true); } });
    IX.k = C.tao({
      idList: "c18sMsgs", uid: null, goTen: "Thầy cô",
      rong: "Em chào thầy cô và nêu câu hỏi nhé 👋 Có thể gửi ảnh bài làm 📷 hoặc biểu tượng cảm xúc 😊.", placeholder: "Nhập tin nhắn, Enter để gửi",
      toi: (m) => !m.tu_gv, tenBen: () => (IX.gv && IX.gv.ho_ten) || "Thầy cô", idBen: () => (IX.gv && IX.gv.id) || "gv", daXem: (m) => !!m.da_xem_luc,
      onGui: (t) => chen({ noi_dung: t }),
      chen: (row) => chen(row), sb: sb, cuoc: () => (IX.uid && IX.gv ? { hs: IX.uid, gv: IX.gv.id } : null), /* C18Z */
      onAnh: async (f) => { const url = await C.taiAnh(sb(), IX.uid, f);
        try { await chen({ noi_dung: C.ANH_TXT, anh: url }); } catch (e) { try { await sb().storage.from("tin-nhan").remove([url.slice(C.URL_ANH.length)]); } catch (x) {} throw e; } },
      onCam: async (m, e) => { const { error } = await sb().rpc("tha_cam_xuc", { p_bang: "tin_nhan", p_id: m.id, p_emoji: e }); if (error) throw error; },
      onGo: (dung) => { if (IX.go) IX.go.bao(dung); },
      onChuyen: (m) => chuyenTiep(m), khoaAn: () => (IX.uid && IX.gv ? IX.uid + ":gv:" + IX.gv.id : ""),
    });
    capNhatNguoi(nguoi());
  }

  /* ---- mở / đóng khung ---- */
  function mo() {
    const pop = document.getElementById("hsPop"), fab = document.getElementById("hsBtn");
    if (pop && !pop.hidden) { pop.hidden = true; if (fab) fab.setAttribute("aria-expanded", "false"); }
    if (window.hctpTroLy && window.hctpTroLy.dong) try { window.hctpTroLy.dong(); } catch (e) {}
    if (fab) fab.hidden = true;
    sheet.hidden = false; IX.mo = true; ve();
  }
  function dong(veNut) {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true; IX.mo = false; boKenh();
    const fab = document.getElementById("hsBtn"); if (fab) { fab.hidden = false; if (veNut) try { fab.focus(); } catch (e) {} }
  }
  window.hctpNhanTin = { mo, dong };
  function boKenh() {
    if (IX.nk) IX.nk.dong();
    if (IX.go) { IX.go.bao(true); IX.go.dong(); IX.go = null; }
    if (IX.kenh) { try { sb().removeChannel(IX.kenh); } catch (e) {} IX.kenh = null; }
    IX.k.dangGo(false);
  }
  function dauDe(ten, phu, av) {
    hdTen.textContent = ten; if (phu) hdTen.appendChild(el("small", "", phu));
    hdAv.textContent = ""; if (av) hdAv.appendChild(av);
  }
  function khung(icon, ten, chu, nut) {
    bd.textContent = ""; const w = el("div", "c18s-tb"); w.append(el("span", "c18s-to", icon), el("b", "", ten), el("p", "", chu)); if (nut) w.appendChild(nut); bd.appendChild(w);
  }

  /* ---- các màn ---- */
  function ve() {
    if (!sheet || sheet.hidden) return;
    const n = nguoi(); hdVe.hidden = true;
    if (!n || !n.id) {
      dauDe("Nhắn tin giáo viên", "Hỏi bài, nhờ thầy cô hỗ trợ");
      const b = el("button", "c18s-btn", "Đăng nhập"); b.type = "button";
      b.addEventListener("click", () => { dong(); const a = document.getElementById("authBtn"); if (a) a.click(); });
      return khung("👋", "Đăng nhập để nhắn tin", "Em đăng nhập tài khoản để nhắn riêng cho thầy cô. Chỉ em và thầy cô xem được tin nhắn.", b);
    }
    if (n.vai_tro === "giao_vien") {
      dauDe("Tin nhắn học sinh", "Dành cho thầy cô");
      const a = el("a", "c18s-btn", "Mở hộp tin nhắn"); a.href = "quan-tri.html#tin";
      return khung("🧑‍🏫", "Thầy cô trả lời trong trang Quản trị", "Tin nhắn học sinh gửi đến nằm ở mục Tin nhắn của trang Quản trị.", a);
    }
    if (IX.chua) { dauDe("Nhắn tin giáo viên", ""); return khung("🛠️", C.CHUA_CAI, "Em quay lại sau nhé. Trong lúc chờ, em có thể nhắn thầy qua Facebook hoặc Zalo ở menu Hỗ trợ."); }
    if (IX.nhom && IX.nk) return veNhom();
    if (IX.gv) return veHoiThoai();
    veDanhSach(true);
  }
  async function veDanhSach(giu) {
    if (giu !== true) { boKenh(); IX.gv = null; IX.nhom = null; }
    if (IX.kenh || IX.go) boKenh();
    hdVe.hidden = true; dauDe("Nhắn tin", "Nhóm lớp và thầy cô");
    bd.textContent = ""; bd.appendChild(el("p", "c18s-cho", "Đang tải danh sách thầy cô…"));
    const ph = ++IX.phien; await Promise.all([taiGV(), taiNhom()]); if (ph !== IX.phien || !IX.mo || IX.gv || IX.nhom) return;
    if (IX.chua) return ve();
    bd.textContent = "";
    veDsNhom();
    if (IX.loi) { bd.appendChild(el("p", "c18s-cho", IX.loi)); return; }
    const ds = (IX.dsGV || []).slice(), cuoi = new Map(), chua = new Map();
    IX.tomTat.forEach((m) => { if (!cuoi.has(m.gv)) cuoi.set(m.gv, m); if (m.tu_gv && !m.da_xem_luc) chua.set(m.gv, (chua.get(m.gv) || 0) + 1); });
    ds.sort((a, b) => (chua.get(b.id) || 0) - (chua.get(a.id) || 0) || new Date((cuoi.get(b.id) || {}).tao_luc || 0) - new Date((cuoi.get(a.id) || {}).tao_luc || 0) || String(a.ho_ten || "").localeCompare(String(b.ho_ten || ""), "vi"));
    if (!ds.length) { bd.appendChild(el("p", "c18s-cho", "Chưa có thầy cô nào nhận tin nhắn. Em nhắn thầy qua Facebook hoặc Zalo nhé.")); return; }
    if (IX.dsNhom.length) bd.appendChild(el("p", "c18s-nhom-t", "Thầy cô"));
    const L = el("div", "c18s-ds");
    /* Đợt J: ô tìm thầy cô khi danh sách dài (không cần gõ dấu) */
    if (ds.length >= 4) {
      const bd0 = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
      const ti = el("input", "c18s-tim"); ti.type = "search"; ti.placeholder = "Tìm thầy cô theo tên, môn…"; ti.setAttribute("aria-label", "Tìm thầy cô"); ti.autocomplete = "off";
      const kq = el("p", "c18s-cho", ""); kq.hidden = true;
      ti.addEventListener("input", () => { const q = bd0(ti.value).trim(); let n = 0;
        L.querySelectorAll(".c18-th").forEach((b) => { const ok = !q || bd0(b.dataset.tim).includes(q); b.hidden = !ok; if (ok) n++; });
        kq.hidden = !!n; kq.textContent = "Không thấy thầy cô nào khớp “" + ti.value.trim() + "”."; });
      bd.append(ti, kq);
    }
    ds.forEach((g) => {
      const c = chua.get(g.id) || 0, last = cuoi.get(g.id), b = el("button", "c18-th" + (c ? " moi" : "")); b.type = "button";
      const nm = el("span", "nm"), bTen = el("b", "", g.ho_ten || "Thầy cô"); bTen.dataset.ol = g.id; nm.appendChild(bTen); // chấm xanh khi thầy cô đang online (core/online-cham.js)
      const mon = monTen(g.mon_day);
      nm.appendChild(el("small", "", last ? (last.tu_gv ? "" : "Em: ") + C.xemTruoc(last) : mon || "Giáo viên"));
      if (last && mon) nm.appendChild(el("small", "c18s-mon", mon));
      const lu = el("span", "lu"); lu.appendChild(el("span", "", last ? C.ganDay(last.tao_luc) : ""));
      const dd = el("span", "cnt-do", String(c)); dd.hidden = !c; lu.appendChild(dd);
      b.append(C.avatar(g.ho_ten || "Thầy cô", g.id), nm, lu);
      b.dataset.tim = (g.ho_ten || "") + " " + mon;
      b.addEventListener("click", () => moGV(g));
      L.appendChild(b);
    });
    bd.appendChild(L);
  }
  async function taiNhom() {
    const s = sb(), uid = IX.uid; if (!s || !uid) return;
    const N = await napNhom(); if (!N || uid !== IX.uid) return;
    const r = await N.taiDs(s); if (uid !== IX.uid) return;
    IX.dsNhom = r.ds || []; IX.demNhom = IX.dsNhom.reduce((a, g) => a + (Number(g.chua_doc) || 0), 0); demTu(IX.demRieng || 0);
  }
  function veDsNhom() {
    if (!IX.dsNhom.length) return;
    bd.appendChild(el("p", "c18s-nhom-t", "Nhóm lớp"));
    const L = el("div", "c18s-ds");
    IX.dsNhom.forEach((g) => {
      const c = Number(g.chua_doc) || 0, b = el("button", "c18-th nh-th" + (c ? " moi" : "")); b.type = "button";
      const nm = el("span", "nm"); nm.append(el("b", "", "Nhóm lớp " + g.ten), el("small", "", g.tin_cuoi ? String(g.tin_cuoi).slice(0, 80) : (Number(g.so_hs) || 0) + " bạn trong lớp · bấm để chào cả lớp"));
      const lu = el("span", "lu"); lu.appendChild(el("span", "", g.tin_luc ? C.ganDay(g.tin_luc) : ""));
      const dd = el("span", "cnt-do", String(c)); dd.hidden = !c; lu.appendChild(dd);
      b.append(window.HctpNhom.avNhom(g.ten), nm, lu); b.addEventListener("click", () => moNhom(g)); L.appendChild(b);
    });
    bd.appendChild(L);
  }
  async function moNhom(g) {
    const N = await napNhom(); if (!N) return;
    boKenh(); IX.gv = null; IX.nhom = g;
    if (!IX.nk) IX.nk = N.tao({ sb: sb, uid: () => IX.uid, laGV: false, onDoc: (id) => { const x = IX.dsNhom.find((y) => y.lop_id === id); if (x) { IX.demNhom = Math.max(0, IX.demNhom - (Number(x.chua_doc) || 0)); x.chua_doc = 0; demTu(IX.demRieng || 0); } }, onChuyen: (m) => chuyenTiep(m) });
    veNhom(); IX.nk.mo(g);
  }
  function veNhom() {
    const g = IX.nhom; hdVe.hidden = false;
    dauDe("Nhóm lớp " + g.ten, (Number(g.so_hs) || 0) + " học sinh và thầy cô", window.HctpNhom.avNhom(g.ten));
    bd.textContent = ""; bd.appendChild(IX.nk.root); IX.nk.k.cuon();
  }
  /* chuyển tiếp: tới nhóm lớp của em hoặc một thầy cô */
  async function chuyenTiep(m) {
    const N = await napNhom(); if (!N) return;
    if (!IX.dsGV) await taiGV(); if (!IX.dsNhom.length) await taiNhom();
    const noi = [];
    IX.dsNhom.forEach((g) => noi.push({ ten: "Nhóm lớp " + g.ten, phu: "Cả lớp đọc được", av: N.avNhom(g.ten),
      gui: async (row) => { const { error } = await sb().from("tin_nhom").insert(Object.assign({ lop_id: g.lop_id }, row)); if (error) throw new Error(/nhanh/i.test(error.message || "") ? error.message : /row-level|policy/i.test(error.message || "") ? "Nhóm đang chỉ cho thầy cô nhắn." : "Chưa chuyển tiếp được."); } }));
    (IX.dsGV || []).forEach((gv) => noi.push({ ten: gv.ho_ten || "Thầy cô", phu: monTen(gv.mon_day) || "Giáo viên",
      gui: async (row) => { const { error } = await sb().from("tin_nhan").insert(Object.assign({ hs: IX.uid, gv: gv.id, tu_gv: false }, row)); if (error) throw new Error(/nhanh/i.test(error.message || "") ? error.message : "Chưa chuyển tiếp được."); } }));
    N.chuyenTiep(m, noi);
  }
  function monTen(ds) { return (Array.isArray(ds) ? ds : []).map((m) => IX.mon[m] || m).filter(Boolean).join(" · "); }
  async function taiGV() {
    const s = sb(), uid = IX.uid; if (!s || !uid) return;
    IX.loi = "";
    if (!IX.monTai) { IX.monTai = true; try { const { data } = await s.from("mon_hoc").select("ma,ten"); (data || []).forEach((m) => (IX.mon[m.ma] = m.ten)); } catch (e) {} }
    const [r1, r2] = await Promise.all([
      s.rpc("ds_giao_vien_nhan").then((r) => r, (e) => ({ error: e })),
      s.from("tin_nhan").select("id, gv, tu_gv, noi_dung, anh, da_xem_luc, tao_luc").eq("hs", uid).order("tao_luc", { ascending: false }).limit(300).then((r) => r, (e) => ({ error: e })),
    ]);
    if (uid !== IX.uid) return;
    if ((r1 && r1.error && C.chuaCai(r1.error)) || (r2 && r2.error && C.chuaCai(r2.error))) { IX.chua = true; return; }
    if (r1 && r1.error) { IX.loi = "Chưa tải được danh sách thầy cô. Em thử lại sau nhé."; return; }
    IX.chua = false; IX.dsGV = Array.isArray(r1.data) ? r1.data : []; IX.tomTat = Array.isArray(r2 && r2.data) ? r2.data : [];
    demTu(IX.tomTat.filter((m) => m.tu_gv && !m.da_xem_luc).length);
  }
  async function moGV(g) {
    IX.gv = g; IX.tin = []; IX.k.loi(""); veHoiThoai();
    const s = sb(), uid = IX.uid, gid = g.id;
    const { data, error } = await s.from("tin_nhan").select("*").eq("hs", uid).eq("gv", gid).order("tao_luc", { ascending: false }).limit(200);
    if (!IX.gv || IX.gv.id !== gid) return;
    if (error) { if (C.chuaCai(error)) { IX.chua = true; IX.gv = null; return ve(); } IX.k.loi("Chưa tải được tin nhắn. Em thử lại nhé."); }
    IX.tin = (Array.isArray(data) ? data : []).slice().reverse(); IX.k.ve(IX.tin, true); daXem();
    boKenh();
    IX.go = C.kenhGo(s, "chat:" + uid + ":" + gid, false, (x) => { if (IX.gv && IX.gv.id === gid) IX.k.dangGo(x); });
    try {
      IX.kenh = s.channel("tn-hs-" + uid).on("postgres_changes", { event: "*", schema: "public", table: "tin_nhan", filter: "hs=eq." + uid }, (ev) => {
        if (ev.eventType === "DELETE") { const id = ev.old && ev.old.id; IX.tin = IX.tin.filter((x) => x.id !== id); IX.k.ve(IX.tin); } else nhan(ev.new);
      }).subscribe(() => {});
    } catch (e) { IX.kenh = null; }
  }
  function veHoiThoai() {
    const g = IX.gv; hdVe.hidden = false;
    dauDe(g.ho_ten || "Thầy cô", monTen(g.mon_day) || "Giáo viên", C.avatar(g.ho_ten || "Thầy cô", g.id));
    bd.textContent = ""; bd.appendChild(IX.k.root); IX.k.ve(IX.tin, true); IX.k.focus();
  }
  function nhan(m) {
    if (!m || m.hs !== IX.uid) return;
    if (!IX.gv || m.gv !== IX.gv.id) { if (m.tu_gv && !m.da_xem_luc) demChuaXem(); return; }
    const i = IX.tin.findIndex((x) => x.id === m.id), moi = i < 0;
    if (moi) IX.tin.push(m); else IX.tin[i] = Object.assign({}, IX.tin[i], m);
    IX.tin.sort((a, b) => new Date(a.tao_luc) - new Date(b.tao_luc) || a.id - b.id);
    if (moi && m.tu_gv) IX.k.dangGo(false);
    IX.k.ve(IX.tin); if (moi && m.tu_gv) daXem();
  }
  function daXem() {
    if (!IX.gv || !IX.mo || document.hidden) return;
    const chua = IX.tin.filter((m) => m.tu_gv && !m.da_xem_luc); if (!chua.length) return;
    const now = new Date().toISOString(); chua.forEach((m) => (m.da_xem_luc = now));
    const gid = IX.gv.id; IX.tomTat.forEach((m) => { if (m.gv === gid && m.tu_gv && !m.da_xem_luc) m.da_xem_luc = now; });
    sb().rpc("da_xem_tin", { p_hs: IX.uid, p_gv: gid }).then(() => demChuaXem(), () => {});
    demTu(Math.max(0, (IX.demRieng || 0) - chua.length));
  }
  async function chen(row) {
    if (!IX.gv || !IX.uid) throw new Error("Em chọn thầy cô trước nhé.");
    const { data, error } = await sb().from("tin_nhan").insert(Object.assign({ hs: IX.uid, gv: IX.gv.id, tu_gv: false }, row)).select().single();
    if (error) throw new Error(/nhanh|quá nhiều|chờ/i.test(error.message || "") ? error.message : C.chuaCai(error) ? C.CHUA_CAI + "." : "Chưa gửi được. Em thử lại nhé.");
    nhan(data); return data;
  }

  /* ---- số tin chưa xem (trên nút Hỗ trợ và mục menu) ---- */
  function demTu(n) {
    IX.demRieng = n || 0; IX.dem = IX.demRieng + (IX.demNhom || 0); const t = IX.dem > 99 ? "99+" : String(IX.dem);
    document.querySelectorAll("#hsNhanTin .c18-dem, #hsBtn .c18-fabdem").forEach((d) => { d.textContent = t; d.hidden = !IX.dem; });
    const fab = document.getElementById("hsBtn"); if (fab) fab.setAttribute("aria-label", IX.dem ? "Hỗ trợ: " + IX.dem + " tin nhắn mới của thầy cô" : "Hỗ trợ");
  }
  async function demChuaXem() {
    const s = sb(), uid = IX.uid; if (!s || !uid || IX.chua) return demTu(0);
    try {
      const { count, error } = await s.from("tin_nhan").select("id", { count: "exact", head: true }).eq("hs", uid).eq("tu_gv", true).is("da_xem_luc", null);
      if (uid !== IX.uid) return;
      if (error) { if (C.chuaCai(error)) IX.chua = true; return demTu(0); }
      demTu(count || 0); taiNhom().catch(() => {});
    } catch (e) {}
  }
  function capNhatNguoi(n) {
    const uid = n && n.id && n.vai_tro !== "giao_vien" ? n.id : null;
    if (uid !== IX.uid) { boKenh(); IX.uid = uid; IX.gv = null; IX.nhom = null; IX.dsNhom = []; IX.demNhom = 0; IX.dsGV = null; IX.tomTat = []; IX.tin = []; IX.chua = false; IX.k.uid = uid; demTu(0); if (uid) demChuaXem(); }
    clearInterval(IX.hen); if (uid) IX.hen = setInterval(() => { if (!document.hidden) demChuaXem(); }, 180000);
    ve();
  }
  addEventListener("hctp:nguoi", (e) => { if (sheet) capNhatNguoi(e.detail); });
  document.addEventListener("visibilitychange", () => { if (document.hidden || !IX.uid) return; if (IX.gv && IX.mo) daXem(); else if (!IX.nhom) demChuaXem(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", dung); else dung();
})();
/* Đăng ký với lõi (core/hctp.js) kèm mục hỏi đáp của module này (đợt C 21/12/2026, chuyển từ idx_faq18.js).
   Sửa chức năng module này thì sửa luôn mục hỏi đáp ở đây; Trung tâm trợ giúp và Trợ lý tự học lại.
   Lõi chưa sẵn (tệp nạp trước lõi) thì chờ sự kiện "hctp:da-nap" của nap.js rồi đăng ký. */
(function () {
  var M = { id: "chat", ten: "Nhắn tin", faq: [
    { h: "Em nhắn tin cho giáo viên như thế nào?",
      tu: "nhan tin chat hoi giao vien hoi thay co tin nhan chon giao vien emoji bieu tuong cam xuc tha cam xuc gui anh dang soan tin da xem",
      a: ["Đăng nhập rồi bấm 💬 để mở khung nhắn tin, chọn giáo viên em muốn hỏi.",
          "Gõ tin và bấm Gửi. Bấm 😀 để chèn biểu tượng cảm xúc, bấm 📷 để gửi ảnh (ảnh tự nén nhỏ). Giữ hoặc rê chuột lên một tin để thả cảm xúc 👍 ❤️ 😂 😮 😢.",
          "Khi thầy cô đang gõ, em thấy “đang soạn tin…”. Tin em gửi đã được đọc sẽ có chữ “Đã xem”. Chỉ em và thầy cô đó đọc được tin nhắn.",
          "Em nhắn lịch sự, đúng việc học. Đang thi thì dùng nút “Hỏi giáo viên” trong trang thi."] },
    { h: "Nhóm lớp nhắn tin chung cả lớp thế nào?", /* đợt W */
      tu: "nhom lop nhom chat ca lop nhan tin nhom zalo chat nhom ban cung lop tin nhan chung nhan dan sticker chuyen tiep an tin xoa o phia em",
      a: ["Bấm 💬 → Nhắn tin. Ở đầu danh sách có “Nhóm lớp …” của em: cả lớp và thầy cô cùng đọc, cùng nhắn.",
          "Trong nhóm vẫn gửi ảnh 📷, tệp 📎, tin thoại 🎤, trả lời, thả cảm xúc như nhắn riêng. Tên người gửi hiện trên tin.",
          "Bấm 😊 rồi chọn một nhãn dán ở hàng trên để gửi ngay, hình hiện to. Rê chuột (điện thoại nhấn giữ) lên tin để ↪ Chuyển tiếp sang nhóm hoặc thầy cô khác, hoặc 🙈 Ẩn ở phía em (chỉ ẩn trên máy em).",
          "Khi thầy cô bật “Chỉ thầy cô được nhắn”, em vẫn đọc và thả cảm xúc nhưng không gửi được tin. Nhắn lịch sự, đúng việc học."] },
    { h: "Gửi tệp PDF, Word, tin nhắn thoại, trả lời, thu hồi, ghim tin thế nào?", /* C18Z-FAQ */
      tu: "gui tep pdf word excel powerpoint tai lieu dinh kem keo tha ghi am tin nhan thoai micro tra loi trich dan thu hoi xoa tin ghim tin tim tin nhan sao chep zalo",
      a: ["Bấm 📎 để gửi tệp PDF, Word, Excel, PowerPoint, TXT hoặc ZIP (tối đa 10 MB), hoặc kéo thả tệp vào khung chat. Bấm vào thẻ tệp để tải về.",
          "Bấm 🎤 để ghi âm tin nhắn thoại (tối đa 2 phút), bấm ■ để gửi hoặc Hủy. Máy phải cho phép trang dùng micrô.",
          "Rê chuột (điện thoại thì nhấn giữ) lên một tin để: ↩ Trả lời, 📋 Chép, 📌 Ghim lên đầu khung, ↶ Thu hồi tin của mình trong 24 giờ (cả hai bên thấy “Tin nhắn đã được thu hồi”, tệp đính kèm bị xóa).",
          "Bấm 🔍 ở đầu khung để tìm tin cũ, gõ không dấu cũng được. Tệp chỉ người gửi, người nhận và quản trị mở được. Thầy cô dùng các nút này y như vậy trong mục Tin nhắn ở trang quản trị."] }
  ] };
  function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
  function duPhong() {
    try { if (dk()) return; var H = (window.HCTP = window.HCTP || {}); H._faqTam = H._faqTam || {}; if (H._faqTam[M.id]) return; H._faqTam[M.id] = 1;
      H.faqDs = H.faqDs || []; M.faq.forEach(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.module = M.id; H.faqDs.push(y); });
      dispatchEvent(new CustomEvent("hctp:faq", { detail: { id: M.id } })); } catch (e) {}
  }
  try { if (!dk()) addEventListener("hctp:da-nap", duPhong, { once: true }); } catch (e) {}
})();
