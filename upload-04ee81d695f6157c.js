/* idx_faq18.js (18/12): thêm câu hỏi thường gặp cho các chức năng mới vào Trung tâm trợ giúp (#v-tro-giup .faq) của trang chủ.
   Trợ lý (nút Hỗ trợ → Trợ lý) đọc thẳng các <details> trong .faq nên tự "học" luôn các mục này.
   - Mục cho mọi người: luôn hiện.
   - Mục "Thầy cô": chỉ hiện khi đăng nhập bằng tài khoản giáo viên hoặc quản trị (theo window.HCTP và sự kiện hctp:nguoi).
   - Mỗi mục có data-tu = các cách hỏi khác (không dấu). Trợ lý tìm cả trong data-tu nếu index.html đã áp dụng thay đổi 1 dòng trong INJECT_S6.md;
     chưa áp dụng thì vẫn tìm theo câu hỏi + câu trả lời.
   Không dùng mạng, không dùng AI. Chỉ tạo phần tử bằng createElement/textContent. */
(function () {
  "use strict";
  if (window.FAQ_THEM && window.FAQ_THEM._v18) return;

  /* h: câu hỏi; a: các đoạn trả lời (mỗi phần tử một đoạn; {chu, href} là đoạn có liên kết); tu: cách hỏi khác; gv: chỉ thầy cô */
  var DS = [
    /* dot-m (23/12/2026): sửa tin nhắn */
    { h: "App Android báo “Có phiên bản mới” thì làm sao?",
      tu: "app android cap nhat phien ban moi tai ban moi cai app moi go app cu de sau update ung dung apk",
      a: ["Khi có bản app mới, app hiện thanh “Có phiên bản mới”. Bấm Cập nhật rồi bấm “Tải bản mới” để tải tệp cài, mở tệp đó để cài.",
          "Lần đầu lên bản 1.2, máy có thể báo phải gỡ app cũ trước rồi mới cài được; từ bản 1.2 trở đi bấm Cập nhật là cài đè. Bấm “Để sau” thì 1 ngày sau app nhắc lại. Mở trang trên trình duyệt thì không có thông báo này."] },
    /* đợt R (24/12/2026): mã định danh cho tài khoản email cũ */
    { h: "Em đã có tài khoản email, đăng nhập bằng mã định danh được không?",
      tu: "ma dinh danh tai khoan email cu dang nhap bang ma email cu ca hai cach gan ma ma so hoc sinh 12 so khong vao duoc bang ma",
      a: ["Được, khi thầy cô đã gắn mã định danh vào tài khoản của em. Em gõ mã định danh (12 chữ số) vào ô đăng nhập và dùng đúng mật khẩu đang dùng với email.",
          "Em vẫn đăng nhập bằng email như cũ được. Hai cách là cùng một tài khoản, điểm và bài làm giữ nguyên.",
          "Gõ mã mà báo sai thì có thể thầy cô chưa gắn mã cho em, em đăng nhập bằng email rồi nhắn thầy cô. Nhập sai mật khẩu 8 lần trong 15 phút thì phải chờ 15 phút mới thử lại được."] },
    { gv: true, h: "Thầy cô: gắn mã định danh cho học sinh đã có tài khoản email?",
      tu: "gan ma dinh danh them ma sua ma xoa ma tai khoan email cu hoc sinh da co tai khoan dang nhap bang ma nhap file danh sach truong",
      a: ["Cách 1, cả lớp: Quản trị → Lớp học & học sinh → Tài khoản học sinh → Thêm học sinh → Tải lên file danh sách của trường. Em nào đã có tài khoản (trùng họ tên và lớp) thì trang hỏi gắn mã, thầy cô tích các em rồi bấm “Gắn mã cho các em đã tích”.",
          "Cách 2, từng em: Lớp học → mở lớp → cột “Mã định danh” → “➕ Thêm mã”, gõ mã rồi Lưu. Bấm “✎ Sửa” để đổi mã hoặc “🗑 Xóa mã”.",
          "Gắn xong em đăng nhập được bằng mã hoặc email cũ, cùng mật khẩu. Một mã chỉ gắn cho một tài khoản."] },
    { h: "Vì sao em không bấm chuột phải hay bôi đen chữ trên trang được?",
      tu: "chuot phai boi den chep chu copy sao chep khong boi den duoc khong chep duoc f12 xem ma nguon ctrl u chong sao chep",
      a: ["Trang chặn chuột phải, bôi đen và chép chữ ở trang học và trang thi để bảo vệ bài giảng, đề thi và mã nguồn của trang. Phím F12, Ctrl+U cũng bị chặn.",
          "Các ô nhập (ô tìm, ô trả lời, ô tin nhắn, ô đăng nhập) vẫn gõ, bôi đen, chép, dán bình thường."] },
    { h: "Sửa tin nhắn đã gửi như thế nào?",
      tu: "sua tin nhan chinh sua tin nhan go nham thu hoi tin nhan xoa tin nhan da sua",
      a: ["Em bấm vào tin của mình (điện thoại: nhấn giữ) rồi chọn “✎ Sửa”, sửa chữ rồi bấm OK. Muốn bỏ hẳn thì chọn “↶ Thu hồi”.",
          "Sửa và thu hồi được trong 24 giờ sau khi gửi. Tin đã sửa có chữ “đã sửa” cạnh giờ."] },
    /* dot-l-faq (23/12/2026): phòng thi */
    { h: "Vào phòng thi bằng mã phòng như thế nào?",
      tu: "ma phong vao phong thi nhap ma phong ma de thi o ma phong khong thay de thay co doc ma phong thi",
      a: ["Em mở Trang làm bài, gõ mã phòng thầy cô đọc hoặc chiếu vào ô “🔑 Vào phòng thi bằng mã” rồi bấm Vào phòng.",
          "Đúng mã thì trang mở đề cho em, không phải tìm đề trong danh sách. Mã sai hoặc đề đã đóng thì trang báo cho em biết.",
          "Tới giờ mở đề, mã phòng tự hiện ngay trên thẻ đề (khung viền cam “🔑 Mã phòng”). Em bấm vào khung đó là mã được điền sẵn vào ô, rồi bấm Vào phòng. Hết giờ đề đóng thì mã tự ẩn.",
          "Đề em chưa làm có nền sáng, viền đậm để dễ thấy; đề đã làm hoặc đã đóng giữ nền nhạt."] },
    { gv: true, h: "Thầy cô: bật hoặc tắt các bộ luyện tập mẫu 5 câu ở trang chủ?",
      tu: "bo luyen tap mau 5 cau biet hieu van dung tat bo mau an bo de mau internet cong dan so python bat lai",
      a: ["Các bộ mẫu 5 câu (Biết → Hiểu → Vận dụng) đang tắt. Muốn hiện lại: Quản trị → Sửa trang chủ → mục “Bộ luyện tập mẫu” → tích “Hiện các bộ luyện tập mẫu” → Lưu.",
          "Đề luyện tập thầy cô soạn vẫn hiện bình thường ở mục Luyện tập, không bị ảnh hưởng."] },
    { h: "Đề thi bắt buộc bật camera: camera có ghi hình em không?",
      tu: "camera bat camera bat buoc camera ghi hinh quay phim vi pham camera chan camera khong mo duoc camera quay dau nhin ngang",
      a: ["Không. Camera chỉ chạy ngay trên máy em để nhận biết khi em không có mặt, quay đầu sang bên, chồm tới, lắc qua lắc lại hoặc có người khác trong khung hình. Hình và video không được lưu, không gửi đi đâu.",
          "Mỗi lần như vậy trang báo em biết và ghi lại giờ để thầy cô xem. Thầy cô xem rồi mới quyết định có trừ điểm hay không.",
          "Không cho phép camera thì không vào được đề có bật camera. Em bấm hình ổ khóa cạnh địa chỉ trang → Camera → Cho phép; trên iPhone, iPad vào Cài đặt → Safari → Camera. Chức năng này chỉ có ở đề thi, đề luyện tập không cần camera."] },
    { h: "Đề thi chia 2 phần trắc nghiệm và tự luận làm thế nào?",
      tu: "hai phan 2 phan trac nghiem tu luan nop trac nghiem truoc gio rieng phan tu luan tu nop bai roi trang khi lam tu luan chup anh bai",
      a: ["Em làm phần trắc nghiệm trước, trong số phút thầy cô đặt. Bấm “Nộp phần trắc nghiệm”, hoặc hết giờ phần này thì trang tự nộp phần đó.",
          "Sau đó phần tự luận mở ra với giờ riêng. Lúc làm tự luận em được rời trang để chụp ảnh bài; rời trang lúc này không tính lỗi, bài không tự nộp.",
          "Giờ nộp tính chung cho cả phòng từ lúc đề mở, nên vào muộn thì thời gian làm còn ít hơn."] },
    { h: "Thầy cô sửa đề lúc em đang làm thì sao?",
      tu: "thay sua de dang lam de doi cau moi dong bo khong can tai lai trang mat bai",
      a: ["Trang tự lấy đề mới về trong vài giây, em không cần tải lại. Các câu em đã làm vẫn giữ nguyên, đồng hồ không đổi."] },
    { gv: true, h: "Thầy cô: mã phòng, thi 2 phần, bắt buộc camera đặt ở đâu?",
      tu: "dat ma phong hai phan phut trac nghiem phut tu luan bat buoc camera vi pham camera tru diem xem vi pham",
      a: ["Soạn đề → mục Cách thi: “Mã phòng thi”, ô “Phút trắc nghiệm” và “Phút tự luận” (hiện khi đề có cả hai loại câu), ô “Bắt buộc bật camera mới được vào phòng thi”.",
          "Giám sát phòng thi hiện to mã phòng để thầy cô đọc hoặc chiếu cho học sinh gõ.",
          "Số lần vi phạm camera và giờ từng lần hiện ở Giám sát, Bảng điểm, phiếu bài làm và tệp Excel. Thầy cô xem rồi tự trừ điểm, trang không tự trừ."] },
    /* Đợt C (21/12/2026): mục hỏi đáp của thông báo, nhắn tin, cài ứng dụng, online, nén ảnh, bộ đếm lượt ghé
       nằm cuối tệp của module đó (idx_tb.js, idx_chat.js, idx_pwa.js, online.js, dem_luot.js) và tự thêm vào đây qua HCTP.dangKyModule. */
    { h: "Em chưa được xếp lớp (khách vãn lai) thì có làm bài được không?",
      tu: "khach vang lai chua co lop khong co lop khong can lop diem co vao so diem khong dong bo diem lop hoc sinh truong khac thay co tao lop xep lop",
      a: ["Được. Em chưa có lớp vẫn làm bài, luyện tập, chơi trò chơi và xem điểm của mình như bình thường.",
          "Điểm của em chưa vào Sổ điểm của lớp nào. Khi thầy cô tạo lớp và xếp em vào lớp, các bài sau tự vào Sổ điểm của lớp đó.",
          "Em muốn vào lớp thì nhắn thầy cô qua mục Liên hệ, Facebook hoặc Zalo."] },
    { h: "Em không có email, đăng nhập bằng tên đăng nhập như thế nào?",
      tu: "ten dang nhap username khong co email dang nhap khong can email tai khoan thay tao san o email hoac ten dang nhap",
      a: ["Bấm Đăng nhập, ở ô “Email hoặc tên đăng nhập” em gõ đúng tên đăng nhập thầy cô đưa (ví dụ an.nguyen), không cần gõ @… phía sau.",
          "Mật khẩu ban đầu là 123456. Lần đầu đăng nhập trang sẽ yêu cầu em đổi mật khẩu mới.",
          "Gõ chữ thường, không dấu. Không vào được thì nhắn thầy cô để được đặt lại mật khẩu."] },
    { h: "Vì sao em phải đổi mật khẩu? Mật khẩu thế nào là mạnh?",
      tu: "doi mat khau lan dau bat doi mat khau mat khau manh ky tu dac biet 123456 dat lai mat khau reset mat khau quy tac mat khau",
      a: ["Tài khoản mới hoặc vừa được thầy cô đặt lại mật khẩu về 123456 đều phải đổi mật khẩu ở lần đăng nhập đầu, để chỉ mình em biết mật khẩu.",
          "Mật khẩu mạnh nên có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt như ! @ # $ %.",
          "Ví dụ kiểu: Hoa@Tim2026, MayXanh#88. Em tự nghĩ mật khẩu của mình, đừng dùng đúng ví dụ, tên hay ngày sinh."] },

    /* ---------- Dành cho thầy cô (chỉ hiện khi đăng nhập giáo viên, quản trị) ---------- */
    { gv: 1, h: "Thầy cô: tạo lớp và xếp học sinh vào lớp như thế nào?",
      tu: "tao lop them lop lop hoc xep lop xep hoc sinh vao lop dua vao lop bo khoi lop doi ten lop xoa lop",
      a: ["Vào Quản trị → “Lớp học & học sinh” → thẻ “🏫 Lớp học”.",
          "Bước 1 · Tạo lớp: gõ tên lớp (ví dụ 10A1), bấm “➕ Tạo lớp”.",
          "Bước 2 · Xếp học sinh vào lớp: chọn lớp, tích các em, bấm “🏫 Đưa … em vào lớp”. “Bỏ khỏi lớp” đưa em về khách vãn lai.",
          "Xếp xong, điểm của em tự vào Sổ điểm lớp đó. Đổi tên, xóa lớp không làm mất tài khoản hay điểm."] },
    { gv: 1, h: "Thầy cô: thêm tài khoản học sinh từng em hoặc cả lớp?",
      tu: "them nguoi dung them hoc sinh tao tai khoan hang loat nhieu tai khoan nhap excel csv ten dang nhap khong can email mat khau 123456",
      a: ["Quản trị → “Lớp học & học sinh” → “🔑 Tài khoản học sinh” → “➕ Thêm học sinh” (quản trị dùng “Người dùng & phân quyền” → “➕ Thêm người dùng”, thêm được cả giáo viên).",
          "Thêm một em, hoặc dán nhiều dòng “Họ và tên; email hoặc tên đăng nhập; lớp”, hoặc tải file Excel/CSV.",
          "Không cần email, chỉ cần tên đăng nhập (chữ thường không dấu, 3–30 ký tự). Mật khẩu đầu là 123456, học sinh phải đổi ở lần đăng nhập đầu."] },
    { gv: 1, h: "Thầy cô: đặt lại mật khẩu học sinh về 123456?",
      tu: "dat lai mat khau reset mat khau hoc sinh quen mat khau cap lai mat khau",
      a: ["Quản trị → “Lớp học & học sinh” → “🔑 Tài khoản học sinh”, tích các em, bấm “🔑 Đặt lại mật khẩu”.",
          "Mật khẩu về 123456, em bị đăng xuất và phải đổi mật khẩu mới khi đăng nhập lại. Giáo viên chỉ đặt lại được tài khoản học sinh."] },
    { gv: 1, h: "Thầy cô: quản trị, giáo viên, học sinh được làm gì?",
      tu: "phan quyen quyen han vai tro quan tri giao vien hoc sinh admin",
      a: ["Quản trị: quyền cao nhất, đổi bố cục trang chủ, bật tắt khung, phân quyền, thêm giáo viên, dọn dữ liệu.",
          "Giáo viên: soạn đề, tạo lớp, thêm và đặt lại mật khẩu học sinh, đăng thông báo, bài viết; không đổi bố cục trang.",
          "Học sinh: xem bài, làm bài, chơi trò chơi, nhắn tin cho giáo viên."] },
    { gv: 1, h: "Quản trị: đổi hình, sửa thẻ trò chơi ở trang chủ?",
      tu: "hinh tro choi anh tro choi doi hinh the tro choi anh the game sua tro choi them tro choi xoa tro choi an tro choi vua hoc vua choi",
      a: ["Quản trị → tab “Trang chủ” → thẻ “🎮 Trò chơi và bài giảng ở trang chủ”. Bấm “🖼 Đổi hình” để chọn ảnh mới (tự thu về khung 16:9), bấm ✏️ để sửa tên, mô tả, liên kết, ẩn hiện, bấm 🗑 để xóa thẻ.",
          "Mỗi mục lưu ngay, không cần bấm Lưu trang chủ."] },
    { gv: 1, h: "Thầy cô: xem dung lượng đã dùng, lưu trữ cuối học kỳ?",
      tu: "dung luong da dung canh bao 80 phan tram day bo nho luu tru cuoi hoc ky don du lieu ky cu xoa du lieu cu zip excel",
      a: ["Quản trị → “Dung lượng & lưu trữ” (chỉ quản trị): thanh đo dữ liệu (500 MB) và ảnh, tệp (1 GB); quá 80% trang báo “⚠️ Đã dùng hơn 80%”.",
          "Lưu trữ cuối học kỳ: chọn mốc, xuất bảng điểm Excel, tải ảnh và tệp (.zip), rồi “Dọn dữ liệu kỳ cũ” (gõ XÓA). Tài khoản, lớp, đề, ngân hàng câu hỏi, Sổ điểm luôn được giữ."] }
  ];

  function bo(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }

  function laGV(n) { return !!(n && (n.vai_tro === "giao_vien" || n.quan_tri)); }

  function taoMuc(x) {
    var d = document.createElement("details");
    d.setAttribute("data-faq18", x.gv ? "gv" : "chung");
    d.setAttribute("data-tu", bo(x.tu || ""));
    var s = document.createElement("summary"); s.textContent = x.h; d.appendChild(s);
    var c = document.createElement("div");
    x.a.forEach(function (t) {
      var p = document.createElement("p");
      if (typeof t === "string") p.textContent = t;
      else { var a = document.createElement("a"); a.href = t.href; a.textContent = t.chu; p.appendChild(a); }
      c.appendChild(p);
    });
    d.appendChild(c);
    return d;
  }

  function khung() { return document.querySelector("#v-tro-giup .faq"); }

  function ve() {
    var f = khung(); if (!f) return false;
    var nguoi = window.HCTP && window.HCTP.nguoi, gv = laGV(nguoi);
    if (!f.querySelector('[data-faq18="chung"]')) DS.filter(function (x) { return !x.gv; }).forEach(function (x) { f.appendChild(taoMuc(x)); });
    var co = f.querySelectorAll('[data-faq18="gv"]');
    /* mục thầy cô đặt lên đầu danh sách để thầy cô thấy trước (và trợ lý ưu tiên khi điểm bằng nhau) */
    if (gv && !co.length) { var dau = f.firstChild; DS.filter(function (x) { return x.gv; }).forEach(function (x) { f.insertBefore(taoMuc(x), dau); }); }
    if (!gv && co.length) [].forEach.call(co, function (n) { n.remove(); });
    return true;
  }

  /* Tách module B4: thêm mục hỏi đáp các module đăng ký với lõi (HCTP.faqDs). vai "gv"/"qt" chỉ hiện cho thầy cô. */
  function hocTuLoi() {
    var H = window.HCTP; if (!H || !Array.isArray(H.faqDs)) return;
    var co = false;
    H.faqDs.forEach(function (x) {
      if (!x || x._faq18 || !x.h || !Array.isArray(x.a)) return;
      x._faq18 = true; co = true;
      DS.push({ h: String(x.h), tu: String(x.tu || ""), a: x.a, gv: x.vai === "gv" || x.vai === "qt" });
    });
    if (co) { var f = khung(); if (f) [].forEach.call(f.querySelectorAll("[data-faq18]"), function (n) { n.remove(); }); ve(); }
  }
  window.addEventListener("hctp:faq", hocTuLoi);
  window.FAQ_THEM = DS; window.FAQ_THEM._v18 = true;
  window.hctpFaq18 = { ve: ve, ds: DS, bo: bo };

  hocTuLoi();
  if (!ve()) document.addEventListener("DOMContentLoaded", ve);
  window.addEventListener("hctp:nguoi", function () { ve(); });
})();
/* tách module B3: đăng ký với lõi (core/hctp.js); trang chưa có lõi thì bỏ qua */
try { if (window.HCTP && typeof window.HCTP.dangKyModule === "function") window.HCTP.dangKyModule({ id: "tro-giup", ten: "Câu hỏi thường gặp" }); } catch (e) {}
