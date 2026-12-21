/* Môn học.
   Module quản trị "mon-hoc" (tách từ quan-tri.html, đợt B 21/12/2026; mã gốc qt_mon.js).
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const QT = (window.HCTP = window.HCTP || {}).qt || (window.HCTP.qt = {});
Object.defineProperties(QT, {
  openMon: { get: () => openMon, configurable: true, enumerable: true },
});

/* ---------- môn học (chỉ quản trị) ---------- */
let monRows = [];
const maMon = (t) => { const g = t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30) || "mon";
  let m = g, i = 2; while (monRows.some((r) => r.ma === m)) m = g + "_" + i++; return m; };
async function openMon() {
  QT.show("vMon"); QT.setNav("mon"); QT.msg(QT.$("#monMsg"), "Đang tải...", true);
  const { data, error } = await QT.sb.rpc("ds_mon_hoc");
  if (error) { monRows = []; renderMon(); return QT.msg(QT.$("#monMsg"), /does not exist|ds_mon_hoc/.test(error.message) ? "Máy chủ chưa có bảng môn học." : QT.viErr(error)); }
  monRows = data || []; renderMon();
}
function renderMon() {
  const tb = QT.$("#monBody"); tb.innerHTML = "";
  const ck = QT.chonBang("mon", monRows, (r) => r.ma, tb.closest(".tblwrap"), [["🗑 Xóa các môn đã chọn", "danger", (ds) => xoaMonNhieu(ds)]], "môn", (r) => "môn " + r.ten);
  { const hr = tb.closest("table").querySelector("thead tr"); hr.querySelector("th.ck")?.remove(); hr.prepend(ck.th); }
  if (!monRows.length) QT.emptyRow(tb, 7, "Chưa có môn nào.");
  monRows.forEach((r, i) => {
    const tr = QT.el("tr"), dung = (r.so_de || 0) + (r.so_cau || 0), td = QT.el("td"), ar = QT.el("div", "row"); ar.style.flexWrap = "nowrap";
    const len = QT.btn("↑", "btn alt sm", () => doiThuTu(i, -1), "Đưa " + r.ten + " lên trên"), xuong = QT.btn("↓", "btn alt sm", () => doiThuTu(i, 1), "Đưa " + r.ten + " xuống dưới");
    len.disabled = i === 0; xuong.disabled = i === monRows.length - 1; ar.append(len, xuong); td.appendChild(ar);
    const act = QT.el("td"), br = QT.el("div", "row"); br.style.flexWrap = "nowrap";
    const xoa = QT.btn("Xóa", "btn danger sm", () => xoaMon(r), "Xóa môn " + r.ten);
    if (dung) { xoa.disabled = true; xoa.title = "Môn đang có " + (r.so_de ? r.so_de + " đề" : "") + (r.so_de && r.so_cau ? " và " : "") + (r.so_cau ? r.so_cau + " câu trong ngân hàng" : "") + ", không xóa được."; }
    br.append(QT.btn("Đổi tên", "btn alt sm", () => doiTenMon(r), "Đổi tên môn " + r.ten), xoa); act.appendChild(br);
    tr.append(ck.td(r, tr), td, QT.el("td", "", r.ten), QT.el("td", "hint", r.ma), QT.el("td", "num", String(r.so_de || 0)), QT.el("td", "num", String(r.so_cau || 0)), act);
    tb.appendChild(tr);
  });
  ck.ve(); QT.msg(QT.$("#monMsg"), monRows.length ? monRows.length + " môn." : "", true);
}
async function xongMon(t) { if (t) QT.toast(t); await QT.taiMon().catch(() => {}); await openMon(); }
QT.$("#monForm").addEventListener("submit", async (e) => {
  e.preventDefault(); const ten = QT.$("#monTen").value.trim().replace(/\s+/g, " ");
  if (!ten) return QT.toast("Thầy gõ tên môn trước đã.");
  if (monRows.some((r) => r.ten.toLowerCase() === ten.toLowerCase())) return QT.toast("Đã có môn " + ten + ".");
  const thu = Math.max(0, ...monRows.map((r) => r.thu_tu || 0)) + 1;
  const { error } = await QT.sb.from("mon_hoc").insert({ ma: maMon(ten), ten, thu_tu: thu });
  if (error) return QT.toast(error.code === "23505" ? "Mã môn bị trùng, thầy thử tên khác." : QT.viErr(error));
  QT.$("#monTen").value = ""; xongMon("Đã thêm môn " + ten + ".");
});
async function doiTenMon(r) {
  const f = QT.el("div"), i = QT.el("input", "inp"); i.maxLength = 60; i.value = r.ten; i.setAttribute("aria-label", "Tên môn mới");
  f.append(QT.el("p", "hint", "Tên mới cho môn " + r.ten + ". Đề và câu hỏi của môn vẫn giữ nguyên."), i); setTimeout(() => i.focus(), 50);
  const k = await QT.dialog("Đổi tên môn", f, [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Lưu", v: 1 }]); if (!k) return;
  const ten = i.value.trim().replace(/\s+/g, " "); if (!ten || ten === r.ten) return;
  if (monRows.some((x) => x.ma !== r.ma && x.ten.toLowerCase() === ten.toLowerCase())) return QT.toast("Đã có môn " + ten + ".");
  const { data, error } = await QT.sb.from("mon_hoc").update({ ten }).eq("ma", r.ma).select("ma");
  if (error) return QT.toast(QT.viErr(error)); if (!data?.length) return QT.toast("Chỉ quản trị mới sửa được môn học.");
  xongMon("Đã đổi tên thành " + ten + ".");
}
async function doiThuTu(i, d) {
  const j = i + d; if (j < 0 || j >= monRows.length) return;
  const ds = monRows.slice(); [ds[i], ds[j]] = [ds[j], ds[i]];
  const doi = ds.map((r, k) => ({ r, t: k + 1 })).filter((x) => x.r.thu_tu !== x.t);
  for (const x of doi) { const { error } = await QT.sb.from("mon_hoc").update({ thu_tu: x.t }).eq("ma", x.r.ma); if (error) return QT.toast(QT.viErr(error)); }
  xongMon();
}
async function xoaMonNhieu(rows) {
  if (!rows.length) return; if (rows.length === 1) return xoaMon(rows[0]);
  const dung = rows.filter((r) => (r.so_de || 0) + (r.so_cau || 0)), duoc = rows.filter((r) => !dung.includes(r));
  if (!duoc.length) return QT.toast("Các môn đã chọn đều đang có đề hoặc câu trong ngân hàng, chưa xóa được.");
  if (duoc.length >= monRows.length) return QT.toast("Phải còn ít nhất một môn.");
  const k = await QT.dialog("Xóa " + duoc.length + " môn?", "Xóa " + duoc.map((r) => r.ten).join(", ") + "." + (dung.length ? " Bỏ qua " + dung.map((r) => r.ten).join(", ") + " vì đang có đề hoặc câu hỏi." : ""), [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Xóa " + duoc.length + " môn", v: 1, cls: "danger" }]); if (!k) return;
  const { data, error } = await QT.sb.from("mon_hoc").delete().in("ma", duoc.map((r) => r.ma)).select("ma");
  if (error) return QT.toast(error.code === "23503" ? "Có môn đang có đề hoặc câu trong ngân hàng, chưa xóa được." : QT.viErr(error));
  if (!data?.length) return QT.toast("Chỉ quản trị mới xóa được môn học.");
  xongMon("Đã xóa " + data.length + " môn.");
}
async function xoaMon(r) {
  if (monRows.length <= 1) return QT.toast("Phải còn ít nhất một môn.");
  const k = await QT.dialog("Xóa môn " + r.ten + "?", "Môn này chưa có đề hay câu hỏi nào. Xóa xong, môn không còn trong ô chọn môn và trên trang thi.", [{ t: "Hủy", v: 0, cls: "alt", esc: 1 }, { t: "Xóa", v: 1, cls: "danger" }]); if (!k) return;
  const { data, error } = await QT.sb.from("mon_hoc").delete().eq("ma", r.ma).select("ma");
  if (error) return QT.toast(error.code === "23503" ? "Môn " + r.ten + " đang có đề hoặc câu trong ngân hàng, chưa xóa được." : QT.viErr(error));
  if (!data?.length) return QT.toast("Chỉ quản trị mới xóa được môn học.");
  xongMon("Đã xóa môn " + r.ten + ".");
}
