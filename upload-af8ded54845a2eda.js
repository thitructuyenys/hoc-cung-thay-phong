/* core/chong-chep.js — 23/12/2026 (Phong 19:51 "Chống sao chép mã nguồn làm miễn phí thôi").
   Làm khó việc xem và chép mã trên trang: chặn phím mở công cụ xem mã (F12, Ctrl+U, Ctrl+Shift+I/J/C, Ctrl+S).
   Trang học sinh (index, thi): chặn thêm chuột phải, bôi đen, kéo thả, chép chữ ngoài ô nhập.
   Không chặn ô nhập, ô soạn thảo, vùng có class "cho-chep". Trang quản trị chỉ chặn phím xem mã.
   Lưu ý: kho mã công khai nên người rành vẫn xem được; cách này chỉ làm khó, không chặn hẳn. */
(function () {
  "use strict";
  if (window.__chongChep) return; window.__chongChep = 1;
  var s = document.currentScript, CHE_DO = (s && s.getAttribute("data-che-do")) || "hs"; /* "hs" hoặc "qt" */
  function oNhap(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      var t = n.tagName;
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || n.isContentEditable) return true;
      if (n.classList && (n.classList.contains("cho-chep") || n.classList.contains("ML__container"))) return true;
      if (t === "MATH-FIELD") return true;
    }
    return false;
  }
  function dich(e) { var t = e.target; return t && t.nodeType === 3 ? t.parentNode : t; }
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
    var xemMa = k === "f12" || (ctrl && k === "u") || (ctrl && k === "s") || (ctrl && e.shiftKey && (k === "i" || k === "j" || k === "c")) || (e.metaKey && e.altKey && (k === "i" || k === "j" || k === "c" || k === "u"));
    if (xemMa) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  if (CHE_DO !== "hs") return;
  document.addEventListener("contextmenu", function (e) { if (!oNhap(dich(e))) e.preventDefault(); }, true);
  document.addEventListener("selectstart", function (e) { if (!oNhap(dich(e))) e.preventDefault(); }, true);
  document.addEventListener("dragstart", function (e) { if (!oNhap(dich(e))) e.preventDefault(); }, true);
  document.addEventListener("copy", function (e) {
    var a = document.activeElement;
    if (a && oNhap(a)) return;
    var sel = window.getSelection && window.getSelection();
    if (sel && sel.anchorNode && oNhap(sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentNode : sel.anchorNode)) return;
    e.preventDefault();
  }, true);
  var st = document.createElement("style");
  st.textContent = "body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    "input,textarea,select,[contenteditable],[contenteditable] *,.cho-chep,.cho-chep *,math-field{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}" +
    "img{-webkit-user-drag:none}";
  (document.head || document.documentElement).appendChild(st);
})();
