/* core/qt-thanh-ben.js — đợt X 25/12/2026. Thầy Phong: "cho phép được thay đổi bố cục trên thanh đơn tác vụ bên trái đó".
   Quản trị bấm "⚙️ Sắp xếp" cuối thanh bên: kéo thả hoặc bấm ↑ ↓ để đổi thứ tự, bỏ tích để ẩn nút, "Về mặc định" để trả như cũ.
   Lưu ở bảng cau_hinh (khóa "thanh_ben"; mọi tài khoản đọc được, chỉ quản trị sửa), nên máy nào, tài khoản nào cũng thấy cùng một thứ tự.
   Nút bị ẩn vẫn mở được từ thẻ ở Tổng quan. Quyền xem từng mục vẫn theo Phân quyền (nút ẩn vì quyền không hiện lại ở đây).
   Lỗi trong tệp này chỉ làm thanh bên giữ thứ tự cũ. */
(function () {
  "use strict";
  var KHOA = "thanh_ben", cfg = null, daTai = false, nutSua = null;
  var MAU = ["#0d9488", "#2563eb", "#7c3aed", "#dc2626", "#0891b2", "#ea580c", "#4f46e5", "#16a34a", "#d97706", "#db2777", "#475569"];
  function QT() { return (window.HCTP && window.HCTP.qt) || null; }
  function sb() { var q = QT(); return (q && q.sb) || (window.HCTP && window.HCTP.sb) || null; }
  function side() { return document.querySelector("nav.side"); }
  function nuts() { var s = side(); return s ? [].slice.call(s.querySelectorAll(":scope > button[data-v]")) : []; }
  function ten(b) { var t = (b.querySelector("span") && b.querySelector("span").textContent) || b.dataset.ten || b.title || b.dataset.v; return String(t).trim(); }
  function laQT() { return document.body.classList.contains("la-qt"); }
  function veTuyChinh() { /* nút quản trị tự thêm + tên, biểu tượng, màu đã sửa */
    var s = side(); if (!s) return;
    var them = (cfg && Array.isArray(cfg.them)) ? cfg.them : [], co = new Set(them.map(function (x) { return x.id; }));
    [].slice.call(s.querySelectorAll(":scope > button[data-tb-tu]")).forEach(function (b) { if (!co.has(b.dataset.v)) b.remove(); });
    them.forEach(function (x) {
      var b = s.querySelector(':scope > button[data-v="' + x.id + '"]');
      if (!b) { b = document.createElement("button"); b.type = "button"; b.dataset.v = x.id; b.setAttribute("data-tb-tu", "1"); b.innerHTML = '<span class="tb-ic" aria-hidden="true"></span><span></span>'; s.insertBefore(b, nutSua || null);
        b.addEventListener("click", function () { var t = String(b.dataset.toi || ""); if (/^https?:\/\//i.test(t) || /\.html/i.test(t)) location.href = t; else location.hash = t.replace(/^#/, ""); }); }
      b.dataset.toi = x.toi || "home"; b.title = x.ten || "";
      /* đồng bộ Phân quyền: nút tự thêm dẫn tới mục mà vai trò này không được dùng thì ẩn */
      var tt = String(b.dataset.toi).replace(/^#/, ""), the = document.querySelector('#vHome a.hd-the[href="#' + tt + '"]'), goc = s.querySelector(':scope > button[data-v="' + tt + '"]:not([data-tb-tu])');
      var cam = (the && (the.hidden || getComputedStyle(the).display === "none")) || (goc && goc.hidden);
      if (cam) b.setAttribute("data-tb-cam", "1"); else b.removeAttribute("data-tb-cam");
    });
    var sua = (cfg && cfg.sua) || {};
    nuts().forEach(function (b) {
      var v = b.dataset.v, o = sua[v] || (them.find(function (x) { return x.id === v; }) || null), sp = b.querySelector("span:not(.tb-ic)");
      if (!b.dataset.tbGoc && sp) b.dataset.tbGoc = sp.textContent;
      if (sp) sp.textContent = (o && o.ten) || b.dataset.tbGoc || sp.textContent;
      var ic = b.querySelector(".tb-ic"), svg = b.querySelector("svg");
      if (o && o.ic) { if (!ic) { ic = document.createElement("span"); ic.className = "tb-ic"; ic.setAttribute("aria-hidden", "true"); b.insertBefore(ic, b.firstChild); } ic.textContent = o.ic; if (svg) svg.style.display = "none"; }
      else { if (ic && !b.hasAttribute("data-tb-tu")) ic.remove(); if (svg) svg.style.display = ""; }
      if (o && o.mau) b.style.setProperty("--mau", o.mau); else b.style.removeProperty("--mau");
    });
  }
  function apDung() {
    var s = side(); if (!s) return; try { veTuyChinh(); } catch (e) { console.warn(e); }
    var co = cfg && Array.isArray(cfg.thu_tu) && cfg.thu_tu.length, an = new Set((cfg && cfg.an) || []);
    s.classList.toggle("tb-tuy-chinh", !!co);
    nuts().forEach(function (b) {
      var v = b.dataset.v, i = co ? cfg.thu_tu.indexOf(v) : -1;
      b.style.order = co ? String(i < 0 ? 500 : i) : "";
      if (an.has(v)) b.setAttribute("data-tb-an", "1"); else b.removeAttribute("data-tb-an");
    });
    if (nutSua) nutSua.hidden = !laQT();
  }
  function css() {
    if (document.getElementById("tbCss")) return;
    var st = document.createElement("style"); st.id = "tbCss";
    st.textContent = "nav.side>button[data-tb-an],nav.side>button[data-tb-cam]{display:none!important}nav.side.tb-tuy-chinh>:not(button){order:900}nav.side.tb-tuy-chinh>hr,nav.side.tb-tuy-chinh>.side-sep,nav.side.tb-tuy-chinh>.sep{display:none!important}" +
      "nav.side>button.tb-sua{order:999!important;opacity:.75;font-size:.72rem!important;min-height:44px!important}nav.side>button.tb-sua:hover{opacity:1}" +
      ".tb-ds{list-style:none;margin:8px 0;padding:0;display:grid;gap:6px;max-height:60vh;overflow:auto}" +
      ".tb-ds li{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);cursor:grab}" +
      ".tb-ds li.keo{opacity:.4}.tb-ds li.tren{border-color:var(--brand);box-shadow:0 -3px 0 var(--brand)}.tb-ds li span{flex:1;min-width:0;font-weight:700}" +
      "nav.side>button .tb-ic{font-size:1.5rem;line-height:1}.tb-ds li .btn{padding:4px 9px}.tb-ds li i{font-style:normal;font-size:1.2rem;width:26px;text-align:center}.tb-o{display:grid;gap:8px}.tb-o label{display:grid;gap:4px;font-weight:700}.tb-o label.chk{display:flex;align-items:center;gap:8px;font-weight:600}"+
      ".tb-ds li:has(input:not(:checked)) span{opacity:.5;text-decoration:line-through}";
    document.head.appendChild(st);
  }
  async function tai() {
    var c = sb(); if (!c) return;
    try { var r = await c.from("cau_hinh").select("v").eq("k", KHOA).maybeSingle(); cfg = r && !r.error && r.data ? r.data.v : null; } catch (e) { cfg = null; }
    daTai = true; apDung();
  }
  function dungNut() {
    var s = side(); if (!s || nutSua) return;
    nutSua = document.createElement("button"); nutSua.type = "button"; nutSua.className = "tb-sua"; nutSua.hidden = true;
    nutSua.title = "Sắp xếp, ẩn hoặc hiện các nút trên thanh bên (chỉ quản trị)";
    nutSua.innerHTML = '<span aria-hidden="true" style="font-size:1.2rem">⚙️</span><span>Sắp xếp</span>';
    nutSua.addEventListener("click", moHop); s.appendChild(nutSua);
  }
  async function moHop() {
    var q = QT(); if (!q || !laQT()) return;
    var ds = nuts().filter(function (b) { return getComputedStyle(b).display !== "none" || b.hasAttribute("data-tb-an"); });
    var an = new Set((cfg && cfg.an) || []);
    ds.sort(function (a, b) { return (+a.style.order || 0) - (+b.style.order || 0); });
    var body = document.createElement("div");
    body.appendChild(q.el("p", "hint", "Kéo thả hoặc bấm ↑ ↓ để đổi thứ tự. ✏️ sửa tên, biểu tượng, màu. Bỏ tích hoặc 🗑 để ẩn nút có sẵn (vẫn mở được ở Tổng quan), 🗑 xóa nút thầy tự thêm. Áp dụng cho mọi máy."));
    var ul = document.createElement("ul"); ul.className = "tb-ds"; body.appendChild(ul);
    var keo = null;
    ds.forEach(function (b) {
      var li = document.createElement("li"); li.draggable = true; li.dataset.v = b.dataset.v;
      var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !an.has(b.dataset.v); cb.setAttribute("aria-label", "Hiện nút " + ten(b));
      var sp = q.el("span", "", ten(b));
      var len = q.btn("↑", "btn alt sm", function () { if (li.previousElementSibling) ul.insertBefore(li, li.previousElementSibling); }, "Đưa " + ten(b) + " lên");
      var xuong = q.btn("↓", "btn alt sm", function () { if (li.nextElementSibling) ul.insertBefore(li.nextElementSibling, li); }, "Đưa " + ten(b) + " xuống");
      var o0 = ((cfg && cfg.sua) || {})[b.dataset.v] || {}, tu = b.hasAttribute("data-tb-tu");
      li.dataset.ten = o0.ten || ""; li.dataset.ic = o0.ic || ""; li.dataset.mau = o0.mau || "";
      if (tu) { var x0 = ((cfg && cfg.them) || []).find(function (x) { return x.id === b.dataset.v; }) || {}; li.dataset.tu = "1"; li.dataset.ten = x0.ten || ""; li.dataset.ic = x0.ic || ""; li.dataset.mau = x0.mau || ""; li.dataset.toi = x0.toi || ""; }
      var ico = q.el("i", "", li.dataset.ic || "▪"); ico.style.color = li.dataset.mau || "";
      var sua = q.btn("✏️", "btn alt sm", function () { suaDong(li, sp, ico, tu); }, "Sửa tên, biểu tượng, màu của " + ten(b));
      var xoa = q.btn("🗑", "btn danger sm", function () { if (tu) li.remove(); else { cb.checked = false; q.toast("Đã ẩn nút " + sp.textContent + ". Bấm Lưu để áp dụng."); } }, tu ? "Xóa nút " + ten(b) : "Ẩn nút " + ten(b));
      li.append(cb, ico, sp, len, xuong, sua, xoa);
      li.addEventListener("dragstart", function (e) { keo = li; li.classList.add("keo"); try { e.dataTransfer.setData("text/plain", li.dataset.v); } catch (x) {} });
      li.addEventListener("dragend", function () { li.classList.remove("keo"); keo = null; [].forEach.call(ul.children, function (x) { x.classList.remove("tren"); }); });
      li.addEventListener("dragover", function (e) { if (!keo || keo === li) return; e.preventDefault(); li.classList.add("tren"); });
      li.addEventListener("dragleave", function () { li.classList.remove("tren"); });
      li.addEventListener("drop", function (e) { e.preventDefault(); li.classList.remove("tren"); if (keo && keo !== li) ul.insertBefore(keo, li); });
      ul.appendChild(li);
    });
    var bThem = q.btn("+ Thêm nút", "btn alt sm", function () { themDong(ul); }, "Thêm nút mới dẫn tới một mục có sẵn hoặc một trang"); body.appendChild(bThem);
    var kq = await q.dialog("⚙️ Sắp xếp thanh bên", body, [{ t: "Về mặc định", v: 2, cls: "alt" }, { t: "Thôi", v: 0, cls: "alt" }, { t: "Lưu", v: 1, focus: true }]);
    { var cu = document.querySelector(".tb-o"); if (cu) cu.remove(); }
    if (!kq) return;
    var v = kq === 2 ? { thu_tu: [], an: [], luc: new Date().toISOString() }
      : { thu_tu: [].map.call(ul.children, function (x) { return x.dataset.v; }), an: [].filter.call(ul.children, function (x) { return !x.querySelector("input").checked; }).map(function (x) { return x.dataset.v; }), luc: new Date().toISOString(),
          sua: [].reduce.call(ul.children, function (m, x) { if (!x.dataset.tu && (x.dataset.ten || x.dataset.ic || x.dataset.mau)) m[x.dataset.v] = { ten: x.dataset.ten || undefined, ic: x.dataset.ic || undefined, mau: x.dataset.mau || undefined }; return m; }, {}),
          them: [].filter.call(ul.children, function (x) { return x.dataset.tu; }).map(function (x) { return { id: x.dataset.v, ten: x.dataset.ten, ic: x.dataset.ic || "⭐", mau: x.dataset.mau || "", toi: x.dataset.toi || "home" }; }) };
    if (kq === 1 && v.an.length >= v.thu_tu.length) { q.toast("Cần giữ ít nhất một nút trên thanh bên."); return; }
    var r = await sb().from("cau_hinh").upsert({ k: KHOA, v: v, cap_nhat: v.luc }).select("k");
    if (r.error) { q.toast(q.viErr ? q.viErr(r.error) : r.error.message); return; }
    cfg = v; apDung(); q.toast(kq === 2 ? "Đã đưa thanh bên về như mặc định." : "Đã lưu thứ tự thanh bên. Máy khác mở lại trang là thấy giống.");
  }
  function oNhap(nhan, gt, ph) { var l = document.createElement("label"); l.append(document.createTextNode(nhan)); var i = document.createElement("input"); i.className = "inp"; i.value = gt || ""; if (ph) i.placeholder = ph; l.appendChild(i); return [l, i]; }
  function ccMucCo() { /* các mục có sẵn để nút mới dẫn tới */
    return nuts().filter(function (b) { return !b.hasAttribute("data-tb-tu"); }).map(function (b) { return [b.dataset.v, ten(b)]; }).concat([["tc", "Sửa trang chủ"], ["mon", "Môn học"], ["dl", "Dung lượng"], ["saoluu", "Sao lưu"], ["stats", "Thống kê"], ["index.html", "Trang chủ (trang học sinh)"], ["thi.html", "Trang làm bài"]])
      .filter(function (x, i, a) { return a.findIndex(function (y) { return y[0] === x[0]; }) === i; });
  }
  function hopNut(tieuDe, d, choToi, sau) { /* khung sửa ngay trong hộp thoại (trang chỉ có một hộp thoại) */
    var q = QT(); return new Promise(function (res) {
      var cu = document.querySelector(".tb-o"); if (cu) cu.remove();
      var w = document.createElement("div"); w.className = "tb-o card"; w.style.cssText = "padding:12px;margin:6px 0;border:1.5px solid var(--brand)";
      w.appendChild(q.el("b", "", tieuDe));
      var a = oNhap("Tên nút", d.ten, "Ví dụ: Đề ôn tập"), b = oNhap("Biểu tượng (một biểu tượng cảm xúc; để trống là giữ hình cũ)", d.ic, "📘");
      var lm = document.createElement("label"); lm.append(document.createTextNode("Màu")); var cm = document.createElement("input"); cm.type = "color"; cm.value = d.mau || MAU[(Math.random() * MAU.length) | 0]; cm.style.cssText = "width:64px;height:36px;border:0;background:none"; lm.appendChild(cm);
      var boMau = document.createElement("label"); boMau.className = "chk"; var ckMau = document.createElement("input"); ckMau.type = "checkbox"; ckMau.checked = !d.mau; boMau.append(ckMau, document.createTextNode(" Dùng màu mặc định"));
      cm.addEventListener("input", function () { ckMau.checked = false; });
      w.append(a[0], b[0], lm, boMau);
      var sel = null;
      if (choToi) { var lt = document.createElement("label"); lt.append(document.createTextNode("Bấm nút thì mở")); sel = document.createElement("select"); sel.className = "inp";
        ccMucCo().forEach(function (x) { var o = document.createElement("option"); o.value = x[0]; o.textContent = x[1]; sel.appendChild(o); }); if (d.toi) sel.value = d.toi.replace(/^#/, ""); lt.appendChild(sel); w.appendChild(lt); }
      var loi = q.el("p", "msg"); var hang = q.el("div", "row"); hang.style.gap = "8px";
      hang.append(q.btn("Thôi", "btn alt sm", function () { w.remove(); res(null); }), q.btn("Xong", "btn sm", function () {
        if (choToi && !a[1].value.trim()) { loi.textContent = "Gõ tên nút."; a[1].focus(); return; }
        w.remove(); res({ ten: a[1].value.trim().slice(0, 24), ic: Array.from(b[1].value.trim()).slice(0, 2).join(""), mau: ckMau.checked ? "" : cm.value, toi: sel ? sel.value : "" }); }));
      w.append(loi, hang); sau.after(w); a[1].focus();
    });
  }
  async function suaDong(li, sp, ico, tu) {
    var r = await hopNut("✏️ Sửa nút “" + sp.textContent + "”", { ten: li.dataset.ten || sp.textContent, ic: li.dataset.ic, mau: li.dataset.mau, toi: li.dataset.toi }, tu, li); if (!r) return;
    li.dataset.ten = r.ten; li.dataset.ic = r.ic; li.dataset.mau = r.mau; if (tu) li.dataset.toi = r.toi; sp.textContent = r.ten || sp.textContent; ico.textContent = r.ic || "▪"; ico.style.color = r.mau || "";
  }
  async function themDong(ul) {
    var q = QT(), r = await hopNut("+ Thêm nút mới", { ten: "", ic: "⭐", mau: "" }, true, ul); if (!r) return;
    var li = document.createElement("li"); li.draggable = true; li.dataset.v = "tu-" + Date.now().toString(36); li.dataset.tu = "1"; li.dataset.ten = r.ten; li.dataset.ic = r.ic || "⭐"; li.dataset.mau = r.mau; li.dataset.toi = r.toi;
    var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = true; var ico = q.el("i", "", li.dataset.ic); ico.style.color = r.mau || ""; var sp = q.el("span", "", r.ten);
    li.append(cb, ico, sp, q.btn("↑", "btn alt sm", function () { if (li.previousElementSibling) ul.insertBefore(li, li.previousElementSibling); }), q.btn("↓", "btn alt sm", function () { if (li.nextElementSibling) ul.insertBefore(li.nextElementSibling, li); }),
      q.btn("✏️", "btn alt sm", function () { suaDong(li, sp, ico, true); }), q.btn("🗑", "btn danger sm", function () { li.remove(); }, "Xóa nút " + r.ten));
    ul.appendChild(li); li.scrollIntoView({ block: "nearest" });
  }
  function chay() { css(); dungNut(); apDung(); if (!daTai) tai(); }
  addEventListener("hctp:nguoi", function () { setTimeout(chay, 300); });
  addEventListener("hashchange", function () { setTimeout(apDung, 400); });
  /* tab nạp sau (Dung lượng, Phân quyền...) thêm nút vào thanh bên: áp lại thứ tự */
  var hen = null;
  function theoDoi() { var s = side(); if (!s || theoDoi.da) return; theoDoi.da = true;
    try { new MutationObserver(function () { clearTimeout(hen); hen = setTimeout(apDung, 200); }).observe(s, { childList: true }); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { css(); dungNut(); theoDoi(); }); else { css(); dungNut(); theoDoi(); }
})();
/* Trợ lý học */
(function () {
  var M = { id: "thanh-ben", ten: "Sắp xếp thanh bên quản trị", faq: [
    { h: "Đổi thứ tự hoặc ẩn bớt nút ở thanh bên trái trang quản trị?",
      tu: "sap xep thanh ben them nut sua nut xoa nut doi ten doi mau bieu tuong doi thu tu nut an nut thanh tac vu ben trai bo cuc menu quan tri keo tha",
      a: ["Quản trị bấm “⚙️ Sắp xếp” ở cuối thanh bên trái.", "Kéo thả từng dòng (hoặc bấm ↑ ↓) để đổi thứ tự; ✏️ sửa tên, biểu tượng, màu; bỏ tích hoặc 🗑 để ẩn; “+ Thêm nút” để tạo nút mới mở một mục có sẵn; rồi bấm Lưu. “Về mặc định” trả lại như cũ.",
          "Thứ tự lưu trên máy chủ nên mọi máy giống nhau. Nút bị ẩn vẫn mở được từ thẻ ở Tổng quan. Dung lượng, Sao lưu và Thống kê nay nằm trong Tổng quan."] },
    { h: "Dung lượng, Sao lưu, Thống kê ở đâu?", tu: "dung luong sao luu thong ke o dau tong quan khong thay nut",
      a: ["Bấm “Tổng quan” ở thanh bên, các thẻ Dung lượng, Sao lưu (chỉ quản trị) và Thống kê nằm trong phần Quản lý."] }
  ] };
  function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
  try { if (!dk()) addEventListener("hctp:da-nap", function () { dk(); }, { once: true }); } catch (e) {}
})();
