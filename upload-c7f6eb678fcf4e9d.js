/* Đèn LED theo con trỏ chuột trong trang quản trị (đợt I 22/12/2026).
   Thầy Phong: "trong trang quản trị nếu con trỏ chuột rọi tới đâu thì đèn led sáng tới đó".
   Chỉ chạy trên máy có chuột (không chạy trên điện thoại, máy tính bảng). Lỗi ở đây không ảnh hưởng phần khác. */
(function () {
  "use strict";
  try {
    if (!window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var SEL = ".card,.kpi,.side button,.side a.side-go,.btn,.chip,.hd-the,.qcard,.nh-cd,.fm,.popmenu button,.dlg,.gb-nh,tbody tr";
    var st = document.createElement("style"); st.id = "qtLedCss";
    st.textContent =
      ".led-on{background-image:radial-gradient(240px circle at var(--mx,50%) var(--my,50%),rgba(var(--led,37,99,235),.18),rgba(var(--led,37,99,235),.06) 45%,transparent 70%)!important;" +
      "box-shadow:0 0 0 1px rgba(var(--led,37,99,235),.55),0 0 16px rgba(var(--led,37,99,235),.32),0 0 36px rgba(var(--led,37,99,235),.14)!important;transition:box-shadow .18s ease}" +
      "tbody tr.led-on{box-shadow:inset 0 0 0 1px rgba(var(--led,37,99,235),.45)!important}" +
      ".dlg.led-on,.fm.led-on{box-shadow:0 0 0 1px rgba(var(--led,37,99,235),.4),0 0 26px rgba(var(--led,37,99,235),.2)!important}" +
      ":root[data-theme='dark'] .led-on{background-image:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),rgba(var(--led,96,165,250),.28),rgba(var(--led,96,165,250),.08) 45%,transparent 72%)!important}" +
      "@media (prefers-reduced-motion:reduce){.led-on{transition:none}}";
    document.head.appendChild(st);
    var cur = null, cho = false, ex = 0, ey = 0, tg = null;
    function tat() { if (cur) { cur.classList.remove("led-on"); cur.style.removeProperty("--mx"); cur.style.removeProperty("--my"); cur = null; } }
    function ve() {
      cho = false;
      var e = tg && tg.closest ? tg.closest(SEL) : null;
      if (e && e.closest(".dlg") && e !== e.closest(".dlg") && !e.matches(".btn,.chip,.popmenu button")) e = e.closest(".dlg");
      if (e !== cur) { tat(); if (e) { cur = e; e.classList.add("led-on"); } }
      if (cur) { var r = cur.getBoundingClientRect(); cur.style.setProperty("--mx", Math.round(ex - r.left) + "px"); cur.style.setProperty("--my", Math.round(ey - r.top) + "px"); }
    }
    document.addEventListener("pointermove", function (ev) { if (ev.pointerType && ev.pointerType !== "mouse") return; ex = ev.clientX; ey = ev.clientY; tg = ev.target; if (!cho) { cho = true; requestAnimationFrame(ve); } }, { passive: true });
    document.documentElement.addEventListener("mouseleave", tat);
    window.addEventListener("blur", tat);
  } catch (e) { /* bỏ qua */ }
})();
