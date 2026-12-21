/* Khung trang: thẻ đăng nhập (nút mắt, sáng/tối), co menu khi chật.
   Tách từ index.html (đợt B, 21/12/2026). Mỗi khối chạy riêng trong try/catch: một khối lỗi không làm hỏng khối khác. */

/* ---- khối dòng 717 ---- */
try {
/* Thẻ đăng nhập: nút mắt hiện/ẩn mật khẩu, nút sáng/tối trong thẻ (chỉ giao diện, không cần mạng) */
(function () {
  var box = document.getElementById("authBox"); if (!box) return;
  box.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".au-eye"); if (!b) return;
    var i = document.getElementById(b.getAttribute("aria-controls")); if (!i) return;
    var hien = i.type === "password"; i.type = hien ? "text" : "password";
    b.setAttribute("aria-pressed", hien ? "true" : "false"); b.setAttribute("aria-label", hien ? "Ẩn mật khẩu" : "Hiện mật khẩu");
  });
  window.hctpAnMK = function () { [].forEach.call(box.querySelectorAll(".au-eye"), function (b) { var i = document.getElementById(b.getAttribute("aria-controls")); if (i) i.type = "password"; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Hiện mật khẩu"); }); };
  document.getElementById("authTheme").addEventListener("click", function () { var t = document.getElementById("themeBtn"); if (t) t.click(); });
})();
} catch (e) { try { console.error("[khung] khối 717", e); } catch (x) {} }

/* ---- khối dòng 1721 ---- */
try {
(function(){
 var top=document.getElementById("top"),inr=top&&top.querySelector(".top-in"),nav=document.getElementById("menuNav"),ul=document.getElementById("menu");
 if(!inr)return;
 function over(){return inr.scrollWidth>inr.clientWidth+1||(ul&&nav&&getComputedStyle(nav).position!=="absolute"&&ul.scrollWidth>nav.clientWidth+1);}
 function fit(){top.classList.remove("compact","tight");if(over())top.classList.add("compact");if(over())top.classList.add("tight");}
 window.fitHeader=fit;fit();
 addEventListener("resize",fit);addEventListener("load",fit);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
 var t=document.getElementById("authTx");if(t&&window.MutationObserver)new MutationObserver(fit).observe(t,{childList:true,characterData:true,subtree:true});
})();
} catch (e) { try { console.error("[khung] khối 1721", e); } catch (x) {} }

try { if (window.HCTP && typeof window.HCTP.dangKyModule === "function") window.HCTP.dangKyModule({ id: "khung", ten: "Khung trang" }); } catch (e) {}
