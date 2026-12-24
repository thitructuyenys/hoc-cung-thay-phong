/* Cấu hình trang chủ dùng chung (mặc định + kiểm tra) cho tab Soạn trang chủ. Tách từ quan-tri.html, đợt B 21/12/2026. */
/* Cấu hình trang chủ: mặc định + hàm dùng chung cho index.html và quan-tri.html (việc 13, 16/12) */
window.TC = (function () {
  var MD = {"xoay":{"chu_ky_gio":5,"gioi_thieu":["Bài giảng gọn, bài tập có chấm điểm ngay, công cụ nhỏ giúp em hiểu Tin học dễ hơn mỗi ngày.","Mỗi ngày một bài nhỏ: đọc bài giảng, làm vài câu luyện tập, xem lời giải ngay.","Học Tin học và Toán theo lớp 10, 11, 12, có bài luyện tập chấm điểm tự động.","Hiểu bài trước, làm bài sau: lý thuyết ngắn gọn, ví dụ rõ ràng, bài tập vừa sức.","Thử viết đoạn code đầu tiên, đổi hệ nhị phân, luyện đề trắc nghiệm ngay trên trang.","Học đều mỗi ngày một chút, kiến thức sẽ vững dần. Cố lên các em!"],"chu_chay":[["Chào mừng các em đến với Học cùng thầy Phong","Làm bài luyện tập mỗi ngày để nhớ bài lâu hơn","Đăng nhập để vào thi trắc nghiệm","Xem bài giảng theo lớp 10, 11, 12","Chúc các em học tốt!"],["Mẹo nhỏ: đọc kỹ đề trước khi chọn đáp án","Câu nào chưa chắc, đánh dấu lại rồi quay về sau","Trò chơi học tập nằm ở mục Vừa học vừa chơi","Học sai không sao, quan trọng là hiểu vì sao sai"],["Tin học: 1 byte = 8 bit","Toán: (a + b)² = a² + 2ab + b²","Python: range(1, 5) cho các số 1, 2, 3, 4","Nhị phân 1010 bằng 10 trong hệ thập phân","Thử ngay ở mục Công cụ!"],["Học 25 phút, nghỉ 5 phút: thử đồng hồ Pomodoro ở mục Công cụ","Ngủ đủ giấc giúp nhớ bài tốt hơn","Gặp lỗi khi thi, bấm nút Hỏi giáo viên","Chúc các em một ngày học vui!"],["Công dân số: giữ mật khẩu cho riêng mình","Không chia sẻ thông tin cá nhân lên mạng tùy tiện","Kiểm tra nguồn tin trước khi chia sẻ","Lịch sự khi bình luận trên mạng"],["Toán: đạo hàm của x² là 2x","Tin học: thuật toán là dãy các bước giải bài toán","Bài thi tự lưu, mất mạng vẫn làm tiếp được","Luyện đề nhiều lần để quen dạng bài","Cố lên các em!"]],"code":["# Bài học hôm nay\nten = \"Học cùng thầy Phong\"\nfor i in range(3):\n    print(\"Xin chào\", ten)\n>>> Xin chào Học cùng thầy Phong\n>>>","# Tổng các số từ 1 đến n\nn = 10\ntong = sum(range(1, n + 1))\nprint(\"Tổng =\", tong)\n>>> Tổng = 55\n>>>","# Số chẵn hay số lẻ?\nx = 7\nif x % 2 == 0: print(\"Chẵn\")\nelse: print(\"Lẻ\")\n>>> Lẻ\n>>>","# Đổi thập phân sang nhị phân\nso = 13\nnhi_phan = bin(so)[2:]\nprint(so, \"->\", nhi_phan)\n>>> 13 -> 1101\n>>>","# Tìm điểm cao nhất\ndiem = [7.5, 9, 8.25, 6]\ncao = max(diem)\nprint(\"Điểm cao nhất:\", cao)\n>>> Điểm cao nhất: 9\n>>>","# Đếm ngược tới giờ ra chơi\nt = 3\nwhile t > 0:\n    print(t, end=\" \"); t -= 1\n>>> 3 2 1\n>>>"]},"nen":"","khoi":[{"id":"chay","hien":true},{"id":"hero","hien":true},{"id":"the","hien":true},{"id":"lo-trinh","hien":true},{"id":"tro-choi","hien":true},{"id":"cach-hoc","hien":true},{"id":"ve-thay","hien":true}],"menu":[{"id":"trang-chu","chu":"Trang chủ","hien":true},{"id":"tin","chu":"Tin học","hien":true},{"id":"toan","chu":"Toán","hien":true},{"id":"luyen-tap","chu":"Luyện tập","hien":true},{"id":"cong-cu","chu":"Công cụ","hien":true},{"id":"hoat-dong","chu":"Hoạt động","hien":true},{"id":"lien-he","chu":"Liên hệ","hien":true}],"dau":{"nhan":"Tin học và Toán THPT","tieu_de":"Học cùng","nhan_manh":"thầy Phong","nut1":{"chu":"Làm bài luyện tập","link":"#luyen-tap"},"nut2":{"chu":"Xem bài giảng","link":"#bai-giang"}},"the":[{"nhan":"Học liệu","tieu_de":"Bài giảng","mo_ta":"Lọc theo lớp 10, 11, 12 và tìm nhanh chủ đề cần học.","link":"#bai-giang","hien":true},{"nhan":"Tự luyện","tieu_de":"Luyện tập","mo_ta":"Trắc nghiệm từ Biết đến Vận dụng, có điểm và lời giải.","link":"#luyen-tap","hien":true},{"nhan":"Tiện ích","tieu_de":"Công cụ","mo_ta":"Đổi hệ nhị phân, thập phân, thập lục phân. Đồng hồ Pomodoro.","link":"#cong-cu","hien":true},{"nhan":"Ngoài giờ","tieu_de":"Hoạt động","mo_ta":"Công dân số, cuộc thi AI, CLB lập trình Minecraft.","link":"#hoat-dong","hien":true}],"lo_trinh":{"nhan":"Lộ trình","tieu_de":"Học Tin học và Toán theo từng lớp","cot":[{"tieu_de":"Lớp 10","dong":["Máy tính và xã hội tri thức","Mạng máy tính và Internet","Đạo đức, pháp luật, văn hóa số","Giải quyết vấn đề bằng máy tính","**Toán:** Mệnh đề và tập hợp"]},{"tieu_de":"Lớp 11","dong":["Tin học ứng dụng ICT","Hành trình Công dân Số","**Toán:** Dãy số, cấp số"]},{"tieu_de":"Lớp 12","dong":["Ôn luyện cuộc thi về AI","Ôn tập chuẩn bị thi","**Toán:** Ứng dụng đạo hàm, tích phân"]}]},"ve_thay":{"tieu_de":"Về thầy Phong","noi_dung":"Thầy Nguyễn Hoàng Phong, dạy Tin học từ năm 2018. Thầy phụ trách các lớp Tin học THPT, ôn luyện chứng chỉ và các cuộc thi về AI, CLB Lập trình Minecraft."},"chan":{"cot":[{"tieu_de":"Liên hệ","lien_ket":[{"chu":"Hỏi thầy","link":"#lien-he"},{"chu":"Trung tâm trợ giúp","link":"#tro-giup"}]},{"tieu_de":"Học tập","lien_ket":[{"chu":"Bài giảng","link":"#bai-giang"},{"chu":"Luyện tập","link":"#luyen-tap"},{"chu":"Thi trắc nghiệm","link":"thi.html"},{"chu":"Trắc nghiệm Toán","link":"thi.html?mon=toan"}]},{"tieu_de":"Quy định","lien_ket":[{"chu":"Điều khoản sử dụng","link":"#dieu-khoan/dk-dieu-khoan"},{"chu":"Quyền riêng tư","link":"#dieu-khoan/dk-rieng-tu"}]}],"qr_tieu_de":"Zalo của thầy","qr_chu":"Mở Zalo, quét mã để kết bạn với thầy.","ten":"Học cùng thầy Phong","fb":"https://www.facebook.com/share/1G47oj1QZ3/?mibextid=wwXIfr","zalo":"http://zaloapp.com/qr/p/1nomsftecekk"}};
  /* Đợt M: ô chức năng trên điện thoại (thứ tự, tên, ẩn hiện) sửa trong quản trị */
  MD.o_dt = [{"id":"thi","chu":"Thi trắc nghiệm"},{"id":"lt","chu":"Luyện tập"},{"id":"bg","chu":"Bài giảng"},{"id":"tc","chu":"Trò chơi"},{"id":"tin","chu":"Tin nhắn"},{"id":"tb","chu":"Thông báo"},{"id":"kq","chu":"Kết quả"},{"id":"cc","chu":"Công cụ"},{"id":"hd","chu":"Hoạt động"},{"id":"tg","chu":"Trợ giúp"},{"id":"lh","chu":"Hỏi thầy"},{"id":"tk","chu":"Tài khoản"},{"id":"cai","chu":"Cài app"},{"id":"chuong","chu":"Bật thông báo"},{"id":"qt","chu":"Quản trị"}].map(function (x) { x.hien = true; return x; });
  function sao(x) { return JSON.parse(JSON.stringify(x)); }
  function chuoi(v, d, max) { return typeof v === "string" ? v.slice(0, max || 500) : d; }
  function dsChuoi(v, d, max) { return Array.isArray(v) ? v.filter(function (x) { return typeof x === "string"; }).map(function (x) { return x.slice(0, max || 300); }) : sao(d); }
  function theoId(v, d, them) {
    var ra = [], co = {};
    if (Array.isArray(v)) v.forEach(function (x) { if (!x || co[x.id]) return; var g = d.filter(function (y) { return y.id === x.id; })[0]; if (!g) return; co[x.id] = 1; ra.push(them(x, g)); });
    d.forEach(function (g) { if (!co[g.id]) ra.push(sao(g)); });
    return ra;
  }
  /* Đợt 2: khối tự thêm (chữ, lưới thẻ, ảnh, YouTube, nút, code) */
  var LOAI = { chu: "Đoạn chữ", luoi: "Lưới thẻ", anh: "Hình ảnh", youtube: "Video YouTube", nut: "Hàng nút", code: "Khung code" };
  var MAX_KHOI = 30;
  function mau(v) { return /^#[0-9a-f]{6}$/i.test(v || "") ? v.toLowerCase() : ""; }
  function https(v) { v = String(v || "").trim(); return /^https:\/\/[^\s"'<>()\\]+$/i.test(v) ? v.slice(0, 500) : ""; }
  function trong(v, ds, d) { return ds.indexOf(v) >= 0 ? v : d; }
  function ytId(v) {
    v = String(v || "").trim(); if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    var m = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})(?:[?&#\/]|$)/i.exec(v);
    return m ? m[1] : "";
  }
  function khoiRieng(x) {
    var o = { id: x.id, loai: x.loai, hien: x.hien !== false, tieu_de: chuoi(x.tieu_de, "", 120), mau: mau(x.mau), cach: trong(x.cach, ["nho", "vua", "lon"], "vua") };
    var can = trong(x.can, ["trai", "giua", "phai"], "trai");
    if (x.loai === "chu") { o.noi_dung = chuoi(x.noi_dung, "", 4000); o.can = can; }
    else if (x.loai === "luoi") {
      o.cot = [2, 3, 4].indexOf(+x.cot) >= 0 ? +x.cot : 3; o.kieu = trong(x.kieu, ["mau", "trang"], "mau");
      o.the = (Array.isArray(x.the) ? x.the : []).filter(function (t) { return t && typeof t === "object"; }).slice(0, 12).map(function (t) {
        return { nhan: chuoi(t.nhan, "", 30), tieu_de: chuoi(t.tieu_de, "", 80), mo_ta: chuoi(t.mo_ta, "", 300), link: chuoi(t.link, "", 300), anh: https(t.anh) }; });
    }
    else if (x.loai === "anh") { o.anh = https(x.anh); o.chu_thich = chuoi(x.chu_thich, "", 200); o.link = chuoi(x.link, "", 300); o.rong = [100, 75, 50, 33].indexOf(+x.rong) >= 0 ? +x.rong : 100; o.can = trong(x.can, ["trai", "giua", "phai"], "giua"); }
    else if (x.loai === "youtube") { o.video = ytId(x.video); o.chu_thich = chuoi(x.chu_thich, "", 200); }
    else if (x.loai === "nut") {
      o.nut = (Array.isArray(x.nut) ? x.nut : []).filter(function (n) { return n && typeof n === "object"; }).slice(0, 4).map(function (n) {
        return { chu: chuoi(n.chu, "", 60), link: chuoi(n.link, "", 300), kieu: trong(n.kieu, ["cam", "xanh", "vien"], "cam") }; });
      o.can = can;
    }
    else if (x.loai === "code") { o.noi_dung = chuoi(x.noi_dung, "", 4000); o.ngon_ngu = chuoi(x.ngon_ngu, "", 20); }
    return o;
  }
  function dsKhoi(v, d) {
    var ra = [], co = {}, so = 0;
    if (Array.isArray(v)) v.forEach(function (x) {
      if (!x || typeof x !== "object" || typeof x.id !== "string" || co[x.id]) return;
      var g = d.filter(function (y) { return y.id === x.id; })[0];
      if (g) { co[x.id] = 1; ra.push({ id: g.id, hien: x.hien !== false }); return; }
      if (/^k[a-z0-9]{4,16}$/.test(x.id) && LOAI.hasOwnProperty(x.loai) && so < MAX_KHOI) { co[x.id] = 1; so++; ra.push(khoiRieng(x)); }
    });
    d.forEach(function (g) { if (!co[g.id]) ra.push(sao(g)); });
    return ra;
  }
  function idMoi() { var s = "k"; for (var i = 0; i < 8; i++) s += "abcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(Math.random() * 36)); return s; }
  /* Chữ có định dạng đơn giản: **đậm**, *nghiêng*, [chữ](liên kết), dòng "- " là gạch đầu dòng, dòng trống tách đoạn */
  function dinhDang(t) {
    function dong(s) {
      var o = "", re = /\[([^\]\n]{1,120})\]\(([^)\s]{1,300})\)/g, i = 0, m;
      function nho(x) { return esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<i>$2</i>"); }
      while ((m = re.exec(s))) {
        o += nho(s.slice(i, m.index)); var L = link(m[2]);
        o += L ? '<a href="' + esc(L.href) + '"' + (L.dk ? ' data-dk="' + esc(L.dk) + '"' : "") + (L.ngoai ? ' target="_blank" rel="noopener"' : "") + ">" + nho(m[1]) + "</a>" : nho(m[1]);
        i = re.lastIndex;
      }
      return o + nho(s.slice(i));
    }
    return String(t || "").replace(/\r/g, "").split(/\n\s*\n/).map(function (doan) {
      var ds = doan.split("\n").filter(function (x) { return x.trim(); }); if (!ds.length) return "";
      if (ds.every(function (x) { return /^\s*[-•]\s+/.test(x); })) return "<ul>" + ds.map(function (x) { return "<li>" + dong(x.replace(/^\s*[-•]\s+/, "")) + "</li>"; }).join("") + "</ul>";
      return "<p>" + ds.map(dong).join("<br>") + "</p>";
    }).join("");
  }
  /* Màu chữ đọc được trên nền đã chọn */
  function chuTren(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    function k(c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b) > 0.4 ? "#152016" : "#ffffff";
  }
  function nut(v, d) { v = v || {}; return { chu: chuoi(v.chu, d.chu, 60), link: chuoi(v.link, d.link, 300) }; }
  function gop(c) {
    c = c && typeof c === "object" ? c : {}; var D = MD, r = {};
    r.nen = /^#[0-9a-f]{6}$/i.test(c.nen || "") ? c.nen : "";
    r.khoi = dsKhoi(c.khoi, D.khoi);
    r.menu = theoId(c.menu, D.menu, function (x, g) { var t = chuoi(x.chu, g.chu, 30).trim(); return { id: g.id, chu: t || g.chu, hien: g.id === "trang-chu" ? true : x.hien !== false }; });
    r.bo_mau = c.bo_mau === true;
    r.o_dt = theoId(c.o_dt, D.o_dt, function (x, g) { var t = chuoi(x.chu, g.chu, 24).trim(); return { id: g.id, chu: t || g.chu, hien: x.hien !== false }; });
    var a = c.dau || {}; r.dau = { nhan: chuoi(a.nhan, D.dau.nhan, 80), tieu_de: chuoi(a.tieu_de, D.dau.tieu_de, 60), nhan_manh: chuoi(a.nhan_manh, D.dau.nhan_manh, 60), nut1: nut(a.nut1, D.dau.nut1), nut2: nut(a.nut2, D.dau.nut2) };
    r.the = D.the.map(function (g, i) { var x = (Array.isArray(c.the) && c.the[i]) || {}; return { nhan: chuoi(x.nhan, g.nhan, 30), tieu_de: chuoi(x.tieu_de, g.tieu_de, 60), mo_ta: chuoi(x.mo_ta, g.mo_ta, 200), link: chuoi(x.link, g.link, 300), hien: x.hien !== false }; });
    var l = c.lo_trinh || {};
    r.lo_trinh = { nhan: chuoi(l.nhan, D.lo_trinh.nhan, 40), tieu_de: chuoi(l.tieu_de, D.lo_trinh.tieu_de, 100), cot: D.lo_trinh.cot.map(function (g, i) { var x = (Array.isArray(l.cot) && l.cot[i]) || {}; return { tieu_de: chuoi(x.tieu_de, g.tieu_de, 40), dong: dsChuoi(x.dong, g.dong, 150).slice(0, 12) }; }) };
    var v = c.ve_thay || {}; r.ve_thay = { tieu_de: chuoi(v.tieu_de, D.ve_thay.tieu_de, 80), noi_dung: chuoi(v.noi_dung, D.ve_thay.noi_dung, 1000) };
    var f = c.chan || {};
    r.chan = { cot: D.chan.cot.map(function (g, i) { var x = (Array.isArray(f.cot) && f.cot[i]) || {}; return { tieu_de: chuoi(x.tieu_de, g.tieu_de, 40),
        lien_ket: Array.isArray(x.lien_ket) ? x.lien_ket.filter(function (k) { return k && typeof k.chu === "string" && typeof k.link === "string"; }).slice(0, 8).map(function (k) { return { chu: k.chu.slice(0, 60), link: k.link.slice(0, 300) }; }) : sao(g.lien_ket) }; }),
      qr_tieu_de: chuoi(f.qr_tieu_de, D.chan.qr_tieu_de, 40), qr_chu: chuoi(f.qr_chu, D.chan.qr_chu, 120), ten: chuoi(f.ten, D.chan.ten, 60), fb: chuoi(f.fb, D.chan.fb, 300), zalo: chuoi(f.zalo, D.chan.zalo, 300) };
    var o = c.xoay || {}, ck = +o.chu_ky_gio;
    r.xoay = { chu_ky_gio: ck >= 1 && ck <= 168 ? Math.round(ck) : D.xoay.chu_ky_gio,
      gioi_thieu: dsChuoi(o.gioi_thieu, D.xoay.gioi_thieu, 300).filter(Boolean).slice(0, 24),
      chu_chay: Array.isArray(o.chu_chay) ? o.chu_chay.filter(Array.isArray).map(function (b) { return dsChuoi(b, [], 150).filter(Boolean).slice(0, 12); }).filter(function (b) { return b.length; }).slice(0, 24) : sao(D.xoay.chu_chay),
      code: dsChuoi(o.code, D.xoay.code, 1200).filter(Boolean).slice(0, 24) };
    if (!r.xoay.gioi_thieu.length) r.xoay.gioi_thieu = sao(D.xoay.gioi_thieu);
    if (!r.xoay.chu_chay.length) r.xoay.chu_chay = sao(D.xoay.chu_chay);
    if (!r.xoay.code.length) r.xoay.code = sao(D.xoay.code);
    return r;
  }
  /* Liên kết an toàn: "#muc", "#dieu-khoan/dk-rieng-tu", "thi.html?mon=toan", "https://..." */
  function link(h) {
    h = String(h || "").trim();
    var m = /^#dieu-khoan\/(dk-[a-z-]+)$/.exec(h); if (m) return { href: "#dieu-khoan", dk: m[1] };
    if (/^#[a-z0-9-]*$/i.test(h)) return { href: h };
    if (/^https?:\/\/[^\s"'<>]+$/i.test(h)) return { href: h, ngoai: true };
    if (/^[a-z0-9][a-z0-9_\-\/.]*\.html(\?[^\s"'<>#]*)?(#[a-z0-9-]*)?$/i.test(h) && h.indexOf("..") < 0) return { href: h };
    return null;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  var KW = /^(for|in|if|elif|else|while|def|return|and|or|not|import|from|True|False|None|print|range|len|sum|max|min|int|input|bin)$/;
  /* Đoạn code chữ thường -> HTML tô màu như khung lệnh trên trang chủ */
  function code(t) {
    var dong = String(t || "").replace(/\s+$/, "").split("\n");
    return dong.map(function (d, i) {
      var o = "", re = /(#.*$)|(^>>>)|("[^"]*"|'[^']*')|([A-Za-z_][A-Za-z0-9_]*)|(\d+(?:\.\d+)?)|([\s\S])/g, m;
      while ((m = re.exec(d))) {
        if (m[1] || m[2]) o += '<span class="c">' + esc(m[0]) + "</span>";
        else if (m[3] || m[5]) o += '<span class="s">' + esc(m[0]) + "</span>";
        else if (m[4]) o += KW.test(m[4]) ? '<span class="k">' + esc(m[4]) + "</span>" : esc(m[4]);
        else o += esc(m[0]);
      }
      if (i === dong.length - 1 && /^>>>\s*$/.test(d)) o += ' <span class="cursor"></span>';
      return o;
    }).join("\n");
  }
  function giong(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  return { MD: MD, gop: gop, link: link, code: code, esc: esc, giong: giong, sao: sao, LOAI: LOAI, khoiRieng: khoiRieng, ytId: ytId, https: https, idMoi: idMoi, dinhDang: dinhDang, chuTren: chuTren, MAX_KHOI: MAX_KHOI };
})();
