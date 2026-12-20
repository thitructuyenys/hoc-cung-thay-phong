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
    { h: "Em xem thông báo của thầy cô ở đâu?",
      tu: "thong bao xem thong bao chuong khung thong bao ben phai thong bao lop thong bao chung ghim thong bao moi tin moi",
      a: ["Trên máy tính, thông báo hiện ở khung bên phải trang chủ. Trên điện thoại, em bấm nút chuông 🔔 ở trên cùng (có số đỏ khi có thông báo mới).",
          "Em thấy thông báo chung cho mọi người và thông báo riêng cho lớp của em. Thông báo được ghim 📌 luôn nằm trên cùng; thông báo hết hạn tự ẩn."] },
    { h: "Em đọc bài đăng của thầy cô như thế nào?",
      tu: "bai dang bai viet tin tuc xem chi tiet doc bai doc tiep anh bai viet",
      a: ["Ở trang chủ, mỗi bài đăng là một thẻ có ảnh, tiêu đề và vài dòng tóm tắt.",
          "Em bấm “XEM CHI TIẾT” để đọc toàn bài. Trên điện thoại, ảnh nằm trên, chữ nằm dưới."] },
    { h: "Em nhắn tin cho giáo viên như thế nào?",
      tu: "nhan tin chat hoi giao vien hoi thay co tin nhan chon giao vien emoji bieu tuong cam xuc tha cam xuc gui anh dang soan tin da xem",
      a: ["Đăng nhập rồi bấm 💬 để mở khung nhắn tin, chọn giáo viên em muốn hỏi.",
          "Gõ tin và bấm Gửi. Bấm 😀 để chèn biểu tượng cảm xúc, bấm 📷 để gửi ảnh (ảnh tự nén nhỏ). Giữ hoặc rê chuột lên một tin để thả cảm xúc 👍 ❤️ 😂 😮 😢.",
          "Khi thầy cô đang gõ, em thấy “đang soạn tin…”. Tin em gửi đã được đọc sẽ có chữ “Đã xem”. Chỉ em và thầy cô đó đọc được tin nhắn.",
          "Em nhắn lịch sự, đúng việc học. Đang thi thì dùng nút “Hỏi giáo viên” trong trang thi."] },
    { h: "Gửi ảnh lên trang có tốn nhiều dung lượng không?",
      tu: "nen anh tu dong anh nhe anh qua lon anh mo gui anh chup anh dien thoai dung luong",
      a: ["Không. Ảnh em gửi (bài tự luận, tin nhắn) được nén ngay trên máy trước khi tải lên, thường chỉ còn vài trăm KB mà vẫn rõ chữ.",
          "Em chụp thẳng, đủ sáng, không cần tự thu nhỏ ảnh."] },
    { h: "Cài ứng dụng Học cùng Thầy Phong trên điện thoại hoặc máy tính thế nào?",
      tu: "cai ung dung cai app tai app ung dung dien thoai them vao man hinh chinh them vao mh chinh iphone ipad android may tinh chrome edge safari bieu tuong ch play app store",
      a: ["Trang cài được thành ứng dụng, miễn phí, không cần CH Play hay App Store.",
          "Android (nên dùng): tải app Android (.apk) ở trang hướng dẫn, mở tệp → cho phép cài từ nguồn này → Cài đặt. App nhớ đăng nhập, lần sau mở là vào học ngay.",
          "Android (cách khác, Chrome): bấm ⋮ → “Cài đặt ứng dụng” → Cài đặt.",
          "Máy tính (Chrome, Edge): bấm biểu tượng cài ở cuối thanh địa chỉ → Cài đặt.",
          "iPhone, iPad: phải mở bằng Safari, bấm nút Chia sẻ (ô vuông có mũi tên lên) → “Thêm vào MH chính” → Thêm.",
          "Nhanh nhất: bấm nút Hỗ trợ ở góc phải dưới → “Cài ứng dụng”.",
          { chu: "Xem hướng dẫn có hình từng bước", href: "cai-app.html" }] },
    { h: "Vì sao bấm biểu tượng ứng dụng lại mở ra trang web thường?",
      tu: "bung ra trang web mo ra trang web khong thanh app bieu tuong mo trinh duyet zalo messenger chrome iphone safari loi cai app tao loi tat",
      a: ["Thường do lúc cài em đang mở trang trong Zalo, Messenger hoặc Chrome trên iPhone. Những chỗ đó chỉ tạo lối tắt, không tạo app.",
          "iPhone, iPad: xóa biểu tượng cũ, mở trang bằng Safari rồi Chia sẻ → “Thêm vào MH chính”.",
          "Android: dùng app Android (.apk) ở trang hướng dẫn, hoặc trong Chrome chọn “Cài đặt ứng dụng”, không chọn “Tạo lối tắt”.",
          { chu: "Xem hướng dẫn có hình", href: "cai-app.html" }] },
    { h: "Mở ứng dụng mà mất mạng thì sao?",
      tu: "khong co mang mat mang offline ung dung khong vao duoc wifi 4g",
      a: ["Bài giảng, bài thi và điểm lưu trên mạng nên em cần Wi-Fi hoặc 4G. Khi mất mạng, ứng dụng hiện “Không có mạng”; em bật mạng lại rồi bấm Thử lại.",
          "Ứng dụng tự cập nhật bản mới mỗi lần mở khi có mạng."] },
    { h: "Thầy cô có biết em đang online không?",
      tu: "dang online ai dang online truc tuyen dang lam gi rieng tu",
      a: ["Có. Thầy cô thấy danh sách người đang mở trang và việc đang làm (ví dụ đang làm một đề, đang chơi trò chơi) để hỗ trợ kịp lúc. Trang không lưu lại lịch sử này."] },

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
    { gv: 1, h: "Thầy cô: đăng thông báo, ghim, gửi theo lớp?",
      tu: "dang thong bao gui thong bao thong bao lop thong bao chung ghim het han bat tat khung thong bao",
      a: ["Quản trị → “Thông báo & bài đăng”: gõ tiêu đề, nội dung; “Gửi cho” chọn Chung (mọi người) hoặc một lớp; tích Ghim nếu cần; chọn ngày hết hạn nếu muốn tự ẩn.",
          "Học sinh thấy ở khung bên phải trang chủ (máy tính) hoặc nút chuông 🔔 (điện thoại). Quản trị bật tắt khung bằng ô “Hiện khung thông báo”."] },
    { gv: 1, h: "Quản trị: đổi hình, sửa thẻ trò chơi ở trang chủ?",
      tu: "hinh tro choi anh tro choi doi hinh the tro choi anh the game sua tro choi them tro choi xoa tro choi an tro choi vua hoc vua choi",
      a: ["Quản trị → tab “Trang chủ” → thẻ “🎮 Trò chơi và bài giảng ở trang chủ”. Bấm “🖼 Đổi hình” để chọn ảnh mới (tự thu về khung 16:9), bấm ✏️ để sửa tên, mô tả, liên kết, ẩn hiện, bấm 🗑 để xóa thẻ.",
          "Mỗi mục lưu ngay, không cần bấm Lưu trang chủ."] },
    { h: "Số lượt ghé thăm ở chân trang chủ đếm thế nào?",
      tu: "luot ghe tham luot xem bo dem dem luot truy cap so nguoi vao trang luot truy cap hom nay",
      a: ["Số ở chân trang chủ là tổng lượt ghé thăm. Mỗi trình duyệt được đếm một lượt mỗi ngày, nên tải lại trang không làm tăng số.",
          "Trang chỉ lưu tổng số theo ngày, không lưu ai ghé thăm."] },
    { gv: 1, h: "Quản trị: bật tắt, chỉnh bộ đếm lượt ghé thăm?",
      tu: "bat tat bo dem an bo dem chinh luot ghe tham cong them luot cu dat lai bo dem luot truy cap",
      a: ["Quản trị → “Thông báo & bài đăng” → thẻ “Bộ đếm lượt ghé thăm trên trang chủ”.",
          "Gạt “Hiện bộ đếm ở chân trang chủ” để bật tắt; tích “Hiện cả số lượt hôm nay” nếu muốn; ô “Cộng thêm số lượt” dùng để thêm lượt cũ (số âm để bớt). Bấm “Lưu bộ đếm”."] },
    { gv: 1, h: "Thầy cô: đăng bài viết có ảnh lên trang chủ?",
      tu: "dang bai viet bai bai dang anh tom tat xem chi tiet",
      a: ["Quản trị → “Thông báo & bài đăng”, chọn loại Bài viết: gõ tiêu đề, tóm tắt, nội dung; chọn hoặc chụp ảnh (ảnh tự nén); bấm Đăng.",
          "Trang chủ hiện thẻ ảnh bên trái, chữ bên phải với nút “XEM CHI TIẾT”."] },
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
