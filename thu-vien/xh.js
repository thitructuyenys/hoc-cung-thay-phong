/* Thư viện xử lý hình/định dạng (dùng chung thi + quản trị). Tách từ thi.html, đợt B 21/12/2026. */
/* Bảng xếp hạng sau lượt thi: bục vinh danh top 3, pháo giấy, nhạc vui tự tạo bằng Web Audio (không dùng bài hát có bản quyền) */
window.XH = (() => {
  const css = `
.xh-back{position:fixed;inset:0;z-index:9000;background:rgba(15,23,42,.72);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}
.xh-back[hidden]{display:none}
.xh{position:relative;width:min(860px,100%);background:var(--bg,#fff);color:var(--ink,#111);border-radius:22px;box-shadow:0 20px 60px rgba(0,0,0,.35);padding:22px 20px 18px;overflow:hidden}
.xh h2{margin:0 40px 2px 0;font-size:1.45rem}.xh .xh-sub{color:var(--muted,#667);font-size:.92rem;margin-bottom:10px}
.xh-x{position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:50%;border:0;background:var(--soft,#eef);font-size:1.3rem;cursor:pointer;color:inherit}
.xh-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:12px}
.xh-bar .xh-chip{border:1.5px solid var(--line,#ccd);background:transparent;border-radius:999px;padding:4px 12px;font-weight:700;cursor:pointer;color:inherit;font-size:.86rem}
.xh-bar .xh-chip[aria-pressed=true]{background:var(--brand,#2563eb);border-color:var(--brand,#2563eb);color:#fff}
.xh-bar .xh-nhac{margin-left:auto}
.xh-loi{background:linear-gradient(90deg,#fde68a,#fbcfe8,#bfdbfe);color:#1f2937;border-radius:14px;padding:10px 14px;font-weight:800;text-align:center;margin-bottom:12px;animation:xhNay .9s ease-in-out infinite alternate}
.xh-pod{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:10px;align-items:end;margin:6px 0 14px}
.xh-p{text-align:center;border-radius:16px 16px 10px 10px;padding:12px 8px 10px;color:#1f2937;position:relative;opacity:0;transform:translateY(30px);animation:xhLen .7s cubic-bezier(.2,1.4,.4,1) forwards}
.xh-p .xh-hc{font-size:2.1rem;line-height:1}.xh-p b{display:block;font-size:1.02rem;margin-top:4px;overflow-wrap:anywhere}.xh-p .xh-l{font-size:.82rem;opacity:.8}
.xh-p .xh-d{display:inline-block;margin-top:6px;background:rgba(255,255,255,.7);border-radius:999px;padding:2px 10px;font-weight:800}
.xh-p .xh-t{font-size:.78rem;opacity:.8;margin-top:3px}
.xh-p1{background:linear-gradient(180deg,#fde047,#f59e0b);min-height:190px;animation-delay:.9s}
.xh-p2{background:linear-gradient(180deg,#e5e7eb,#9ca3af);min-height:160px;animation-delay:.5s}
.xh-p3{background:linear-gradient(180deg,#fed7aa,#d97706);min-height:140px;animation-delay:.2s}
.xh-p.em{outline:4px solid var(--brand,#2563eb);outline-offset:2px}
.xh-p .xh-them{font-size:.78rem;margin-top:4px}
.xh-ds{width:100%;border-collapse:collapse;font-size:.93rem}
.xh-ds th,.xh-ds td{padding:7px 8px;border-bottom:1px solid var(--line,#dde);text-align:left}
.xh-ds th{color:var(--muted,#667);font-size:.8rem;font-weight:700}
.xh-ds td.n,.xh-ds th.n{text-align:right;white-space:nowrap}
.xh-ds tr.em td{background:rgba(37,99,235,.1);font-weight:700}
.xh-ghi{color:var(--muted,#667);font-size:.84rem;margin-top:10px}
.xh-trong{text-align:center;color:var(--muted,#667);padding:30px 0}
.xh canvas{position:absolute;inset:0;pointer-events:none;width:100%;height:100%}
@keyframes xhLen{to{opacity:1;transform:none}}
@keyframes xhNay{from{transform:scale(1)}to{transform:scale(1.03)}}
@media (max-width:560px){.xh-pod{grid-template-columns:1fr;}.xh-p{min-height:auto!important}.xh-p1{order:-1}}
@media (prefers-reduced-motion:reduce){.xh-p,.xh-loi{animation:none;opacity:1;transform:none}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const back = document.createElement("div"); back.className = "xh-back"; back.hidden = true;
  back.innerHTML = '<div class="xh" role="dialog" aria-modal="true" aria-labelledby="xhT"><canvas aria-hidden="true"></canvas><button class="xh-x" type="button" aria-label="Đóng bảng xếp hạng">×</button><h2 id="xhT"></h2><div class="xh-sub"></div><div class="xh-bar"></div><div class="xh-nd"></div></div>';
  document.body.appendChild(back);
  const box = back.querySelector(".xh"), cv = back.querySelector("canvas"), T = back.querySelector("#xhT"), SUB = back.querySelector(".xh-sub"), BAR = back.querySelector(".xh-bar"), ND = back.querySelector(".xh-nd");
  let rows = [], nhom = "", tatNhac = false, truoc = null;
  try { tatNhac = localStorage.getItem("xh-tat-nhac") === "1"; } catch {}
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const num = (v) => (v == null ? "–" : (Math.round(Number(v) * 100) / 100).toLocaleString("vi-VN"));
  const gio = (s) => { s = Math.max(0, s | 0); const m = Math.floor(s / 60); return m >= 60 ? Math.floor(m / 60) + " giờ " + (m % 60) + " phút" : m ? m + " phút" + (s % 60 ? " " + (s % 60) + " giây" : "") : (s % 60) + " giây"; };
  const HC = ["🥇", "🥈", "🥉"];

  /* ---------- nhạc: giai điệu vui tự soạn, phát bằng Web Audio ---------- */
  let ac = null, nhacTat = null;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // [nốt MIDI, số phách] — đoạn nhạc ngắn tự viết, giọng Đô trưởng, nhịp nhanh
  const GIAI = [[67, .5], [72, .5], [76, .5], [79, 1], [76, .5], [79, 1],
    [77, .5], [76, .5], [74, .5], [76, .5], [72, 1], [0, 1],
    [74, .5], [76, .5], [77, .5], [81, 1], [79, .5], [77, .5], [76, .5],
    [74, .5], [71, .5], [74, .5], [79, .5], [72, 2]]; // 16 phách
  const NEN = [[48, 4], [53, 4], [55, 4], [48, 4]]; // bè trầm Đô - Fa - Son - Đô, 16 phách
  function phat() {
    if (tatNhac) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      dungNhac(); const bpm = 152, ph = 60 / bpm, t0 = ac.currentTime + .08, tong = ac.createGain(); tong.gain.value = .16; tong.connect(ac.destination);
      const not = (m, t, d, kieu, to) => { if (!m) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = kieu; o.frequency.value = hz(m);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + d * .95); o.connect(g); g.connect(tong); o.start(t); o.stop(t + d); };
      for (let lap = 0; lap < 2; lap++) {
        let t = t0 + lap * 16 * ph; GIAI.forEach(([m, b]) => { not(m, t, b * ph, "square", .55); not(m ? m + 12 : 0, t, Math.min(b, .5) * ph, "triangle", .25); t += b * ph; });
        t = t0 + lap * 16 * ph; NEN.forEach(([m, b]) => { for (let k = 0; k < b * 2; k++) not(k % 2 ? m + 7 : m, t + k * ph / 2, ph / 2, "triangle", .7); t += b * ph; });
        for (let k = 0; k < 32; k++) { const tk = t0 + lap * 16 * ph + k * ph / 2, n = ac.createBufferSource(), buf = ac.createBuffer(1, 2205, 44100), d = buf.getChannelData(0); // tiếng phách nhẹ
          for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3) * (k % 2 ? .25 : .5); n.buffer = buf; n.connect(tong); n.start(tk); }
      }
      const ketThuc = t0 + 32 * ph; nhacTat = () => { try { tong.gain.cancelScheduledValues(ac.currentTime); tong.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => tong.disconnect(), 300); } catch {} };
      setTimeout(() => { nhacTat = null; veNutNhac(); }, (ketThuc - ac.currentTime) * 1000 + 200);
    } catch {}
    veNutNhac();
  }
  function dungNhac() { if (nhacTat) { nhacTat(); nhacTat = null; } }

  /* ---------- pháo giấy ---------- */
  let hat = [], raf = 0;
  function phao() {
    if (!cv.getContext || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const r = box.getBoundingClientRect(); cv.width = r.width; cv.height = Math.max(r.height, 400);
    const mau = ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#facc15", "#14b8a6"];
    for (let i = 0; i < 160; i++) hat.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .6, vx: (Math.random() - .5) * 2.2, vy: 2 + Math.random() * 3.2, g: Math.random() * 6.28, vg: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: mau[i % mau.length] });
    if (!raf) ve();
  }
  function ve() {
    const c = cv.getContext("2d"); if (!c) { hat = []; raf = 0; return; } c.clearRect(0, 0, cv.width, cv.height);
    hat = hat.filter((p) => p.y < cv.height + 20);
    hat.forEach((p) => { p.x += p.vx; p.y += p.vy; p.g += p.vg; c.save(); c.translate(p.x, p.y); c.rotate(p.g); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore(); });
    raf = hat.length && !back.hidden ? requestAnimationFrame(ve) : 0; if (!raf) c.clearRect(0, 0, cv.width, cv.height);
  }

  /* ---------- xếp hạng ---------- */
  function xep(list) { // xếp lại theo điểm (cao trước), cùng điểm thì làm nhanh hơn đứng trước; không có điểm thì theo hạng máy chủ đã tính
    if (list.every((r) => r.diem == null && r.hang != null)) { const a = [...list].sort((x, y) => Number(x.hang) - Number(y.hang) || x.giay - y.giay || String(x.ho_ten).localeCompare(String(y.ho_ten), "vi"));
      a.forEach((r, i) => { r.h = i && Number(r.hang) === Number(a[i - 1].hang) ? a[i - 1].h : i + 1; }); return a; }
    const a = [...list].sort((x, y) => (y.diem == null) - (x.diem == null) || Number(y.diem) - Number(x.diem) || x.giay - y.giay || String(x.ho_ten).localeCompare(String(y.ho_ten), "vi"));
    a.forEach((r, i) => { r.h = i && Number(r.diem) === Number(a[i - 1].diem) && r.giay === a[i - 1].giay ? a[i - 1].h : i + 1; }); return a;
  }
  function veNutNhac() { const b = BAR.querySelector(".xh-nhac"); if (b) b.textContent = tatNhac ? "🔇 Bật nhạc" : nhacTat ? "🔊 Tắt nhạc" : "🎵 Phát nhạc"; }
  function ve2(chucMung) {
    const ds = xep(rows.filter((r) => !nhom || (r.lop || "") === nhom)); ND.innerHTML = "";
    BAR.querySelectorAll(".xh-chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.l === nhom ? "true" : "false"));
    if (!ds.length) { ND.appendChild(el("div", "xh-trong", "Chưa có bài nộp nào.")); return; }
    const em = ds.find((r) => r.la_em);
    if (em && em.h <= 3) ND.appendChild(el("div", "xh-loi", "🎉 Chúc mừng em đạt hạng " + em.h + (nhom ? " lớp " + nhom : "") + "! Giỏi lắm! 🎉"));
    else if (!em) ND.appendChild(el("div", "xh-loi", "🎉 Chúc mừng các bạn dẫn đầu! 🎉"));
    const top = ds.filter((r) => r.h <= 3), pod = el("div", "xh-pod");
    [2, 1, 3].forEach((h) => { const nh = top.filter((r) => r.h === h); if (!nh.length) { pod.appendChild(el("div")); return; }
      const r = nh[0], c = el("div", "xh-p xh-p" + h + (nh.some((x) => x.la_em) ? " em" : ""));
      c.append(el("div", "xh-hc", HC[h - 1]), el("b", "", r.ho_ten), el("div", "xh-l", r.lop ? "Lớp " + r.lop : ""), el("span", "xh-d", "Hạng " + h), el("div", "xh-t", "Làm trong " + gio(r.giay)));
      if (nh.length > 1) c.appendChild(el("div", "xh-them", "Đồng hạng: " + nh.slice(1).map((x) => x.ho_ten).join(", ")));
      pod.appendChild(c); });
    ND.appendChild(pod);
    const tb = el("table", "xh-ds"), hd = el("tr"); ["Hạng", "Họ và tên", "Lớp", "Thời gian làm"].forEach((t, k) => hd.appendChild(el("th", k === 0 || k > 2 ? "n" : "", t)));
    tb.appendChild(el("thead")).appendChild(hd); const bd = tb.appendChild(el("tbody"));
    ds.forEach((r) => { const tr = el("tr", r.la_em ? "em" : ""); tr.append(el("td", "n", (r.h <= 3 ? HC[r.h - 1] + " " : "") + r.h), el("td", "", r.ho_ten + (r.la_em ? " (em)" : "")), el("td", "", r.lop || ""), el("td", "n", gio(r.giay))); bd.appendChild(tr); });
    ND.appendChild(tb);
    const cho = ds.filter((r) => r.cho_cham > 0).length;
    ND.appendChild(el("div", "xh-ghi", "Xếp theo bài làm tốt nhất của mỗi em; bằng nhau thì em làm nhanh hơn đứng trước. Điểm của từng bạn không hiện ở đây." + (cho ? " Còn " + cho + " bài có câu tự luận chưa chấm, thứ hạng có thể thay đổi khi thầy chấm xong." : "")));
    if (chucMung) { phao(); phat(); }
  }
  function mo(o) {
    rows = (o.rows || []).map((r) => ({ ...r, lop: String(r.lop || "").replace(/\s+/g, "").toUpperCase(), giay: Number(r.giay) || 0, cho_cham: Number(r.cho_cham) || 0 }));
    T.textContent = "🏆 Bảng xếp hạng"; SUB.textContent = o.tieuDe || "";
    const lops = [...new Set(rows.map((r) => r.lop || "").filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
    nhom = o.lop && lops.includes(o.lop) ? o.lop : ""; BAR.innerHTML = "";
    if (lops.length > 1) [["", "Tất cả"], ...lops.map((l) => [l, "Lớp " + l])].forEach(([v, t]) => { const c = el("button", "xh-chip", t); c.type = "button"; c.dataset.l = v; c.addEventListener("click", () => { nhom = v; ve2(true); }); BAR.appendChild(c); });
    const nb = el("button", "xh-chip xh-nhac"); nb.type = "button"; BAR.appendChild(nb);
    nb.addEventListener("click", () => { if (nhacTat) { dungNhac(); tatNhac = true; } else { tatNhac = false; phat(); } try { localStorage.setItem("xh-tat-nhac", tatNhac ? "1" : "0"); } catch {} veNutNhac(); });
    truoc = document.activeElement; back.hidden = false; box.scrollTop = 0; back.scrollTop = 0; ve2(true); veNutNhac();
    setTimeout(() => back.querySelector(".xh-x").focus({ preventScroll: true }), 30);
  }
  function dong() { back.hidden = true; dungNhac(); hat = []; veNutNhac(); if (truoc && truoc.focus && document.contains(truoc)) try { truoc.focus({ preventScroll: true }); } catch {} }
  back.querySelector(".xh-x").addEventListener("click", dong);
  back.addEventListener("click", (e) => { if (e.target === back) dong(); });
  document.addEventListener("keydown", (e) => { if (!back.hidden && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); dong(); } }, true);
  return { mo, dong, xep, mo_: () => !back.hidden };
})();
