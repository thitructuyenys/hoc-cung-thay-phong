/* Thư viện hiển thị công thức/định dạng câu hỏi (dùng chung thi + quản trị). Tách từ thi.html, đợt B 21/12/2026. */
/* Hiển thị nội dung câu hỏi: chữ thường hoặc HTML của bộ soạn thảo, kèm công thức toán. Dùng chung cho trang thi và trang quản trị. */
(function (root) {
  var TAGS = { P: 1, BR: 1, STRONG: 1, B: 1, EM: 1, I: 1, U: 1, S: 1, SUB: 1, SUP: 1, CODE: 1, PRE: 1, UL: 1, OL: 1, LI: 1, BLOCKQUOTE: 1, SPAN: 1, DIV: 1, MARK: 1,
    TABLE: 1, THEAD: 1, TBODY: 1, TFOOT: 1, TR: 1, TD: 1, TH: 1, COLGROUP: 1, COL: 1, IMG: 1, H1: 1, H2: 1, H3: 1, A: 1 };
  var MAU = /^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+%?\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(,\s*[\d.]+\s*)?\)|[a-z]{3,20})$/i;
  var ANH = /^(https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/[^"'<>\s]+|data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+\/=]+)$/i;
  function kieuSach(tag, st) { // chỉ giữ căn lề, màu chữ, màu nền
    var out = []; String(st || "").split(";").forEach(function (d) { var i = d.indexOf(":"); if (i < 0) return; var k = d.slice(0, i).trim().toLowerCase(), v = d.slice(i + 1).trim();
      if (k === "text-align" && /^(left|center|right|justify)$/i.test(v) && /^(P|DIV|TD|TH|LI|H1|H2|H3)$/.test(tag)) out.push(k + ":" + v.toLowerCase());
      else if (k === "line-height" && /^(1|1\.15|1\.5|2)$/.test(v) && /^(P|H1|H2|H3|LI)$/.test(tag)) out.push(k + ":" + v);
      else if (k === "margin-left" && /^\d{1,3}px$/.test(v) && /^(P|H1|H2|H3)$/.test(tag)) out.push(k + ":" + v);
      else if (k === "font-size" && /^\d{1,2}(\.5)?pt$/.test(v) && tag === "SPAN") out.push(k + ":" + v);
      else if (k === "font-family" && /^[a-z0-9 ,"'-]{1,80}$/i.test(v) && tag === "SPAN") out.push(k + ":" + v);
      else if ((k === "color" || k === "background-color") && MAU.test(v) && /^(SPAN|MARK|TD|TH)$/.test(tag)) out.push(k + ":" + v); });
    return out.join(";"); }
  var RE_TEX = /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$/;
  function laHtml(s) { return /^\s*<(p|ul|ol|pre|h[1-6]|blockquote|div|table)[\s>]/i.test(s || ""); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function sach(html) {
    var tpl = document.createElement("template"); tpl.innerHTML = html;
    (function walk(n) {
      var c = n.firstChild;
      while (c) {
        var nx = c.nextSibling;
        if (c.nodeType === 1) {
          if (!TAGS[c.tagName]) {
            if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|svg|SVG|MATH|TEMPLATE|LINK|META)$/.test(c.tagName)) { n.removeChild(c); }
            else { walk(c); while (c.firstChild) n.insertBefore(c.firstChild, c); n.removeChild(c); }
          } else {
            var keep = {};
            if ((c.tagName === "SPAN" || c.tagName === "DIV") && /^(inline-math|block-math)$/.test(c.getAttribute("data-type") || "")) { keep["data-type"] = c.getAttribute("data-type"); keep["data-latex"] = c.getAttribute("data-latex") || ""; }
            var st = kieuSach(c.tagName, c.getAttribute("style"));
            if (st) keep.style = st;
            if (c.tagName === "TD" || c.tagName === "TH") ["colspan", "rowspan"].forEach(function (a) { var v = parseInt(c.getAttribute(a), 10); if (v > 1 && v <= 60) keep[a] = String(v); });
            if (c.tagName === "A") { var hr = (c.getAttribute("href") || "").trim(); if (/^(https?:\/\/|mailto:)[^\s<>"]+$/i.test(hr)) { keep.href = hr; keep.target = "_blank"; keep.rel = "noopener noreferrer"; } }
            if (c.tagName === "IMG") { var src = (c.getAttribute("src") || "").trim(); if (!ANH.test(src)) { n.removeChild(c); c = nx; continue; } keep.src = src; keep.alt = (c.getAttribute("alt") || "Hình").slice(0, 120); keep.loading = "lazy"; }
            for (var i = c.attributes.length - 1; i >= 0; i--) c.removeAttribute(c.attributes[i].name);
            for (var k in keep) c.setAttribute(k, keep[k]);
            if (keep["data-type"]) c.textContent = ""; else walk(c);
          }
        } else if (c.nodeType !== 3) n.removeChild(c);
        c = nx;
      }
    })(tpl.content);
    var d = document.createElement("div"); d.appendChild(tpl.content); return d.innerHTML;
  }
  function html(s) { s = s == null ? "" : String(s); return laHtml(s) ? sach(s) : esc(s).replace(/\n/g, "<br>"); }
  var toanP = null;
  function taiToan() { if (!toanP) toanP = import(new URL("toan.js", document.baseURI).href).catch(function (e) { toanP = null; throw e; }); return toanP; }
  function coToan(s) { s = String(s || ""); return s.indexOf("data-latex") >= 0 || RE_TEX.test(s); }
  function vao(el, s) { s = s == null ? "" : String(s); el.innerHTML = html(s); el.classList.add("rt"); if (coToan(s)) taiToan().then(function (m) { m.veToan(el); }).catch(function () {}); return el; }
  function veTrong(rootEl) { if (rootEl && coToan(rootEl.innerHTML)) return taiToan().then(function (m) { m.veToan(rootEl); }).catch(function () {}); return Promise.resolve(); }
  function vanBan(s) {
    s = s == null ? "" : String(s); if (!laHtml(s)) return s;
    var tpl = document.createElement("template"); tpl.innerHTML = s;
    tpl.content.querySelectorAll("[data-latex]").forEach(function (e) { e.textContent = "$" + e.getAttribute("data-latex") + "$"; });
    tpl.content.querySelectorAll("td,th").forEach(function (e) { e.appendChild(document.createTextNode(" ")); });
    tpl.content.querySelectorAll("img").forEach(function (e) { e.replaceWith(document.createTextNode("[hình]")); });
    tpl.content.querySelectorAll("p,li,br,div,pre,tr,h1,h2,h3").forEach(function (e) { e.appendChild(document.createTextNode("\n")); });
    return tpl.content.textContent.replace(/\n+$/, "").replace(/\n{2,}/g, "\n");
  }
  function rong(s) { return !vanBan(s).trim(); }
  root.HT = { laHtml: laHtml, sach: sach, html: html, vao: vao, veTrong: veTrong, vanBan: vanBan, rong: rong, coToan: coToan, taiToan: taiToan };
})(window);
