/* nen_anh.js: nén ảnh trước khi lưu (ảnh tự luận, ảnh bài đăng, ảnh đại diện, ảnh trong tin nhắn).
   window.nenAnh(file, { canh: 1600, q: 0.8, toiDa?: số byte mong muốn }) → Promise<{ blob, duoi, w, h, nen }>
   - Không phải ảnh, ảnh động (GIF), SVG, hoặc trình duyệt không đọc được: trả lại tệp gốc, không báo lỗi.
   - Ảnh JPEG/PNG/WebP nhỏ hơn 200 KB và cạnh dài ≤ canh: giữ nguyên.
   - Còn lại: vẽ lại lên canvas (xoay đúng chiều theo EXIF), thu nhỏ cạnh dài về canh, lưu WebP (không hỗ trợ thì JPEG).
   - Có toiDa: giảm dần chất lượng và kích thước tới khi nhỏ hơn toiDa (dừng ở 900 px, chất lượng 0.5). */
(function () {
  "use strict";
  var NHO = 200 * 1024;
  var webpOK = null;
  function coWebp() {
    if (webpOK !== null) return webpOK;
    try { var c = document.createElement("canvas"); c.width = c.height = 1; webpOK = String(c.toDataURL("image/webp")).indexOf("data:image/webp") === 0; } catch (e) { webpOK = false; }
    return webpOK;
  }
  function duoiCua(f) {
    var t = String((f && f.type) || "").toLowerCase();
    if (t === "image/webp") return "webp"; if (t === "image/png") return "png"; if (t === "image/jpeg" || t === "image/jpg") return "jpg"; if (t === "image/gif") return "gif";
    var m = /\.([a-z0-9]{1,6})$/i.exec(String((f && f.name) || "")); return m ? m[1].toLowerCase().replace("jpeg", "jpg") : "bin";
  }
  function goc(f, w, h) { return { blob: f, duoi: duoiCua(f), w: w || 0, h: h || 0, nen: false }; }
  function laAnh(f) {
    var t = String((f && f.type) || "").toLowerCase();
    if (t) return /^image\//.test(t);
    return /\.(jpe?g|png|webp|bmp|heic|heif|tiff?)$/i.test(String((f && f.name) || ""));
  }
  // đọc ảnh, xoay đúng chiều theo EXIF nếu trình duyệt hỗ trợ
  function docAnh(f) {
    if (typeof createImageBitmap === "function") {
      return createImageBitmap(f, { imageOrientation: "from-image" }).then(function (b) { return { src: b, w: b.width, h: b.height, dong: function () { try { b.close(); } catch (e) {} } }; },
        function () { return docBangImg(f); });
    }
    return docBangImg(f);
  }
  function docBangImg(f) {
    return new Promise(function (ok, no) {
      var u; try { u = URL.createObjectURL(f); } catch (e) { no(e); return; }
      var i = new Image(), hen = setTimeout(function () { try { URL.revokeObjectURL(u); } catch (e) {} no(new Error("Đọc ảnh quá lâu.")); }, 20000);
      i.onload = function () { clearTimeout(hen); try { URL.revokeObjectURL(u); } catch (e) {} ok({ src: i, w: i.naturalWidth || i.width, h: i.naturalHeight || i.height, dong: function () {} }); };
      i.onerror = function () { clearTimeout(hen); try { URL.revokeObjectURL(u); } catch (e) {} no(new Error("Không đọc được ảnh.")); };
      i.src = u;
    });
  }
  function toBlob(cv, kieu, q) {
    return new Promise(function (ok) { try { cv.toBlob(function (b) { ok(b || null); }, kieu, q); } catch (e) { ok(null); } });
  }
  async function nenAnh(file, o) {
    o = o || {};
    var canh = Math.max(64, Number(o.canh) || 1600), q = Math.min(0.95, Math.max(0.3, Number(o.q) || 0.8)), toiDa = Number(o.toiDa) || 0;
    if (!file || typeof file.size !== "number" || !laAnh(file)) return goc(file);
    var t = String(file.type || "").toLowerCase();
    if (t === "image/gif" || t === "image/svg+xml") return goc(file); // ảnh động, ảnh vẽ: giữ nguyên
    var hopLe = /^image\/(jpeg|jpg|png|webp)$/.test(t);
    var a;
    try { a = await docAnh(file); } catch (e) { return goc(file); }
    try {
      if (!a.w || !a.h) return goc(file);
      var dai = Math.max(a.w, a.h);
      if (hopLe && file.size < NHO && dai <= canh && (!toiDa || file.size <= toiDa)) return goc(file, a.w, a.h);
      var cv = document.createElement("canvas"), cx = cv.getContext && cv.getContext("2d");
      if (!cx) return goc(file, a.w, a.h);
      var kieu = coWebp() ? "image/webp" : "image/jpeg";
      var ve = function (m) {
        var s = Math.min(1, m / dai); cv.width = Math.max(1, Math.round(a.w * s)); cv.height = Math.max(1, Math.round(a.h * s));
        if (kieu === "image/jpeg") { cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); } else cx.clearRect(0, 0, cv.width, cv.height);
        cx.drawImage(a.src, 0, 0, cv.width, cv.height);
      };
      var lam = async function (qy) { var b = await toBlob(cv, kieu, qy); if (b && kieu === "image/webp" && b.type !== "image/webp") { kieu = "image/jpeg"; b = await toBlob(cv, kieu, qy); } return b; };
      var buoc = [[canh, q]];
      if (toiDa) [[canh, Math.min(q, 0.62)], [Math.min(canh, 1280), 0.62], [Math.min(canh, 1024), 0.58], [Math.min(canh, 900), 0.5]].forEach(function (x) { buoc.push(x); });
      var b = null, w = 0, h = 0;
      for (var i = 0; i < buoc.length; i++) {
        ve(buoc[i][0]); var x = await lam(buoc[i][1]);
        if (x && x.size) { b = x; w = cv.width; h = cv.height; }
        if (b && (!toiDa || b.size <= toiDa)) break;
      }
      if (!b) return goc(file, a.w, a.h);
      // ảnh gốc đã nhỏ hơn, đúng định dạng web và không cần thu nhỏ: giữ ảnh gốc
      if (hopLe && b.size >= file.size && dai <= canh) return goc(file, a.w, a.h);
      return { blob: b, duoi: b.type === "image/webp" ? "webp" : "jpg", w: w, h: h, nen: true };
    } catch (e) { return goc(file, a && a.w, a && a.h); }
    finally { try { a && a.dong && a.dong(); } catch (e) {} }
  }
  window.nenAnh = nenAnh;
})();
