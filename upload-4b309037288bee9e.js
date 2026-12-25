/* ---------- Nhóm chat theo lớp kiểu Zalo (đợt W 25/12/2026, thầy Phong: "tin nhắn kiểu Zalo") ----------
   Dùng chung cho trang chủ (học sinh, idx_chat.js) và trang quản trị (thầy cô, mod/chat/qt.js). Cần chat18_core.js (window.Chat18).
   Dữ liệu: bảng tin_nhom (mig39). Học sinh chỉ thấy nhóm lớp của mình; thầy cô thấy mọi lớp, ghim tin, gỡ tin, bật "Chỉ thầy cô được nhắn".
   An toàn: chữ chỉ gán bằng textContent (lõi Chat18); quyền kiểm ở máy chủ (RLS + hàm), máy chỉ ẩn nút. */
(function () {
  "use strict";
  if (window.HctpNhom) return;
  const C = window.Chat18; if (!C) return;
  const el = C.el;

  async function taiDs(sb) {
    try {
      const { data, error } = await sb.rpc("nhom_cua_toi");
      if (error) return { chua: C.chuaCai(error), loi: error, ds: [] };
      return { ds: Array.isArray(data) ? data : [] };
    } catch (e) { return { loi: e, ds: [] }; }
  }

  /* hộp chọn nơi chuyển tiếp: noi = [{ ten, phu, av, gui(row) }] */
  function chuyenTiep(m, noi) {
    const back = el("div", "nh-chuyen-nen"); back.setAttribute("role", "dialog"); back.setAttribute("aria-modal", "true"); back.setAttribute("aria-label", "Chuyển tiếp tin nhắn");
    const hop = el("div", "nh-chuyen"); const hd = el("div", "nh-chuyen-hd"); hd.append(el("b", "", "↪ Chuyển tiếp tới…"));
    const x = el("button", "nh-chuyen-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Đóng"); hd.appendChild(x);
    const xt = el("p", "nh-chuyen-xt", C.xemTruoc(m).slice(0, 160));
    const tim = el("input", "nh-chuyen-tim"); tim.type = "search"; tim.placeholder = "Tìm nhóm hoặc người…"; tim.setAttribute("aria-label", "Tìm nơi chuyển tiếp");
    const L = el("div", "nh-chuyen-ds"), bao = el("p", "nh-chuyen-bao"); bao.setAttribute("role", "status");
    const bo = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
    const dong = () => { back.remove(); document.removeEventListener("keydown", phim, true); };
    const phim = (e) => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); dong(); } };
    function ve() {
      L.textContent = ""; const q = bo(tim.value.trim());
      const ds = noi.filter((n) => !q || bo(n.ten + " " + (n.phu || "")).includes(q));
      if (!ds.length) { L.appendChild(el("p", "nh-chuyen-bao", noi.length ? "Không thấy nơi nào khớp." : "Chưa có cuộc trò chuyện nào để chuyển tiếp.")); return; }
      ds.slice(0, 200).forEach((n) => {
        const b = el("button", "c18-th"); b.type = "button"; const nm = el("span", "nm"); nm.append(el("b", "", n.ten), el("small", "", n.phu || ""));
        b.append(n.av || C.avatar(n.ten, n.ten), nm);
        b.addEventListener("click", async () => {
          b.disabled = true; bao.textContent = "Đang chuyển tiếp…";
          const row = { noi_dung: m.anh && (!m.noi_dung || m.noi_dung === C.ANH_TXT) ? C.ANH_TXT : "↪ " + String(m.noi_dung || "").slice(0, 990) };
          if (m.anh && C.anhHopLe(m.anh)) row.anh = m.anh;
          try { await n.gui(row); bao.textContent = "Đã chuyển tiếp tới " + n.ten + "."; setTimeout(dong, 700); }
          catch (e) { b.disabled = false; bao.textContent = (e && e.message) || "Chưa chuyển tiếp được."; }
        });
        L.appendChild(b);
      });
    }
    tim.addEventListener("input", ve); x.addEventListener("click", dong); back.addEventListener("click", (e) => { if (e.target === back) dong(); });
    document.addEventListener("keydown", phim, true);
    hop.append(hd, xt, tim, L, bao); back.appendChild(hop); document.body.appendChild(back); ve();
    setTimeout(() => { try { tim.focus(); } catch (e) {} }, 40);
  }

  /* o: { sb(), uid(), laGV, onDoc(), onChuyen(m) } → { root, mo(nhom), dong(), nhom, datChiGV(b), nhan } */
  function tao(o) {
    const S = { nhom: null, tin: [], ten: new Map(), kenh: null, phien: 0 };
    const sb = () => o.sb();
    const ghiChu = el("div", "nh-ghi"); ghiChu.hidden = true; ghiChu.setAttribute("role", "status");
    const k = C.tao({
      uid: null, goTen: "Bạn", tenTren: true,
      rong: o.laGV ? "Nhóm chưa có tin nào. Thầy cô gửi lời chào cả lớp nhé 👋" : "Nhóm lớp chưa có tin nào. Em gửi lời chào cả lớp nhé 👋",
      placeholder: "Nhắn cho cả lớp, Enter để gửi",
      toi: (m) => m.nguoi_gui === o.uid(), nguoiGui: (m) => m.nguoi_gui,
      tenBen: (m) => tenCua(m.nguoi_gui), idBen: (m) => m.nguoi_gui,
      onGui: (t) => chen({ noi_dung: t }), chen: (row) => chen(row), sb: sb,
      cuoc: () => (S.nhom ? { nhom: S.nhom.lop_id } : null), tienTep: () => (S.nhom ? "nhom/" + S.nhom.lop_id : null),
      rpc: { ghim: "nhom_ghim", sua: "nhom_sua", thu_hoi: "nhom_thu_hoi" },
      ghimDuoc: () => !!o.laGV,
      thuHoiDuoc: (m) => !!o.laGV || (m.nguoi_gui === o.uid() && Date.now() - new Date(m.tao_luc) < 864e5),
      khoaAn: () => (S.nhom ? (o.uid() || "") + ":nhom:" + S.nhom.lop_id : ""),
      onChuyen: o.onChuyen ? (m) => o.onChuyen(m) : null,
      onAnh: async (f) => { const url = await C.taiAnh(sb(), o.uid(), f);
        try { await chen({ noi_dung: C.ANH_TXT, anh: url }); } catch (e) { try { await sb().storage.from("tin-nhan").remove([url.slice(C.URL_ANH.length)]); } catch (x) {} throw e; } },
      onCam: async (m, e) => { const { error } = await sb().rpc("nhom_cam_xuc", { p_id: m.id, p_emoji: e }); if (error) throw error; },
    });
    k.root.classList.add("nh-khung"); k.root.insertBefore(ghiChu, k.form);
    function tenCua(id) {
      if (id === o.uid()) return "Bạn";
      const t = S.ten.get(id); if (!t) return "Thành viên";
      return (t.vai_tro === "giao_vien" ? "Thầy cô " : "") + (t.ho_ten || "Thành viên");
    }
    async function taiTen() {
      if (!S.nhom) return; const id = S.nhom.lop_id;
      try { const { data } = await sb().rpc("nhom_ten", { p_lop: id }); if (S.nhom && S.nhom.lop_id === id) (data || []).forEach((p) => S.ten.set(p.id, p)); } catch (e) {}
    }
    function veGhi() {
      const khoa = !!(S.nhom && S.nhom.chi_gv);
      ghiChu.hidden = !khoa; ghiChu.textContent = khoa ? (o.laGV ? "🔒 Nhóm đang bật “Chỉ thầy cô được nhắn”: học sinh chỉ đọc và thả cảm xúc." : "🔒 Thầy cô đang để nhóm chỉ thầy cô được nhắn. Em vẫn đọc và thả cảm xúc được.") : "";
      k.form.hidden = khoa && !o.laGV;
    }
    async function chen(row) {
      if (!S.nhom) throw new Error("Chưa chọn nhóm.");
      const { data, error } = await sb().from("tin_nhom").insert(Object.assign({ lop_id: S.nhom.lop_id }, row)).select().single();
      if (error) throw new Error(/nhanh|trống|không hợp lệ/i.test(error.message || "") ? error.message : C.chuaCai(error) ? C.CHUA_CAI + "." : /row-level|policy/i.test(error.message || "") ? "Nhóm đang chỉ cho thầy cô nhắn." : "Chưa gửi được. Thử lại nhé.");
      nhan(data); return data;
    }
    function nhan(m) {
      if (!m || !S.nhom || m.lop_id !== S.nhom.lop_id) return;
      const i = S.tin.findIndex((x) => x.id === m.id), moi = i < 0;
      if (moi) S.tin.push(m); else S.tin[i] = Object.assign({}, S.tin[i], m);
      S.tin.sort((a, b) => new Date(a.tao_luc) - new Date(b.tao_luc) || a.id - b.id);
      const ve = () => k.ve(S.tin);
      if (moi && !S.ten.has(m.nguoi_gui) && m.nguoi_gui !== o.uid()) taiTen().then(ve); else ve();
      if (moi && m.nguoi_gui !== o.uid()) daDoc();
    }
    function daDoc() {
      if (!S.nhom || document.hidden || !k.root.isConnected) return; const id = S.nhom.lop_id;
      sb().rpc("nhom_da_doc", { p_lop: id }).then(() => { if (o.onDoc) o.onDoc(id); }, () => {});
    }
    function boKenh() { if (S.kenh) { try { sb().removeChannel(S.kenh); } catch (e) {} S.kenh = null; } }
    async function mo(nhom) {
      boKenh(); S.nhom = nhom; S.tin = []; k.uid = o.uid(); k.loi(""); k.ve([], true); veGhi();
      const ph = ++S.phien, id = nhom.lop_id;
      const [a] = await Promise.all([
        sb().from("tin_nhom").select("*").eq("lop_id", id).order("tao_luc", { ascending: false }).limit(300),
        taiTen(),
      ]);
      if (ph !== S.phien) return;
      if (a.error) { k.loi(C.chuaCai(a.error) ? C.CHUA_CAI + "." : "Chưa tải được tin nhóm. Thử lại nhé."); return; }
      S.tin = (a.data || []).slice().reverse(); k.ve(S.tin, true); daDoc(); k.focus();
      try {
        S.kenh = sb().channel("nhom-" + id + "-" + (o.uid() || "")).on("postgres_changes", { event: "*", schema: "public", table: "tin_nhom", filter: "lop_id=eq." + id }, (ev) => {
          if (ev.eventType === "DELETE") { const x = ev.old && ev.old.id; S.tin = S.tin.filter((y) => y.id !== x); k.ve(S.tin); } else nhan(ev.new);
        }).subscribe(() => {});
      } catch (e) { S.kenh = null; }
    }
    function dong() { boKenh(); S.phien++; S.nhom = null; S.tin = []; }
    async function datChiGV(b) {
      if (!S.nhom || !o.laGV) return; const cu = S.nhom.chi_gv; S.nhom.chi_gv = !!b; veGhi();
      const { error } = await sb().rpc("nhom_cai_dat", { p_lop: S.nhom.lop_id, p_chi_gv: !!b });
      if (error) { S.nhom.chi_gv = cu; veGhi(); throw error; }
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && S.nhom) daDoc(); });
    return { root: k.root, k, mo, dong, datChiGV, nhan, get nhom() { return S.nhom; }, get tin() { return S.tin; } };
  }

  (function css() {
    if (document.getElementById("nhCss")) return; const st = document.createElement("style"); st.id = "nhCss";
    st.textContent = ".nh-ghi{margin:4px 8px;padding:7px 10px;border-radius:10px;background:rgba(240,160,40,.14);font-size:.84rem;line-height:1.35}" +
      ".nh-chuyen-nen{position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,15,.45);display:flex;align-items:center;justify-content:center;padding:14px}" +
      ".nh-chuyen{background:var(--card,#fff);color:inherit;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.3);width:min(420px,100%);max-height:min(80vh,620px);display:flex;flex-direction:column;padding:12px;gap:8px}" +
      ".nh-chuyen-hd{display:flex;align-items:center;justify-content:space-between;font-size:1.02rem}" +
      ".nh-chuyen-x{border:0;background:transparent;font-size:1.5rem;line-height:1;cursor:pointer;padding:2px 8px;color:inherit}" +
      ".nh-chuyen-xt{margin:0;padding:8px 10px;border-left:3px solid var(--brand,#0f5a3c);background:rgba(0,0,0,.04);border-radius:8px;font-size:.86rem;overflow-wrap:anywhere}" +
      ".nh-chuyen-tim{border:1.5px solid var(--line,#cfd6d2);border-radius:10px;padding:8px 10px;font:inherit;background:transparent;color:inherit}" +
      ".nh-chuyen-ds{overflow:auto;display:flex;flex-direction:column;gap:2px;min-height:80px}.nh-chuyen-bao{margin:0;font-size:.85rem;opacity:.8}" +
      ".c18-th.nh-th .c18-av{border-radius:12px}.nh-nhan{display:inline-block;font-size:.68rem;font-weight:700;padding:1px 6px;border-radius:999px;background:rgba(15,90,60,.12);margin-left:6px;vertical-align:middle}";
    document.head.appendChild(st);
  })();

  function avNhom(ten) { const a = C.avatar(ten, "nhom:" + ten, "👥"); a.classList.add("nh-av"); return a; }
  window.HctpNhom = { taiDs, tao, chuyenTiep, avNhom };
})();
