/* Nút Hỗ trợ nổi + Trợ lý trang chủ.
   Tách từ index.html (đợt B, 21/12/2026). Mỗi khối chạy riêng trong try/catch: một khối lỗi không làm hỏng khối khác. */

/* ---- khối dòng 1227 ---- */
try {
(function () {
  var wrap = document.getElementById("hoTro"); if (!wrap) return;
  var btn = document.getElementById("hsBtn"), pop = document.getElementById("hsPop"), tl = document.getElementById("tlHome"), body = document.getElementById("tlhBody");
  function q(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function web(a, h) { if (a && /^https?:\/\/[^\s"'<>]+$/i.test(h || "")) a.setAttribute("href", h); }
  /* Đồng bộ link Facebook/Zalo và mã QR với chân trang (chân trang lấy từ cấu hình quản trị) */
  function dongBo(fb, zalo) {
    var so = q(".ft .ft-soc a");
    fb = fb || (so[0] && so[0].getAttribute("href")); zalo = zalo || (so[1] && so[1].getAttribute("href"));
    q('[data-hs="fb"]', wrap).forEach(function (a) { web(a, fb); });
    q('[data-hs="zalo"]', wrap).forEach(function (a) { web(a, zalo); });
    var img = document.querySelector(".ft .ft-qr img"), qr = wrap.querySelector(".hs-qr");
    if (qr) { var src = img && img.getAttribute("src"); if (src && /^data:image\//.test(src)) { if (qr.getAttribute("src") !== src) qr.setAttribute("src", src); qr.hidden = false; } else qr.hidden = true; }
  }
  window.hctpHoTroLink = dongBo;
  dongBo();
  function moMenu() { dongTL(); pop.hidden = false; btn.setAttribute("aria-expanded", "true"); var f = pop.querySelector(".hs-it"); if (f) f.focus(); }
  function dongMenu(veNut) { if (pop.hidden) return; pop.hidden = true; btn.setAttribute("aria-expanded", "false"); if (veNut) btn.focus(); }
  btn.addEventListener("click", function () { pop.hidden ? moMenu() : dongMenu(); });
  pop.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a.hs-it"); if (a) dongMenu(); });
  pop.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    var it = q(".hs-it", pop), i = it.indexOf(document.activeElement); e.preventDefault();
    it[(i + (e.key === "ArrowDown" ? 1 : it.length - 1)) % it.length].focus();
  });
  document.addEventListener("mousedown", function (e) { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) dongMenu(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!pop.hidden) dongMenu(true); else if (!tl.hidden) dongTL(true);
  });
  /* ---- Trợ lý: tìm trong mục Câu hỏi thường gặp ---- */
  function bo(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
  function faq() { return q("#v-tro-giup .faq details").map(function (d) { var s = d.querySelector("summary"), c = d.querySelector("div"); return { h: s ? s.textContent.trim() : "", a: c ? q("p", c).map(function (p) { return p.textContent.trim(); }) : [], tu: d.getAttribute("data-tu") || "" }; }).filter(function (x) { return x.h; }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var o;
  function danhSach(tu) {
    var ds = faq(), w = bo(tu).split(/\s+/).filter(function (x) { return x.length > 1; });
    if (w.length) ds = ds.map(function (x) { var t = bo(x.h + " " + x.a.join(" ") + " " + (x.tu || "")), d = 0; w.forEach(function (k) { if (t.indexOf(k) >= 0) d++; }); return { x: x, d: d }; }).filter(function (r) { return r.d; }).sort(function (a, b) { return b.d - a.d; }).map(function (r) { return r.x; });
    q(".tlh-q,.tlh-a,.tlh-rong,.tlh-lai", body).forEach(function (n) { n.remove(); });
    if (!ds.length) body.appendChild(el("p", "tlh-rong", "Chưa có câu trả lời sẵn. Em nhắn thầy qua Facebook hoặc Zalo nhé."));
    ds.forEach(function (x) { var b = el("button", "tlh-q", x.h); b.type = "button"; b.addEventListener("click", function () { traLoi(x); }); body.appendChild(b); });
  }
  function traLoi(x) {
    q(".tlh-q,.tlh-a,.tlh-rong,.tlh-lai", body).forEach(function (n) { n.remove(); });
    var a = el("div", "tlh-a"); a.appendChild(el("p", "", x.h)).style.fontWeight = "700"; x.a.forEach(function (t) { a.appendChild(el("p", "", t)); });
    var l = el("button", "tlh-q tlh-lai", "← Xem câu hỏi khác"); l.type = "button"; l.addEventListener("click", function () { danhSach(o.value); o.focus(); });
    body.append(a, l); l.focus();
  }
  function moTL() {
    dongMenu(); dongBo();
    if (!o) { o = el("input"); o.type = "search"; o.placeholder = "Em cần hỏi gì? Ví dụ: quên mật khẩu"; o.setAttribute("aria-label", "Gõ câu hỏi"); o.addEventListener("input", function () { danhSach(o.value); }); body.appendChild(o); }
    o.value = ""; danhSach(""); tl.hidden = false; btn.hidden = true; setTimeout(function () { o.focus(); }, 30);
  }
  function dongTL(veNut) { if (tl.hidden) return; tl.hidden = true; btn.hidden = false; if (veNut) btn.focus(); }
  window.hctpTroLy = { mo: moTL, dong: dongTL };
  document.getElementById("hsTroLy").addEventListener("click", moTL);
  document.getElementById("tlhClose").addEventListener("click", function () { dongTL(true); });
  document.getElementById("tlhAll").addEventListener("click", function () { dongTL(); });
})();
} catch (e) { try { console.error("[ho-tro] khối 1227", e); } catch (x) {} }

try { if (window.HCTP && typeof window.HCTP.dangKyModule === "function") window.HCTP.dangKyModule({ id: "ho-tro", ten: "N\u00fat H\u1ed7 tr\u1ee3 n\u1ed5i + Tr\u1ee3 l\u00fd trang ch\u1ee7" }); } catch (e) {}
