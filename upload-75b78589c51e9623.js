/* Buộc đổi mật khẩu sau khi thầy cô đặt lại (dùng chung trang chủ và trang thi).
   Tách từ index.html (đợt B, 21/12/2026). Mỗi khối chạy riêng trong try/catch: một khối lỗi không làm hỏng khối khác. */

/* ---- khối dòng 2473 ---- */
try {
(function () {
  var dang = false;
  window.hctpDoiMK = async function (sb, user) {
    if (!user || dang || document.querySelector(".dmk-back")) return;
    dang = true;
    try {
      var r = await sb.from("profiles").select("phai_doi_mk").eq("id", user.id).maybeSingle();
      if (r && r.data && r.data.phai_doi_mk && !document.querySelector(".dmk-back")) hien(sb, user);
    } catch (e) {} finally { dang = false; }
  };
  function tao(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function viLoi(m) {
    m = String(m || "");
    if (/different from the old/i.test(m)) return "Mật khẩu mới phải khác mật khẩu cũ.";
    if (/at least|weak|short|characters/i.test(m)) return "Mật khẩu chưa đủ mạnh. Em dùng ít nhất 6 ký tự, nên có cả chữ và số.";
    if (/session|not authenticated|jwt|expired/i.test(m)) return "Phiên đăng nhập đã hết. Em đăng xuất, đăng nhập lại rồi đổi mật khẩu.";
    if (/fetch|network/i.test(m)) return "Mất kết nối mạng. Em kiểm tra mạng rồi bấm lưu lại.";
    return "Chưa đổi được mật khẩu: " + m;
  }
  function hien(sb, user) {
    var back = tao("div", "dmk-back"), box = tao("div", "dmk");
    back.setAttribute("role", "dialog"); back.setAttribute("aria-modal", "true"); back.setAttribute("aria-labelledby", "dmkTitle");
    var h = tao("h2", "", "Đặt mật khẩu mới"); h.id = "dmkTitle";
    var p = tao("p", "", "Tài khoản của em đang dùng mật khẩu chung 123456. Em hãy đặt mật khẩu mới của riêng em (ít nhất 6 ký tự, nên có ký tự đặc biệt như ví dụ bên dưới) rồi mới dùng tiếp trang web.");
    var f = tao("form"); f.noValidate = true;
    var l1 = tao("label", "", "Mật khẩu mới"), i1 = tao("input"); i1.type = "password"; i1.autocomplete = "new-password"; i1.id = "dmkMk1"; l1.htmlFor = "dmkMk1";
    var l2 = tao("label", "", "Gõ lại mật khẩu mới"), i2 = tao("input"); i2.type = "password"; i2.autocomplete = "new-password"; i2.id = "dmkMk2"; l2.htmlFor = "dmkMk2";
    var loi = tao("p", "dmk-loi"); loi.setAttribute("role", "alert");
    var nut = tao("div", "dmk-nut"), out = tao("button", "dmk-phu", "Đăng xuất"), luu = tao("button", "dmk-chinh", "Lưu mật khẩu mới");
    out.type = "button"; luu.type = "submit";
    var hd = document.getElementById("dmkHuongDanTpl"); hd = hd ? hd.content.cloneNode(true) : document.createTextNode("");
    nut.append(out, luu); f.append(l1, i1, hd, l2, i2, loi, nut); box.append(h, p, f);
    if (window.hctpMKKiem) i1.addEventListener("input", function () { window.hctpMKKiem(i1.value, box); }); back.appendChild(box); document.body.appendChild(back);
    var cu = document.body.style.overflow; document.body.style.overflow = "hidden";
    setTimeout(function () { i1.focus(); }, 30);
    function dong() { back.remove(); document.body.style.overflow = cu; }
    out.addEventListener("click", async function () { dong(); try { await sb.auth.signOut({ scope: "local" }); } catch (e) {} });
    f.addEventListener("submit", async function (ev) {
      ev.preventDefault(); loi.textContent = "";
      var a = i1.value, b = i2.value;
      if (a.length < 6) { loi.textContent = "Mật khẩu cần ít nhất 6 ký tự."; return i1.focus(); }
      if (a === "123456") { loi.textContent = "Em chọn mật khẩu khác 123456 nhé."; return i1.focus(); }
      if (a !== b) { loi.textContent = "Hai lần gõ chưa giống nhau."; return i2.focus(); }
      luu.disabled = true; luu.textContent = "Đang lưu...";
      try {
        var u = await sb.auth.updateUser({ password: a });
        if (u.error) throw u.error;
        var x = await sb.from("profiles").update({ phai_doi_mk: false }).eq("id", user.id);
        if (x.error) throw x.error;
        box.innerHTML = ""; box.append(tao("h2", "", "Đã đổi mật khẩu"), tao("p", "", "Lần sau em đăng nhập bằng mật khẩu mới nhé."));
        setTimeout(dong, 1600);
      } catch (e) { loi.textContent = viLoi(e && e.message || e); luu.disabled = false; luu.textContent = "Lưu mật khẩu mới"; }
    });
  }
})();
} catch (e) { try { console.error("[doi-mat-khau] khối 2473", e); } catch (x) {} }

/* ---- khối dòng 2530 ---- */
try {
/* Tô dấu ✓ cho từng quy tắc khi em gõ mật khẩu mới. Không chặn nút Lưu. */
window.hctpMKKiem = function (mk, goc) {
  mk = String(mk || "");
  var dat = {
    dai: mk.length >= 8,
    hoa: mk !== mk.toLowerCase(),
    thuong: mk !== mk.toUpperCase(),
    so: /[0-9]/.test(mk),
    dac: /[^\p{L}\p{N}\s]/u.test(mk)
  };
  var ds = (goc || document).querySelectorAll(".dmk-qt [data-qt]");
  for (var i = 0; i < ds.length; i++) ds[i].classList.toggle("dat", !!dat[ds[i].getAttribute("data-qt")]);
  return dat;
};
} catch (e) { try { console.error("[doi-mat-khau] khối 2530", e); } catch (x) {} }

try { if (window.HCTP && typeof window.HCTP.dangKyModule === "function") window.HCTP.dangKyModule({ id: "doi-mat-khau", ten: "Bu\u1ed9c \u0111\u1ed5i m\u1eadt kh\u1ea9u sau khi th\u1ea7y c\u00f4 \u0111\u1eb7t l\u1ea1i (d\u00f9ng chung trang ch\u1ee7 v\u00e0 trang thi)" }); } catch (e) {}
