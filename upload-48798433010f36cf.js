/* Hồ sơ của em: học sinh (và thầy cô) tự sửa họ tên, ngày sinh, giới tính, email và số điện thoại liên hệ, ảnh đại diện.
   Đợt S (24/12/2026, thầy Phong: "cho phép hs điều chỉnh lại họ tên và các thông tin khác"; "Giờ làm phần hs tự sửa hồ sơ").
   Lớp, vai trò, mã định danh: chỉ thầy cô sửa trong Quản trị. Mọi lần đổi đều có lịch sử (bảng lich_su_ho_so, SQL mig35).
   Dùng chung trang chủ và trang thi: cần window.HCTP.sb và window.HCTP.nguoi (sự kiện "hctp:nguoi"). */
(function () {
  "use strict";
  var KHO = "anh-dai-dien", COT = "ho_ten, lop, vai_tro, ngay_sinh, gioi_tinh, email_lien_he, sdt_lien_he, anh_dai_dien";
  var TRUONG = { ho_ten: "Họ tên", lop: "Lớp", ngay_sinh: "Ngày sinh", gioi_tinh: "Giới tính", email_lien_he: "Email liên hệ", sdt_lien_he: "Số điện thoại", anh_dai_dien: "Ảnh đại diện" };
  var GT = { nam: "Nam", nu: "Nữ", khac: "Khác" };
  function $(s, r) { return (r || document).querySelector(s); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function sb() { return window.HCTP && window.HCTP.sb; }
  function nguoi() { return window.HCTP && window.HCTP.nguoi; }
  function chuaCo(e) { return /does not exist|schema cache|PGRST20[0-9]|42703|42883|column/i.test((e && (e.message || e.code)) || ""); }
  function loiVi(e) {
    var m = (e && e.message) || String(e || "");
    if (/Họ tên|Ngày sinh|Giới tính|Email liên hệ|Số điện thoại|Ảnh đại diện/.test(m)) return m.replace(/^.*?(Họ tên|Ngày sinh|Giới tính|Email liên hệ|Số điện thoại|Ảnh đại diện)/, "$1");
    if (/Failed to fetch|NetworkError|network/i.test(m)) return "Mất kết nối mạng. Em thử lại nhé.";
    if (/exceeded|too large|413/i.test(m)) return "Ảnh lớn quá. Em chọn ảnh khác nhé.";
    return "Chưa lưu được: " + m;
  }
  var ngay = function (s) { if (!s) return ""; var p = String(s).slice(0, 10).split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : s; };
  var luc = function (t) { return t ? new Date(t).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : ""; };
  function giaTri(truong, v) { if (v == null || v === "") return "(trống)"; if (truong === "ngay_sinh") return ngay(v); if (truong === "gioi_tinh") return GT[v] || v; return v; }

  /* ---- giao diện ---- */
  function css() {
    if ($("#hsoCss")) return; var s = el("style"); s.id = "hsoCss";
    s.textContent = [
      ".hso-nen{position:fixed;inset:0;z-index:200;background:rgba(10,20,15,.55);display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}",
      ".hso-hop{width:100%;max-width:640px;background:var(--surface,#fff);color:var(--ink,#14261c);border:2px solid var(--line,#cfdcd3);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.3);padding:20px 22px}",
      ".hso-dau{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px}.hso-dau h2{font-size:1.25rem;margin:0}",
      ".hso-x{border:0;background:none;font-size:1.4rem;line-height:1;cursor:pointer;color:inherit;padding:4px 8px;border-radius:8px}",
      ".hso-anh{display:flex;align-items:center;gap:14px;margin:0 0 16px;flex-wrap:wrap}",
      ".hso-av{width:84px;height:84px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:2rem;font-weight:800;color:#fff;background:linear-gradient(145deg,var(--brand,#0f5a3c),var(--teal,#0f8a88));overflow:hidden;border:3px solid var(--line,#cfdcd3)}",
      ".hso-av img{width:100%;height:100%;object-fit:cover;display:block}",
      ".hso-luoi{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}",
      ".hso-o{display:flex;flex-direction:column;gap:6px;min-width:0}.hso-o.rong{grid-column:1/-1}",
      ".hso-o label{font-weight:700;font-size:.92rem}.hso-o .bb{color:var(--bad,#c2410c)}",
      ".hso-o input,.hso-o select{width:100%;box-sizing:border-box;border:2px solid var(--line,#b9cbbf);border-radius:10px;padding:9px 12px;background:var(--surface,#fff);color:inherit;font:inherit;font-size:16px}",
      ".hso-o input:focus,.hso-o select:focus{outline:none;border-color:var(--brand,#0f5a3c);box-shadow:0 0 0 3px color-mix(in srgb,var(--brand,#0f5a3c) 22%,transparent)}",
      ".hso-o input[readonly]{background:var(--soft,#eef5f1);color:var(--muted,#56685d)}",
      ".hso-goi{font-size:.84rem;color:var(--muted,#56685d);margin:0}",
      ".hso-ls{margin:16px 0 0;border:2px solid var(--line,#cfdcd3);border-radius:12px;padding:8px 12px}.hso-ls summary{cursor:pointer;font-weight:700}",
      ".hso-ls ol{margin:8px 0 2px;padding-left:18px;font-size:.88rem;max-height:220px;overflow:auto}.hso-ls li{margin:0 0 6px}.hso-ls small{color:var(--muted,#56685d)}",
      ".hso-cuoi{display:flex;justify-content:flex-end;gap:10px;margin:18px 0 0;flex-wrap:wrap}",
      ".hso-tb{margin:12px 0 0;font-weight:600}.hso-tb.err{color:var(--bad,#c2410c)}.hso-tb.ok{color:var(--good,#15803d)}",
      ".hso-nut-mo{display:inline-flex;align-items:center;gap:6px}",
      ".hso-mini{width:34px;height:34px;border-radius:50%;vertical-align:middle;object-fit:cover;margin-right:8px;border:2px solid var(--line,#cfdcd3)}",
      "@media (max-width:600px){.hso-nen{padding:0;align-items:stretch}.hso-hop{border-radius:0;max-width:none;min-height:100%;padding:16px 14px 90px}.hso-luoi{grid-template-columns:1fr}.hso-cuoi{position:fixed;left:0;right:0;bottom:0;background:var(--surface,#fff);border-top:2px solid var(--line,#cfdcd3);padding:10px 14px calc(10px + env(safe-area-inset-bottom));margin:0}.hso-cuoi .btn{flex:1}}"
    ].join("");
    document.head.appendChild(s);
  }
  /* Họ tên viết hoa chữ cái đầu mỗi tiếng (thầy Phong 24/12: "Họ Tên bắt buộc viết chữ Hoa"); máy chủ cũng tự sửa */
  function hoaTen(t) { return String(t || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi").split(" ").map(function (w) { return w ? w.charAt(0).toLocaleUpperCase("vi") + w.slice(1) : w; }).join(" "); }
  function chuDau(ten) { var t = String(ten || "").trim().split(/\s+/).pop() || "?"; return t.charAt(0).toUpperCase(); }
  async function urlAnh(path) {
    if (!path || !sb()) return ""; try { var r = await sb().storage.from(KHO).createSignedUrl(path, 3600); return (r && r.data && r.data.signedUrl) || ""; } catch (e) { return ""; }
  }
  function veAv(box, url, ten) { box.innerHTML = ""; if (url) { var i = el("img"); i.alt = "Ảnh đại diện"; i.src = url; box.appendChild(i); } else box.textContent = chuDau(ten); }

  /* thu ảnh về hình vuông 256px (giữ phần giữa), WebP hoặc JPEG khoảng 20 KB */
  function thuAnh(file) {
    return new Promise(function (ok, loi) {
      if (!file || !/^image\//.test(file.type)) return loi(new Error("Em chọn một tệp ảnh nhé."));
      if (file.size > 15 * 1024 * 1024) return loi(new Error("Ảnh lớn quá (trên 15 MB). Em chọn ảnh khác nhé."));
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var n = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement("canvas"); c.width = c.height = 256;
        c.getContext("2d").drawImage(im, (im.naturalWidth - n) / 2, (im.naturalHeight - n) / 2, n, n, 0, 0, 256, 256); URL.revokeObjectURL(u);
        c.toBlob(function (b) {
          if (b && b.type === "image/webp") return ok(b);
          c.toBlob(function (j) { j ? ok(j) : loi(new Error("Máy chưa xử lý được ảnh này.")); }, "image/jpeg", 0.85);
        }, "image/webp", 0.85);
      };
      im.onerror = function () { URL.revokeObjectURL(u); loi(new Error("Máy chưa đọc được ảnh này.")); };
      im.src = u;
    });
  }

  var dangMo = null;
  async function mo() {
    var n = nguoi(), c = sb(); if (!n || !n.id || !c) return; if (dangMo) return; css();
    var nen = el("div", "hso-nen"), hop = el("div", "hso-hop"); hop.setAttribute("role", "dialog"); hop.setAttribute("aria-modal", "true"); hop.setAttribute("aria-labelledby", "hsoTieuDe");
    var dau = el("div", "hso-dau"), h = el("h2", "", "👤 Hồ sơ của em"); h.id = "hsoTieuDe"; var x = el("button", "hso-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Đóng");
    dau.append(h, x); hop.appendChild(dau);
    var tb = el("p", "hso-tb", "Đang tải hồ sơ..."); tb.setAttribute("aria-live", "polite"); hop.appendChild(tb);
    nen.appendChild(hop); document.body.appendChild(nen); dangMo = nen;
    var truocDo = document.activeElement;
    function dong() { if (!dangMo) return; nen.remove(); dangMo = null; document.removeEventListener("keydown", phim, true); try { truocDo && truocDo.focus && truocDo.focus(); } catch (e) {} }
    function phim(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); dong(); } }
    document.addEventListener("keydown", phim, true);
    x.addEventListener("click", dong); nen.addEventListener("mousedown", function (e) { if (e.target === nen) dong(); });

    var r = await c.from("profiles").select(COT).eq("id", n.id).maybeSingle();
    if (r.error) { tb.className = "hso-tb err"; tb.textContent = chuaCo(r.error) ? "Máy chủ chưa có chức năng hồ sơ. Em nhờ thầy cô báo quản trị nhé." : loiVi(r.error); return; }
    var p = r.data || {}; tb.remove();
    var laHS = p.vai_tro !== "giao_vien";
    /* đợt U 24/12: quyền hồ sơ theo Phân quyền của quản trị (máy chủ cũ chưa có thì như trước) */
    var q = null; if (laHS) { try { var rq = await c.rpc("quyen_ho_so"); if (!rq.error && rq.data) q = rq.data; } catch (eq) {} }

    var f = el("form"); f.noValidate = true;
    /* ảnh đại diện */
    var anh = el("div", "hso-anh"), av = el("div", "hso-av"); av.setAttribute("aria-hidden", "true");
    var cot = el("div"), chon = el("button", "btn alt sm", "📷 Chọn ảnh"), xoa = el("button", "btn alt sm", "🗑 Xóa ảnh"); chon.type = xoa.type = "button";
    var tep = el("input"); tep.type = "file"; tep.accept = "image/*"; tep.hidden = true;
    var goiA = el("p", "hso-goi", "Ảnh vuông, tự thu nhỏ. Chỉ em và thầy cô xem được.");
    var hang = el("div"); hang.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:0 0 6px"; hang.append(chon, xoa); cot.append(hang, goiA, tep); anh.append(av, cot); f.appendChild(anh);
    var anhMoi = null, xoaAnh = false;
    veAv(av, await urlAnh(p.anh_dai_dien), p.ho_ten); xoa.hidden = !p.anh_dai_dien;
    chon.addEventListener("click", function () { tep.click(); });
    tep.addEventListener("change", async function () {
      var fi = tep.files && tep.files[0]; tep.value = ""; if (!fi) return;
      try { anhMoi = await thuAnh(fi); xoaAnh = false; veAv(av, URL.createObjectURL(anhMoi), o.ten.value); xoa.hidden = false; noi("Đã chọn ảnh. Em bấm “Lưu hồ sơ” để lưu.", true); }
      catch (e) { noi(e.message || String(e)); }
    });
    xoa.addEventListener("click", function () { anhMoi = null; xoaAnh = true; veAv(av, "", o.ten.value); xoa.hidden = true; noi("Ảnh sẽ được xóa khi em bấm “Lưu hồ sơ”.", true); });

    var luoi = el("div", "hso-luoi"), o = {};
    function oNhap(k, nhan, input, rong, goi, bat) {
      var w = el("div", "hso-o" + (rong ? " rong" : "")), l = el("label", "", nhan); input.id = "hso_" + k; l.htmlFor = input.id;
      if (bat) { var s = el("span", "bb", " *"); s.setAttribute("aria-hidden", "true"); l.appendChild(s); input.required = true; }
      w.append(l, input); if (goi) w.appendChild(el("p", "hso-goi", goi)); luoi.appendChild(w); o[k] = input; return input;
    }
    var iTen = el("input"); iTen.maxLength = 80; iTen.autocomplete = "name"; iTen.value = p.ho_ten || ""; oNhap("ten", "Họ và tên", iTen, true, "Ghi đúng họ tên thật, có dấu. Chữ đầu mỗi tiếng tự viết hoa.", true);
    iTen.addEventListener("blur", function () { iTen.value = hoaTen(iTen.value); });
    var iNs = el("input"); iNs.type = "date"; iNs.max = new Date().toISOString().slice(0, 10); iNs.min = "1940-01-01"; iNs.value = p.ngay_sinh || ""; oNhap("ns", "Ngày sinh", iNs);
    var iGt = el("select"); [["", "Chưa chọn"], ["nam", "Nam"], ["nu", "Nữ"], ["khac", "Khác"]].forEach(function (v) { var op = el("option", "", v[1]); op.value = v[0]; iGt.appendChild(op); }); iGt.value = p.gioi_tinh || ""; oNhap("gt", "Giới tính", iGt);
    var iEm = el("input"); iEm.type = "email"; iEm.maxLength = 120; iEm.autocomplete = "email"; iEm.placeholder = "vd: em@gmail.com"; iEm.value = p.email_lien_he || ""; oNhap("em", "Email liên hệ", iEm);
    var iSd = el("input"); iSd.type = "tel"; iSd.maxLength = 15; iSd.autocomplete = "tel"; iSd.inputMode = "tel"; iSd.placeholder = "vd: 0912345678"; iSd.value = p.sdt_lien_he || ""; oNhap("sd", "Số điện thoại", iSd);
    /* 24/12 (Phong: "nếu học sinh cập nhật thông tin chọn lớp của mình thì xếp vào lớp đó"): em chọn lớp trong danh sách lớp đã có,
       bấm Lưu là em vào lớp đó (RPC hs_chon_lop). Máy chủ chưa có chức năng thì vẫn để thầy cô xếp như cũ. */
    var iLop = el("input"), lopChon = null; iLop.readOnly = true; iLop.value = p.lop || (laHS ? "Chưa xếp lớp" : "");
    if (laHS) {
      var dsLop = null; if (!q || q.hs_chon_lop !== false) try { var rl = await c.rpc("ds_lop_chon"); if (!rl.error && Array.isArray(rl.data)) dsLop = rl.data.map(function (x) { return x && (x.ten || x); }).filter(Boolean); } catch (e0) {}
      if (dsLop && dsLop.length) {
        lopChon = el("select");
        var o0 = el("option", "", p.lop ? "Lớp " + p.lop : "Chọn lớp của em"); o0.value = p.lop || ""; if (!p.lop) o0.disabled = true; lopChon.appendChild(o0);
        dsLop.forEach(function (t) { if (t === p.lop) return; var op = el("option", "", "Lớp " + t); op.value = t; lopChon.appendChild(op); });
        lopChon.value = p.lop || ""; oNhap("lop", "Lớp", lopChon, false, p.lop ? "Em đổi lớp khi chuyển lớp. Mỗi lần đổi thầy cô đều xem được." : "Em chọn đúng lớp của mình, bấm Lưu là em vào danh sách lớp đó.");
      } else oNhap("lop", "Lớp", iLop, false, "Lớp do thầy cô xếp.");
    }
    var iTk = el("input"); iTk.readOnly = true; iTk.value = String(n.email || "").replace(/@hs\.hoccungthayphong\.local$/i, " (mã định danh)"); oNhap("tk", "Tài khoản đăng nhập", iTk, !laHS, laHS ? "Mã định danh và mật khẩu ban đầu do thầy cô cấp." : "");
    f.appendChild(luoi);

    /* lịch sử */
    var ls = el("details", "hso-ls"), sm = el("summary", "", "🕘 Lịch sử thay đổi"), ol = el("ol"); ls.append(sm, ol); f.appendChild(ls);
    ls.addEventListener("toggle", async function () {
      if (!ls.open || ls.dataset.da) return; ls.dataset.da = "1"; ol.innerHTML = ""; ol.appendChild(el("li", "", "Đang tải..."));
      var q = await c.from("lich_su_ho_so").select("truong, gia_tri_cu, gia_tri_moi, nguoi_sua, luc").eq("nguoi_dung", n.id).order("luc", { ascending: false }).limit(30);
      ol.innerHTML = "";
      if (q.error) { ol.appendChild(el("li", "", chuaCo(q.error) ? "Máy chủ chưa có lịch sử hồ sơ." : loiVi(q.error))); return; }
      if (!q.data || !q.data.length) { ol.appendChild(el("li", "", "Chưa có thay đổi nào.")); return; }
      q.data.forEach(function (d) { var li = el("li"); li.appendChild(document.createTextNode((TRUONG[d.truong] || d.truong) + ": " + giaTri(d.truong, d.gia_tri_cu) + " → " + giaTri(d.truong, d.gia_tri_moi)));
        li.appendChild(el("br")); li.appendChild(el("small", "", luc(d.luc) + (d.nguoi_sua && d.nguoi_sua !== n.id ? " · thầy cô sửa" : " · em sửa"))); ol.appendChild(li); });
    });

    var bao = el("p", "hso-tb"); bao.setAttribute("aria-live", "polite"); f.appendChild(bao);
    function noi(t, ok) { bao.textContent = t || ""; bao.className = "hso-tb" + (t ? (ok ? " ok" : " err") : ""); }
    var cuoi = el("div", "hso-cuoi"), thoi = el("button", "btn alt", "Thôi"), luu = el("button", "btn", "💾 Lưu hồ sơ"); thoi.type = "button"; luu.type = "submit";
    cuoi.append(thoi, luu); f.appendChild(cuoi); hop.appendChild(f);
    if (q && q.hs_sua === false) { [iTen, iNs, iGt, iEm, iSd, chon, xoa].forEach(function (x) { x.disabled = true; });
      if (!lopChon) luu.hidden = true; noi("Thầy cô đang khóa phần tự sửa hồ sơ. Em cần sửa gì thì nhắn thầy cô nhé." + (lopChon ? " Em vẫn chọn được lớp." : "")); }
    thoi.addEventListener("click", dong);
    setTimeout(function () { iTen.focus(); }, 60);

    f.addEventListener("submit", async function (e) {
      e.preventDefault(); noi("");
      var ten = hoaTen(iTen.value); iTen.value = ten;
      if (ten.length < 2) { noi("Em ghi họ tên (ít nhất 2 ký tự) nhé."); iTen.focus(); return; }
      var em = iEm.value.trim(); if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { noi("Email liên hệ chưa đúng."); iEm.focus(); return; }
      var sd = iSd.value.replace(/[\s.\-]/g, ""); if (sd && !/^\+?[0-9]{9,12}$/.test(sd)) { noi("Số điện thoại chưa đúng (9 đến 12 chữ số)."); iSd.focus(); return; }
      var moi = { ho_ten: ten, ngay_sinh: iNs.value || null, gioi_tinh: iGt.value || null, email_lien_he: em || null, sdt_lien_he: sd || null }, cu = p.anh_dai_dien || null;
      var lopMoi = lopChon && lopChon.value && lopChon.value !== (p.lop || "") ? lopChon.value : null;
      luu.disabled = true; luu.textContent = "Đang lưu...";
      try {
        if (lopMoi) { var xl = await c.rpc("hs_chon_lop", { p_lop: lopMoi }); if (xl.error) throw xl.error; p.lop = xl.data || lopMoi; n.lop = p.lop; }
        if (anhMoi) {
          var duoi = anhMoi.type === "image/webp" ? "webp" : "jpg", duong = n.id + "/anh-" + Date.now() + "." + duoi;
          var up = await c.storage.from(KHO).upload(duong, anhMoi, { contentType: anhMoi.type, upsert: false, cacheControl: "3600" });
          if (up.error) throw up.error; moi.anh_dai_dien = duong;
        } else if (xoaAnh) moi.anh_dai_dien = null;
        var w = await c.from("profiles").update(moi).eq("id", n.id);
        if (w.error) { if (moi.anh_dai_dien) try { await c.storage.from(KHO).remove([moi.anh_dai_dien]); } catch (e2) {} throw w.error; }
        if (cu && "anh_dai_dien" in moi && moi.anh_dai_dien !== cu) { try { await c.storage.from(KHO).remove([cu]); } catch (e3) {} }
        n.ho_ten = ten; capNhatTen(ten, moi.anh_dai_dien !== undefined ? moi.anh_dai_dien : cu);
        try { dispatchEvent(new CustomEvent("hctp:nguoi", { detail: n })); } catch (e4) {}
        dong(); thongBao(lopMoi ? "✓ Đã lưu hồ sơ. Em đã vào lớp " + p.lop + "." : "✓ Đã lưu hồ sơ của em.");
      } catch (er) { noi(chuaCo(er) ? "Máy chủ chưa có chức năng hồ sơ. Em nhờ thầy cô báo quản trị nhé." : loiVi(er)); luu.disabled = false; luu.textContent = "💾 Lưu hồ sơ"; }
    });
  }

  function thongBao(t) {
    var m = $("#authMsg"); if (m) { m.textContent = t; m.className = "amsg ok"; setTimeout(function () { if (m.textContent === t) { m.textContent = ""; m.className = "amsg"; } }, 5000); }
    var d = el("div", "", t); d.setAttribute("role", "status");
    d.style.cssText = "position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:210;background:var(--brand,#0f5a3c);color:var(--brand-ink,#fff);padding:10px 18px;border-radius:999px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.25)";
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3500);
  }
  async function capNhatTen(ten, anhPath) {
    var mn = $("#meName"); if (mn) mn.textContent = ten;
    var tx = $("#authTx"); if (tx) tx.textContent = ten.split(" ").pop() || "Tài khoản";
    var h2 = mn && mn.closest("h2"); if (!h2) return; var cu = $(".hso-mini", h2); if (cu) cu.remove();
    if (anhPath) { var u = await urlAnh(anhPath); if (u) { var i = el("img", "hso-mini"); i.alt = ""; i.src = u; h2.insertBefore(i, h2.firstChild); } }
  }

  /* nút mở hồ sơ trong hộp tài khoản (trang chủ) */
  function gan() {
    var out = $("#btnOut"); if (!out || $("#btnHoSo")) return !!out; css();
    var b = el("button", "btn alt hso-nut-mo", "👤 Hồ sơ của em"); b.type = "button"; b.id = "btnHoSo"; b.addEventListener("click", mo);
    out.parentNode.insertBefore(b, out); return true;
  }
  async function khiDoiNguoi() {
    var n = nguoi(); var b = $("#btnHoSo"); if (b) b.hidden = !n;
    if (!n || !sb()) return;
    try { var r = await sb().from("profiles").select("anh_dai_dien").eq("id", n.id).maybeSingle(); if (!r.error && r.data) capNhatTen(n.ho_ten || ($("#meName") || {}).textContent || "", r.data.anh_dai_dien); } catch (e) {}
  }
  addEventListener("hctp:nguoi", function () { setTimeout(khiDoiNguoi, 0); });
  var lan = 0; (function cho() { if (gan()) { khiDoiNguoi(); return; } if (++lan < 80) setTimeout(cho, 200); })();
  window.hctpHoSo = { mo: mo };

  /* Trợ lý trang chủ học chức năng mới */
  var M = { id: "ho-so", ten: "Hồ sơ của em", faq: [
    { h: "Em sửa họ tên, ngày sinh, ảnh đại diện ở đâu?",
      tu: "ho so sua ho ten doi ten sai ten ngay sinh gioi tinh anh dai dien doi anh avatar email lien he so dien thoai thong tin ca nhan cap nhat thong tin",
      a: ["Em đăng nhập, bấm nút tài khoản ở góc trên (trên điện thoại là nút “Tài khoản” ở thanh dưới), rồi bấm “👤 Hồ sơ của em”.",
          "Em sửa họ tên, ngày sinh, giới tính, email và số điện thoại liên hệ, bấm “📷 Chọn ảnh” để đặt ảnh đại diện, rồi bấm “💾 Lưu hồ sơ”. Lưu xong hộp tự đóng.",
          "Ô “Lớp”: em chọn lớp của mình rồi bấm Lưu, em vào danh sách lớp đó ngay. Mã định danh do thầy cô sửa. Mở “🕘 Lịch sử thay đổi” để xem các lần đã đổi. Ảnh chỉ em và thầy cô xem được."] },
    { h: "Em chọn lớp hoặc đổi lớp thế nào?",
      tu: "chon lop xep lop doi lop chuyen lop vao lop chua co lop khach van lai sai lop nham lop lop cua em",
      a: ["Em mở “👤 Hồ sơ của em”, ở ô “Lớp” chọn đúng lớp của mình rồi bấm “💾 Lưu hồ sơ”. Em vào danh sách lớp đó ngay, điểm của em từ đó vào Sổ điểm của lớp.",
          "Chỉ chọn được lớp thầy cô đã tạo. Không thấy lớp của mình thì em nhắn thầy cô. Mỗi ngày em đổi lớp được tối đa 3 lần, lần đổi nào thầy cô cũng xem được."] }
  ] };
  function dk() { var H = window.HCTP; if (H && typeof H.dangKyModule === "function") { H.dangKyModule(M); return true; } return false; }
  function duPhong() {
    try { if (dk()) return; var H = (window.HCTP = window.HCTP || {}); H._faqTam = H._faqTam || {}; if (H._faqTam[M.id]) return; H._faqTam[M.id] = 1;
      H.faqDs = H.faqDs || []; M.faq.forEach(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y.module = M.id; H.faqDs.push(y); });
      dispatchEvent(new CustomEvent("hctp:faq", { detail: { id: M.id } })); } catch (e) {}
  }
  try { if (!dk()) { addEventListener("hctp:da-nap", duPhong, { once: true }); setTimeout(duPhong, 3000); } } catch (e) {}
})();
