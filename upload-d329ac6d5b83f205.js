/* core/giao-dien-10.js — chọn 1 trong 10 giao diện (24/12/2026). Kèm core/giao-dien-10.css.
   Thầy Phong 08:11: "thiết kế lại khoản 10 giao diện web để muốn thay đổi thì thay đổi và mỗi giao diện là một màu đặc trưng khác nhau
   phong cách khác nhau, các nút bấm cũng khác nhau"; 12:57: cả 10 giao diện trên điện thoại.
   - Mỗi người chọn trên máy mình (lưu localStorage "hctp-gd"), dùng chung trang chủ, trang thi, trang quản trị, app.
   - Quản trị đặt "giao diện mặc định của trang" cho người chưa chọn (bảng cau_hinh, khóa "giao_dien"; SQL mig28 cho mọi người đọc khóa này).
   - Mở hộp chọn: nút Sáng/Tối cũ (trang chủ, cổng đăng nhập quản trị) nay mở hộp chọn; nút 🎨 ở thanh trên trang quản trị, trang thi;
     ô "Giao diện" trong lưới chức năng điện thoại.
   - "Rừng thông" là giao diện cũ, vẫn chọn được sáng hoặc tối. 9 giao diện còn lại tự đặt sáng/tối theo phong cách.
   Script thường (không import). Lỗi ở đây không ảnh hưởng phần khác của trang. */
(function () {
  "use strict";
  if (window.HCTPGD) return;
  var D = document, R = D.documentElement, K_CHON = "hctp-gd", K_MD = "hctp-gd-mac-dinh", K_TOI = "hctp-theme", BUT_CU = ["themeBtn", "gateTheme", "authTheme"];
  var DS = [
    { id: "rung-thong", ten: "Rừng thông", mo: "Giao diện quen thuộc: xanh lá, cam; chọn sáng hoặc tối", che: null, m: "#0f5a3c", xem: ["#f5f8f4", "#ffffff", "#0f5a3c", "#e9801a", "#14261c", "12px", "none"] },
    { id: "bien-xanh", ten: "Biển xanh", mo: "Xanh biển, ngọc; nút viên thuốc bo tròn", che: "light", m: "#0b6fb8", xem: ["#eef6fb", "#ffffff", "linear-gradient(135deg,#1585cc,#0b5f9e)", "#00a3a3", "#0f2740", "999px", "0 4px 10px rgba(11,111,184,.3)"] },
    { id: "hoang-hon", ten: "Hoàng hôn", mo: "Cam đào sang hồng, ấm áp; nút dải màu", che: "light", m: "#c8461d", xem: ["#ffe3d1", "#ffffff", "linear-gradient(120deg,#e8612a,#c2255c)", "#f5a623", "#3a1d12", "10px", "0 4px 10px rgba(226,54,122,.3)"] },
    { id: "dem-neon", ten: "Đêm neon", mo: "Nền tối, đèn xanh điện và hồng; nút viền phát sáng", che: "dark", m: "#22d3ee", xem: ["#07071a", "#10112b", "transparent", "#f472b6", "#ece9ff", "6px", "0 0 0 1.5px #22d3ee,0 0 10px rgba(34,211,238,.7)"] },
    { id: "so-tay", ten: "Sổ tay giấy", mo: "Giấy kem có dòng kẻ, mực xanh; nút viền đậm, bóng cứng", che: "light", m: "#2f5d8a", xem: ["#f6efe0", "#fffaf0", "#2f5d8a", "#c0392b", "#2b2118", "5px", "2px 2px 0 #2b2118"] },
    { id: "hoa-dao", ten: "Hoa anh đào", mo: "Hồng phấn, tím nhạt; bo tròn mềm mại", che: "light", m: "#c2366b", xem: ["#fff5f8", "#ffffff", "linear-gradient(135deg,#d9488a,#b82e62)", "#8e6cf0", "#3b1f2b", "999px", "0 4px 10px rgba(217,70,122,.28)"] },
    { id: "toi-gian", ten: "Tối giản", mo: "Trắng đen, phẳng, nút vuông gọn gàng", che: "light", m: "#111111", xem: ["#fafafa", "#ffffff", "#111111", "#444444", "#111111", "2px", "none"] },
    { id: "ca-phe", ten: "Cà phê Đà Lạt", mo: "Nâu cà phê, caramel, xanh thông; nền tối ấm", che: "dark", m: "#d9a066", xem: ["#1b130e", "#261b14", "linear-gradient(180deg,#e3b07a,#c88a4c)", "#8fb573", "#f3e7da", "10px", "inset 0 1px 0 rgba(255,255,255,.35)"] },
    { id: "keo-ngot", ten: "Kẹo ngọt", mo: "Tím, vàng chanh rực rỡ; nút khối 3D", che: "light", m: "#7c3aed", xem: ["#fff9e6", "#ffffff", "#7c3aed", "#ffb703", "#2a1b4a", "12px", "0 4px 0 #4c1d95"] },
    { id: "kinh-mo", ten: "Kính mờ", mo: "Nền dải tím xanh, thẻ trong suốt mờ như kính", che: "dark", m: "#a78bfa", xem: ["linear-gradient(160deg,#3b2f8f,#0f3a5f)", "rgba(255,255,255,.16)", "rgba(255,255,255,.2)", "#38bdf8", "#f8fafc", "10px", "inset 0 0 0 1px rgba(255,255,255,.5)"] }
  ];
  var THEO_ID = {}; DS.forEach(function (g) { THEO_ID[g.id] = g; });
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function hopLe(id) { return !!(id && THEO_ID[id]); }
  function dangDung() { var c = lsGet(K_CHON); if (hopLe(c)) return c; var m = lsGet(K_MD); return hopLe(m) ? m : "rung-thong"; }
  function laToi() { var t = R.getAttribute("data-theme"); return t === "dark" || (!t && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
  function datMauThanh(m) { var e = D.querySelector('meta[name="theme-color"]'); if (e) e.setAttribute("content", m); }
  function ap(id) {
    var g = THEO_ID[id] || THEO_ID["rung-thong"];
    if (g.id === "rung-thong") {
      R.removeAttribute("data-gd");
      var t = lsGet(K_TOI); if (t === "light" || t === "dark") R.setAttribute("data-theme", t); else R.removeAttribute("data-theme");
      datMauThanh(laToi() ? "#0c1511" : "#0f5a3c");
    } else {
      R.setAttribute("data-gd", g.id); R.setAttribute("data-theme", g.che);
      datMauThanh(g.che === "dark" ? g.xem[0].indexOf("gradient") >= 0 ? "#1e1b4b" : g.xem[0] : g.m);
    }
    try { D.dispatchEvent(new CustomEvent("hctp:giao-dien", { detail: { id: g.id } })); } catch (e) {}
    capNhatNut(); return g.id;
  }
  ap(dangDung());
  /* tệp khác (nút sáng/tối cũ, trang-chu.js nạp sau) đặt lại data-theme: giữ đúng sáng/tối của giao diện đang dùng */
  if (window.MutationObserver) new MutationObserver(function () {
    var g = THEO_ID[R.getAttribute("data-gd") || ""]; if (g && g.che && R.getAttribute("data-theme") !== g.che) R.setAttribute("data-theme", g.che);
  }).observe(R, { attributes: true, attributeFilter: ["data-theme", "data-gd"] });

  /* ---------- mặc định của trang (quản trị đặt) ---------- */
  function sb() { var H = window.HCTP; return H && H.sb && typeof H.sb.from === "function" ? H.sb : null; }
  var daDocMD = false;
  function docMacDinh() {
    var c = sb(); if (!c || daDocMD) return !!c; daDocMD = true;
    try {
      Promise.resolve(c.from("cau_hinh").select("v").eq("k", "giao_dien").maybeSingle()).then(function (r) {
        var id = r && !r.error && r.data && r.data.v && r.data.v.mac_dinh;
        if (!hopLe(id)) id = null;
        var cu = lsGet(K_MD); lsSet(K_MD, id);
        if (cu !== id && !hopLe(lsGet(K_CHON))) ap(dangDung());
      }, function () {});
    } catch (e) {}
    return true;
  }
  (function cho(n) { if (docMacDinh()) return; if (n < 80) setTimeout(function () { cho(n + 1); }, 250); })(0);
  async function luuMacDinh(id) {
    var c = sb(); if (!c) throw new Error("Chưa kết nối máy chủ.");
    var v = { mac_dinh: id, luc: new Date().toISOString() };
    var r = await c.from("cau_hinh").upsert({ k: "giao_dien", v: v, cap_nhat: v.luc }).select("k");
    if (r.error) throw r.error; lsSet(K_MD, id);
  }
  function laQT() { var n = window.HCTP && window.HCTP.nguoi; return !!(n && n.quan_tri); }

  /* ---------- hộp chọn ---------- */
  var nen = null, baoT = null;
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function xemTruoc(g) {
    var x = g.xem, w = el("span", "gd10-xem"); w.style.background = x[0]; w.setAttribute("aria-hidden", "true");
    var a = el("i"); a.style.background = x[4]; a.style.opacity = ".75"; w.appendChild(a);
    var the = el("span", "gd10-the"); the.style.background = x[1]; the.style.borderRadius = x[5] === "999px" ? "14px" : x[5];
    if (g.id === "so-tay") { the.style.border = "1.5px solid #2b2118"; the.style.boxShadow = "2px 2px 0 #2b2118"; }
    if (g.id === "keo-ngot") { the.style.border = "2px solid #2a1b4a"; the.style.boxShadow = "0 3px 0 #2a1b4a"; }
    if (g.id === "dem-neon") the.style.boxShadow = "0 0 0 1px rgba(34,211,238,.4)";
    var b2 = el("i"); b2.style.background = x[3]; b2.style.width = "45%"; b2.style.height = "7px"; the.appendChild(b2);
    var nut = el("span", "gd10-nut", "Bắt đầu"); nut.style.background = x[2]; nut.style.borderRadius = x[5]; nut.style.boxShadow = x[6];
    nut.style.color = g.id === "dem-neon" ? "#a5f3fc" : g.id === "toi-gian" || g.che !== "dark" || g.id === "kinh-mo" ? "#fff" : "#1b130e";
    if (g.id === "so-tay") nut.style.border = "1.5px solid #2b2118";
    the.appendChild(nut); w.appendChild(the); return w;
  }
  function bao(t) { if (!baoT) return; baoT.textContent = t || ""; baoT.hidden = !t; }
  function veHop() {
    var hop = nen.querySelector(".gd10-luoi"); hop.textContent = ""; var id = dangDung(), rieng = hopLe(lsGet(K_CHON));
    DS.forEach(function (g) {
      var o = el("div", "gd10-o"); o.tabIndex = 0; o.setAttribute("role", "button"); o.dataset.gd = g.id; o.style.setProperty("--gd10-m", g.m);
      o.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target === o) { e.preventDefault(); chon(g.id); } });
      o.setAttribute("aria-pressed", String(g.id === id)); o.setAttribute("aria-label", "Giao diện " + g.ten + ": " + g.mo);
      o.append(xemTruoc(g), el("b", "", g.ten), el("small", "", g.mo));
      if (g.id === "rung-thong") {
        var s = el("span", "gd10-sang"), toi = laToi() && id === "rung-thong";
        [["Sáng", "light"], ["Tối", "dark"]].forEach(function (p) {
          var b = el("button", "", p[0]); b.type = "button"; b.setAttribute("aria-pressed", String(id === "rung-thong" && (p[1] === "dark") === toi));
          b.addEventListener("click", function (e) { e.stopPropagation(); lsSet(K_TOI, p[1]); chon("rung-thong"); }); s.appendChild(b);
        });
        o.appendChild(s);
      }
      o.addEventListener("click", function () { chon(g.id); });
      hop.appendChild(o);
    });
    var bMD = nen.querySelector(".gd10-md"), bTheoTrang = nen.querySelector(".gd10-theo");
    bMD.hidden = !laQT(); bTheoTrang.hidden = !rieng;
    var md = lsGet(K_MD); nen.querySelector(".gd10-chan p").textContent = "Giao diện lưu trên máy này, dùng cho trang chủ, trang thi, trang quản trị và app." +
      (md && THEO_ID[md] ? " Mặc định của trang: " + THEO_ID[md].ten + "." : "");
  }
  function chon(id) {
    lsSet(K_CHON, id); ap(id); veHop(); bao("Đã đổi sang giao diện " + THEO_ID[id].ten + ".");
    var o = nen && nen.querySelector('.gd10-o[data-gd="' + id + '"]'); if (o) try { o.focus({ preventScroll: true }); } catch (e) {}
  }
  function taoHop() {
    if (nen) return nen;
    nen = el("div", "gd10-nen"); nen.hidden = true;
    var hop = el("div", "gd10-hop"); hop.setAttribute("role", "dialog"); hop.setAttribute("aria-modal", "true"); hop.setAttribute("aria-labelledby", "gd10Td");
    var dau = el("div", "gd10-dau"), td = el("h2", "", "🎨 Chọn giao diện"); td.id = "gd10Td";
    var x = el("button", "gd10-dong", "✕"); x.type = "button"; x.setAttribute("aria-label", "Đóng"); x.addEventListener("click", dong);
    dau.append(td, x);
    var mo = el("p", "gd10-mo", "Bấm một giao diện để đổi ngay. Mỗi giao diện có màu, kiểu nút và bố cục điện thoại riêng.");
    var luoi = el("div", "gd10-luoi");
    var chan = el("div", "gd10-chan"), p = el("p");
    var bTheo = el("button", "phu gd10-theo", "Dùng giao diện mặc định của trang"); bTheo.type = "button";
    bTheo.addEventListener("click", function () { lsSet(K_CHON, null); ap(dangDung()); veHop(); bao("Đã về giao diện mặc định của trang."); });
    var bMD = el("button", "gd10-md", "Đặt làm mặc định cho cả trang"); bMD.type = "button";
    bMD.addEventListener("click", async function () {
      var id = dangDung(); bMD.disabled = true;
      try { await luuMacDinh(id); bao("Đã đặt " + THEO_ID[id].ten + " làm giao diện mặc định. Ai chưa tự chọn giao diện sẽ thấy giao diện này khi mở trang."); veHop(); }
      catch (e) { bao(/does not exist|schema cache|42P01|row-level|permission/i.test(String((e && (e.message || e.code)) || "")) ? "Máy chủ chưa cho lưu giao diện mặc định. Thầy duyệt thẻ Supabase (mig28) là dùng được." : "Chưa lưu được: " + ((e && e.message) || e)); }
      finally { bMD.disabled = false; }
    });
    var nut = el("span"); nut.style.display = "flex"; nut.style.gap = "8px"; nut.style.flexWrap = "wrap"; nut.append(bTheo, bMD);
    chan.append(p, nut);
    baoT = el("p", "gd10-bao"); baoT.hidden = true; baoT.setAttribute("role", "status");
    hop.append(dau, mo, luoi, baoT, chan); nen.appendChild(hop);
    nen.addEventListener("click", function (e) { if (e.target === nen) dong(); });
    nen.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); dong(); return; }
      if (e.key === "Tab") { var f = [].slice.call(hop.querySelectorAll("button:not([hidden]):not(:disabled),.gd10-o")); if (!f.length) return;
        var a = f[0], z = f[f.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    D.body.appendChild(nen); return nen;
  }
  var truoc = null;
  function mo() { taoHop(); bao(""); veHop(); truoc = D.activeElement; nen.hidden = false; D.body.style.overflow = "hidden";
    var o = nen.querySelector('.gd10-o[aria-pressed="true"]') || nen.querySelector(".gd10-o"); if (o) try { o.focus({ preventScroll: true }); } catch (e) {} }
  function dong() { if (!nen || nen.hidden) return; nen.hidden = true; D.body.style.overflow = ""; if (truoc && truoc.focus) try { truoc.focus({ preventScroll: true }); } catch (e) {} }

  /* ---------- nút mở hộp chọn ---------- */
  function capNhatNut() {
    BUT_CU.forEach(function (id) { var b = D.getElementById(id); if (!b) return; b.setAttribute("aria-label", "Chọn giao diện"); b.title = "Chọn giao diện";
      var tx = b.querySelector(".tx"); if (tx && tx.textContent !== "Giao diện") tx.textContent = "Giao diện"; });
  }
  /* bắt trước nút Sáng/Tối cũ (pha bắt): mở hộp chọn thay vì chỉ đổi sáng tối */
  D.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("#" + BUT_CU.join(",#")); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); mo();
  }, true);
  function themNutTren() {
    if (D.getElementById("gd10Tren")) return;
    var noi = D.querySelector('.top-in a.tbtn[href="./"]') || D.querySelector(".top-in .go-top"); if (!noi) return;
    var b = el("button", "tbtn icb gd10-tbtn", "🎨"); b.type = "button"; b.id = "gd10Tren"; b.title = "Chọn giao diện"; b.setAttribute("aria-label", "Chọn giao diện");
    b.addEventListener("click", mo); noi.parentNode.insertBefore(b, noi);
  }
  /* ô "Giao diện" trong lưới chức năng điện thoại (mod/trang-chu/app-dt.js vẽ lại lưới khi tìm, nên gắn lại sau mỗi lần vẽ) */
  function boDau(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
  var SVG_GD = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8l-.4-.9c-.5-1 .2-2.3 1.4-2.3H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.2" r="1.2"/></svg>';
  function themOLuoi() {
    var luoi = D.querySelector("#appDT .app-luoi"); if (!luoi || luoi.querySelector('[data-k="gd"]')) return;
    var tim = D.querySelector("#appDT .app-tim"), q = boDau(tim ? tim.value : "").trim();
    if (q && boDau("Giao diện doi giao dien mau sac chu de sang toi").indexOf(q) < 0) return;
    var r = luoi.querySelector(".app-rong"); if (r) r.remove();
    var b = el("button", "app-o"); b.type = "button"; b.dataset.k = "gd"; b.setAttribute("aria-label", "Giao diện");
    var ic = el("span", "app-ic"); ic.style.background = "linear-gradient(145deg,#f59e0b,#db2777)"; ic.innerHTML = SVG_GD;
    b.append(ic, el("span", "app-tn", "Giao diện")); b.addEventListener("click", mo); luoi.appendChild(b);
  }
  var gan = 0;
  function ganNut() {
    capNhatNut(); themNutTren(); themOLuoi();
    var luoi = D.querySelector("#appDT .app-luoi");
    if (luoi && !luoi.__gd10 && window.MutationObserver) { luoi.__gd10 = true; new MutationObserver(function () { if (!luoi.querySelector('[data-k="gd"]')) themOLuoi(); }).observe(luoi, { childList: true }); }
    if (++gan < 40 && (!luoi || !D.getElementById("gd10Tren"))) setTimeout(ganNut, 500);
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", ganNut); else ganNut();
  /* đổi ở thẻ khác của trang: theo luôn */
  window.addEventListener("storage", function (e) { if (e.key === K_CHON || e.key === K_MD || e.key === K_TOI) ap(dangDung()); });

  /* ---------- hỏi đáp (Trung tâm trợ giúp, Trợ lý) ---------- */
  var FAQ = [{ h: "Đổi giao diện (màu, kiểu nút) của trang thế nào?", tu: "doi giao dien chon giao dien mau sac chu de sang toi nen toi theme 10 giao dien bien xanh hoang hon dem neon so tay hoa dao toi gian ca phe keo ngot kinh mo",
    a: ["Bấm nút “Giao diện” trên thanh trên cùng (điện thoại: ô 🎨 “Giao diện” trong lưới chức năng; trang quản trị, trang thi: nút 🎨). Bấm một trong 10 giao diện để đổi ngay.",
        "10 giao diện: Rừng thông (giao diện cũ, có sáng và tối), Biển xanh, Hoàng hôn, Đêm neon, Sổ tay giấy, Hoa anh đào, Tối giản, Cà phê Đà Lạt, Kẹo ngọt, Kính mờ. Mỗi giao diện có màu, kiểu nút và bố cục điện thoại riêng.",
        "Giao diện lưu trên máy em, dùng chung cho trang chủ, trang thi, trang quản trị và app. Bấm “Dùng giao diện mặc định của trang” để về giao diện thầy đặt cho cả trang."] }];
  var TL = [{ t: "Đổi giao diện, đặt giao diện mặc định cho cả trang", go: "home", k: "doi giao dien chon giao dien mau trang theme mac dinh ca trang 10 giao dien sang toi bien xanh dem neon kinh mo",
    b: "Bấm nút 🎨 trên thanh trên cùng để mở hộp “Chọn giao diện” (10 giao diện, mỗi cái màu, kiểu nút, bố cục điện thoại riêng). Bấm một giao diện là đổi ngay trên máy này.\n• Quản trị: chọn xong bấm “Đặt làm mặc định cho cả trang”; ai chưa tự chọn sẽ thấy giao diện đó.\n• “Dùng giao diện mặc định của trang”: bỏ lựa chọn riêng của máy này.\n• Rừng thông là giao diện cũ, có nút Sáng / Tối." }];
  function dangKy() {
    var H = window.HCTP, ok = false;
    if (H && typeof H.dangKyModule === "function") { try { H.dangKyModule({ id: "giao-dien-10", ten: "Giao diện", faq: FAQ }); ok = true; } catch (e) {} }
    if (window.TROLY && typeof window.TROLY.them === "function") { try { window.TROLY.them(TL); ok = true; } catch (e) {} }
    return ok;
  }
  (function cho2(n) { if (dangKy()) return; if (n < 60) setTimeout(function () { cho2(n + 1); }, 300); })(0);

  window.HCTPGD = { DS: DS, dangDung: dangDung, ap: function (id) { if (!hopLe(id)) return false; lsSet(K_CHON, id); return ap(id); }, mo: mo, dong: dong };
})();
