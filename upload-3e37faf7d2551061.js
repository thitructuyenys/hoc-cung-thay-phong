/* Tin nhắn của giáo viên.
   Module quản trị "chat-qt" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_chat.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  gcChuaDoc: { get: () => gcChuaDoc, configurable: true, enumerable: true },
  gcMoKhung: { get: () => gcMoKhung, configurable: true, enumerable: true },
  gvChatMo: { get: () => gvChatMo, configurable: true, enumerable: true },
  gvChatTat: { get: () => gvChatTat, configurable: true, enumerable: true },
});
/* ---------- Tin nhắn học sinh hỏi trong lúc thi (Giám sát) — 18/12: dùng khung Chat18 (cảm xúc, thả cảm xúc, đang soạn tin, Đã xem, gửi ảnh) ---------- */
const C18 = window.Chat18;
const GC = { de: null, tin: [], ten: new Map(), kenh: null, hs: null, dang: false, go: null, k: null };
(function dungGvChat() {
  const p = QT.el("section"); p.id = "gvChat"; p.hidden = true; p.setAttribute("aria-label", "Tin nhắn học sinh");
  p.innerHTML = '<div class="gc-h"><button type="button" class="btn alt sm" id="gcBack" hidden>‹ Danh sách</button><span class="sp" id="gcTitle">💬 Tin nhắn học sinh</span><button type="button" class="gc-x" aria-label="Đóng">×</button></div>' +
    '<div id="gcList"></div><div id="gcConv" hidden></div>' +
    '<div class="gc-f" id="gcFoot"><span class="mini">Chỉ học sinh đó và thầy cô xem được.</span><button type="button" class="btn danger sm" id="gcXoa">Xóa tin nhắn của đề</button></div>';
  document.body.appendChild(p);
  GC.k = C18.tao({
    idList: "gcMsgs", idForm: "gcForm", uid: null, goTen: "Học sinh",
    rong: "Chưa có tin nhắn. Thầy cô có thể nhắn trước cho học sinh đang làm bài.", placeholder: "Trả lời học sinh, Enter để gửi",
    toi: (m) => !!m.tu_gv, tenBen: (m) => GC.ten.get(m.hoc_sinh)?.ho_ten || "Học sinh", idBen: (m) => m.hoc_sinh,
    daXem: (m) => !!(m.da_xem_luc || m.da_doc),
    onGui: (t) => gcChen({ noi_dung: t }),
    onAnh: async (f) => { const url = await C18.taiAnh(QT.sb, QT.user?.id, f);
      try { await gcChen({ noi_dung: C18.ANH_TXT, anh: url }); } catch (e) { try { await QT.sb.storage.from("tin-nhan").remove([url.slice(C18.URL_ANH.length)]); } catch (x) {} throw e; } },
    onCam: async (m, e) => { const { error } = await QT.sb.rpc("tha_cam_xuc", { p_bang: "tin_nhan_thi", p_id: m.id, p_emoji: e }); if (error) throw error; },
    onGo: (dung) => { if (GC.go) GC.go.bao(dung); },
  });
  QT.$("#gcConv").appendChild(GC.k.root);
  p.querySelector(".gc-x").addEventListener("click", () => { p.hidden = true; gcChonHs(null); });
  QT.$("#gcBack").addEventListener("click", () => { gcChonHs(null); gcVe(); });
  QT.$("#gcXoa").addEventListener("click", gcXoaHet);
  const nut = QT.btn("💬 Tin nhắn", "btn alt sm", () => gcMoKhung(null), "Tin nhắn học sinh hỏi trong lúc thi");
  nut.id = "lChatBtn"; const d = QT.el("span", "cnt-do", "0"); d.hidden = true; nut.appendChild(d);
  QT.$("#lConn").before(nut);
})();
// nhãn "✓ Đã xem / Chưa xem" ở danh sách trò chuyện
function gcXemNhan(e) { e.style.cssText = "display:block;font-size:.72rem;font-weight:600;color:" + (e.classList.contains("da") ? "var(--good,#15803d)" : "var(--muted,#6b7280)"); return e; }
function gcChuaDoc(hs) { return GC.tin.filter((m) => !m.tu_gv && !m.da_doc && (!hs || m.hoc_sinh === hs)).length; }
function gcTen(hs) { const t = GC.ten.get(hs); return t ? (t.ho_ten || "(chưa có tên)") + (t.lop ? " · " + t.lop : "") : "Học sinh"; }
function gcGio(t) { return C18.gio(t); }
/* chọn học sinh đang trò chuyện: mở/đóng kênh "đang soạn tin" thi:<de>:<hs> */
function gcChonHs(hs) {
  if (GC.hs === hs && (GC.go || !hs)) return;
  if (GC.go) { GC.go.bao(true); GC.go.dong(); GC.go = null; }
  GC.hs = hs; GC.k.dangGo(false); GC.k.loi("");
  if (hs && GC.de) GC.go = C18.kenhGo(QT.sb, "thi:" + GC.de + ":" + hs, true, (x) => { if (GC.hs === hs) GC.k.dangGo(x); });
}
function gcVe() {
  const n = gcChuaDoc(), d = QT.$("#lChatBtn .cnt-do"); d.textContent = n; d.hidden = !n; QT.$("#lChatBtn").classList.toggle("chat-moi", !!n);
  if (QT.$("#gvChat").hidden) return;
  const list = QT.$("#gcList"), conv = QT.$("#gcConv");
  QT.$("#gcBack").hidden = !GC.hs; list.hidden = !!GC.hs; conv.hidden = !GC.hs; QT.$("#gcFoot").hidden = !!GC.hs;
  if (!GC.hs) {
    QT.$("#gcTitle").textContent = "💬 Tin nhắn học sinh"; list.textContent = "";
    const nhom = new Map(); GC.tin.forEach((m) => nhom.set(m.hoc_sinh, m));
    const ds = [...nhom.entries()].sort((a, b) => gcChuaDoc(b[0]) - gcChuaDoc(a[0]) || new Date(b[1].tao_luc) - new Date(a[1].tao_luc));
    if (!ds.length) list.appendChild(QT.el("p", "rong", "Chưa có học sinh nào nhắn trong đề này."));
    ds.forEach(([hs, last]) => {
      const c = gcChuaDoc(hs), b = QT.el("button", "th c18-th" + (c ? " moi" : "")); b.type = "button";
      const t = GC.ten.get(hs), nm = QT.el("span", "nm"), bTen = QT.el("b", "", gcTen(hs)); bTen.dataset.ol = hs; nm.append(bTen, QT.el("small", "", (last.tu_gv ? "Thầy cô: " : "") + C18.xemTruoc(last)));
      if (last.tu_gv) nm.appendChild(gcXemNhan(QT.el("small", "c18-th-xem" + (last.da_doc || last.da_xem_luc ? " da" : ""), last.da_doc || last.da_xem_luc ? "✓ Đã xem" : "Chưa xem")));
      const lu = QT.el("span", "lu"); lu.appendChild(QT.el("span", "mini", gcGio(last.tao_luc)));
      const dd = QT.el("span", "cnt-do", String(c)); dd.hidden = !c; lu.appendChild(dd);
      b.append(C18.avatar(t?.ho_ten || "Học sinh", hs), nm, lu); b.addEventListener("click", () => gcMoKhung(hs)); list.appendChild(b);
    });
    QT.$("#gcXoa").disabled = !GC.tin.length;
    return;
  }
  QT.$("#gcTitle").textContent = gcTen(GC.hs);
  GC.k.ve(GC.tin.filter((m) => m.hoc_sinh === GC.hs));
}
function gcDocHet(hs) {
  if (!GC.de || !gcChuaDoc(hs)) return;
  GC.tin.forEach((m) => { if (m.hoc_sinh === hs && !m.tu_gv) m.da_doc = true; });
  QT.sb.rpc("doc_tin_thi", { p_de: GC.de, p_hs: hs }).then(() => {}, () => {}); QT.renderLive();
}
async function gcLayTen(ids) {
  const can = [...new Set(ids)].filter((id) => !GC.ten.has(id)); if (!can.length) return;
  QT.lRows.forEach((r) => { if (!GC.ten.has(r.hoc_sinh) && r.profiles) GC.ten.set(r.hoc_sinh, r.profiles); });
  const con = can.filter((id) => !GC.ten.has(id)); if (!con.length) return;
  const { data } = await QT.sb.from("profiles").select("id, ho_ten, lop").in("id", con);
  (data || []).forEach((p) => GC.ten.set(p.id, p));
}
async function gcMoKhung(hs) {
  if (hs) await gcLayTen([hs]);
  gcChonHs(hs); QT.$("#gvChat").hidden = false; gcVe();
  if (hs) { GC.k.cuon(); gcDocHet(hs); gcVe(); GC.k.focus(); }
}
function gcNhan(m) {
  if (!m || String(m.de_id) !== String(GC.de)) return;
  const i = GC.tin.findIndex((x) => x.id === m.id), moi = i < 0;
  if (moi) GC.tin.push(m); else GC.tin[i] = Object.assign({}, GC.tin[i], m);
  GC.tin.sort((a, b) => new Date(a.tao_luc) - new Date(b.tao_luc) || a.id - b.id);
  if (moi && !m.tu_gv && GC.hs === m.hoc_sinh) GC.k.dangGo(false);
  gcLayTen([m.hoc_sinh]).then(() => {
    if (moi && !m.tu_gv) { if (!QT.$("#gvChat").hidden && GC.hs === m.hoc_sinh) gcDocHet(m.hoc_sinh); else QT.toast("💬 " + gcTen(m.hoc_sinh) + " vừa nhắn: " + C18.xemTruoc(m).slice(0, 80)); }
    gcVe(); QT.renderLive();
  });
}
async function gcChen(row) {
  if (!GC.hs || !GC.de) throw new Error("Chưa chọn học sinh.");
  const { data, error } = await QT.sb.from("tin_nhan_thi").insert(Object.assign({ de_id: GC.de, hoc_sinh: GC.hs, tu_gv: true }, row)).select().single();
  if (error) throw new Error(C18.chuaCai(error) ? C18.CHUA_CAI + "." : "Chưa gửi được tin nhắn. " + QT.viErr(error));
  gcNhan(data); return data;
}
async function gcGui() { const ta = QT.$("#gcForm textarea"); if (ta && ta.value.trim()) QT.$("#gcForm").requestSubmit ? QT.$("#gcForm").requestSubmit() : QT.$("#gcForm").dispatchEvent(new Event("submit", { cancelable: true })); }
async function gcXoaHet() {
  if (!GC.de || !GC.tin.length) return;
  if (!(await QT.dialog("Xóa tin nhắn của đề?", "Xóa toàn bộ " + GC.tin.length + " tin nhắn giữa học sinh và thầy cô trong đề này. Không khôi phục được.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa hết", v: 1, cls: "danger" }]))) return;
  const { error } = await QT.sb.from("tin_nhan_thi").delete().eq("de_id", GC.de);
  if (error) return QT.toast("Chưa xóa được. " + QT.viErr(error));
  GC.tin = []; gcChonHs(null); gcVe(); QT.renderLive(); QT.toast("Đã xóa tin nhắn của đề");
}
async function gvChatMo(de) {
  gvChatTat(); if (!de) return; GC.de = de; GC.k.uid = QT.user?.id || null;
  const { data } = await QT.sb.from("tin_nhan_thi").select("*").eq("de_id", de).order("tao_luc").limit(2000);
  if (GC.de !== de) return;
  GC.tin = Array.isArray(data) ? data : []; await gcLayTen(GC.tin.map((m) => m.hoc_sinh)); gcVe(); QT.renderLive();
  GC.kenh = QT.sb.channel("tin-thi-" + de).on("postgres_changes", { event: "*", schema: "public", table: "tin_nhan_thi", filter: "de_id=eq." + de }, (ev) => {
    if (ev.eventType === "DELETE") { GC.tin = GC.tin.filter((x) => x.id !== ev.old?.id); gcVe(); QT.renderLive(); } else gcNhan(ev.new);
  }).subscribe();
}
function gvChatTat() {
  if (GC.kenh) { QT.sb.removeChannel(GC.kenh); GC.kenh = null; }
  gcChonHs(null); GC.de = null; GC.tin = [];
  const p = QT.$("#gvChat"); if (p) p.hidden = true; const d = QT.$("#lChatBtn .cnt-do"); if (d) d.hidden = true; QT.$("#lChatBtn")?.classList.remove("chat-moi");
}

/* ---------- Tab "Tin nhắn": học sinh nhắn giáo viên ngoài giờ thi (bảng tin_nhan) ---------- */
const TN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>';
/* đợt W 25/12 (thầy Phong: tin nhắn kiểu Zalo): nhóm lớp (mod/chat/nhom.js), chuyển tiếp, nhãn dán, ẩn tin phía mình */
let tnNapNhomHua = null;
function tnNapNhom() {
  if (window.HctpNhom) return Promise.resolve(window.HctpNhom);
  if (!tnNapNhomHua) tnNapNhomHua = new Promise((res) => { const sc = document.createElement("script"); sc.src = "mod/chat/nhom.js?v=20261225w"; sc.async = true;
    sc.onload = () => res(window.HctpNhom || null); sc.onerror = () => { tnNapNhomHua = null; res(null); }; document.head.appendChild(sc); });
  return tnNapNhomHua;
}
const TN = { dsNhom: [], nhom: null, nk: null, uid: null, tin: [], ten: new Map(), dsHs: null, lopMoi: "", hs: null, kenh: null, go: null, k: null, chua: false, loi: "", daTai: false, dang: null, timMoi: false, henTim: null, dung: false };
const tnSec = QT.dangKyTab({ v: "tin", id: "vTin", title: "Tin nhắn", svg: TN_SVG, nhom: "hay", mau: "kl", sau: "live",
  mo: "Trò chuyện với học sinh: trả lời, thả cảm xúc, gửi ảnh", mo_tab: (id) => tnMoTab(id) });
(function tnCssMoi() { if (document.getElementById("tnCssMoi")) return; const st = document.createElement("style"); st.id = "tnCssMoi";
  st.textContent = ".tn-nhom-t{display:block;width:100%;text-align:left;border:0;background:transparent;color:inherit;font:inherit;font-size:.76rem;font-weight:800;letter-spacing:.03em;text-transform:uppercase;opacity:.7;padding:8px 6px 4px;cursor:pointer}.tn-nhom-t2{cursor:default}" +
    ".tn-nhom-cd{display:inline-flex;align-items:center;gap:4px;margin-left:auto;font-size:.8rem;font-weight:600;white-space:nowrap;cursor:pointer}.tn-pane .c18[hidden]{display:none!important}" +
    ".tn-moi-loc{display:flex;gap:6px;padding:2px 0 6px}.tn-moi-loc select{flex:1;min-width:0}.tn-moi-ds{max-height:min(52vh,460px);overflow:auto;overscroll-behavior:contain}@media (max-width:699px){.tn-moi-ds{max-height:46vh}}";
  document.head.appendChild(st); })();
(function tnDungKhung() {
  const sb0 = QT.$('.side button[data-v="tin"]'); if (sb0) { sb0.appendChild(QT.el("span", "", "Tin nhắn")); const d = QT.el("span", "cnt-do tn-dem", "0"); d.hidden = true; sb0.appendChild(d); }
  const the = QT.$('a.hd-the[href="#tin"] b'); if (the) { const d = QT.el("span", "cnt-do tn-dem", "0"); d.hidden = true; the.after(d); }
  const ch = QT.$("#chuongBtn");
  if (ch) { const h = QT.el("button", "tbtn icb"); h.type = "button"; h.id = "tnHdBtn"; h.hidden = true; h.title = "Tin nhắn học sinh"; h.setAttribute("aria-label", "Tin nhắn học sinh");
    h.innerHTML = TN_SVG; const d = QT.el("span", "cnt-do tn-dem", "0"); d.hidden = true; h.appendChild(d); h.addEventListener("click", () => { location.hash = "tin"; }); ch.before(h); }
  tnSec.innerHTML = '<div class="head"><div><span class="eyebrow">Trò chuyện</span><h1>Tin nhắn</h1><p class="mini">Học sinh nhắn cho thầy cô ngoài giờ thi. Chỉ học sinh đó và thầy cô xem được.</p></div></div>' +
    '<div class="tn-wrap"><div class="tn-hop tn-ben-trai"><div class="tn-hd">' + TN_SVG + '<span class="tn-ti">Cuộc trò chuyện<small id="tnDem">Đang tải…</small></span><button type="button" class="btn alt sm" id="tnMoiBtn" title="Nhắn cho một học sinh">✏️ Nhắn mới</button></div>' +
    '<div class="tn-tim"><input type="search" id="tnTim" placeholder="Tìm theo tên hoặc lớp…" aria-label="Tìm cuộc trò chuyện" autocomplete="off"></div>' +
    '<div class="tn-moi-kq" id="tnMoiKq" hidden></div><div class="tn-ds" id="tnDs"></div></div>' +
    '<div class="tn-hop tn-pane"><div class="tn-hd" id="tnPaneHd"><button type="button" class="btn alt sm tn-ve" id="tnVe" aria-label="Về danh sách">‹</button><span class="tn-ti" id="tnTen">Chọn một cuộc trò chuyện</span></div><div class="c18" id="tnConv"></div></div></div>';
  TN.k = C18.tao({
    idList: "tnMsgs", idForm: "tnForm", uid: null, goTen: "Học sinh",
    rong: "Chưa có tin nhắn. Thầy cô nhắn trước cho học sinh nhé 👋", placeholder: "Nhắn cho học sinh, Enter để gửi",
    toi: (m) => !!m.tu_gv, tenBen: (m) => TN.ten.get(m.hs)?.ho_ten || "Học sinh", idBen: (m) => m.hs, daXem: (m) => !!m.da_xem_luc,
    onGui: (t) => tnChen({ noi_dung: t }),
    chen: (row) => tnChen(row), sb: () => QT.sb, cuoc: () => (TN.hs && TN.uid ? { hs: TN.hs, gv: TN.uid } : null), /* C18Z */
    onAnh: async (f) => { const url = await C18.taiAnh(QT.sb, TN.uid, f);
      try { await tnChen({ noi_dung: C18.ANH_TXT, anh: url }); } catch (e) { try { await QT.sb.storage.from("tin-nhan").remove([url.slice(C18.URL_ANH.length)]); } catch (x) {} throw e; } },
    onCam: async (m, e) => { const { error } = await QT.sb.rpc("tha_cam_xuc", { p_bang: "tin_nhan", p_id: m.id, p_emoji: e }); if (error) throw error; },
    onGo: (dung) => { if (TN.go) TN.go.bao(dung); },
    onChuyen: (m) => tnChuyenTiep(m), khoaAn: () => (TN.uid && TN.hs ? TN.uid + ":hs:" + TN.hs : ""),
  });
  QT.$("#tnConv").replaceWith(TN.k.root); TN.k.root.id = "tnConv";
  QT.$("#tnVe").addEventListener("click", () => { location.hash = "tin"; });
  QT.$("#tnTim").addEventListener("input", () => { clearTimeout(TN.henTim); TN.henTim = setTimeout(tnVeDs, 120); clearTimeout(TN.henTim2); if (TN.timMoi) TN.henTim2 = setTimeout(tnTimHs, 350); });
  QT.$("#tnMoiBtn").addEventListener("click", () => { TN.timMoi = !TN.timMoi; const i = QT.$("#tnTim"); i.placeholder = TN.timMoi ? "Chọn lớp hoặc gõ tên học sinh…" : "Tìm theo tên hoặc lớp…";
    QT.$("#tnMoiBtn").textContent = TN.timMoi ? "Xong" : "✏️ Nhắn mới"; if (!TN.timMoi) { QT.$("#tnMoiKq").hidden = true; } else tnTimHs(); i.focus(); });
})();
async function tnTaiNhom() {
  const N = await tnNapNhom(); if (!N || !TN.uid) return;
  const r = await N.taiDs(QT.sb); TN.dsNhom = r.ds || [];
  if (TN.nhom) { const x = TN.dsNhom.find((g) => g.lop_id === TN.nhom.lop_id); if (x) { x.chi_gv = TN.nhom.chi_gv; } }
}
function tnChuaNhom() { return TN.dsNhom.reduce((a, g) => a + (Number(g.chua_doc) || 0), 0); }
function tnChuaXem(hs) { return TN.tin.filter((m) => !m.tu_gv && !m.da_xem_luc && (!hs || m.hs === hs)).length; }
function tnTen(hs) { const t = TN.ten.get(hs); return t ? (t.ho_ten || "(chưa có tên)") + (t.lop ? " · " + t.lop : "") : "Học sinh"; }
function tnDem() {
  const n = TN.chua ? 0 : tnChuaXem() + tnChuaNhom();
  QT.$$(".tn-dem").forEach((d) => { d.textContent = n > 99 ? "99+" : String(n); d.hidden = !n; });
  const h = QT.$("#tnHdBtn"); if (h) h.setAttribute("aria-label", n ? "Tin nhắn học sinh: " + n + " tin chưa xem" : "Tin nhắn học sinh");
}
/* 24/12 (Phong: "trong danh sách tin nhắn không thấy hiện tên học sinh để nhắn"): lấy cả danh sách học sinh một lần
   qua ds_hs_xep_lop (thầy cô xem được mọi em), vừa để hiện tên trong cuộc trò chuyện vừa để chọn em khi bấm Nhắn mới. */
async function tnTaiDsHs(lai) {
  if (TN.dsHs && !lai) return TN.dsHs;
  let ds = null;
  try { const { data, error } = await QT.sb.rpc("ds_hs_xep_lop", { p_lop: null }); if (!error && Array.isArray(data)) ds = data; } catch (e) {}
  if (!ds) { try { const { data } = await QT.sb.from("profiles").select("id, ho_ten, lop, vai_tro").neq("vai_tro", "giao_vien").order("ho_ten").limit(3000); ds = data || []; } catch (e) { ds = []; } }
  ds = ds.filter((p) => p && p.id && p.vai_tro !== "giao_vien").map((p) => ({ id: p.id, ho_ten: p.ho_ten || "", lop: p.lop || "" }));
  ds.forEach((p) => TN.ten.set(p.id, p)); TN.dsHs = ds; return ds;
}
async function tnLayTen(ids) {
  if (!TN.dsHs) await tnTaiDsHs();
  const can = [...new Set(ids)].filter((id) => id && !TN.ten.has(id)); if (!can.length) return;
  for (let i = 0; i < can.length; i += 100) {
    try { const { data } = await QT.sb.from("profiles").select("id, ho_ten, lop").in("id", can.slice(i, i + 100)); (data || []).forEach((p) => TN.ten.set(p.id, p)); } catch (e) {}
  }
}
async function tnTai() {
  if (!TN.uid) return; TN.loi = "";
  const uid = TN.uid;
  const { data, error } = await QT.sb.from("tin_nhan").select("*").eq("gv", uid).order("tao_luc", { ascending: false }).limit(1000);
  if (TN.uid !== uid) return;
  TN.daTai = true;
  if (error) { TN.chua = C18.chuaCai(error); TN.loi = TN.chua ? C18.CHUA_CAI + ". Thầy cô quay lại sau nhé." : "Chưa tải được tin nhắn. " + QT.viErr(error); TN.tin = []; tnDem(); return; }
  TN.chua = false; TN.tin = (Array.isArray(data) ? data : []).slice().reverse();
  await tnLayTen(TN.tin.map((m) => m.hs)); await tnTaiNhom(); tnDem(); tnVeDs();
  if (!TN.kenh) TN.kenh = QT.sb.channel("tn-gv-" + uid).on("postgres_changes", { event: "*", schema: "public", table: "tin_nhan", filter: "gv=eq." + uid }, (ev) => {
    if (ev.eventType === "DELETE") { TN.tin = TN.tin.filter((x) => x.id !== ev.old?.id); tnDem(); tnVeHet(); } else tnNhan(ev.new);
  }).subscribe(() => {});
}
function tnDangMo() { return !QT.$("#vTin").hidden && !document.hidden; }
function tnNhan(m) {
  if (!m || m.gv !== TN.uid) return;
  const i = TN.tin.findIndex((x) => x.id === m.id), moi = i < 0;
  if (moi) TN.tin.push(m); else TN.tin[i] = Object.assign({}, TN.tin[i], m);
  TN.tin.sort((a, b) => new Date(a.tao_luc) - new Date(b.tao_luc) || a.id - b.id);
  if (moi && !m.tu_gv && TN.hs === m.hs) TN.k.dangGo(false);
  tnLayTen([m.hs]).then(() => {
    if (moi && !m.tu_gv) { if (tnDangMo() && TN.hs === m.hs) tnDaXem(m.hs); else QT.toast("💬 " + tnTen(m.hs) + " vừa nhắn: " + C18.xemTruoc(m).slice(0, 80)); }
    tnDem(); tnVeHet();
  });
}
function tnDaXem(hs) {
  if (!TN.uid || !tnChuaXem(hs)) return;
  const now = new Date().toISOString(); TN.tin.forEach((m) => { if (m.hs === hs && !m.tu_gv && !m.da_xem_luc) m.da_xem_luc = now; });
  QT.sb.rpc("da_xem_tin", { p_hs: hs, p_gv: TN.uid }).then(() => {}, () => {}); tnDem();
}
async function tnChen(row) {
  if (!TN.hs || !TN.uid) throw new Error("Chưa chọn học sinh.");
  const { data, error } = await QT.sb.from("tin_nhan").insert(Object.assign({ hs: TN.hs, gv: TN.uid, tu_gv: true }, row)).select().single();
  if (error) throw new Error(C18.chuaCai(error) ? C18.CHUA_CAI + "." : "Chưa gửi được tin nhắn. " + QT.viErr(error));
  tnNhan(data); return data;
}
function tnVeHet() { if (QT.$("#vTin").hidden) return; tnVeDs(); tnVePane(); }
function tnVeDs() {
  const L = QT.$("#tnDs"); if (!L) return; L.textContent = "";
  if (TN.chua || TN.loi) { QT.$("#tnDem").textContent = TN.chua ? "Đang cài đặt" : "Lỗi tải"; L.appendChild(QT.el("p", "rong", TN.loi)); return; }
  const nhom = new Map(); TN.tin.forEach((m) => nhom.set(m.hs, m));
  if (TN.hs && !nhom.has(TN.hs)) nhom.set(TN.hs, null);
  const bo = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"), kw = bo(QT.$("#tnTim").value.trim());
  let ds = [...nhom.entries()].sort((a, b) => tnChuaXem(b[0]) - tnChuaXem(a[0]) || new Date(b[1]?.tao_luc || Date.now()) - new Date(a[1]?.tao_luc || Date.now()));
  const tong = ds.length, chua = ds.filter(([hs]) => tnChuaXem(hs)).length;
  QT.$("#tnDem").textContent = tong ? tong + " học sinh" + (chua ? " · " + chua + " chưa xem" : "") : "Chưa có tin nhắn";
  if (kw) ds = ds.filter(([hs]) => bo(tnTen(hs)).includes(kw));
  const nh = TN.dsNhom.filter((g) => !kw || bo("nhom lop " + g.ten).includes(kw));
  if (nh.length && window.HctpNhom) {
    const mo = TN.moNhom !== false, t = QT.el("button", "tn-nhom-t"); t.type = "button"; t.setAttribute("aria-expanded", String(mo));
    t.textContent = (mo ? "▾ " : "▸ ") + "Nhóm lớp (" + nh.length + ")" + (tnChuaNhom() ? " · " + tnChuaNhom() + " tin mới" : "");
    t.addEventListener("click", () => { TN.moNhom = !mo; tnVeDs(); }); L.appendChild(t);
    if (mo || kw) nh.forEach((g) => {
      const c = Number(g.chua_doc) || 0, b = QT.el("button", "c18-th nh-th" + (c ? " moi" : "") + (TN.nhom && TN.nhom.lop_id === g.lop_id ? " on" : "")); b.type = "button";
      const nm = QT.el("span", "nm"), bTen = QT.el("b", "", "Nhóm lớp " + g.ten); if (g.chi_gv) bTen.appendChild(QT.el("span", "nh-nhan", "🔒 Chỉ thầy cô"));
      nm.append(bTen, QT.el("small", "", g.tin_cuoi ? String(g.tin_cuoi).slice(0, 80) : (Number(g.so_hs) || 0) + " học sinh · chưa có tin"));
      const lu = QT.el("span", "lu"); lu.appendChild(QT.el("span", "", g.tin_luc ? C18.ganDay(g.tin_luc) : ""));
      const dd = QT.el("span", "cnt-do", String(c)); dd.hidden = !c; lu.appendChild(dd);
      b.append(window.HctpNhom.avNhom(g.ten), nm, lu); b.addEventListener("click", () => { location.hash = "tin/nhom-" + g.lop_id; }); L.appendChild(b);
    });
    L.appendChild(QT.el("div", "tn-nhom-t tn-nhom-t2", "Học sinh"));
  }
  if (!ds.length) { L.appendChild(QT.el("p", "rong", tong ? "Không có cuộc trò chuyện nào khớp." : "Chưa có học sinh nào nhắn. Khi học sinh nhắn từ trang chủ (nút Hỗ trợ → Nhắn tin giáo viên), tin sẽ hiện ở đây ngay.")); return; }
  ds.forEach(([hs, last]) => {
    const c = tnChuaXem(hs), b = QT.el("button", "c18-th" + (c ? " moi" : "") + (hs === TN.hs ? " on" : "")); b.type = "button";
    const t = TN.ten.get(hs), nm = QT.el("span", "nm"), bTen = QT.el("b", "", tnTen(hs)); bTen.dataset.ol = hs; nm.append(bTen, QT.el("small", "", last ? (last.tu_gv ? "Thầy cô: " : "") + C18.xemTruoc(last) : "Cuộc trò chuyện mới"));
    if (last && last.tu_gv) nm.appendChild(gcXemNhan(QT.el("small", "c18-th-xem" + (last.da_xem_luc ? " da" : ""), last.da_xem_luc ? "✓ Đã xem " + C18.ganDay(last.da_xem_luc) : "Chưa xem")));
    const lu = QT.el("span", "lu"); lu.appendChild(QT.el("span", "", last ? C18.ganDay(last.tao_luc) : ""));
    const dd = QT.el("span", "cnt-do", String(c)); dd.hidden = !c; lu.appendChild(dd);
    b.append(C18.avatar(t?.ho_ten || "Học sinh", hs), nm, lu);
    b.addEventListener("click", () => { location.hash = "tin/" + hs; });
    L.appendChild(b);
  });
}
/* khung nhóm lớp trong ô bên phải */
async function tnMoNhom(lopId) {
  const N = await tnNapNhom(); if (!N) return false;
  if (!TN.dsNhom.length) await tnTaiNhom();
  const g = TN.dsNhom.find((x) => String(x.lop_id) === String(lopId)); if (!g) return false;
  if (!TN.nk) {
    TN.nk = N.tao({ sb: () => QT.sb, uid: () => TN.uid, laGV: true, onChuyen: (m) => tnChuyenTiep(m),
      onDoc: (id) => { const x = TN.dsNhom.find((y) => y.lop_id === id); if (x && x.chua_doc) { x.chua_doc = 0; tnDem(); tnVeDs(); } } });
    TN.nk.root.classList.add("tn-nhom-khung"); TN.nk.root.hidden = true; TN.k.root.after(TN.nk.root);
  }
  if (TN.nhom && TN.nhom.lop_id === g.lop_id) return true;
  TN.nhom = g; TN.nk.mo(g); return true;
}
function tnDongNhom() { if (TN.nk) { TN.nk.dong(); TN.nk.root.hidden = true; } TN.nhom = null; }
function tnVeNhomHd() {
  const hd = QT.$("#tnPaneHd"), ten = QT.$("#tnTen"), g = TN.nhom; QT.$$(".c18-av, .tn-nhom-cd", hd).forEach((a) => a.remove());
  ten.textContent = ""; ten.append(document.createTextNode("Nhóm lớp " + g.ten), QT.el("small", "", (Number(g.so_hs) || 0) + " học sinh và thầy cô"));
  ten.before(window.HctpNhom.avNhom(g.ten));
  const lb = QT.el("label", "tn-nhom-cd"); lb.title = "Bật thì học sinh chỉ đọc và thả cảm xúc, không gửi được tin";
  const cb = QT.el("input"); cb.type = "checkbox"; cb.checked = !!g.chi_gv; lb.append(cb, document.createTextNode(" 🔒 Chỉ thầy cô nhắn"));
  cb.addEventListener("change", async () => { try { await TN.nk.datChiGV(cb.checked); QT.toast(cb.checked ? "Nhóm lớp " + g.ten + ": chỉ thầy cô được nhắn" : "Nhóm lớp " + g.ten + ": cả lớp nhắn được"); tnVeDs(); }
    catch (e) { cb.checked = !cb.checked; QT.toast(QT.viErr(e)); } });
  hd.appendChild(lb);
}
/* chuyển tiếp tin tới nhóm lớp hoặc một học sinh */
async function tnChuyenTiep(m) {
  const N = await tnNapNhom(); if (!N) return;
  if (!TN.dsNhom.length) await tnTaiNhom(); if (!TN.dsHs) await tnTaiDsHs();
  const noi = [];
  TN.dsNhom.forEach((g) => noi.push({ ten: "Nhóm lớp " + g.ten, phu: (Number(g.so_hs) || 0) + " học sinh", av: N.avNhom(g.ten),
    gui: async (row) => { const { error } = await QT.sb.from("tin_nhom").insert(Object.assign({ lop_id: g.lop_id }, row)); if (error) throw new Error(QT.viErr(error)); } }));
  const gan = [...new Set(TN.tin.slice().reverse().map((x) => x.hs))], conLai = (TN.dsHs || []).map((p) => p.id).filter((id) => !gan.includes(id));
  [...gan, ...conLai].forEach((hs) => noi.push({ ten: TN.ten.get(hs)?.ho_ten || "Học sinh", phu: TN.ten.get(hs)?.lop ? "Lớp " + TN.ten.get(hs).lop : "Chưa có lớp",
    gui: async (row) => { const { data, error } = await QT.sb.from("tin_nhan").insert(Object.assign({ hs, gv: TN.uid, tu_gv: true }, row)).select().single(); if (error) throw new Error(QT.viErr(error)); tnNhan(data); } }));
  N.chuyenTiep(m, noi);
}
function tnVePane() {
  const hd = QT.$("#tnPaneHd"), w = QT.$(".tn-wrap"); w.classList.toggle("dang-xem", !!TN.hs || !!TN.nhom);
  QT.$$(".c18-av, .tn-nhom-cd", hd).forEach((a) => a.remove());
  if (TN.nk) TN.nk.root.hidden = !TN.nhom; TN.k.root.hidden = !!TN.nhom;
  if (TN.nhom) { tnVeNhomHd(); return; }
  const ten = QT.$("#tnTen"); ten.textContent = "";
  if (!TN.hs) {
    ten.textContent = TN.chua ? "Tin nhắn" : "Chọn một cuộc trò chuyện"; TN.k.form.hidden = true;
    TN.k.ve([]); const r = QT.$("#tnMsgs .rong"); if (r) r.textContent = TN.chua ? C18.CHUA_CAI + "." : "Chọn một học sinh ở danh sách bên trái để xem và trả lời tin nhắn.";
    return;
  }
  const t = TN.ten.get(TN.hs); ten.append(document.createTextNode(t?.ho_ten || "Học sinh"), QT.el("small", "", t?.lop ? "Lớp " + t.lop : "Chưa có lớp"));
  ten.before(C18.avatar(t?.ho_ten || "Học sinh", TN.hs));
  TN.k.form.hidden = false; TN.k.ve(TN.tin.filter((m) => m.hs === TN.hs));
}
function tnChonHs(hs) {
  if (TN.hs === hs && (TN.go || !hs)) return;
  if (TN.go) { TN.go.bao(true); TN.go.dong(); TN.go = null; }
  TN.hs = hs; TN.k.dangGo(false); TN.k.loi("");
  if (hs && TN.uid) TN.go = C18.kenhGo(QT.sb, "chat:" + hs + ":" + TN.uid, true, (x) => { if (TN.hs === hs) TN.k.dangGo(x); });
}
async function tnMoTab(id) {
  QT.show("vTin");
  if (!TN.uid && QT.user && QT.TK?.ok !== false) tnBatDau(QT.user.id);
  if (!TN.daTai) { QT.$("#tnDem").textContent = "Đang tải…"; await tnTai(); }
  const mn = id && /^nhom-(\d{1,18})$/.exec(id);
  if (mn && !TN.chua) { tnChonHs(null); if (await tnMoNhom(mn[1])) { tnVeHet(); return; } }
  tnDongNhom();
  const hs = id && !mn && /^[0-9A-Za-z-]{1,64}$/.test(id) ? id : null;
  if (hs) await tnLayTen([hs]);
  tnChonHs(TN.chua ? null : hs); tnVeHet();
  if (TN.hs) { TN.k.cuon(); tnDaXem(TN.hs); tnVeDs(); TN.k.focus(); }
}
async function tnTimHs() {
  const box = QT.$("#tnMoiKq"); if (!TN.timMoi) return; box.hidden = false;
  if (!TN.dsHs) { box.textContent = ""; box.appendChild(QT.el("p", "mini", "Đang tải danh sách học sinh…")); await tnTaiDsHs(); if (!TN.timMoi) return; }
  const bo = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const kw = bo(QT.$("#tnTim").value.trim()), ds = TN.dsHs || [];
  const lops = [...new Set(ds.map((p) => p.lop).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  if (TN.lopMoi && TN.lopMoi !== "-" && !lops.includes(TN.lopMoi)) TN.lopMoi = "";
  box.textContent = "";
  const hang = QT.el("div", "tn-moi-loc"), sel = QT.el("select", "inp"); sel.setAttribute("aria-label", "Chọn lớp để nhắn");
  [["", "Mọi lớp (" + ds.length + " em)"], ...lops.map((l) => [l, "Lớp " + l + " (" + ds.filter((p) => p.lop === l).length + ")"]), ...(ds.some((p) => !p.lop) ? [["-", "Chưa có lớp"]] : [])]
    .forEach(([v, t]) => { const o = QT.el("option", "", t); o.value = v; sel.appendChild(o); });
  sel.value = TN.lopMoi; sel.addEventListener("change", () => { TN.lopMoi = sel.value; tnTimHs(); setTimeout(() => QT.$("#tnMoiKq select")?.focus(), 0); });
  hang.appendChild(sel); box.appendChild(hang);
  let kq = ds.filter((p) => (!TN.lopMoi || (TN.lopMoi === "-" ? !p.lop : p.lop === TN.lopMoi)) && (!kw || bo(p.ho_ten).includes(kw) || bo(p.lop).includes(kw)));
  kq.sort((a, b) => String(a.lop || "~").localeCompare(String(b.lop || "~"), "vi", { numeric: true }) || String(a.ho_ten).split(" ").pop().localeCompare(String(b.ho_ten).split(" ").pop(), "vi") || String(a.ho_ten).localeCompare(String(b.ho_ten), "vi"));
  if (!kq.length) { box.appendChild(QT.el("p", "mini", ds.length ? "Không thấy học sinh nào khớp." : "Chưa có tài khoản học sinh nào.")); return; }
  const L = QT.el("div", "tn-moi-ds"), toiDa = 300;
  kq.slice(0, toiDa).forEach((p) => { const b = QT.el("button", "c18-th"); b.type = "button"; const nm = QT.el("span", "nm"), bTen = QT.el("b", "", p.ho_ten || "(chưa có tên)"); bTen.dataset.ol = p.id; nm.append(bTen, QT.el("small", "", p.lop ? "Lớp " + p.lop : "Chưa có lớp"));
    b.append(C18.avatar(p.ho_ten, p.id), nm); b.addEventListener("click", () => { TN.timMoi = false; QT.$("#tnMoiBtn").textContent = "✏️ Nhắn mới"; QT.$("#tnTim").value = ""; QT.$("#tnTim").placeholder = "Tìm theo tên hoặc lớp…"; box.hidden = true; location.hash = "tin/" + p.id; }); L.appendChild(b); });
  box.appendChild(L);
  if (kq.length > toiDa) box.appendChild(QT.el("p", "mini", "Còn " + (kq.length - toiDa) + " em nữa, thầy cô chọn lớp hoặc gõ tên để thu gọn."));
}
function tnBatDau(uid) {
  if (TN.uid === uid) return; tnDung(); TN.uid = uid; TN.k.uid = uid; TN.daTai = false;
  const h = QT.$("#tnHdBtn"); if (h) h.hidden = false;
  tnTai().catch(() => {});
}
function tnDung() {
  if (TN.kenh) { try { QT.sb.removeChannel(TN.kenh); } catch (e) {} TN.kenh = null; }
  tnChonHs(null); tnDongNhom(); TN.dsNhom = []; TN.uid = null; TN.tin = []; TN.daTai = false; TN.chua = false; tnDem();
  const h = QT.$("#tnHdBtn"); if (h) h.hidden = true;
}
addEventListener("hctp:nguoi", (e) => { const n = e.detail; if (n && n.id && n.vai_tro === "giao_vien") tnBatDau(n.id); else tnDung(); });
addEventListener("hashchange", () => { if (!/^#tin(\/|$)/.test(location.hash)) { tnChonHs(null); tnDongNhom(); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && TN.uid && TN.hs && tnDangMo()) { tnDaXem(TN.hs); tnVeDs(); } });
/* Trợ lý trang quản trị: mục hỏi đáp của phần này (chuyển từ core/tro-ly.js, đợt C 21/12/2026).
   Sửa chức năng phần này thì sửa luôn mục hỏi đáp ở đây để Trợ lý trả lời đúng. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
  { t: "Nhóm lớp: nhắn tin chung cả lớp", go: "tin",
    k: "nhom lop nhom chat ca lop tin nhan nhom zalo chi thay co nhan khoa nhom go tin ghim tin nhom chuyen tiep nhan dan sticker an tin",
    b: "Tab Tin nhắn có mục “Nhóm lớp” ở đầu danh sách: mỗi lớp một nhóm, học sinh của lớp và thầy cô cùng nhắn.\nTrong nhóm: gửi chữ, ảnh, tệp, tin thoại, nhãn dán (bấm 😊, hàng trên gửi ngay), trả lời, thả cảm xúc. Thầy cô ghim tin lên đầu nhóm và gỡ được tin của học sinh (bấm vào tin > ↶ Thu hồi).\nTick “🔒 Chỉ thầy cô nhắn” ở đầu khung để học sinh chỉ đọc và thả cảm xúc.\nBấm vào một tin > “↪ Chuyển tiếp” để gửi sang nhóm khác hoặc một học sinh; “🙈 Ẩn ở phía em” chỉ ẩn trên máy mình." },
  { t: "Sửa hoặc thu hồi tin nhắn đã gửi", go: "",
    k: "sua tin nhan chinh sua tin nhan go nham tin nhan thu hoi tin nhan xoa tin nhan da sua",
    b: "Trong khung tin nhắn, bấm vào tin của mình (điện thoại: nhấn giữ) > “✎ Sửa” để sửa chữ, hoặc “↶ Thu hồi” để thu hồi. Làm được trong 24 giờ sau khi gửi. Tin đã sửa có chữ “đã sửa” cạnh giờ, cả hai bên đều thấy." },
    { t: "Biết học sinh đã xem tin nhắn của thầy cô chưa", go: "tin",
      k: "da xem chua xem hoc sinh doc tin nhan chua biet hoc sinh xem tin nhan chua da gui chua xem xem luc may gio",
      b: "Dưới tin cuối của thầy cô ghi “✓ Đã xem lúc …” khi học sinh đã mở đọc, hoặc “Đã gửi, chưa xem” khi em chưa mở.\nỞ danh sách cuộc trò chuyện (tab Tin nhắn và 💬 trong Giám sát), dòng nào tin cuối là của thầy cô có ghi “✓ Đã xem” hoặc “Chưa xem”.\nTrạng thái tự cập nhật ngay khi học sinh mở tin, không cần tải lại trang." },
    { t: "Học sinh nhắn tin cho giáo viên (ngoài giờ thi)", go: "",
      k: "nhan tin tin nhan chat hoc sinh nhan giao vien hoi thay co chon giao vien bieu tuong cam xuc emoji tha cam xuc tha tim gui anh dang soan tin da xem tra loi tin nhan chat ngoai gio thi",
      b: "Học sinh đã đăng nhập bấm 💬 để nhắn giáo viên:\n1. Chọn giáo viên muốn hỏi (danh sách ghi môn dạy).\n2. Gõ tin; bấm 😀 để chèn biểu tượng cảm xúc; bấm 📷 để gửi ảnh (ảnh tự nén nhỏ, tối đa 2 MB).\n3. Giữ hoặc rê chuột lên một tin để thả cảm xúc 👍 ❤️ 😂 😮 😢.\nKhi bên kia đang gõ, khung hiện “đang soạn tin…”; tin đã được đọc có chữ “Đã xem”. Chỉ học sinh và giáo viên trong cuộc trò chuyện đọc được tin. Khung “Hỏi giáo viên” lúc đang thi cũng có biểu tượng cảm xúc, thả cảm xúc và gửi ảnh." }
]); } catch (e) {}
