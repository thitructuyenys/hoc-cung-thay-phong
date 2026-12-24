/* Ngân hàng câu hỏi chia theo KHỐI → CHỦ ĐỀ → BÀI (module quản trị "ngan-hang", 22/12/2026).
   Thầy Phong 22/12: "phần ngân hàng câu hỏi sẽ tách ra theo khối", "phải thêm tiêu đề bài để biết câu đó bài này chứ",
   "trong lúc upload đề có thể có 1 chức năng cho câu hỏi trong đề qua ngân hàng đề".
   - Thay phần xem ngân hàng cũ (trong mod/thi/qt-quan-ly.js): dựng lại #vBank, ghi đè QT.openBank, QT.mBocChoDeMoi.
   - Dịch vụ cho phần soạn đề: QT.nhDuaCauVao(ds, mặc định) (hộp chọn khối/chủ đề/bài, bỏ câu trùng), QT.nhChonBai(...).
   - 24/12 (Phong): câu không có chủ đề và tên bài thì không cho vào ngân hàng; đưa câu của đề vào ngân hàng làm ở mục câu hỏi
     trong trang soạn đề (nút "Đưa vào ngân hàng": tích câu, chọn chủ đề + bài). Bỏ ô "Đưa các câu này vào ngân hàng" lúc tải đề lên.
   - Cần cột ngan_hang.bai (sql mig22). Chưa chạy mig22 thì trang vẫn chạy như cũ, chỉ ẩn phần "bài".
   Đợt H2 (22/12, thầy Phong: "chưa thấy cho gắn bài nếu quên, giờ không lẻ tìm từng câu gắn từng bài"; chọn "Làm cả hai"):
   lọc theo nguồn (lần nhập, đề gốc, câu chưa gắn bài) rồi gắn cả nhóm; menu ⋯ / chuột phải ở cây; "🏷 Gắn bài tự động"
   (mục lục bài + từ khóa, câu cùng một lần nhập xếp chung một bài, thầy duyệt rồi gắn). Mục lục lưu ở cau_hinh "nh_muc_luc".
   Lỗi trong tệp này chỉ làm hỏng phần này; các tab khác vẫn chạy. */
const H = (window.HCTP = window.HCTP || {});
const QT = H.qt || (H.qt = {});
const KHOI = [["10", "Lớp 10"], ["11", "Lớp 11"], ["12", "Lớp 12"], ["chung", "Chung"]];
const tenKhoi = (k) => (KHOI.find((x) => x[0] === k) || [0, k ? "Lớp " + k : "Chưa chọn lớp"])[1];
const ss = (a, b) => String(a).localeCompare(String(b), "vi", { numeric: true, sensitivity: "base" });
const sach = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const khoaCau = (loai, nd) => loai + "|" + QT.HT.vanBan(nd || "").trim();
const choiDuoc = (c) => ["tn", "ds", "tln"].includes(c.loai);
/* ĐỢT I-NH2: lời giải chi tiết (cột loi_giai, mig25) chỉ gửi khi máy chủ đã có cột */
const coLG = () => NH.bank.some((c) => c && "loi_giai" in c) || !!(QT.coI && QT.coI());
const lgCua = (q) => (coLG() ? { loi_giai: QT.HT.rong(q.loi_giai) ? null : q.loi_giai } : {});
/* ===GB-ENGINE=== (gắn bài tự động: mục lục + chấm điểm từ khóa + gộp theo lần nhập; không dùng dịch vụ ngoài) */
const GB_MAU = {
  tin_hoc: `# Lớp 10
Máy tính và xã hội tri thức | Bài 1. Thông tin và xử lí thông tin | thông tin, dữ liệu, xử lí thông tin, đơn vị lưu trữ, byte, bit, KB, MB, GB, TB, vật mang tin
| Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội | thiết bị thông minh, cách mạng công nghiệp, Internet vạn vật, IoT, xã hội tri thức, lịch vạn niên, tự động
| Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản | kiểu dữ liệu, mã hoá, ASCII, Unicode, bảng mã, dữ liệu văn bản, TCVN3
| Bài 4. Hệ nhị phân và dữ liệu số nguyên | hệ nhị phân, nhị phân, thập phân, đổi cơ số, cơ số, số nguyên, hệ đếm, cộng nhị phân
| Bài 5. Dữ liệu lôgic | lôgic, logic, mệnh đề, AND, OR, NOT, XOR, phép toán lôgic, bảng chân trị, đại số lôgic, Boole
| Bài 6. Dữ liệu âm thanh và hình ảnh | âm thanh, hình ảnh, số hoá, lấy mẫu, tần số, độ sâu màu, điểm ảnh, pixel, RGB, độ phân giải, ảnh bitmap, MP3, WAV
| Bài 7. Thực hành sử dụng thiết bị số thông dụng | điện thoại, máy tính bảng, PDA, nút Home, Android, màn hình chính, thiết bị số, Overview, cảm ứng
Mạng máy tính và Internet | Bài 8. Mạng máy tính trong cuộc sống hiện đại | mạng máy tính, LAN, WAN, Hub, Switch, bộ định tuyến, router, điện toán đám mây, đám mây, Google Drive, mạng cục bộ, mạng diện rộng
| Bài 9. An toàn trên không gian mạng | an toàn, phần mềm độc hại, virus, Trojan, sâu máy tính, worm, mã độc, lừa đảo, bắt nạt, thông tin cá nhân, mật khẩu, tường lửa, diệt virus
| Bài 10. Thực hành khai thác tài nguyên trên Internet | Google Translate, phần mềm dịch, dịch, tài nguyên, tìm kiếm, igiaoduc, ngôn ngữ nguồn, ngôn ngữ đích, máy tìm kiếm
Đạo đức, pháp luật và văn hoá trong môi trường số | Bài 11. Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền | đạo đức, pháp luật, văn hoá, bản quyền, phần mềm lậu, tin giả, tin bịa, ứng xử, hành vi, môi trường số, sở hữu trí tuệ, chuẩn mực
Ứng dụng tin học | Bài 12. Phần mềm thiết kế đồ hoạ | đồ hoạ vectơ, đồ hoạ điểm ảnh, vectơ, Inkscape, ngôi sao, Corners, công cụ vẽ, loại đồ hoạ
| Bài 13. Bổ sung các đối tượng đồ hoạ | Intersection, phép giao, phép hợp, Union, Difference, phép hiệu, ghép đối tượng, màu tô, màu vẽ, thuộc tính W, Fill, Stroke
| Bài 14. Làm việc với đối tượng đường và văn bản | đối tượng đường, điểm neo, đường cong, Bezier, văn bản theo đường, đặt văn bản, độ cong
| Bài 15. Hoàn thiện hình ảnh đồ hoạ | tờ rơi, Export, PNG, xuất ảnh, bong bóng hội thoại, nét đứt, dây cờ, vẽ nền, hoàn thiện
Giải quyết vấn đề với sự trợ giúp của máy tính | Bài 16. Ngôn ngữ lập trình bậc cao và Python | ngôn ngữ lập trình bậc cao, ngôn ngữ máy, Python, Guido, chương trình dịch, thông dịch, biên dịch, exit(), chế độ gõ lệnh
| Bài 17. Biến và lệnh gán | biến, lệnh gán, đặt tên biến, tên biến, phần dư, phép chia lấy dư, vùng nhớ
| Bài 18. Các lệnh vào ra đơn giản | input, nhập dữ liệu, chuyển đổi kiểu, int(, float(, str(, lệnh vào ra, bàn phím
| Bài 19. Câu lệnh rẽ nhánh if | if, else, rẽ nhánh, điều kiện, biểu thức lôgic, True, False, cấu trúc lệnh if
| Bài 20. Câu lệnh lặp for | for, range, số lần biết trước, lệnh for, vòng lặp for
| Bài 21. Câu lệnh lặp while | while, số lần chưa biết, cấu trúc lập trình, lệnh while, vòng lặp while
| Bài 22. Kiểu dữ liệu danh sách | kiểu dữ liệu danh sách, list, chỉ số, len, append, del, duyệt danh sách, khởi tạo, phần tử đầu tiên, phần tử cuối
| Bài 23. Một số lệnh làm việc với dữ liệu danh sách | clear, remove, insert, toán tử in, reverse, xoá toàn bộ, chèn, phần tử âm
| Bài 24. Xâu kí tự | xâu kí tự, xâu con, thay đổi xâu, kí tự, duyệt xâu, ch in
| Bài 25. Một số lệnh làm việc với xâu kí tự | find, split, join, upper, lower, replace, dấu cách, tách
| Bài 26. Hàm trong Python | hàm, def, return, định nghĩa hàm, hàm có sẵn, hàm tự định nghĩa
| Bài 27. Tham số của hàm | tham số, đối số, lời gọi hàm, gọi hàm, truyền giá trị
| Bài 28. Phạm vi của biến | phạm vi, biến cục bộ, biến toàn cục, global, bên trong hàm, ngoài hàm
| Bài 29. Nhận biết lỗi chương trình | lỗi, ngoại lệ, SyntaxError, NameError, TypeError, ValueError, IndexError, ZeroDivisionError, lỗi cú pháp, mã lỗi
| Bài 30. Kiểm thử và gỡ lỗi chương trình | kiểm thử, gỡ lỗi, bộ test, vùng biên, lỗi không tường minh, giá trị trung gian, debug
| Bài 31. Thực hành viết chương trình đơn giản | phương trình bậc hai, delta, thừa số nguyên tố, số nguyên tố, chương trình hoàn chỉnh
| Bài 32. Ôn tập lập trình Python | ôn tập, ngày hợp lệ, năm nhuận, hành tinh, nhiệm vụ thực hành
Hướng nghiệp với tin học | Bài 33. Nghề thiết kế đồ hoạ máy tính | nghề, thiết kế đồ hoạ, nhà thiết kế, ngành, tốt nghiệp, việc làm, kĩ năng
| Bài 34. Nghề phát triển phần mềm | phát triển phần mềm, lập trình viên, kiểm thử viên, sản xuất phần mềm, công đoạn, phân tích yêu cầu, thiết kế hệ thống, bảo trì
# Lớp 11
Máy tính và xã hội tri thức | Bài 1. Hệ điều hành | hệ điều hành, Windows, Linux, macOS, Android, iOS, giao diện đồ hoạ, dòng lệnh, plug and play, DOS, Unix
| Bài 2. Thực hành sử dụng hệ điều hành | Control Panel, Settings, tài khoản người dùng, quản lí tệp, thư mục, cài đặt phần mềm, gỡ phần mềm, Task Manager
| Bài 3. Phần mềm nguồn mở và phần mềm chạy trên Internet | phần mềm nguồn mở, mã nguồn mở, giấy phép, GPL, phần mềm thương mại, phần mềm miễn phí, phần mềm chạy trên Internet, ứng dụng web
| Bài 4. Bên trong máy tính | CPU, bộ xử lí, RAM, ROM, bộ nhớ trong, bộ nhớ ngoài, bo mạch chủ, cổng lôgic, mạch lôgic, ổ cứng, SSD, tốc độ xung nhịp
| Bài 5. Kết nối máy tính với các thiết bị số | cổng USB, HDMI, VGA, kết nối, máy chiếu, máy in, điện thoại, thiết bị ngoại vi, cáp, Bluetooth
Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin | Bài 6. Lưu trữ và chia sẻ tệp tin trên Internet | lưu trữ trực tuyến, Google Drive, OneDrive, đám mây, chia sẻ tệp, quyền truy cập, đồng bộ
| Bài 7. Thực hành tìm kiếm thông tin trên Internet | máy tìm kiếm, từ khoá, tìm kiếm nâng cao, Google, toán tử tìm kiếm, tìm theo hình ảnh
| Bài 8. Thực hành nâng cao sử dụng thư điện tử và mạng xã hội | thư điện tử, email, Gmail, lọc thư, nhãn thư, chuyển tiếp, mạng xã hội, Facebook, nhóm, quyền riêng tư
Đạo đức, pháp luật và văn hoá trong môi trường số | Bài 9. Giao tiếp an toàn trên Internet | giao tiếp an toàn, lừa đảo, bắt nạt trực tuyến, thông tin cá nhân, nghiện Internet, tin giả, ứng xử
Giới thiệu các hệ cơ sở dữ liệu | Bài 10. Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí | bài toán quản lí, lưu trữ dữ liệu, khai thác thông tin, cập nhật dữ liệu, truy xuất, báo cáo
| Bài 11. Cơ sở dữ liệu | cơ sở dữ liệu, CSDL, tính nhất quán, tính toàn vẹn, dư thừa dữ liệu, độc lập dữ liệu, CSDL tập trung, CSDL phân tán
| Bài 12. Hệ quản trị cơ sở dữ liệu và hệ cơ sở dữ liệu | hệ quản trị cơ sở dữ liệu, hệ QTCSDL, hệ cơ sở dữ liệu, ngôn ngữ định nghĩa dữ liệu, ngôn ngữ thao tác dữ liệu, phần mềm ứng dụng
| Bài 13. Cơ sở dữ liệu quan hệ | quan hệ, bảng, bản ghi, trường, thuộc tính, khoá, khoá chính, khoá ngoài, liên kết bảng, mô hình quan hệ
| Bài 14. SQL – Ngôn ngữ truy vấn có cấu trúc | SQL, SELECT, FROM, WHERE, INSERT, UPDATE, DELETE, CREATE TABLE, truy vấn, JOIN, ORDER BY
| Bài 15. Bảo mật và an toàn hệ cơ sở dữ liệu | bảo mật, an toàn CSDL, phân quyền, mật khẩu, mã hoá, sao lưu, nhật kí, xác thực
Hướng nghiệp với tin học | Bài 16. Công việc quản trị cơ sở dữ liệu | quản trị cơ sở dữ liệu, nhà quản trị CSDL, nghề, công việc, kĩ năng, ngành đào tạo
Thực hành tạo và khai thác cơ sở dữ liệu | Bài 17. Quản trị cơ sở dữ liệu trên máy tính | MySQL, HeidiSQL, máy chủ CSDL, kết nối, quản trị CSDL trên máy tính
| Bài 18. Thực hành xác định cấu trúc bảng và các trường khoá | cấu trúc bảng, trường khoá, kiểu dữ liệu trường, xác định khoá chính, thiết kế bảng
| Bài 19. Thực hành tạo lập cơ sở dữ liệu và các bảng | tạo lập CSDL, tạo bảng, CREATE DATABASE, khai báo trường, HeidiSQL tạo bảng
| Bài 20. Thực hành tạo lập các bảng có khoá ngoài | khoá ngoài, FOREIGN KEY, tham chiếu, liên kết bảng, bảng có khoá ngoài
| Bài 21. Thực hành cập nhật và truy xuất dữ liệu các bảng | cập nhật dữ liệu, thêm bản ghi, sửa bản ghi, xoá bản ghi, truy xuất dữ liệu, lọc dữ liệu
| Bài 22. Thực hành cập nhật bảng dữ liệu có tham chiếu | cập nhật bảng có tham chiếu, ràng buộc tham chiếu, khoá ngoài, toàn vẹn tham chiếu
| Bài 23. Thực hành truy xuất dữ liệu qua liên kết các bảng | liên kết các bảng, JOIN, INNER JOIN, truy xuất qua liên kết, truy vấn nhiều bảng
| Bài 24. Thực hành sao lưu dữ liệu | sao lưu, phục hồi, backup, restore, xuất CSDL, tệp sao lưu
Phần mềm chỉnh sửa ảnh và làm video | Bài 25. Phần mềm chỉnh sửa ảnh | ảnh số, megapixel, điểm ảnh, pixel, dpi, ppi, độ phân giải, GIMP, phóng to, thu nhỏ, xoay ảnh, cắt ảnh
| Bài 26. Công cụ tinh chỉnh màu sắc và công cụ chọn | tinh chỉnh màu, độ sáng, độ tương phản, cân bằng màu, công cụ chọn, vùng chọn, chọn theo màu, lớp ảnh
| Bài 27. Công cụ vẽ và một số ứng dụng | công cụ vẽ, bút vẽ, cọ vẽ, tẩy, nhân bản, xoá vết, phục hồi ảnh, ghép ảnh
| Bài 28. Tạo ảnh động | ảnh động, GIF, khung hình, lớp, hoạt hình, thời gian chuyển khung
| Bài 29. Khám phá phần mềm làm phim | phần mềm làm phim, đoạn phim, thanh công cụ, ngăn tư liệu, ngăn xem trước, con trỏ thời điểm, video
| Bài 30. Biên tập phim | biên tập phim, cắt phim, ghép đoạn phim, hiệu ứng chuyển cảnh, âm thanh nền, phụ đề, xuất phim
| Bài 31. Thực hành tạo phim hoạt hình | phim hoạt hình, kịch bản, phân cảnh, nhân vật, lời thoại, hội thoại, phụ đề
# Lớp 12
Máy tính và xã hội tri thức | Bài 1. Làm quen với Trí tuệ nhân tạo | trí tuệ nhân tạo, AI, học máy, nhận dạng, xe tự lái, đặc trưng của AI, AI hẹp, AI tổng quát, khả năng học, suy luận
| Bài 2. Trí tuệ nhân tạo trong khoa học và đời sống | ứng dụng AI, nguy cơ, cảnh báo, y tế, y học, trợ lí ảo, đời sống, chatbot, ChatGPT, OpenAI, AI tạo sinh, generative, giao thông, giáo dục, khoa học, nông nghiệp, quyền riêng tư, việc làm, gợi ý, cá nhân hoá, lạm dụng, phụ thuộc
Mạng máy tính và Internet | Bài 3. Một số thiết bị mạng thông dụng | hub, switch, router, modem, Wi-Fi, điểm truy cập, WAP, access point, cổng LAN, cổng WAN, thiết bị mạng
| Bài 4. Giao thức mạng | giao thức, TCP, IP, TCP/IP, địa chỉ IP, HTTP, HTTPS, DNS, tên miền, gói tin, IPv4, IPv6, địa chỉ MAC
| Bài 5. Thực hành chia sẻ tài nguyên trên mạng | chia sẻ, thư mục chia sẻ, máy in, quyền truy cập, Sharing, Network, chia sẻ tệp
Đạo đức, pháp luật và văn hoá trong môi trường số | Bài 6. Giao tiếp và ứng xử trong không gian mạng | giao tiếp, ứng xử, không gian mạng, văn hoá, bình luận, mạng xã hội, ẩn danh, tin giả, bắt nạt
Giải quyết vấn đề với sự trợ giúp của máy tính | Bài 7. HTML và cấu trúc trang web | HTML, thẻ, cặp thẻ, phần tử, head, body, title, cấu trúc trang web, trình duyệt, ngôn ngữ đánh dấu, DOCTYPE
| Bài 8. Định dạng văn bản | in đậm, in nghiêng, tiêu đề, thẻ h1, thẻ p, đoạn văn, gạch chân, xuống dòng, br, strong, em
| Bài 9. Tạo danh sách, bảng | danh sách, bảng, ul, ol, li, table, tr, td, th, có thứ tự, không thứ tự, colspan, rowspan
| Bài 10. Tạo liên kết | liên kết, siêu liên kết, href, thẻ a, đường dẫn, URL, target
| Bài 11. Chèn tệp tin đa phương tiện và khung nội tuyến vào trang web | img, src, video, audio, iframe, khung nội tuyến, đa phương tiện, chèn ảnh, alt
| Bài 12. Tạo biểu mẫu | biểu mẫu, form, input, textarea, select, button, submit, nút bấm, ô nhập
| Bài 13. Khái niệm, vai trò của CSS | CSS, bộ chọn, thuộc tính, mẫu định dạng, style, tệp CSS, link
| Bài 14. Định dạng văn bản bằng CSS | font-size, font-family, font-weight, text-align, phông chữ, cỡ chữ, căn lề
| Bài 15. Tạo màu cho chữ và nền | color, background, màu nền, màu chữ, RGB, mã màu, background-color
| Bài 16. Định dạng khung | margin, padding, border, khung, viền, lề, mô hình hộp, width, height
| Bài 17. Các mức ưu tiên của bộ chọn | mức ưu tiên, bộ chọn, class, id, kế thừa, important, độ ưu tiên
| Bài 18. Thực hành tổng hợp thiết kế trang web | thực hành tổng hợp, thiết kế trang web, trang chủ, bố cục
Hướng nghiệp với tin học | Bài 19. Dịch vụ sửa chữa và bảo trì máy tính | sửa chữa, bảo trì, kĩ thuật viên, phần cứng, lắp ráp, cài đặt, hỏng hóc
| Bài 20. Nhóm nghề quản trị thuộc ngành Công nghệ thông tin | quản trị, quản trị mạng, quản trị hệ thống, quản trị cơ sở dữ liệu, an ninh mạng
| Bài 21. Hội thảo hướng nghiệp | hội thảo, hướng nghiệp, chọn nghề, ngành học
Máy tính và xã hội tri thức (Tin học ứng dụng) | Bài 22. Thực hành kết nối các thiết bị số | kết nối, Bluetooth, thiết bị số, điện thoại, máy chiếu, máy in, cáp, ghép nối
Ứng dụng tin học (Tin học ứng dụng) | Bài 23. Chuẩn bị xây dựng trang web | chuẩn bị, Google Sites, phần mềm tạo trang web, ý tưởng, sơ đồ trang web
| Bài 24. Xây dựng phần đầu trang web | phần đầu, header, logo, ảnh bìa, banner
| Bài 25. Xây dựng phần thân và chân trang web | phần thân, chân trang, footer, nội dung trang
| Bài 26. Liên kết và thanh điều hướng | thanh điều hướng, menu, điều hướng, trang con
| Bài 27. Biểu mẫu trên trang web | biểu mẫu, Google Forms, khảo sát, câu trả lời
| Bài 28. Thực hành tổng hợp | xuất bản, thực hành tổng hợp, hoàn thiện trang web
Mạng máy tính và Internet | Bài 22. Tìm hiểu thiết bị mạng | thiết bị mạng, card mạng, NIC, repeater, bridge, gateway
| Bài 23. Đường truyền mạng và ứng dụng | đường truyền, cáp xoắn, cáp quang, cáp đồng trục, không dây, băng thông, sóng vô tuyến
| Bài 24. Sơ bộ về thiết kế mạng | thiết kế mạng, sơ đồ mạng, topo, mạng hình sao, mạng LAN
Giải quyết vấn đề với sự trợ giúp của máy tính | Bài 25. Làm quen với Học máy | học máy, machine learning, học có giám sát, học không giám sát, dữ liệu huấn luyện, mô hình
| Bài 26. Làm quen với Khoa học dữ liệu | khoa học dữ liệu, dữ liệu lớn, big data, nhà khoa học dữ liệu
| Bài 27. Máy tính và Khoa học dữ liệu | phân tích dữ liệu, xử lí dữ liệu lớn, tính toán song song, trực quan hoá
| Bài 28. Thực hành trải nghiệm trích rút thông tin và tri thức | trích rút, Orange, tri thức, khai phá dữ liệu
| Bài 29. Mô phỏng trong giải quyết vấn đề | mô phỏng, mô hình mô phỏng, giả lập
| Bài 30. Ứng dụng mô phỏng trong giáo dục | mô phỏng trong giáo dục, phòng thí nghiệm ảo, PhET`
};
const gbBo = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const gbCd = (s) => gbBo(s).replace(/^\s*chu de\s*([0-9]+|[a-z])\s*[.:\-)]?\s*/, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const GB_NGUNG = new Set("cua va voi cac mot trong tren cho nhung khi bai lam thuc hanh doi".split(" "));
/* Đọc mục lục: mỗi dòng "Chủ đề | Bài | từ khóa, từ khóa"; chủ đề để trống = như dòng trên; "# Lớp 10" chia theo lớp. */
function gbDoc(text) { const ds = []; let khoi = null, cd = "";
  String(text || "").split(/\r?\n/).forEach((dong, i) => { const t = dong.trim(); if (!t) return;
    const h = t.match(/^#\s*(?:l[oớ]p|kh[oố]i)?\s*(10|11|12|chung)\b/i); if (h) { khoi = h[1].toLowerCase(); return; } if (t[0] === "#") return;
    const p = t.split("|").map((x) => x.trim()); if (p.length < 2) { if (p[0]) ds.push({ loi: "Dòng " + (i + 1) + " thiếu dấu | giữa chủ đề và bài" }); return; }
    if (p[0]) cd = p[0]; const bai = p[1]; if (!bai) return;
    const kw = (p[2] || "").split(/[,;]/).map((x) => gbBo(x).trim()).filter(Boolean);
    const tw = gbBo(bai).replace(/^bai\s*\d+\s*[.:]?/, "").split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !GB_NGUNG.has(w));
    ds.push({ khoi, cd, bai, cdk: gbCd(cd), kw, tw }); });
  return ds; }
const gbCo = (txt, kw) => /^[a-z0-9 ]+$/.test(kw) ? new RegExp("(^|[^a-z0-9])" + kw.replace(/ /g, "\\s+") + "($|[^a-z0-9])").test(txt) : txt.includes(kw);
/* caus: [{id, khoi, chu_de, txt (đã gbBo), nhom}] ; ml: kết quả gbDoc. Trả Map id -> {i (chỉ số bài trong ml hoặc -1), conf: cao|vua|thap|0, lan (gộp theo lần nhập)} */
function gbGoiY(caus, ml, kho) { const kq = new Map(), bai = ml.filter((b) => !b.loi);
  // từ khóa càng hiếm trong ngân hàng thì càng đáng tin (đếm trên cả kho câu)
  const nen = (kho && kho.length ? kho : caus.map((c) => c.txt)), N = nen.length, df = new Map();
  bai.forEach((b) => b.kw.forEach((k) => { if (!df.has(k)) df.set(k, nen.filter((t) => gbCo(t, k)).length); }));
  const nang = (k) => Math.min(2, Math.max(0.25, Math.log((N + 1) / ((df.get(k) || 0) + 1)) / 2.5));
  caus.forEach((c) => { const cck = gbCd(c.chu_de);
    let ung = bai.map((b, i) => i).filter((i) => !bai[i].khoi || !c.khoi || c.khoi === "chung" || bai[i].khoi === "chung" || bai[i].khoi === String(c.khoi));
    if (cck) { const cung = ung.filter((i) => bai[i].cdk && (bai[i].cdk.includes(cck) || cck.includes(bai[i].cdk))); if (cung.length) ung = cung; }
    let tot = -1, d1 = 0, d2 = 0;
    ung.forEach((i) => { const b = bai[i]; let d = 0;
      b.kw.forEach((k) => { if (gbCo(c.txt, k)) d += (1 + (k.includes(" ") ? 1 : 0)) * nang(k); });
      b.tw.forEach((w) => { if (gbCo(c.txt, w)) d += 0.3; });
      if (d > d1) { d2 = d1; d1 = d; tot = i; } else if (d > d2) d2 = d; });
    const conf = d1 < 0.5 ? "0" : d1 >= 2.5 && d1 >= 1.5 * d2 ? "cao" : d1 >= 1.5 && d1 > 1.15 * d2 ? "vua" : "thap";
    kq.set(c.id, { i: conf === "0" ? -1 : ml.indexOf(bai[tot]), conf, lan: false }); });
  // gộp theo lần nhập: một tệp nhập thường là một bài
  const nhom = new Map(); caus.forEach((c) => { if (!c.nhom) return; if (!nhom.has(c.nhom)) nhom.set(c.nhom, []); nhom.get(c.nhom).push(c); });
  nhom.forEach((arr) => { if (arr.length < 5) return; const phieu = new Map();
    arr.forEach((c) => { const g = kq.get(c.id); if (g.i >= 0) phieu.set(g.i, (phieu.get(g.i) || 0) + (g.conf === "cao" ? 2 : g.conf === "vua" ? 1 : 0.5)); });
    const xep = [...phieu.entries()].sort((a, b) => b[1] - a[1]); if (!xep.length) return;
    const [i1, p1] = xep[0], p2 = xep[1] ? xep[1][1] : 0;
    if (p1 >= Math.max(3, arr.length * 0.3) && p1 >= 1.5 * p2) arr.forEach((c) => kq.set(c.id, { i: i1, conf: "cao", lan: true })); });
  return kq; }
/* ===/GB-ENGINE=== */
const NH = { bank: [], dung: new Map(), sel: new Set(), coBai: true, coTroChoi: true,
  khoi: localStorage.getItem("hctp_nh_khoi") || "tat", cd: null, bai: null, mo: new Set(), vuaLuu: null };

/* ---------- giao diện riêng của module (mọi bộ chọn bắt đầu bằng .m-nh) ---------- */
(() => { if (document.getElementById("m-nh-css")) return; const s = document.createElement("style"); s.id = "m-nh-css"; s.textContent = `
.m-nh .nh-khoi{margin:10px 0 4px}
.m-nh .nh-khoi button b{font-weight:700;margin-left:4px;opacity:.75}
.m-nh .nh-loc{margin:6px 0 0;gap:8px}
.m-nh .nh-loc .inp{width:auto;max-width:100%}
.m-nh .nh-loc input[type=search]{flex:1 1 180px;min-width:0}
.m-nh .nh-cd-n{display:flex;flex-direction:column;gap:4px}
.m-nh .nh-goi-y{margin:0;font-size:.85rem;color:var(--muted);line-height:1.4}
.m-nh .nh-cd.rong{opacity:.72}.m-nh .nh-cd.rong .n{color:var(--muted)}
.m-nh .nh-cd .mo{color:var(--muted);font-size:.8rem;margin-right:2px}
.m-nh .nh-bai-ds{display:flex;flex-direction:column;gap:4px;margin:0 0 4px 14px;padding-left:8px;border-left:2px solid var(--line)}
.m-nh .nh-bai-ds .nh-cd{padding:5px 9px}
.m-nh .nh-bai-ds .nh-cd b{font-weight:500}
.m-nh td.nh-tb b{display:block;font-weight:600}
.m-nh td.nh-tb small{display:block;color:var(--muted);font-size:.78rem}
.m-nh tr.vua-luu td{background:color-mix(in srgb,var(--brand) 14%,var(--surface))}
.m-nh-vao{margin:10px 0 0}
.m-nh-vao .fm-than{padding:12px 14px}
.m-nh-vao label.nh-bat{display:flex;gap:8px;align-items:center;font-weight:600;cursor:pointer}
.m-nh-vao label.nh-bat input{width:18px;height:18px;accent-color:var(--brand)}
.m-nh .nh-node{display:flex;gap:4px;align-items:stretch;min-width:0}
.m-nh .nh-node>.nh-cd{flex:1 1 auto;min-width:0}
.m-nh .nh-cay-t{display:flex;align-items:center;gap:8px;flex-wrap:wrap} .m-nh .nh-thu{margin-left:auto;border:1px solid var(--line);background:var(--surface,#fff);border-radius:999px;padding:2px 10px;font:inherit;font-size:.8rem;font-weight:600;color:var(--muted);cursor:pointer} .m-nh .nh-thu:hover,.m-nh .nh-thu:focus-visible{color:var(--brand);border-color:var(--brand)}
.m-nh .nh-them{flex:0 0 auto;width:30px;border:1px solid var(--line);background:var(--surface,#fff);border-radius:10px;cursor:pointer;font:inherit;font-weight:700;color:var(--muted);padding:0}
.m-nh .nh-them:hover,.m-nh .nh-them:focus-visible{color:var(--brand);border-color:var(--brand)}
.m-nh .nh-nhac{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:1px dashed var(--brand);background:var(--soft);border-radius:10px;padding:8px 10px;margin-bottom:8px}
.m-nh .nh-nhac>span{flex:1 1 220px;font-weight:600}
.m-nh select.nh-nguon{max-width:340px}
.m-nh select.nh-nguon.on{border-color:var(--brand);box-shadow:0 0 0 2px color-mix(in srgb,var(--brand) 25%,transparent)}
.gb-ml{width:100%;min-height:230px;font:13px/1.5 ui-monospace,Consolas,monospace;white-space:pre;overflow:auto;resize:vertical}
.gb-tom{font-weight:600;margin:0 0 6px}
.gb-hang{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:6px 0}
.gb-ds{display:flex;flex-direction:column;gap:6px;max-height:min(52vh,520px);overflow:auto;padding-right:4px;margin-top:6px}
.gb-nh{border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface,#fff)}
.gb-nh-hd,.gb-cau{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) auto;gap:8px;align-items:center}
.gb-nh-hd b{display:block}
.gb-nh-hd small,.gb-cau small{display:block;color:var(--muted);font-size:.78rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gb-cau{padding:6px 0;border-top:1px dashed var(--line);font-size:.88rem}
.gb-cau>span{overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.gb-xem{margin-top:4px}
.gb-nh select,.gb-cau select{width:100%;min-width:0}
@media (max-width:699px){.gb-nh-hd,.gb-cau{grid-template-columns:minmax(0,1fr)}}
@media (max-width:900px){.m-nh .nh-cay{flex-direction:column}.m-nh .nh-cd-n{width:100%}.m-nh .nh-cay>.nh-cd,.m-nh .nh-cd-n>.nh-cd,.m-nh .nh-bai-ds>.nh-cd{flex:0 0 auto}}
@media (max-width:699px){.m-nh .an-dt{display:none}.m-nh .nh-loc .inp{flex:1 1 140px}.m-nh .head .row .btn{flex:1 1 auto}.m-nh .fm-seg{display:flex;width:100%}.m-nh .fm-seg button{flex:1 1 auto;padding:7px 8px}}
`; document.head.appendChild(s); })();

/* ---------- ô nhập trong mẫu form quản trị (.fm-o: nhãn + ô) ---------- */
function oFm(nhan, inp, rong) { const o = QT.el("div", "fm-o" + (rong ? " fm-rong" : "")); const l = QT.el("label", "", nhan); const id = "nh" + Math.random().toString(36).slice(2, 8); inp.id = id; l.htmlFor = id; o.append(l, inp); return o; }
function selKhoi(v, coTat) { const s = QT.el("select", "inp"); if (coTat) s.appendChild(new Option("Mọi lớp", "tat")); KHOI.forEach(([k, t]) => s.appendChild(new Option(t, k))); s.value = v || (coTat ? "tat" : "10"); return s; }
function selMon(v) { const s = QT.el("select", "inp"); const ds = QT.monDuoc(); ds.forEach(([k, t]) => s.appendChild(new Option(t, k))); if (v && !ds.some(([k]) => k === v)) s.appendChild(new Option(QT.MON[v] || v, v)); s.value = v || QT.monDau(); if (!s.value && s.options.length) s.selectedIndex = 0; return s; }
let soDL = 0;
function oGoi(ds, v, ph, max) { const i = QT.el("input", "inp"); i.maxLength = max || 200; i.placeholder = ph || ""; i.value = v || ""; const dl = QT.el("datalist"); dl.id = "nhdl" + ++soDL; i.setAttribute("list", dl.id); i._dl = dl; datGoi(i, ds); return i; }
function datGoi(i, ds) { i._dl.innerHTML = ""; [...new Set(ds.filter(Boolean))].sort(ss).forEach((x) => i._dl.appendChild(new Option(x, x))); }
const chuDeCua = (khoi, mon) => NH.bank.filter((c) => (!khoi || khoi === "tat" || c.khoi === khoi) && (!mon || c.mon === mon)).map((c) => c.chu_de).concat(mlCho(khoi, mon).map((x) => x.cd));
const baiCua = (khoi, mon, cd) => NH.bank.filter((c) => (!khoi || khoi === "tat" || c.khoi === khoi) && (!mon || c.mon === mon) && (!cd || cungCd(c, cd))).map((c) => c.bai).concat(mlCho(khoi, mon).filter((x) => !cd || kc(x.cd) === kc(cd)).map((x) => x.bai));
/* mục lục (bản thầy lưu, chưa lưu thì bản mặc định) của một lớp; mon rỗng = mọi môn có mục lục */
function mlCho(khoi, mon) { if (!khoi || khoi === "tat" || khoi === "chung") return []; const nguon = NH.mlTxt || {}, ds = [];
  const mons = mon ? [mon] : [...new Set([...Object.keys(GB_MAU), ...Object.keys(nguon)])];
  mons.forEach((m) => { const t = nguon[m] || GB_MAU[m]; if (!t) return; try { gbDoc(t).forEach((x) => { if (!x.loi && x.khoi === khoi) ds.push(x); }); mlCdRong(t, khoi).forEach((cd) => { if (!ds.some((x) => kc(x.cd) === kc(cd))) ds.push({ khoi, cd, bai: "", cdk: gbCd(cd), kw: [], tw: [], rong: true }); }); } catch {} }); return ds; }
/* chủ đề ghi trong mục lục mà chưa có bài nào (dòng "Chủ đề |") */
function mlCdRong(text, khoi) { let k = null; const ra = [];
  String(text || "").split(/\r?\n/).forEach((dong) => { const t = dong.trim(); const h = t.match(/^#\s*(?:l[oớ]p|kh[oố]i)?\s*(10|11|12|chung)\b/i); if (h) { k = h[1].toLowerCase(); return; }
    if (!t || t[0] === "#" || k !== khoi) return; const p = t.split("|").map((x) => x.trim()); if (p.length >= 2 && p[0] && !p[1]) ra.push(p[0]); });
  return ra; }
/* bộ ba Lớp / Chủ đề / Bài, gợi ý theo nhau. Trả { el, lay() } */
function boKCB(o) { o = o || {};
  const kh = selKhoi(o.khoi || "10"), cd = oGoi([], o.chu_de, o.phCd || "Ví dụ: Chủ đề A. Máy tính và xã hội tri thức", 120), bai = oGoi([], o.bai, "Ví dụ: Bài 1. Thông tin và xử lí thông tin", 200);
  const goi = () => { const m = o.mon ? o.mon() : ""; datGoi(cd, chuDeCua(kh.value, m)); datGoi(bai, baiCua(kh.value, m, sach(cd.value))); };
  kh.addEventListener("change", goi); cd.addEventListener("input", goi); cd.addEventListener("change", goi); goi();
  const o1 = oFm("Lớp (khối)", kh), o2 = oFm("Chủ đề" + (o.batBuoc ? " *" : "") + (o.ghiCd ? " " + o.ghiCd : ""), cd), o3 = oFm("Tiêu đề bài" + (o.batBuoc ? " *" : ""), bai);
  if (o.batBuoc) { cd.required = true; if (NH.coBai) bai.required = true; }
  if (!NH.coBai) o3.hidden = true;
  return { o: [o1, o2, o3], kh, cd, bai, goi, lay: () => ({ khoi: kh.value, chu_de: sach(cd.value) || null, bai: NH.coBai ? sach(bai.value) || null : undefined }) };
}
function khungFm(tieuDe, ic, ...than) { const f = QT.el("div", "fm"); const hd = QT.el("div", "fm-hd"); hd.append(QT.el("span", "fm-ic", ic), QT.el("h3", "", tieuDe)); f.appendChild(hd); than.forEach((t) => f.appendChild(t)); return f; }
function luoi(...o) { const t = QT.el("div", "fm-than"); const l = QT.el("div", "fm-luoi"); o.flat().forEach((x) => x && l.appendChild(x)); t.appendChild(l); return t; }
/* 24/12: câu vào ngân hàng phải có chủ đề và tên bài */
const thieuCB = (cd, bai) => !sach(cd) || (NH.coBai && !sach(bai));
const MSG_CB = "Câu hỏi cần có Chủ đề và Tiêu đề bài mới được đưa vào ngân hàng. Thầy cô gõ hoặc chọn ở ô Chủ đề, Tiêu đề bài (có dấu *).";
const hang = (c) => { const r = { mon: c.mon, khoi: c.khoi, chu_de: c.chu_de || null }; if (NH.coBai) r.bai = c.bai || null; return r; };

/* ---------- dựng lại khung #vBank ---------- */
const V = {};
function dungKhung() {
  const sec = QT.$("#vBank"); if (!sec) return false; sec.classList.add("m-nh"); sec.innerHTML = "";
  const head = QT.el("div", "head"); const tt = QT.el("div"); tt.append(QT.el("span", "eyebrow", "Đề thi"), QT.el("h1", "", "Ngân hàng câu hỏi"));
  const nut = QT.el("div", "row");
  V.btnImp = QT.btn("⬆ Nhập câu hỏi theo bài", "btn alt", () => nhapNganHang()); V.btnNew = QT.btn("+ Thêm câu", "btn orange", () => suaBank(null));
  V.btnDe = QT.btn("📑 Lấy câu từ nhiều đề", "btn alt", () => layTuNhieuDe()); V.btnDe.title = "Tích nhiều đề đã có, đưa hết câu vào ngân hàng một lần";
  V.btnTD = QT.btn("🏷 Gắn bài tự động", "btn", () => ganBaiTuDong()); V.btnTD.title = "Máy gợi ý bài cho các câu chưa gắn bài theo mục lục; thầy cô duyệt rồi gắn một lần";
  V.btnML = QT.btn("📖 Mục lục bài", "btn alt", () => suaMucLuc()); V.btnML.title = "Xem, sửa mục lục chủ đề · bài dùng cho gắn bài tự động";
  nut.append(V.btnTD, V.btnML, V.btnDe, V.btnImp, V.btnNew); head.append(tt, nut); sec.appendChild(head);
  V.khoi = QT.el("div", "fm-seg nh-khoi"); V.khoi.setAttribute("role", "group"); V.khoi.setAttribute("aria-label", "Chọn khối lớp"); sec.appendChild(V.khoi);
  const loc = QT.el("div", "row nh-loc");
  V.tim = QT.el("input", "inp"); V.tim.type = "search"; V.tim.placeholder = "Tìm nội dung, phương án, đáp án, bài..."; V.tim.setAttribute("aria-label", "Tìm câu hỏi theo nội dung, phương án, đáp án, chủ đề hoặc bài");
  V.mon = QT.el("select", "inp"); V.mon.setAttribute("aria-label", "Lọc môn");
  V.loai = QT.el("select", "inp"); V.loai.setAttribute("aria-label", "Lọc loại câu"); V.loai.appendChild(new Option("Mọi loại câu", "")); Object.entries(QT.LOAI).forEach(([k, v]) => V.loai.appendChild(new Option(v, k)));
  V.muc = QT.el("select", "inp"); V.muc.setAttribute("aria-label", "Lọc mức độ"); V.muc.appendChild(new Option("Mọi mức độ", "")); Object.entries(QT.MUC).forEach(([k, v]) => V.muc.appendChild(new Option(v, k)));
  V.nguon = QT.el("select", "inp nh-nguon"); V.nguon.setAttribute("aria-label", "Lọc theo nguồn câu: lần nhập, đề gốc"); V.nguon.title = "Lọc câu theo lần nhập (mỗi lần tải một tệp) hoặc theo đề có câu đó, rồi gắn bài cả nhóm";
  loc.append(V.tim, V.mon, V.loai, V.muc, V.nguon); sec.appendChild(loc);
  [V.mon, V.loai, V.muc, V.nguon].forEach((x) => x.addEventListener("change", ve)); V.tim.addEventListener("input", ve);
  V.kpi = QT.el("div", "kpis"); sec.appendChild(V.kpi);
  const wrap = QT.el("div", "nh-wrap"); V.cay = QT.el("aside", "nh-cay"); V.cay.setAttribute("aria-label", "Chủ đề và bài");
  const main = QT.el("div", "nh-main"); V.chon = QT.el("div", "row nh-bar"); V.chon.hidden = true;
  const tw = QT.el("div", "tblwrap"); const tb = QT.el("table"); const th = QT.el("thead"); const tr = QT.el("tr");
  V.all = QT.el("input"); V.all.type = "checkbox"; V.all.setAttribute("aria-label", "Chọn tất cả câu đang lọc"); const t0 = QT.el("th"); t0.appendChild(V.all); tr.appendChild(t0);
  [["Loại"], ["Mức độ"], ["Chủ đề · Bài"], ["Nội dung"], ["Đã dùng", "an-dt"], ["Môn · Lớp", "an-dt"], [""]].forEach(([t, c]) => tr.appendChild(QT.el("th", c || "", t)));
  th.appendChild(tr); V.body = QT.el("tbody"); tb.append(th, V.body); tw.appendChild(tb); V.msg = QT.el("p", "msg");
  V.nhac = QT.el("div", "nh-nhac"); V.nhac.hidden = true; V.nhac.setAttribute("role", "status");
  main.append(V.nhac, V.chon, tw, V.msg); wrap.append(V.cay, main); sec.appendChild(wrap);
  return true;
}
function napMon() { const v = V.mon.value; V.mon.innerHTML = ""; V.mon.appendChild(new Option("Mọi môn", ""));
  const co = new Set(NH.bank.map((c) => c.mon)); QT.monDuoc().forEach(([k]) => co.add(k));
  [...co].filter(Boolean).sort((a, b) => ss(QT.MON[a] || a, QT.MON[b] || b)).forEach((k) => V.mon.appendChild(new Option(QT.MON[k] || k, k))); V.mon.value = [...V.mon.options].some((o) => o.value === v) ? v : ""; }

/* ---------- tải và lọc ---------- */
async function openBank() {
  QT.show("vBank"); QT.setNav("bank"); if (!V.body || !V.body.isConnected) dungKhung();
  QT.msg(V.msg, "Đang tải...", true);
  const [a, b, c, ml] = await Promise.all([QT.sb.from("ngan_hang").select("*").order("created_at", { ascending: false }).limit(5000), QT.sb.rpc("lich_su_ngan_hang"), QT.sb.from("ngan_hang").select("bai").limit(1), docMucLuc().catch(() => ({}))]);
  NH.mlTxt = ml || {};
  NH.coBai = !c.error; if (c.error && !/bai/i.test(String(c.error.message || ""))) NH.coBai = !a.error && (a.data || []).some((x) => "bai" in x);
  if (a.error) { NH.bank = []; QT.msg(V.msg, QT.viErr(a.error)); } else { NH.bank = a.data || []; QT.msg(V.msg, ""); }
  NH.coTroChoi = !NH.bank.length || NH.bank.some((x) => "cho_tro_choi" in x);
  NH.dung = new Map(); (Array.isArray(b.data) ? b.data : []).forEach((r) => { if (!NH.dung.has(r.nh_id)) NH.dung.set(r.nh_id, []); NH.dung.get(r.nh_id).push(r); });
  const ids = new Set(NH.bank.map((x) => x.id)); NH.sel.forEach((id) => { if (!ids.has(id)) NH.sel.delete(id); });
  napMon(); ve();
}
/* 23/12: HS trợ giúp xem cả ngân hàng chung, chỉ sửa/xóa câu em tải lên */
const nhTG = () => !!(QT.laTG || document.body.classList.contains("la-tg"));
const nhCuaEm = (c) => !nhTG() || c.tao_boi === (window.HCTP && window.HCTP.nguoi && window.HCTP.nguoi.id);
const theoKhoi = (c) => NH.khoi === "tat" || (c.khoi || "chung") === NH.khoi;
/* ---------- nguồn câu: lần nhập (mỗi lần tải một tệp), đề gốc, câu chưa gắn bài ---------- */
const lanNhap = (c) => { const t = Date.parse(c.created_at); return isNaN(t) ? "" : new Date(Math.floor(t / 1000) * 1000).toISOString(); };
const tgNgan = (iso) => { const d = new Date(iso); return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }); };
function coNguon(c, v) { if (!v) return true; if (v === "x:chua") return !c.bai;
  if (v.startsWith("n:")) return lanNhap(c) === v.slice(2); if (v.startsWith("d:")) return (NH.dung.get(c.id) || []).some((r) => String(r.de_id) === v.slice(2)); return true; }
function napNguon() { const s = V.nguon; if (!s) return; const v = s.value; s.innerHTML = ""; s.appendChild(new Option("Mọi nguồn", ""));
  const kho = NH.bank.filter(theoKhoi);
  if (NH.coBai) { const n = kho.filter((c) => !c.bai).length; if (n) s.appendChild(new Option("🏷 Câu chưa gắn bài (" + n + ")", "x:chua")); }
  const lan = new Map(); kho.forEach((c) => { const k = lanNhap(c); if (!k) return; if (!lan.has(k)) lan.set(k, []); lan.get(k).push(c); });
  const gl = QT.el("optgroup"); gl.label = "Theo lần nhập (mỗi lần tải một tệp)";
  [...lan.entries()].filter(([, a]) => a.length >= 2).sort((a, b) => (a[0] < b[0] ? 1 : -1)).forEach(([k, a]) => { const chua = a.filter((c) => !c.bai).length, bs = [...new Set(a.map((c) => c.bai).filter(Boolean))];
    gl.appendChild(new Option("Lần nhập " + tgNgan(k) + " · " + a.length + " câu" + (NH.coBai ? (chua === a.length ? " · chưa gắn bài" : bs.length === 1 && !chua ? " · " + bs[0] : chua ? " · " + chua + " câu chưa gắn" : "") : ""), "n:" + k)); });
  if (gl.children.length) s.appendChild(gl);
  const de = new Map(); kho.forEach((c) => (NH.dung.get(c.id) || []).forEach((r) => { if (!de.has(r.de_id)) de.set(r.de_id, { t: r.tieu_de || "(đề chưa có tên)", n: 0 }); de.get(r.de_id).n++; }));
  const gd = QT.el("optgroup"); gd.label = "Theo đề gốc (câu có trong đề)";
  [...de.entries()].sort((a, b) => ss(a[1].t, b[1].t)).forEach(([id, x]) => gd.appendChild(new Option("Từ đề: " + x.t + " · " + x.n + " câu", "d:" + id)));
  if (gd.children.length) s.appendChild(gd);
  s.value = [...s.options].some((o) => o.value === v) ? v : ""; s.classList.toggle("on", !!s.value); }
/* 23/12: so tên chủ đề/bài theo dạng chuẩn (bỏ dấu, HOA/thường, tiền tố "Chủ đề N."/"Bài N.", dấu câu) */
const kc = (s) => (s ? gbCd(s) : "");
const kb = (s) => (s ? gbBo(s).replace(/^\s*bai\s*\d+\s*[.:)\-]*\s*/, "").replace(/[^a-z0-9]+/g, " ").trim() : "");
const cungCd = (c, k) => kc(c.chu_de || "") === kc(k || "");
const cungBai = (c, b) => kb(c.bai || "") === kb(b || "");
const caCd = (k) => NH.bank.filter((c) => theoKhoi(c) && cungCd(c, k));
const caBai = (k, b) => caCd(k).filter((c) => cungBai(c, b));
const ganNhom = (a) => { NH.sel.clear(); a.forEach((c) => NH.sel.add(c.id)); veChon(); chuyenBai(); };
/* 23/12: chữ để tìm của một câu (không dấu, nhớ theo câu). Gõ nhiều từ: câu phải có đủ các từ. */
const TIM_NHO = new WeakMap();
function chuTim(c) { let t = TIM_NHO.get(c); if (t != null && t.goc === c.noi_dung + "|" + c.bai + "|" + c.chu_de) return t.s;
  const s = QT.D.boDau([c.noi_dung, c.pa_a, c.pa_b, c.pa_c, c.pa_d, c.dap_an, c.loi_giai, c.chu_de, c.bai].map((x) => (x == null ? "" : QT.HT.vanBan(String(x)))).join(" ")).replace(/\s+/g, " ");
  TIM_NHO.set(c, { goc: c.noi_dung + "|" + c.bai + "|" + c.chu_de, s }); return s; }
function locChung(c) { const kw = QT.D.boDau(V.tim.value);
  return (!V.mon.value || c.mon === V.mon.value) && (!V.loai.value || c.loai === V.loai.value) && (!V.muc.value || c.muc_do === V.muc.value) && (!kw || kw.split(" ").every((w) => chuTim(c).includes(w))) && coNguon(c, V.nguon ? V.nguon.value : ""); }
function locBank(boQuaCay) { return NH.bank.filter((c) => theoKhoi(c) && locChung(c) && (boQuaCay || NH.cd == null || (cungCd(c, NH.cd) && (NH.bai == null || cungBai(c, NH.bai))))); }
function ve() { napNguon(); veKhoi(); veCay(); veBang(); }
function veKhoi() { V.khoi.innerHTML = "";
  const dem = (k) => NH.bank.filter((c) => (k === "tat" || (c.khoi || "chung") === k) && locChung(c)).length;
  [...KHOI, ["tat", "Tất cả"]].forEach(([k, t]) => { const b = QT.el("button", "", t); b.type = "button"; b.append(QT.el("b", "", String(dem(k)))); b.setAttribute("aria-pressed", String(NH.khoi === k));
    b.addEventListener("click", () => { NH.khoi = k; localStorage.setItem("hctp_nh_khoi", k); NH.cd = NH.bai = null; ve(); }); V.khoi.appendChild(b); }); }
const mucTom = (arr) => Object.entries(QT.MUC_NGAN).map(([k, v]) => [v, arr.filter((c) => c.muc_do === k).length]).filter(([, n]) => n).map(([v, n]) => v + " " + n).join(" · ");
function nutCay(ten, arr, on, fn, mo, menu) { const b = QT.btn("", "nh-cd" + (on ? " on" : "") + (arr.length ? "" : " rong")); const t = QT.el("b", ""); if (mo != null) t.appendChild(QT.el("span", "mo", mo ? "▾ " : "▸ ")); t.append(ten); t.title = ten;
  b.append(t, QT.el("span", "n", String(arr.length)), QT.el("small", "", mucTom(arr) || "trống"));
  const ntc = arr.filter((c) => c.cho_tro_choi).length; if (ntc) { b.title = ntc + " câu dùng cho trò chơi"; b.querySelector("small").append(" · 🎮 " + ntc); }
  b.addEventListener("click", fn); if (!menu) return b;
  const w = QT.el("div", "nh-node"), m = QT.btn("⋯", "nh-them", () => QT.moMenu(m, menu()), "Thao tác với “" + ten + "”: đổi tên, gắn bài, chọn hết"); m.setAttribute("aria-haspopup", "menu");
  b.addEventListener("contextmenu", (e) => { e.preventDefault(); e.stopPropagation(); const x = e.clientX, y = e.clientY; QT.moMenu({ getBoundingClientRect: () => ({ left: x, right: x + 220, top: y, bottom: y }), focus() {} }, menu()); });
  w.append(b, m); return w; }
function menuCd(k) { const a = caCd(k), chua = NH.coBai ? a.filter((c) => !c.bai) : [], it = [];
  if (k) it.push(["✎ Đổi tên chủ đề", () => { NH.cd = k; NH.bai = null; doiTen("chu_de", k); }]);
  if (chua.length) it.push(["🏷 Gắn bài cho " + chua.length + " câu chưa gắn", () => ganNhom(chua)], ["🤖 Gợi ý bài tự động (" + chua.length + " câu)", () => ganBaiTuDong({ chi: chua })]);
  if (a.length) it.push([(NH.coBai ? "📁 Chuyển cả chủ đề (" : "📁 Chuyển cả chủ đề sang lớp khác (") + a.length + " câu)", () => ganNhom(a)], ["☑ Chọn hết " + a.length + " câu", () => { a.forEach((c) => NH.sel.add(c.id)); NH.cd = k; NH.bai = null; NH.mo.add(k); ve(); }]);
  if (k && coThem()) it.push(["＋ Thêm bài vào chủ đề này", () => { NH.cd = k; NH.bai = null; NH.mo.clear(); NH.mo.add(k); themNhom("bai"); }]);
  if (k && !nhTG()) it.push(["🗑 Xóa chủ đề", () => { NH.cd = k; NH.bai = null; xoaNhom("chu_de", k); }]); return it; }
function menuBai(k, b) { const a = caBai(k, b), it = [];
  if (b) it.push(["✎ Đổi tên bài", () => { NH.cd = k; NH.bai = b; doiTen("bai", b); }]);
  if (a.length) it.push([b ? "🏷 Chuyển các câu sang bài khác (" + a.length + ")" : "🏷 Gắn bài cho tất cả " + a.length + " câu", () => ganNhom(a)]);
  if (!b) it.push(["🤖 Gợi ý bài tự động (" + a.length + " câu)", () => ganBaiTuDong({ chi: a })]);
  if (a.length) it.push(["☑ Chọn hết " + a.length + " câu", () => { a.forEach((c) => NH.sel.add(c.id)); NH.cd = k; NH.bai = b; NH.mo.add(k); ve(); }]);
  if (b && !nhTG()) it.push(["🗑 Xóa bài", () => { NH.cd = k; NH.bai = b; xoaNhom("bai", b); }]); return it; }
function veCay() { const cay = V.cay; cay.innerHTML = ""; const ds = locBank(true), nhom = new Map();
  ds.forEach((c) => { const k = c.chu_de || ""; if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(c); });
  { const tt = QT.el("div", "nh-cay-t", "📁 " + (NH.khoi === "tat" ? "Mọi lớp" : tenKhoi(NH.khoi)) + (NH.coBai ? ": chủ đề → bài" : ": chủ đề"));
    if (coThem()) tt.appendChild(QT.btn("＋ Chủ đề", "nh-thu nh-them-cd", () => themNhom("chu_de"), "Thêm chủ đề mới cho " + tenKhoi(NH.khoi)));
    if (NH.coBai && NH.mo.size) { const tg = QT.btn("▴ Thu gọn", "nh-thu", () => { NH.mo.clear(); ve(); }, "Thu gọn tên bài của mọi chủ đề"); tt.appendChild(tg); }
    cay.appendChild(tt); }
  cay.appendChild(nutCay("Tất cả", ds, NH.cd == null, () => { NH.cd = NH.bai = null; ve(); }));
  /* 23/12: khung chủ đề → bài theo mục lục của lớp đang chọn; chủ đề trong dữ liệu gộp theo tên chuẩn */
  const ml = NH.coBai ? mlCho(NH.khoi, V.mon.value) : [], gop = new Map(), thuTu = [];
  ml.forEach((x) => { const q = kc(x.cd); if (!gop.has(q)) { gop.set(q, { ten: x.cd, arr: [], bai: [] }); thuTu.push(q); } if (x.bai) gop.get(q).bai.push(x.bai); });
  [...nhom.keys()].sort((a, b) => (!a) - (!b) || ss(a, b)).forEach((k) => { const q = kc(k); if (!gop.has(q)) { gop.set(q, { ten: k, arr: [], bai: [] }); thuTu.push(q); } gop.get(q).arr.push(...nhom.get(k)); });
  thuTu.sort((a, b) => (a === "") - (b === ""));
  nhom.clear(); const khung = new Map(); thuTu.forEach((q) => { const g = gop.get(q); nhom.set(g.ten, g.arr); khung.set(g.ten, g.bai); });
  if (NH.cd != null) { const q = kc(NH.cd); for (const t of nhom.keys()) if (kc(t) === q) { NH.cd = t; break; } }
  const keys = [...nhom.keys()];
  keys.forEach((k) => { const arr = nhom.get(k), wrap = QT.el("div", "nh-cd-n"), mo = [...NH.mo].some((x) => kc(x) === kc(k)); /* ĐỢT I-NH3 */
    wrap.appendChild(nutCay(k || "Chưa có chủ đề", arr, NH.cd === k && NH.bai == null, () => { if (NH.mo.has(k) && NH.cd === k && NH.bai == null) NH.mo.delete(k); else { NH.mo.clear(); NH.mo.add(k); } NH.cd = k; NH.bai = null; ve(); }, NH.coBai ? mo : null, () => menuCd(k)));
    if (NH.coBai && mo) { const bd = QT.el("div", "nh-bai-ds"), nb = new Map();
      const kbai = khung.get(k) || []; kbai.forEach((b) => nb.set(b, []));
      arr.forEach((c) => { const b0 = c.bai || "", t = b0 ? kbai.find((x) => kb(x) === kb(b0)) || [...nb.keys()].find((x) => x && kb(x) === kb(b0)) || b0 : ""; if (!nb.has(t)) nb.set(t, []); nb.get(t).push(c); });
      if (NH.bai) { const t = [...nb.keys()].find((x) => kb(x) === kb(NH.bai)); if (t != null && NH.cd === k) NH.bai = t; }
      const thu = (b) => { const i = kbai.indexOf(b); return i < 0 ? 1e4 : i; };
      [...nb.keys()].sort((a, b) => (!a) - (!b) || thu(a) - thu(b) || ss(a, b)).forEach((b) => { const ds = nb.get(b);
        bd.appendChild(nutCay(b || "Chưa gắn bài", ds, NH.cd === k && NH.bai === b, () => { NH.cd = k; NH.bai = b; ve(); }, null, (b || ds.length) && !(nhTG() && !ds.length) ? () => menuBai(k, b) : null)); });
      wrap.appendChild(bd); }
    cay.appendChild(wrap); });
  if (NH.cd != null) veHanhDong(cay, nhom.get(NH.cd) || []);
}
function veHanhDong(cay, arrCd) { const r = QT.el("div", "nh-cay-act"); const cd = NH.cd, bai = NH.bai;
  const arr = bai == null ? arrCd : arrCd.filter((c) => cungBai(c, bai));
  if (!arr.length) r.appendChild(QT.el("p", "nh-goi-y", (bai ? "Bài này" : "Chủ đề này") + " chưa có câu. Thầy cô chọn câu (ví dụ ở “Chưa gắn bài”), bấm “📁 Chuyển lớp · chủ đề · bài”, chọn đúng tên " + (bai ? "bài" : "chủ đề") + " này."));
  if (NH.coBai && bai === "" && arr.length) { const a = caBai(cd, ""); r.append(QT.btn("🏷 Gắn bài cho tất cả " + a.length + " câu", "btn sm", () => ganNhom(a)), QT.btn("🤖 Gợi ý bài tự động", "btn alt sm", () => ganBaiTuDong({ chi: a }))); }
  if (NH.coBai && bai == null) { const chua = caCd(cd).filter((c) => !c.bai); if (chua.length) r.appendChild(QT.btn("🏷 Gắn bài cho " + chua.length + " câu chưa gắn", "btn sm", () => ganNhom(chua))); }
  if (bai != null && bai !== "") r.appendChild(QT.btn("✎ Đổi tên bài", "btn alt sm", () => doiTen("bai", bai)));
  if (cd !== "" && bai == null && coThem()) r.appendChild(QT.btn("＋ Thêm bài vào chủ đề này", "btn sm", () => themNhom("bai")));
  if (cd !== "" && bai == null && !nhTG()) r.appendChild(QT.btn("✎ Đổi tên chủ đề", "btn alt sm", () => doiTen("chu_de", cd)));
  if (bai != null && bai !== "" && !nhTG()) r.appendChild(QT.btn("🗑 Xóa bài", "btn danger sm", () => xoaNhom("bai", bai)));
  if (cd !== "" && bai == null && !nhTG()) r.appendChild(QT.btn("🗑 Xóa chủ đề", "btn danger sm", () => xoaNhom("chu_de", cd)));
  if (arr.length) r.appendChild(QT.btn(bai ? "📝 Tạo đề từ bài này" : "📝 Tạo đề từ chủ đề này", "btn sm", () => taoDe(arr)));
  if (NH.coTroChoi && !nhTG()) { const tc = arr.filter(choiDuoc), het = tc.length && tc.every((c) => c.cho_tro_choi);
    if (tc.length) r.appendChild(QT.btn(het ? "🎮 Tắt trò chơi cho " + (bai != null ? "bài" : "chủ đề") + " này" : "🎮 Cho trò chơi dùng " + (bai != null ? "bài" : "chủ đề") + " này", "btn alt sm", async () => { if (await datTroChoi(arr, !het)) ve(); })); }
  cay.appendChild(r); }
function veBang() {
  const list = locBank(false); V.kpi.innerHTML = "";
  const tk = NH.bank.filter(theoKhoi);
  [[NH.khoi === "tat" ? "Câu trong ngân hàng" : "Câu " + tenKhoi(NH.khoi).toLowerCase(), tk.length], ...Object.entries(QT.LOAI_NGAN).map(([lo, t]) => [t, tk.filter((c) => c.loai === lo).length]),
    ...(NH.coBai ? [["Chưa gắn bài", tk.filter((c) => !c.bai).length]] : []), ...(NH.coTroChoi ? [["Dùng cho trò chơi", tk.filter((c) => c.cho_tro_choi).length]] : []), ["Đang lọc", list.length]]
    .forEach(([a, b]) => { const c = QT.el("div", "card kpi"); c.style.marginTop = "0"; c.append(QT.el("b", "", String(b)), QT.el("span", "", a)); V.kpi.appendChild(c); });
  veNhac(list); veChon(); const tb = V.body; tb.innerHTML = "";
  V.all.checked = list.length > 0 && list.slice(0, 400).every((c) => NH.sel.has(c.id)); V.all.onchange = () => { list.slice(0, 400).forEach((c) => (V.all.checked ? NH.sel.add(c.id) : NH.sel.delete(c.id))); veBang(); };
  if (!list.length) return QT.emptyRow(tb, 8, NH.bank.length ? "Không có câu nào khớp bộ lọc." + (NH.khoi !== "tat" ? " Thầy cô bấm “Tất cả” ở hàng khối để xem mọi lớp." : "") : "Ngân hàng đang trống. Thầy cô bấm “⬆ Nhập câu hỏi theo bài” để nhập file Word/Excel, bấm “+ Thêm câu”, hoặc khi tải đề lên thì tích ô “Đưa các câu này vào ngân hàng”.");
  list.slice(0, 400).forEach((c) => { const tr = QT.el("tr"); tr.dataset.id = c.id; if (NH.vuaLuu === c.id) tr.classList.add("vua-luu");
    const nd = QT.el("td"); const v = QT.el("div"); QT.HT.vao(v, c.noi_dung); v.style.cssText = "max-height:5.5em;overflow:hidden"; nd.appendChild(v);
    if (c.hinh?.length) nd.appendChild(QT.el("span", "pill m", c.hinh.length + " hình"));
    if (c.cho_tro_choi) { const p = QT.el("span", "pill g", "🎮 Trò chơi"); p.title = "Câu này dùng cho trò chơi (học sinh tự luyện được)"; nd.appendChild(p); }
    const ck = QT.el("td"); const cb = QT.el("input"); cb.type = "checkbox"; cb.checked = NH.sel.has(c.id); cb.setAttribute("aria-label", "Chọn câu"); cb.addEventListener("change", () => { cb.checked ? NH.sel.add(c.id) : NH.sel.delete(c.id); veChon(); }); ck.appendChild(cb);
    const em = nhCuaEm(c); if (!em) { cb.disabled = true; cb.checked = false; NH.sel.delete(c.id); cb.title = "Câu của thầy cô: em chỉ xem và lấy vào đề luyện tập"; }
    const du = NH.dung.get(c.id) || [], dt = QT.el("td", "hint an-dt");
    if (du.length) { dt.textContent = du.length + " đề"; dt.title = du.map((r) => r.tieu_de + " (" + new Date(r.ngay).toLocaleDateString("vi-VN") + ")").join("\n"); } else dt.textContent = "Chưa dùng";
    const cbai = QT.el("td", "nh-tb"); cbai.append(QT.el("b", "", NH.coBai ? c.bai || "Chưa gắn bài" : c.chu_de || "")); if (NH.coBai && c.chu_de) cbai.append(QT.el("small", "", c.chu_de)); if (NH.coBai && !c.bai) cbai.firstChild.style.color = "var(--muted)";
    const act = QT.el("td"); const r = QT.el("div", "row"); r.style.flexWrap = "nowrap";
    if (em) { r.append(QT.btn("Sửa", "btn alt sm", () => suaBank(c)), QT.btn("Xóa", "btn danger sm", () => xoaCau([c])));
    tr._acts = [["✏️ Sửa câu", () => suaBank(c)], ...(NH.coBai ? [["🏷 Gắn chủ đề · bài cho câu này", () => ganNhom([c])]] : []), ["🗑 Xóa câu", () => xoaCau([c])]]; }
    else { const p = QT.el("span", "pill m", "Câu của thầy cô"); p.title = "Em xem và lấy câu này vào đề luyện tập, không sửa hay xóa được"; r.append(p); tr._acts = []; }
    act.appendChild(r);
    tr.append(ck, QT.el("td", "", QT.LOAI_NGAN[c.loai] || c.loai), QT.el("td", "", QT.MUC_NGAN[c.muc_do] || ""), cbai, nd, dt, QT.el("td", "hint an-dt", (QT.MON[c.mon] || c.mon) + " · " + tenKhoi(c.khoi || "chung")), act); tb.appendChild(tr); });
  if (list.length > 400) QT.msg(V.msg, "Đang hiện 400/" + list.length + " câu. Thầy cô chọn chủ đề, bài hoặc lọc thêm để thấy câu khác.", true);
  if (NH.vuaLuu != null) { const e = tb.querySelector('tr[data-id="' + NH.vuaLuu + '"]'); NH.vuaLuu = null; if (e) QT.xongLuu("", { cuon: e }); }
}
function veNhac(list) { const b = V.nhac; if (!b) return; b.innerHTML = ""; b.hidden = true; if (!NH.coBai) return;
  const v = V.nguon.value;
  if (v && list.length) { b.hidden = false; const ten = V.nguon.options[V.nguon.selectedIndex].text.replace(/^🏷 /, "");
    b.append(QT.el("span", "", "Đang xem " + list.length + " câu: " + ten + "."), QT.btn("🏷 Gắn chủ đề · bài cho " + list.length + " câu", "btn sm", () => ganNhom(list)),
      QT.btn("🤖 Gợi ý bài", "btn alt sm", () => ganBaiTuDong({ chi: list })), QT.btn("✕ Bỏ lọc nguồn", "btn alt sm", () => { V.nguon.value = ""; ve(); })); return; }
  const chua = NH.bank.filter((c) => theoKhoi(c) && !c.bai).length;
  if (chua && !v) { b.hidden = false; b.append(QT.el("span", "", "🏷 " + chua + " câu" + (NH.khoi !== "tat" ? " " + tenKhoi(NH.khoi).toLowerCase() : "") + " chưa gắn bài."),
    QT.btn("🤖 Gắn bài tự động", "btn sm", () => ganBaiTuDong()), QT.btn("Xem các câu này", "btn alt sm", () => { V.nguon.value = "x:chua"; NH.cd = NH.bai = null; ve(); })); } }
function veChon() { const bar = V.chon; bar.hidden = !NH.sel.size; bar.innerHTML = ""; if (!NH.sel.size) return;
  const ds = () => NH.bank.filter((c) => NH.sel.has(c.id));
  bar.append(QT.el("b", "", "Đã chọn " + NH.sel.size + " câu"), QT.btn(NH.coBai ? "🏷 Gắn chủ đề · bài" : "📁 Chuyển lớp · chủ đề", "btn sm", chuyenBai, NH.coBai ? "Gắn hoặc đổi lớp, chủ đề, bài cho các câu đã chọn" : ""),
    ...(NH.coBai ? [QT.btn("🤖 Gợi ý bài", "btn alt sm", () => ganBaiTuDong({ chi: ds() }))] : []), QT.btn("🎚 Đổi mức độ", "btn alt sm", doiMucDo),
    ...(NH.coTroChoi ? [QT.btn("🎮 Cho trò chơi dùng", "btn alt sm", async () => { if (await datTroChoi(ds(), true)) ve(); }), QT.btn("Tắt trò chơi", "btn alt sm", async () => { if (await datTroChoi(ds(), false)) ve(); })] : []),
    QT.btn("🗑 Xóa các câu đã chọn", "btn danger sm", () => xoaCau(ds())), QT.btn("Bỏ chọn", "btn alt sm", () => { NH.sel.clear(); veBang(); })); }

/* ---------- sửa hàng loạt ---------- */
async function capNhat(ids, patch) { for (let i = 0; i < ids.length; i += 200) { const { error } = await QT.sb.from("ngan_hang").update(patch).in("id", ids.slice(i, i + 200)); if (error) { QT.toast(QT.viErr(error)); return false; } }
  const set = new Set(ids); NH.bank.forEach((c) => { if (set.has(c.id)) Object.assign(c, patch); }); return true; }
async function datTroChoi(ds, bat) {
  const ids = ds.filter((c) => choiDuoc(c) && !!c.cho_tro_choi !== bat).map((c) => c.id), boQua = ds.filter((c) => !choiDuoc(c)).length;
  if (!ids.length) { QT.toast(bat ? "Các câu này đã dùng cho trò chơi rồi" + (boQua ? " (câu tự luận không dùng được)" : "") : "Các câu này đang không dùng cho trò chơi"); return false; }
  if (bat && !(await QT.dialog("Cho trò chơi dùng " + ids.length + " câu?", "Học sinh và khách sẽ tự luyện được các câu này trong trang Trò chơi (đáp án không gửi về máy, máy chủ chấm từng câu). Câu dành cho đề kiểm tra thì thầy cô đừng bật." + (boQua ? " " + boQua + " câu tự luận được bỏ qua." : ""), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Cho dùng", v: 1 }]))) return false;
  if (!(await capNhat(ids, { cho_tro_choi: bat }))) return false;
  QT.toast((bat ? "Đã cho trò chơi dùng " : "Đã tắt trò chơi cho ") + ids.length + " câu"); return true; }
async function chuyenBai() {
  const ds = NH.bank.filter((c) => NH.sel.has(c.id)), c0 = ds[0] || {}, cung = (k) => ds.every((c) => (c[k] || "") === (c0[k] || ""));
  const loi = QT.el("p", "msg"), k = boKCB({ khoi: cung("khoi") ? c0.khoi : NH.khoi !== "tat" ? NH.khoi : "10", chu_de: cung("chu_de") ? c0.chu_de : "", bai: cung("bai") ? c0.bai : "", mon: () => (cung("mon") ? c0.mon : "") });
  const box = khungFm((NH.coBai ? "Gắn " : "Chuyển ") + ds.length + " câu vào lớp, chủ đề" + (NH.coBai ? ", bài" : ""), NH.coBai ? "🏷" : "📁", luoi(k.o)); box.appendChild(QT.el("p", "fm-nguon", "Gõ tên bài mới hoặc chọn bài đã có trong danh sách gợi ý. Để trống chủ đề hoặc bài là bỏ chủ đề hoặc bài của các câu này.")); box.appendChild(loi);
  const ok = await QT.dialog(NH.coBai ? "Gắn chủ đề, bài" : "Chuyển câu hỏi", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: NH.coBai ? "Gắn cho " + ds.length + " câu" : "Chuyển", v: 1 }]); if (!ok) return;
  const p = k.lay(); if (!NH.coBai) delete p.bai;
  if (await capNhat(ds.map((c) => c.id), p)) { NH.sel.clear(); NH.khoi = p.khoi; localStorage.setItem("hctp_nh_khoi", p.khoi); NH.cd = p.chu_de || ""; NH.bai = NH.coBai ? p.bai || "" : null; NH.mo.add(NH.cd);
    if (V.nguon) V.nguon.value = ""; ve(); QT.toast((NH.coBai ? "Đã gắn " : "Đã chuyển ") + ds.length + " câu vào " + tenKhoi(p.khoi) + (p.bai ? " · " + p.bai : p.chu_de ? " · " + p.chu_de : "")); }
}
async function doiMucDo() {
  const s = QT.el("select", "inp"); Object.entries(QT.MUC).forEach(([k, v]) => s.appendChild(new Option(v, k)));
  const ok = await QT.dialog("Đổi mức độ", khungFm("Đặt mức độ cho " + NH.sel.size + " câu đã chọn", "🎚", luoi(oFm("Mức độ", s))), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đổi", v: 1 }]); if (!ok) return;
  if (await capNhat([...NH.sel], { muc_do: s.value })) { QT.toast("Đã đổi mức độ " + NH.sel.size + " câu"); NH.sel.clear(); ve(); } }
async function xoaCau(ds) {
  const dung = ds.filter((c) => NH.dung.has(c.id)).length;
  const ok = await QT.dialog("Xóa " + ds.length + " câu khỏi ngân hàng?", "Câu đã đưa vào các đề vẫn giữ nguyên trong đề" + (dung ? " (" + dung + " câu trong số này đã dùng ở đề)" : "") + ". Không khôi phục được.", [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa " + ds.length + " câu", v: 1, cls: "danger" }]); if (!ok) return;
  const ids = ds.map((c) => c.id); for (let i = 0; i < ids.length; i += 200) { const { error } = await QT.sb.from("ngan_hang").delete().in("id", ids.slice(i, i + 200)); if (error) return QT.toast(QT.viErr(error)); }
  const set = new Set(ids); NH.bank = NH.bank.filter((c) => !set.has(c.id)); ids.forEach((id) => NH.sel.delete(id)); QT.donHinh(ds.flatMap((c) => c.hinh || [])); ve(); QT.toast("Đã xóa " + ds.length + " câu"); }
/* Đổi tên chủ đề/bài trong mục lục của lớp đang xem (dòng "Chủ đề | Bài | từ khóa"). Trả { text, n } (n: số dòng đã đổi). */
function mlDoiTen(text, khoi, cot, cu, moi, cdCua) { let k = null, cd = "", n = 0;
  const ra = String(text || "").split(/\r?\n/).map((dong) => { const t = dong.trim(); const h = t.match(/^#\s*(?:l[oớ]p|kh[oố]i)?\s*(10|11|12|chung)\b/i);
    if (h) { k = h[1].toLowerCase(); return dong; } if (!t || t[0] === "#") return dong;
    const p = dong.split("|"); if (p.length < 2) return dong; const o = p[0].trim(); if (o) cd = o;
    if (k !== khoi) return dong;
    if (cot === "chu_de" && o && kc(o) === kc(cu)) { p[0] = moi + " "; n++; return p.join("|"); }
    if (cot === "bai" && kc(cd) === kc(cdCua) && kb(p[1]) === kb(cu)) { p[1] = " " + moi + " "; n++; return p.join("|"); }
    return dong; });
  return { text: ra.join("\n"), n }; }
async function doiTen(cot, cu) { const arr = cot === "bai" ? caBai(NH.cd || "", cu) : caCd(cu);
  const ten = cot === "bai" ? "bài" : "chủ đề", mon = V.mon.value || (arr[0] && arr[0].mon) || "tin_hoc";
  const mlGoc = (NH.mlTxt && NH.mlTxt[mon]) || GB_MAU[mon] || "", coMl = mlDoiTen(mlGoc, NH.khoi, cot, cu, "x", NH.cd || "").n > 0;
  if (!arr.length && !coMl) { QT.toast("“" + cu + "” chưa có câu nào" + (NH.khoi !== "tat" ? " ở " + tenKhoi(NH.khoi) : "") + " nên chưa có gì để đổi tên. Muốn đưa câu vào " + ten + " này, thầy cô chọn câu rồi bấm “📁 Chuyển lớp · chủ đề · bài”."); return; }
  const dang = [...new Set(arr.map((c) => sach(c[cot] || "")))].filter(Boolean);
  const i = QT.el("input", "inp"); i.value = cu; i.maxLength = cot === "bai" ? 200 : 120;
  const box = khungFm("Đổi tên " + ten + " “" + cu + "”", "✎", luoi(oFm("Tên mới", i, true)));
  box.appendChild(QT.el("p", "fm-nguon", (arr.length ? arr.length + " câu" : "Chưa có câu") + (NH.khoi !== "tat" ? " của " + tenKhoi(NH.khoi) : "") + (coMl ? ". Tên trong mục lục bài cũng đổi theo, " + (cot === "bai" ? "bài" : "các bài con") + " giữ nguyên chỗ" : "") + ". Gõ trùng tên " + ten + " khác thì hai " + ten + " gộp làm một."));
  if (dang.length && !(dang.length === 1 && dang[0] === cu)) box.appendChild(QT.el("p", "fm-nguon", "Trong ngân hàng các câu này đang ghi: " + dang.slice(0, 4).map((x) => "“" + x + "”").join(", ") + (dang.length > 4 ? "…" : "") + ". Bấm “Đổi tên” để ghi lại đúng tên ở ô trên cho cả " + arr.length + " câu."));
  const ok = await QT.dialog("Đổi tên " + ten, box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Đổi tên", v: 1 }]); if (!ok) return;
  const moi = sach(i.value); if (!moi) return QT.toast("Tên " + ten + " không được để trống.");
  const can = arr.filter((c) => sach(c[cot] || "") !== moi);
  const ml = coMl && moi !== cu ? mlDoiTen(mlGoc, NH.khoi, cot, cu, moi, NH.cd || "") : null;
  if (!can.length && !ml) return QT.toast("Cả " + arr.length + " câu đã ghi đúng tên “" + moi + "”.");
  if (can.length && !(await capNhat(can.map((c) => c.id), { [cot]: moi }))) return;
  if (ml && ml.n) { NH.mlTxt = Object.assign({}, NH.mlTxt, { [mon]: ml.text }); try { await luuMucLuc(mon, ml.text); } catch {} }
  if (cot === "bai") NH.bai = moi; else { NH.cd = moi; NH.mo.clear(); NH.mo.add(moi); } ve();
  QT.toast("Đã đổi tên " + ten + " thành “" + moi + "”" + (can.length ? " cho " + can.length + " câu" : "") + (ml && ml.n ? (can.length ? " và" : "") + " trong mục lục bài" : "")); }
/* Bỏ chủ đề/bài khỏi mục lục của lớp đang xem. Bỏ dòng mang tên chủ đề ở đầu thì chuyển tên chủ đề xuống dòng kế. Trả { text, n }. */
function mlXoa(text, khoi, cot, ten, cdCua) { let k = null, cd = "", n = 0, mang = null; const ra = [];
  String(text || "").split(/\r?\n/).forEach((dong) => { const t = dong.trim(); const h = t.match(/^#\s*(?:l[oớ]p|kh[oố]i)?\s*(10|11|12|chung)\b/i);
    if (h) { k = h[1].toLowerCase(); mang = null; ra.push(dong); return; } if (!t || t[0] === "#") { ra.push(dong); return; }
    const p = dong.split("|"); if (p.length < 2) { ra.push(dong); return; } const o = p[0].trim(); if (o) { cd = o; mang = null; }
    if (k !== khoi) { ra.push(dong); return; }
    if (cot === "chu_de" && kc(cd) === kc(ten)) { n++; return; }
    if (cot === "bai" && kc(cd) === kc(cdCua) && kb(p[1]) === kb(ten)) { n++; if (o) mang = o; return; }
    if (mang && !o) { p[0] = mang + " "; mang = null; ra.push(p.join("|")); return; }
    mang = null; ra.push(dong); });
  return { text: ra.join("\n"), n }; }
async function xoaNhom(cot, ten) { const arr = cot === "bai" ? caBai(NH.cd || "", ten) : caCd(ten);
  const loai = cot === "bai" ? "bài" : "chủ đề", mon = V.mon.value || (arr[0] && arr[0].mon) || "tin_hoc";
  const mlGoc = (NH.mlTxt && NH.mlTxt[mon]) || GB_MAU[mon] || "", ml = mlXoa(mlGoc, NH.khoi, cot, ten, NH.cd || "");
  const dung = arr.filter((c) => NH.dung && NH.dung.has(c.id)).length, nBai = cot === "chu_de" ? new Set(arr.map((c) => kb(c.bai || "")).filter(Boolean)).size : 0;
  const box = khungFm("Xóa " + loai + " “" + ten + "”", "🗑", QT.el("div"));
  box.appendChild(QT.el("p", "fm-nguon", arr.length ? (loai[0].toUpperCase() + loai.slice(1)) + " này có " + arr.length + " câu" + (NH.khoi !== "tat" ? " của " + tenKhoi(NH.khoi) : "") + (nBai ? " ở " + nBai + " bài" : "") + (dung ? ", trong đó " + dung + " câu đã dùng ở đề (đề vẫn giữ nguyên câu)" : "") + "." : (loai[0].toUpperCase() + loai.slice(1)) + " này chưa có câu nào."));
  let giu = null;
  if (arr.length) { giu = QT.el("select", "inp");
    [["giu", "Giữ " + arr.length + " câu, chỉ bỏ tên " + loai + " (câu chuyển về “" + (cot === "bai" ? "Chưa gắn bài" : "Chưa có chủ đề") + "”)"], ["xoa", "Xóa luôn " + arr.length + " câu khỏi ngân hàng (không khôi phục được)"]].forEach(([v, t]) => { const o = QT.el("option", "", t); o.value = v; giu.appendChild(o); });
    box.appendChild(luoi(oFm("Các câu của " + loai + " này", giu, true))); }
  if (ml.n) box.appendChild(QT.el("p", "fm-nguon", "Tên " + loai + (cot === "chu_de" ? " và các bài trong đó" : "") + " cũng bỏ khỏi mục lục bài của " + tenKhoi(NH.khoi) + "."));
  const ok = await QT.dialog("Xóa " + loai + "?", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa " + loai, v: 1, cls: "danger" }]); if (!ok) return;
  const xoaCauLuon = giu && giu.value === "xoa";
  if (xoaCauLuon) { const ok2 = await QT.dialog("Xóa hẳn " + arr.length + " câu?", "Các câu này mất khỏi ngân hàng, không khôi phục được" + (dung ? ". " + dung + " câu đã dùng ở đề vẫn còn trong đề." : "."), [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Xóa " + arr.length + " câu", v: 1, cls: "danger" }]); if (!ok2) return;
    const ids = arr.map((c) => c.id); for (let i = 0; i < ids.length; i += 200) { const { error } = await QT.sb.from("ngan_hang").delete().in("id", ids.slice(i, i + 200)); if (error) return QT.toast(QT.viErr(error)); }
    const set = new Set(ids); NH.bank = NH.bank.filter((c) => !set.has(c.id)); ids.forEach((id) => NH.sel.delete(id)); QT.donHinh(arr.flatMap((c) => c.hinh || [])); }
  else if (arr.length) { const patch = cot === "bai" ? { bai: null } : { chu_de: null, bai: null }; if (!(await capNhat(arr.map((c) => c.id), patch))) return; }
  if (ml.n) { NH.mlTxt = Object.assign({}, NH.mlTxt, { [mon]: ml.text }); try { await luuMucLuc(mon, ml.text); } catch {} }
  if (cot === "bai") NH.bai = null; else { NH.cd = null; NH.bai = null; NH.mo.clear(); } ve();
  QT.toast("Đã xóa " + loai + " “" + ten + "”" + (arr.length ? (xoaCauLuon ? ", xóa " + arr.length + " câu" : ", giữ " + arr.length + " câu") : "")); }
/* Thêm chủ đề (bai rỗng) hoặc thêm bài vào cuối chủ đề cd, trong phần "# Lớp N" của mục lục. Trả text mới. */
const coThem = () => NH.coBai && ["10", "11", "12"].includes(NH.khoi) && !nhTG();
function mlThem(text, khoi, cd, bai) { const L = String(text || "").replace(/\s+$/, "").split(/\r?\n/); let k = null, cdHt = "", dau = -1, cuoi = -1, cuoiCd = -1, rongCd = -1, nCd = 0;
  L.forEach((dong, i) => { const t = dong.trim(); const h = t.match(/^#\s*(?:l[oớ]p|kh[oố]i)?\s*(10|11|12|chung)\b/i);
    if (h) { k = h[1].toLowerCase(); cdHt = ""; if (k === khoi && dau < 0) { dau = i; cuoi = i; } return; } if (k !== khoi) return;
    if (!t || t[0] === "#") return; const p = t.split("|").map((x) => x.trim()); if (p.length < 2) return; if (p[0]) cdHt = p[0];
    cuoi = i; if (kc(cdHt) === kc(cd)) { cuoiCd = i; nCd++; if (!p[1]) rongCd = i; } });
  const dongMoi = (c, b) => c + " | " + b + " | ";
  if (dau < 0) { L.push("", "# Lớp " + khoi, dongMoi(cd, bai)); return L.join("\n") + "\n"; }
  if (!bai) { L.splice(cuoi + 1, 0, dongMoi(cd, "")); return L.join("\n") + "\n"; }
  if (cuoiCd < 0) { L.splice(cuoi + 1, 0, dongMoi(cd, bai)); return L.join("\n") + "\n"; }
  if (nCd === 1 && rongCd === cuoiCd) { L[rongCd] = dongMoi(L[rongCd].split("|")[0].trim(), bai); return L.join("\n") + "\n"; }
  L.splice(cuoiCd + 1, 0, " | " + bai + " | "); return L.join("\n") + "\n"; }
async function themNhom(cot) { if (!coThem()) return;
  const mon = V.mon.value || "tin_hoc", cd = cot === "bai" ? NH.cd || "" : "";
  if (cot === "bai" && !cd) return QT.toast("Thầy cô chọn một chủ đề ở cột trái trước, rồi thêm bài.");
  const iCd = QT.el("input", "inp"); iCd.maxLength = 120; iCd.placeholder = "Ví dụ: Chủ đề 1. Máy tính và xã hội tri thức";
  const iBai = QT.el("input", "inp"); iBai.maxLength = 200; iBai.placeholder = "Ví dụ: Bài 1. Thông tin và xử lí thông tin";
  const o = cot === "bai" ? [oFm("Tên bài", iBai, true)] : [oFm("Tên chủ đề", iCd, true), oFm("Bài đầu tiên (có thể để trống)", iBai, true)];
  const box = khungFm(cot === "bai" ? "Thêm bài vào “" + cd + "”" : "Thêm chủ đề cho " + tenKhoi(NH.khoi), "＋", luoi(o));
  box.appendChild(QT.el("p", "fm-nguon", "Chủ đề, bài mới hiện ngay trên cây của " + tenKhoi(NH.khoi) + ", chưa cần có câu. Muốn đưa câu vào thì chọn câu, bấm “📁 Chuyển lớp · chủ đề · bài”." + (QT.laQT ? "" : " Mục lục thầy cô thêm được lưu trên máy này.")));
  const ok = await QT.dialog(cot === "bai" ? "Thêm bài" : "Thêm chủ đề", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thêm", v: 1 }]); if (!ok) return;
  const tCd = cot === "bai" ? cd : sach(iCd.value), tBai = sach(iBai.value);
  if (!tCd) return QT.toast("Tên chủ đề không được để trống.");
  if (cot === "bai" && !tBai) return QT.toast("Tên bài không được để trống.");
  if (cot === "chu_de") { const trung = chuDeCua(NH.khoi, V.mon.value).find((x) => x && kc(x) === kc(tCd)); if (trung) return QT.toast("Chủ đề “" + trung + "” đã có ở " + tenKhoi(NH.khoi) + "."); }
  if (tBai) { const trung = baiCua(NH.khoi, V.mon.value, tCd).find((x) => x && kb(x) === kb(tBai)); if (trung) return QT.toast("Bài “" + trung + "” đã có trong chủ đề này."); }
  const mlGoc = (NH.mlTxt && NH.mlTxt[mon]) || GB_MAU[mon] || "", moi = mlThem(mlGoc, NH.khoi, tCd, tBai);
  NH.mlTxt = Object.assign({}, NH.mlTxt, { [mon]: moi }); let sv = false; try { sv = await luuMucLuc(mon, moi); } catch {}
  NH.cd = tCd; NH.bai = tBai || null; NH.mo.clear(); NH.mo.add(tCd); ve();
  QT.toast("Đã thêm " + (cot === "bai" ? "bài “" + tBai + "”" : "chủ đề “" + tCd + "”" + (tBai ? " và bài “" + tBai + "”" : "")) + (sv || QT.laQT ? "" : " (lưu trên máy này)")); }
/* ---------- gắn bài tự động (đợt H2) ---------- */
const ML_KEY = "nh_muc_luc", ML_MAY = "hctp_nh_muc_luc";
const mlMay = () => { try { return JSON.parse(localStorage.getItem(ML_MAY) || "{}") || {}; } catch { return {}; } };
async function mlServer() { try { const r = await QT.sb.from("cau_hinh").select("v").eq("k", ML_KEY).maybeSingle(); return r.data && r.data.v && typeof r.data.v === "object" ? r.data.v : {}; } catch { return {}; } }
async function docMucLuc() { return Object.assign({}, await mlServer(), mlMay()); }
async function luuMucLuc(mon, text) { const may = mlMay();
  if (QT.laQT) { const cu = await mlServer(); cu[mon] = text; const { error } = await QT.sb.from("cau_hinh").upsert({ k: ML_KEY, v: cu, cap_nhat: new Date().toISOString() });
    if (!error) { delete may[mon]; localStorage.setItem(ML_MAY, JSON.stringify(may)); return true; } }
  may[mon] = text; localStorage.setItem(ML_MAY, JSON.stringify(may)); return false; }
const gbTxt = (c) => gbBo([c.noi_dung, c.pa_a, c.pa_b, c.pa_c, c.pa_d].map((x) => QT.HT.vanBan(x || "")).join(" "));
const tomCau = (c, n) => { const t = QT.HT.vanBan(c.noi_dung || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n) + "…" : t; };
/* ĐỢT I-NH: sửa mục lục bất cứ lúc nào (thầy Phong 22/12: "Nhưng vẫn cho chỉnh trên trang") */
async function suaMucLuc() {
  const da = await docMucLuc(), mons = new Map();
  QT.monDuoc().forEach(([k, t]) => mons.set(k, t)); NH.bank.forEach((c) => { if (c.mon && !mons.has(c.mon)) mons.set(c.mon, QT.MON[c.mon] || c.mon); });
  const sm = QT.el("select", "inp"); [...mons.entries()].forEach(([k, t]) => sm.appendChild(new Option(t + (da[k] ? " · đã sửa" : GB_MAU[k] ? " · mục lục gợi ý" : ""), k)));
  if (V.mon && V.mon.value && mons.has(V.mon.value)) sm.value = V.mon.value;
  const ta = QT.el("textarea", "inp gb-ml"); ta.spellcheck = false; ta.rows = 14; ta.placeholder = "# Lớp 10\nChủ đề 1. Tên chủ đề | Bài 1. Tên bài | từ khóa, từ khóa\n| Bài 2. Tên bài | từ khóa, từ khóa";
  const datTa = () => { ta.value = da[sm.value] || GB_MAU[sm.value] || ""; }; datTa(); sm.addEventListener("change", datTa);
  const loi = QT.el("p", "msg"), than = QT.el("div", "fm-than"), hang = QT.el("div", "gb-hang");
  hang.append(QT.btn("↺ Dùng mục lục gợi ý", "btn alt sm", () => { if (GB_MAU[sm.value]) ta.value = GB_MAU[sm.value]; else QT.toast("Chưa có mục lục gợi ý cho môn này. Thầy cô dán mục lục sách vào khung."); }));
  than.append(QT.el("p", "fm-nguon", "Mỗi dòng một bài: Chủ đề | Tên bài | vài từ khóa cách nhau dấu phẩy. Chủ đề để trống thì lấy như dòng trên. Dòng “# Lớp 10” để chia theo lớp. Mục lục này dùng cho “🏷 Gắn bài tự động”; tên bài của các câu đã gắn không đổi theo, muốn đổi thì bấm ⋯ cạnh bài ở cột trái > “✎ Đổi tên bài”." + (QT.laQT ? "" : " Mục lục thầy cô sửa được lưu trên máy này.")), hang, loi);
  const box = khungFm("Mục lục bài dùng để gắn bài tự động", "📖", luoi(oFm("Môn", sm), oFm("Mục lục bài", ta, true))); box.appendChild(than);
  const ok = await QT.dialog("Mục lục bài", box, [{ t: "Thôi", v: 0, cls: "alt", esc: 1 }, { t: "Lưu mục lục", v: 1, check: () => { const ml = gbDoc(ta.value), l = ml.filter((x) => x.loi);
    if (l.length) { QT.msg(loi, l.slice(0, 3).map((x) => x.loi).join("; ") + "."); return false; } if (!ml.length) { QT.msg(loi, "Mục lục chưa có bài nào."); return false; } return true; } }], true);
  if (!ok) return;
  const n = gbDoc(ta.value).length, sv = await luuMucLuc(sm.value, ta.value);
  QT.toast((sv ? "Đã lưu mục lục " : "Đã lưu mục lục trên máy này: ") + (QT.MON[sm.value] || sm.value) + ", " + n + " bài");
}
async function ganBaiTuDong(o) { o = o || {};
  if (!NH.coBai) return QT.toast("Máy chủ chưa có cột bài nên chưa gắn bài được.");
  let pham = o.chi ? o.chi.slice() : NH.bank.filter((c) => theoKhoi(c) && !c.bai && (!V.mon.value || c.mon === V.mon.value));
  if (!pham.length) { const v = await QT.dialog("Không còn câu nào chưa gắn bài", NH.khoi !== "tat" ? "Mọi câu của " + tenKhoi(NH.khoi) + " đã có bài. Bấm “Tất cả” ở hàng khối để xem các lớp khác." : "Mọi câu trong ngân hàng đã có bài.", [{ t: "📖 Sửa mục lục", v: 2, cls: "alt" }, { t: "Đã hiểu", v: 0 }]); if (v === 2) suaMucLuc(); return; }
  const demMon = new Map(); pham.forEach((c) => demMon.set(c.mon, (demMon.get(c.mon) || 0) + 1));
  const da = await docMucLuc();
  /* bước 1: mục lục */
  const sm = QT.el("select", "inp"); [...demMon.entries()].sort((a, b) => b[1] - a[1]).forEach(([m, n]) => sm.appendChild(new Option((QT.MON[m] || m || "Chưa có môn") + " (" + n + " câu)", m)));
  const ta = QT.el("textarea", "inp gb-ml"); ta.spellcheck = false; ta.rows = 12; ta.placeholder = "Chủ đề A | Bài 1. Tên bài | từ khóa, từ khóa\n| Bài 2. Tên bài | từ khóa, từ khóa";
  const datTa = () => { ta.value = da[sm.value] || GB_MAU[sm.value] || ""; }; datTa(); sm.addEventListener("change", datTa);
  const luu = QT.el("input"); luu.type = "checkbox"; luu.checked = true; const ll = QT.el("label", "nh-bat"); ll.append(luu, " Lưu mục lục này cho lần sau" + (QT.laQT ? "" : " (lưu trên máy này)"));
  const nutMau = QT.btn("↺ Dùng mục lục gợi ý", "btn alt sm", () => { if (GB_MAU[sm.value]) ta.value = GB_MAU[sm.value]; else QT.toast("Chưa có mục lục gợi ý cho môn này. Thầy cô dán mục lục sách vào khung rồi thêm vài từ khóa cho mỗi bài."); });
  const loi = QT.el("p", "msg"), than = QT.el("div", "fm-than"), hang = QT.el("div", "gb-hang"); hang.append(nutMau, ll);
  than.append(QT.el("p", "gb-tom", "Gợi ý bài cho " + pham.length + " câu" + (o.chi ? " đã chọn" : " chưa gắn bài" + (NH.khoi !== "tat" ? " của " + tenKhoi(NH.khoi) : "")) + "."),
    QT.el("p", "fm-nguon", "Mỗi dòng một bài: Chủ đề | Tên bài | vài từ khóa cách nhau dấu phẩy. Chủ đề để trống thì lấy như dòng trên. Dòng “# Lớp 10” để chia theo lớp. Máy so nội dung từng câu với từ khóa; các câu nhập cùng một lần (cùng một tệp) được xếp chung một bài."),
    hang, loi);
  const box = khungFm("Gắn bài tự động · bước 1/2: mục lục bài", "🏷", luoi(oFm("Môn", sm), oFm("Mục lục bài", ta, true))); box.appendChild(than);
  let ml = [];
  const ok1 = await QT.dialog("Gắn bài tự động", box, [{ t: "Thôi", v: 0, cls: "alt", esc: 1 }, { t: "Xem gợi ý →", v: 1, check: () => { ml = gbDoc(ta.value); const l = ml.filter((x) => x.loi);
    if (l.length) { QT.msg(loi, l.slice(0, 3).map((x) => x.loi).join("; ") + "."); return false; } if (!ml.length) { QT.msg(loi, "Mục lục chưa có bài nào. Thầy cô bấm “↺ Dùng mục lục gợi ý” hoặc dán mục lục vào khung."); return false; } return true; } }], true);
  if (!ok1) return;
  const mon = sm.value; pham = pham.filter((c) => c.mon === mon);
  if (luu.checked && ta.value !== (da[mon] || "")) { const sv = await luuMucLuc(mon, ta.value); QT.toast(sv ? "Đã lưu mục lục cho lần sau" : "Đã lưu mục lục trên máy này"); }
  /* bước 2: gợi ý và duyệt */
  const caus = pham.map((c) => ({ id: c.id, khoi: c.khoi, chu_de: c.chu_de, txt: gbTxt(c), nhom: lanNhap(c) }));
  const kq = gbGoiY(caus, ml, NH.bank.filter((c) => c.mon === mon).map(gbTxt));
  const theoId = new Map(pham.map((c) => [c.id, c])), gt = new Map(), sua = new Set();
  pham.forEach((c) => { const g = kq.get(c.id); gt.set(c.id, g.i >= 0 ? String(g.i) : ""); });
  const mau = QT.el("select", "inp"); mau.appendChild(new Option("— Bỏ qua, chưa gắn —", ""));
  const nhomMl = new Map(); ml.forEach((b, i) => { const k = (b.khoi ? "Lớp " + b.khoi + " · " : "") + b.cd; if (!nhomMl.has(k)) nhomMl.set(k, []); nhomMl.get(k).push(i); });
  nhomMl.forEach((ds, k) => { const g = QT.el("optgroup"); g.label = k || "Chưa có chủ đề"; ds.forEach((i) => g.appendChild(new Option(ml[i].bai, String(i)))); mau.appendChild(g); });
  const PILL = { cao: ["pill g", "Chắc"], vua: ["pill o", "Khá chắc"], thap: ["pill r", "Chưa chắc"], 0: ["pill m", "Không đoán được"] };
  const pill = (conf, lan) => { const p = PILL[conf] || PILL[0]; const e = QT.el("span", p[0], lan ? "Chắc (cùng lần nhập)" : p[1]); return e; };
  const tom = QT.el("p", "gb-tom"), ds = QT.el("div", "gb-ds"); let btnHet = null;
  const dem = () => { let co = 0, cao = 0; pham.forEach((c) => { if (gt.get(c.id)) { co++; if (kq.get(c.id).conf === "cao" || sua.has(c.id)) cao++; } });
    tom.textContent = "Em gợi ý được bài cho " + co + "/" + pham.length + " câu, trong đó " + cao + " câu chắc. Thầy cô xem lại, đổi bài ở ô chọn nếu sai, rồi bấm Đồng ý.";
    if (btnHet) btnHet.textContent = "Đồng ý, gắn " + co + " câu"; return { co, cao }; };
  const dongCau = (c) => { const r = QT.el("div", "gb-cau"), t = QT.el("span", "", tomCau(c, 140)); if (c.chu_de) { const sm2 = QT.el("small", "", c.chu_de); const w = QT.el("div"); w.append(t, sm2); r.appendChild(w); } else r.appendChild(t);
    const s = mau.cloneNode(true); s.setAttribute("aria-label", "Bài cho câu: " + tomCau(c, 60)); s.value = gt.get(c.id); s.addEventListener("change", () => { gt.set(c.id, s.value); sua.add(c.id); dem(); }); r._s = s;
    const g = kq.get(c.id); r.append(s, pill(g.conf, g.lan)); return r; };
  const lanMap = new Map(), le = []; pham.forEach((c) => { const g = kq.get(c.id); if (g.lan) { const k = lanNhap(c); if (!lanMap.has(k)) lanMap.set(k, []); lanMap.get(k).push(c); } else le.push(c); });
  [...lanMap.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).forEach(([k, arr]) => { const kh = QT.el("div", "gb-nh"), hd = QT.el("div", "gb-nh-hd"), tt = QT.el("div");
    tt.append(QT.el("b", "", "Lần nhập " + tgNgan(k) + " · " + arr.length + " câu"), QT.el("small", "", tomCau(arr[0], 90)));
    const s = mau.cloneNode(true); s.setAttribute("aria-label", "Bài cho cả " + arr.length + " câu của lần nhập " + tgNgan(k)); s.value = gt.get(arr[0].id);
    const than2 = QT.el("div"); than2.hidden = true; let dung = false;
    s.addEventListener("change", () => { arr.forEach((c) => { gt.set(c.id, s.value); sua.add(c.id); }); than2.querySelectorAll("select").forEach((x) => (x.value = s.value)); dem(); });
    hd.append(tt, s, pill("cao", true));
    const xem = QT.btn("Xem " + arr.length + " câu ▾", "btn alt sm gb-xem", () => { if (!dung) { arr.forEach((c) => than2.appendChild(dongCau(c))); dung = true; } than2.hidden = !than2.hidden; xem.textContent = (than2.hidden ? "Xem " : "Ẩn ") + arr.length + " câu " + (than2.hidden ? "▾" : "▴"); });
    kh.append(hd, xem, than2); ds.appendChild(kh); });
  if (le.length) { const kh = QT.el("div", "gb-nh"); kh.appendChild(QT.el("b", "", (lanMap.size ? "Câu lẻ, máy đoán từng câu" : "Từng câu") + " · " + le.length + " câu"));
    le.forEach((c) => kh.appendChild(dongCau(c))); ds.appendChild(kh); }
  const doiCd = QT.el("input"); doiCd.type = "checkbox"; const lc = QT.el("label", "nh-bat"); lc.append(doiCd, " Đổi luôn chủ đề của câu theo mục lục (câu chưa có chủ đề thì luôn lấy theo mục lục)");
  const box2 = khungFm("Gắn bài tự động · bước 2/2: xem lại gợi ý", "🏷"), than3 = QT.el("div", "fm-than"); than3.append(tom, lc, ds); box2.appendChild(than3);
  const p2 = QT.dialog("Gắn bài tự động", box2, [{ t: "Thôi", v: 0, cls: "alt", esc: 1 }, { t: "Chỉ gắn câu chắc", v: 2, cls: "alt" }, { t: "Đồng ý, gắn", v: 1 }], true);
  btnHet = QT.$("#dlgBtns")?.lastChild || null; const tk = dem(); const kieu = await p2; if (!kieu) return;
  const lay = pham.filter((c) => gt.get(c.id) && (kieu === 1 || kq.get(c.id).conf === "cao" || sua.has(c.id)));
  if (!lay.length) return QT.toast("Chưa có câu nào được chọn bài.");
  const nhom = new Map(); lay.forEach((c) => { const i = +gt.get(c.id), b = ml[i], dc = doiCd.checked || !c.chu_de; const k = i + "|" + (dc ? 1 : 0); if (!nhom.has(k)) nhom.set(k, { p: dc ? { bai: b.bai, chu_de: b.cd || c.chu_de || null } : { bai: b.bai }, ids: [] }); nhom.get(k).ids.push(c.id); });
  QT.msg(V.msg, "Đang gắn bài cho " + lay.length + " câu...", true); let xong = 0;
  for (const g of nhom.values()) { if (!(await capNhat(g.ids, g.p))) break; xong += g.ids.length; }
  NH.sel.clear(); if (V.nguon) V.nguon.value = ""; NH.cd = NH.bai = null; ve();
  const soBai = new Set(lay.slice(0, xong).map((c) => gt.get(c.id))).size;
  await QT.dialog("Đã gắn bài", "Đã gắn bài cho " + xong + " câu vào " + soBai + " bài." + (pham.length - xong > 0 ? " " + (pham.length - xong) + " câu chưa gắn, vẫn ở mục “Chưa gắn bài” để thầy cô gắn sau." : "") + " Thầy cô xem lại ở cột trái: mỗi chủ đề đã chia theo bài.", [{ t: "Xong", v: 0 }]);
  void tk; void theoId; }
function taoDe(arr) { const c = arr[0] || {};
  sessionStorage.setItem("hctp_boc_cd", NH.cd || ""); sessionStorage.setItem("hctp_boc_bai", NH.bai == null ? "" : NH.bai); sessionStorage.setItem("hctp_boc_khoi", c.khoi || ""); sessionStorage.setItem("hctp_boc_mon", c.mon || ""); sessionStorage.setItem("hctp_boc_co", "1");
  location.hash = "new"; }
async function mBocChoDeMoi() { // gọi sau khi mở trình soạn đề mới (qt-khung.js route "new")
  if (!sessionStorage.getItem("hctp_boc_co")) return; const cd = sessionStorage.getItem("hctp_boc_cd") || "", bai = sessionStorage.getItem("hctp_boc_bai") || "", khoi = sessionStorage.getItem("hctp_boc_khoi") || "", mon = sessionStorage.getItem("hctp_boc_mon") || "";
  ["hctp_boc_cd", "hctp_boc_bai", "hctp_boc_khoi", "hctp_boc_mon", "hctp_boc_co"].forEach((k) => sessionStorage.removeItem(k));
  if (mon && QT.$("#fMon") && QT.monDuoc().some(([k]) => k === mon)) QT.$("#fMon").value = mon; if (khoi && khoi !== "chung" && QT.$("#fKhoi")) QT.$("#fKhoi").value = khoi;
  if (QT.$("#fTieuDe") && !QT.$("#fTieuDe").value) QT.$("#fTieuDe").value = "Kiểm tra: " + (bai || cd || tenKhoi(khoi));
  setTimeout(() => window.layTuNganHang && window.layTuNganHang({ chu_de: cd, bai: bai || "", che: "boc" }), 50); }

/* ---------- thêm / sửa một câu ---------- */
async function suaBank(c) {
  const kMd = NH.khoi !== "tat" ? NH.khoi : "10";
  const q = c ? { ...QT.tuDong(c), mon: c.mon, khoi: c.khoi || "chung", loai: c.loai, bai: c.bai || "" } : { ...QT.blankQ(1, V.loai.value || "tn"), mon: V.mon.value || QT.monDau(), khoi: kMd, loai: V.loai.value || "tn", chu_de: NH.cd || "", bai: NH.bai || "" };
  const goc = QT.urlsCua([q]); const box = QT.el("div"); const loi = QT.el("p", "msg");
  const ve1 = () => { QT.dongEditors(); box.innerHTML = "";
    const lo = QT.el("select", "inp"); Object.entries(QT.LOAI).forEach(([k, v]) => lo.appendChild(new Option(v, k))); lo.value = q.loai;
    lo.addEventListener("change", () => { q.loai = lo.value; q.dap_an = q.loai === "ds" ? "----" : null; ve1(); });
    const mo = selMon(q.mon); mo.addEventListener("change", () => { q.mon = mo.value; k.goi(); });
    const k = boKCB({ khoi: q.khoi, chu_de: q.chu_de, bai: q.bai, mon: () => q.mon, batBuoc: true });
    k.kh.addEventListener("change", () => (q.khoi = k.kh.value)); k.cd.addEventListener("input", () => (q.chu_de = k.cd.value)); k.bai.addEventListener("input", () => (q.bai = k.bai.value));
    const md = QT.selMuc(q, "câu");
    box.appendChild(khungFm(c ? "Thông tin câu hỏi" : "Câu hỏi mới", "📚", luoi(k.o, oFm("Môn", mo), oFm("Loại câu", lo), oFm("Mức độ", md))));
    const tam = [{ loai: q.loai, diem: 1 }]; box.appendChild(QT.noiDungCau(q, QT.loaiOf({ phan: 1 }, tam), "câu", ve1)); box.appendChild(loi); };
  ve1(); const goc0 = JSON.stringify(q); let hoiHuy = false;
  const ok = await QT.dialog(c ? "Sửa câu trong ngân hàng" : "Thêm câu vào ngân hàng", box, [{ t: "✕ Hủy soạn", v: 0, cls: "alt", esc: 1, check: () => {
    if (JSON.stringify(q) === goc0 || hoiHuy) return true; hoiHuy = true; QT.msg(loi, "Câu đang có thay đổi chưa lưu. Bấm “✕ Hủy soạn” (hoặc Esc) lần nữa để bỏ thay đổi, hoặc bấm “Lưu câu”."); return false; } }, { t: "Lưu câu", v: 1, check: async () => {
    if (thieuCB(q.chu_de, q.bai)) { QT.msg(loi, MSG_CB); const o = box.querySelectorAll("input[required]")[sach(q.chu_de) ? 1 : 0]; if (o) o.focus(); return false; }
    const e = QT.kiemCau(q, q.loai); if (e.length) { QT.msg(loi, "Cần sửa: " + e.join("; ")); return false; }
    try { await QT.taiHinhLen([q], "ngan-hang", loi); } catch (er) { QT.msg(loi, QT.viErr(er)); return false; }
    const cop = q.loai === "tn" || q.loai === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
    const row = { ...hang({ mon: q.mon, khoi: q.khoi, chu_de: sach(q.chu_de), bai: sach(q.bai) }), loai: q.loai, muc_do: q.muc_do, noi_dung: q.noi_dung, pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null,
      dap_an: q.loai === "tl" && QT.HT.rong(q.dap_an) ? null : q.dap_an ?? null, hinh: u.length ? u : null, ...lgCua(q) };
    const r = c ? await QT.sb.from("ngan_hang").update(row).eq("id", c.id).select("id").maybeSingle() : await QT.sb.from("ngan_hang").insert(row).select("id").maybeSingle();
    if (r.error) { QT.msg(loi, QT.viErr(r.error)); return false; } suaBank.id = (r.data && r.data.id) || (c && c.id) || null; suaBank.row = row; return true; } }], true);
  QT.dongEditors(); if (!ok) return;
  const con = QT.urlsCua([q]); QT.donHinh([...goc].filter((x) => !con.has(x)));
  const row = suaBank.row; NH.khoi = row.khoi || "chung"; localStorage.setItem("hctp_nh_khoi", NH.khoi); NH.cd = row.chu_de || ""; NH.bai = NH.coBai ? row.bai || "" : null; NH.mo.add(NH.cd); NH.vuaLuu = suaBank.id;
  QT.toast("Đã lưu câu vào " + tenKhoi(NH.khoi) + (row.bai ? " · " + row.bai : row.chu_de ? " · " + row.chu_de : ""));
  await openBank();
}

/* ---------- nhập file Word / Excel vào ngân hàng theo khối, chủ đề, bài ---------- */
async function docWordFile(f, md) {
  if (!/\.docx$/i.test(f.name)) throw new Error("Trang chỉ đọc được file .docx. Thầy cô mở file bằng Word rồi lưu thành .docx.");
  let buf = await f.arrayBuffer();
  try { const m = await QT.taiSoanThao(); const r = await m.docxDoiCongThuc(buf); buf = r.buf; } catch {}
  try { await QT.loadScript(QT.JSZIP_URL); const r2 = await QT.D.docxDanhDau(buf, window.JSZip); buf = r2.buf; } catch {}
  await QT.loadScript(QT.MAMMOTH_URL); const r = await window.mammoth.convertToHtml({ arrayBuffer: buf }, { styleMap: ["u => u", "highlight => mark"] });
  const imgs = []; return QT.D.parseText(QT.D.htmlToText(r.value, imgs), { mucDoMacDinh: md, imgs }); }
/* Excel: cột "Bài" (hoặc "Tiêu đề bài") riêng với cột "Chủ đề"; bộ đọc chung gộp hai cột nên tách ra ở đây */
function tachCotBai(rows) {
  const bd = QT.D.boDau; let hi = -1, cb = -1, nd = -1, ca = -1, cbb = -1;
  for (let i = 0; i < Math.min(rows.length, 15); i++) { const h = (rows[i] || []).map((x) => bd(String(x || "").trim()));
    if (h.findIndex((x) => /^(cau hoi|noi dung|de bai|question)/.test(x)) >= 0) { hi = i;
      h.forEach((x, j) => { if (/^(bai|tieu de bai|ten bai)\b/.test(x) && !/^bai lam/.test(x)) cb = j; if (/^(cau hoi|noi dung|de bai|question)/.test(x)) nd = j;
        if (/^(phuong an |pa |dap an |lua chon |y )?a$/.test(x)) ca = j; if (/^(phuong an |pa |dap an |lua chon |y )?b$/.test(x)) cbb = j; }); break; } }
  if (hi < 0 || cb < 0) return { rows, bai: null };
  const coCd = (rows[hi] || []).some((x, j) => j !== cb && /^(chu de|topic)/.test(bd(String(x || "").trim())));
  const r2 = rows.map((r) => (r || []).slice()); r2[hi][cb] = coCd ? "x-bai" : "Chủ đề";
  const bai = []; for (let r = hi + 1; r < r2.length; r++) { const g = (j) => (j < 0 ? "" : String((r2[r] || [])[j] ?? "").trim()); if (!g(nd) && !g(ca) && !g(cbb)) continue; bai.push(coCd ? g(cb) : ""); }
  return { rows: r2, bai: coCd ? bai : null, baiLaCd: !coCd }; }
async function docExcelFile(f, md) {
  await QT.loadScript(QT.XLSX_URL); const X = window.XLSX;
  const wb = /\.csv$/i.test(f.name) ? X.read(await f.text(), { type: "string" }) : X.read(await f.arrayBuffer(), { type: "array" });
  const t = tachCotBai(X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" }));
  const r = QT.D.parseRows(t.rows, { mucDoMacDinh: md });
  if (t.bai && t.bai.length === r.cau.length) r.cau.forEach((q, i) => { q.bai = sach(t.bai[i]) || null; });
  else if (t.baiLaCd) r.cau.forEach((q) => { q.bai = q.chu_de || null; q.chu_de = null; });
  return r; }
const MAU_NH = [["STT", "Loại", "Mức độ", "Chủ đề", "Bài", "Câu hỏi", "A", "B", "C", "D", "Đáp án", "Hình (link, nếu có)"],
  [1, "TN", "NB", "Chủ đề A. Máy tính và xã hội tri thức", "Bài 1. Thông tin và xử lí thông tin", "Đơn vị nhỏ nhất để biểu diễn thông tin trong máy tính là gì?", "Bit", "Byte", "KB", "MB", "A", ""],
  [2, "ĐS", "TH", "Chủ đề F. Giải quyết vấn đề với sự trợ giúp của máy tính", "Bài 17. Biến và lệnh gán", "Cho lệnh: x = 5; x = x + 2", "Sau lệnh, x bằng 7.", "x là một hằng số.", "Lệnh x = x + 2 là lệnh gán.", "x có kiểu số thực.", "ĐSĐS", ""],
  [3, "TLN", "VD", "Chủ đề A. Máy tính và xã hội tri thức", "Bài 2. Vai trò của thiết bị thông minh", "Số nhị phân 1011 bằng bao nhiêu ở hệ thập phân?", "", "", "", "", "11", ""]];
async function taiMauExcel() { try { await QT.loadScript(QT.XLSX_URL); const X = window.XLSX, wb = X.utils.book_new(); const ws = X.utils.aoa_to_sheet(MAU_NH);
  ws["!cols"] = [{ wch: 5 }, { wch: 6 }, { wch: 8 }, { wch: 28 }, { wch: 30 }, { wch: 50 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 10 }, { wch: 24 }];
  X.utils.book_append_sheet(wb, ws, "Ngan hang"); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Hướng dẫn"], ["Mỗi dòng một câu, giữ nguyên dòng tiêu đề."], ["Loại: TN (nhiều lựa chọn), ĐS (đúng sai), TLN (trả lời ngắn), TL (tự luận). Mức độ: NB, TH, VD, VDC."], ["Chủ đề, Bài: để trống thì lấy chủ đề và bài thầy cô chọn trong hộp nhập."], ["TN: đáp án A, B, C hoặc D. ĐS: 4 ý ở cột A–D, đáp án 4 chữ Đ/S, ví dụ ĐSĐĐ. TLN: nhiều đáp án cách nhau dấu chấm phẩy."]]), "Huong dan");
  X.writeFile(wb, "mau-ngan-hang-theo-bai.xlsx"); } catch (e) { QT.toast(QT.viErr(e)); } }
async function nhapNganHang() {
  let data = null, dang = false;
  const loi = QT.el("p", "msg"), kq = QT.el("div");
  const mo = selMon(V.mon.value || QT.monDau()), k = boKCB({ khoi: NH.khoi !== "tat" ? NH.khoi : "10", chu_de: NH.cd || "", bai: NH.bai || "", mon: () => mo.value, batBuoc: true });
  mo.addEventListener("change", k.goi);
  const md = QT.el("select", "inp"); Object.entries(QT.MUC).forEach(([kk, v]) => md.appendChild(new Option(v, kk))); md.value = "biet";
  const giuL = QT.el("label", "hint"); giuL.style.cssText = "display:flex;gap:6px;align-items:center;margin:10px 0 0"; const giu = QT.el("input"); giu.type = "checkbox"; giu.checked = true;
  giuL.append(giu, document.createTextNode("Câu nào trong file đã ghi chủ đề hoặc bài riêng (cột Chủ đề, cột Bài trong Excel) thì giữ của câu đó"));
  const than = luoi(k.o, oFm("Môn", mo), oFm("Mức độ cho câu không ghi mức độ", md)); than.appendChild(giuL);
  const nguon = QT.el("div", "fm-than");
  nguon.appendChild(QT.el("p", "fm-nguon", "Chọn lớp, chủ đề, bài ở trên rồi tải file Word (.docx) hoặc Excel (.xlsx, .xls, .csv), hoặc dán chữ. Trang đọc theo cùng mẫu với phần Tạo đề, kể cả mẫu Azota (đáp án gạch chân, in đậm, tô đỏ hoặc tô nền vàng)."));
  const up = QT.nutTaiLen({ accept: ".docx,.xlsx,.xls,.csv", ten: "file Word hoặc Excel câu hỏi", onFiles: async ([f]) => { QT.msg(loi, "Đang đọc " + f.name + "...", true);
      try { xem(await (/\.(xlsx|xls|csv)$/i.test(f.name) ? docExcelFile : docWordFile)(f, md.value), f.name); } catch (e) { data = null; kq.innerHTML = ""; QT.msg(loi, QT.viErr(e)); } } });
  up.appendChild(QT.el("p", "upl-hint", "File Word .docx hoặc Excel .xlsx, .xls, .csv. Có thể kéo thả file vào đây."));
  const pa = QT.el("div"); pa.hidden = true;
  const dan = QT.el("div", "paste"); dan.contentEditable = "true"; dan.setAttribute("role", "textbox"); dan.setAttribute("aria-multiline", "true"); dan.setAttribute("aria-label", "Ô dán câu hỏi"); dan.dataset.ph = "Dán (Ctrl+V) các câu hỏi vào đây, mỗi câu bắt đầu bằng “Câu 1:”...";
  const bDoc = QT.btn("Đọc chữ đã dán", "btn sm", () => { if (!dan.textContent.trim()) return QT.msg(loi, "Ô dán đang trống."); const imgs = []; xem(QT.D.parseText(QT.D.htmlToText(dan.innerHTML, imgs), { mucDoMacDinh: md.value, imgs }), "chữ đã dán"); });
  bDoc.style.marginTop = "6px"; pa.append(dan, bDoc);
  const src = QT.el("div", "fm-chan"); src.append(QT.btn("Dán chữ", "btn alt sm", () => { pa.hidden = !pa.hidden; if (!pa.hidden) dan.focus(); }), QT.btn("Tải file Excel mẫu (có cột Bài)", "btn alt sm", taiMauExcel));
  nguon.append(up, src, pa);
  const kqT = QT.el("div", "fm-kq"); kqT.append(kq, loi);
  const box = khungFm("Nhập câu hỏi vào ngân hàng", "⬆", than, nguon, kqT);
  function phanLoai(daCo) { const ph = QT.phanNhap(data), seen = new Set(daCo), moi = [], trung = [], thieu = [];
    data.cau.forEach((q) => { const lo = QT.loaiOf(q, ph), it = { q, lo, e: QT.kiemCau(q, lo) };
      if (it.e.length) thieu.push(it); else if (seen.has(khoaCau(lo, q.noi_dung))) trung.push(it); else { seen.add(khoaCau(lo, q.noi_dung)); moi.push(it); } });
    return { moi, trung, thieu }; }
  function xem(r, ten) { data = r; kq.innerHTML = ""; QT.msg(loi, "");
    if (!r.cau.length) { data = null; return QT.msg(loi, "Không tìm thấy câu nào trong " + ten + ". Mỗi câu cần bắt đầu bằng “Câu 1:” (hoặc dùng file Excel mẫu)."); }
    const { moi, trung, thieu } = phanLoai(NH.bank.map((c) => khoaCau(c.loai, c.noi_dung)));
    const dem = Object.entries(QT.LOAI_NGAN).map(([kk, t]) => [t, moi.filter((x) => x.lo === kk).length]).filter(([, n]) => n).map(([t, n]) => n + " " + t).join(", ");
    const nh = moi.reduce((a, x) => a + (x.q.hinh?.length || 0), 0), coBaiRieng = moi.filter((x) => x.q.bai).length;
    kq.appendChild(QT.el("p", "", "Đọc được " + r.cau.length + " câu từ " + ten + ". Sẽ thêm " + moi.length + " câu mới" + (dem ? " (" + dem + ")" : "") + (nh ? ", " + nh + " hình" : "") + (coBaiRieng ? ", " + coBaiRieng + " câu có ghi bài trong file" : "") + "."));
    if (trung.length) kq.appendChild(QT.el("p", "hint", "Bỏ qua " + trung.length + " câu đã có trong ngân hàng hoặc lặp lại trong file."));
    if (thieu.length) { kq.appendChild(QT.el("p", "hint", "Bỏ qua " + thieu.length + " câu còn thiếu, thầy cô sửa trong file rồi nhập lại:")); const ul = QT.el("ul", "hint");
      thieu.slice(0, 12).forEach((x) => ul.appendChild(QT.el("li", "", "Phần " + QT.LA[(x.q.phan || 1) - 1] + " câu " + x.q.so + ": " + x.e.join("; ")))); if (thieu.length > 12) ul.appendChild(QT.el("li", "", "... và " + (thieu.length - 12) + " câu khác")); kq.appendChild(ul); } }
  const ok = await QT.dialog("Nhập câu hỏi vào ngân hàng", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Thêm vào ngân hàng", v: 1, check: async () => {
    if (dang) return false; if (!data) { QT.msg(loi, "Thầy cô chọn file hoặc dán chữ trước để trang đọc câu hỏi."); return false; }
    const p = k.lay();
    { const cuoi = (q) => ({ cd: giu.checked && sach(q.chu_de) ? sach(q.chu_de) : p.chu_de || sach(q.chu_de), bai: giu.checked && sach(q.bai) ? sach(q.bai) : p.bai || sach(q.bai) });
      const thieu = data.cau.filter((q) => { const x = cuoi(q); return thieuCB(x.cd, x.bai); }).length;
      if (thieu) { QT.msg(loi, (thieu === data.cau.length ? "Các câu" : thieu + " câu") + " chưa có chủ đề hoặc tên bài nên chưa đưa vào ngân hàng được. Thầy cô chọn Chủ đề và Tiêu đề bài ở trên (dùng cho các câu này), hoặc ghi cột Chủ đề, Bài trong file Excel."); (p.chu_de ? k.bai : k.cd).focus(); return false; } }
    dang = true;
    try { QT.msg(loi, "Đang kiểm tra câu trùng...", true);
      const ex = await QT.sb.from("ngan_hang").select("noi_dung, loai").limit(20000); if (ex.error) throw ex.error;
      const { moi } = phanLoai((ex.data || []).map((c) => khoaCau(c.loai, c.noi_dung)));
      if (!moi.length) { QT.msg(loi, "Không có câu mới nào để thêm: các câu đều đã có trong ngân hàng hoặc còn thiếu."); return false; }
      const bad = [], ds = [];
      for (const x of moi) { const q = { ...x.q }; if ((x.q.hinh || []).length) QT.msg(loi, "Đang nén hình câu " + x.q.so + "...", true); q.hinh = await QT.hinhTuNguon(x.q.hinh, bad, "Phần " + QT.LA[(x.q.phan || 1) - 1] + " câu " + x.q.so); ds.push({ q, lo: x.lo }); }
      await QT.taiHinhLen(ds.map((x) => x.q), "ngan-hang", loi);
      const rows = ds.map(({ q, lo }) => { const cop = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
        const cd = giu.checked && sach(q.chu_de) ? sach(q.chu_de) : p.chu_de || sach(q.chu_de) || null, bai = giu.checked && sach(q.bai) ? sach(q.bai) : p.bai || sach(q.bai) || null;
        return { ...hang({ mon: mo.value, khoi: p.khoi, chu_de: cd, bai }), loai: lo, muc_do: q.muc_do || md.value, noi_dung: q.noi_dung,
          pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null, dap_an: lo === "tl" && QT.HT.rong(q.dap_an) ? null : q.dap_an ?? null, hinh: u.length ? u : null, ...lgCua(q) }; });
      let n = 0;
      for (let i = 0; i < rows.length; i += 200) { QT.msg(loi, "Đang lưu " + Math.min(i + 200, rows.length) + "/" + rows.length + " câu...", true);
        const r = await QT.sb.from("ngan_hang").insert(rows.slice(i, i + 200)); if (r.error) { QT.msg(loi, (n ? "Đã lưu " + n + " câu, phần còn lại bị lỗi: " : "") + QT.viErr(r.error)); return false; } n += Math.min(200, rows.length - i); }
      nhapNganHang.kq = { n, p, bad }; return true;
    } catch (e) { QT.msg(loi, QT.viErr(e)); return false; } finally { dang = false; } } }], true);
  if (!ok) return;
  const { n, p, bad } = nhapNganHang.kq; nhapNganHang.kq = null;
  NH.khoi = p.khoi; localStorage.setItem("hctp_nh_khoi", p.khoi); NH.cd = p.chu_de || null; NH.bai = NH.cd != null && p.bai ? p.bai : null; if (NH.cd) NH.mo.add(NH.cd);
  await openBank(); if (QT.taiChuDe) QT.taiChuDe().catch(() => {});
  const vao = tenKhoi(p.khoi) + (p.bai ? " · " + p.bai : p.chu_de ? " · " + p.chu_de : "");
  if (bad.length) QT.dialog("Đã thêm " + n + " câu, có hình chưa đưa vào được", bad.join("\n"), [{ t: "Đã hiểu", v: 1 }]);
  else QT.toast("Đã thêm " + n + " câu vào ngân hàng (" + vao + ")");
}

/* ---------- dịch vụ cho phần soạn đề: đưa câu của đề vào ngân hàng ---------- */
// ds: các câu dạng trình soạn đề ({ noi_dung, A..D, dap_an, muc_do, chu_de, hinh:[{url}], phan }); o: { mon, khoi, chu_de, bai, hoi (mặc định true), loaiOf }
async function nhDuaCauVao(ds, o) { o = o || {};
  const loaiOf = o.loaiOf || ((q) => QT.loaiOf(q)); const hopLe = ds.filter((q) => QT.kiemCau(q, loaiOf(q)).length === 0 && !(q.hinh || []).some((h) => h.blob && !h.url));
  if (!hopLe.length) { QT.toast("Không có câu đầy đủ nào để đưa vào ngân hàng"); return 0; }
  const { data, error } = await QT.sb.from("ngan_hang").select("noi_dung, loai").limit(20000); if (error) { QT.toast(QT.viErr(error)); return 0; }
  const co = new Set((data || []).map((c) => khoaCau(c.loai, c.noi_dung)));
  let con = []; hopLe.forEach((q) => { const kk = khoaCau(loaiOf(q), q.noi_dung); if (co.has(kk)) return; co.add(kk); con.push(q); });
  const daCo = hopLe.length - con.length;
  if (!con.length) { QT.toast("Các câu đầy đủ của đề đã có trong ngân hàng"); return 0; }
  const ghi = async (ch, p) => { const rows = ch.map((q) => { const lo = loaiOf(q), cop = lo === "tn" || lo === "ds", u = (q.hinh || []).map((h) => h.url).filter(Boolean);
      return { ...hang({ mon: o.mon, khoi: p.khoi, chu_de: p.chu_de, bai: p.bai || null }), loai: lo, muc_do: q.muc_do || "biet", noi_dung: q.noi_dung,
        pa_a: cop ? q.A : null, pa_b: cop ? q.B : null, pa_c: cop ? q.C : null, pa_d: cop ? q.D : null, dap_an: lo === "tl" && QT.HT.rong(q.dap_an) ? null : q.dap_an ?? null, hinh: u.length ? u : null, ...lgCua(q) }; });
    for (let i = 0; i < rows.length; i += 200) { const r = await QT.sb.from("ngan_hang").insert(rows.slice(i, i + 200)); if (r.error) { QT.toast(QT.viErr(r.error)); return i; } }
    return rows.length; };
  if (o.hoi === false) { if (thieuCB(o.chu_de, o.bai)) { QT.toast(MSG_CB); return 0; } const n = await ghi(con, { khoi: o.khoi || "10", chu_de: sach(o.chu_de), bai: sach(o.bai) }); NH.bank = []; return n; }
  if (!NH.bank.length) { try { const a = await QT.sb.from("ngan_hang").select("mon, khoi, chu_de" + (NH.coBai ? ", bai" : "")).limit(5000); if (!a.error) NH.bank = a.data || []; else if (/bai/i.test(a.error.message || "")) NH.coBai = false; } catch {} }
  let tong = 0, truoc = { khoi: o.khoi && o.khoi !== "chung" ? o.khoi : o.khoi || "10", chu_de: o.chu_de || "", bai: "" }; const daVao = [];
  while (con.length) {
    const k = boKCB({ khoi: truoc.khoi, chu_de: truoc.chu_de, bai: "", mon: () => o.mon || "", batBuoc: true });
    const chon = new Set(con), loi = QT.el("p", "msg");
    const het = QT.el("input"); het.type = "checkbox"; het.checked = true; const hl = QT.el("label", "lop-them-het"); hl.append(het, " Chọn tất cả");
    const dem = QT.el("span", "hint"), cong = QT.el("div", "lop-them-cong"); cong.append(hl, dem);
    const list = QT.el("div", "lop-them-ds"); list.setAttribute("role", "group"); list.setAttribute("aria-label", "Các câu chưa có trong ngân hàng");
    const dong = con.map((q) => { const lb = QT.el("label", "lop-them-dong chon"), cb = QT.el("input"); cb.type = "checkbox"; cb.checked = true; const t = QT.HT.vanBan(q.noi_dung || "").replace(/\s+/g, " ").trim();
      lb.append(cb, QT.el("b", "", "Câu " + (ds.indexOf(q) + 1)), QT.el("small", "", (QT.LOAI_NGAN[loaiOf(q)] || "") + " · " + (t.length > 90 ? t.slice(0, 90) + "…" : t)));
      cb.addEventListener("change", () => { cb.checked ? chon.add(q) : chon.delete(q); lb.classList.toggle("chon", cb.checked); dm(); }); list.appendChild(lb); return { q, lb, cb }; });
    const dm = () => { het.checked = chon.size === con.length; het.indeterminate = !!chon.size && !het.checked; dem.textContent = "Đã chọn " + chon.size + "/" + con.length + " câu"; };
    het.addEventListener("change", () => { dong.forEach((x) => { x.cb.checked = het.checked; het.checked ? chon.add(x.q) : chon.delete(x.q); x.lb.classList.toggle("chon", het.checked); }); dm(); }); dm();
    const box = khungFm((daVao.length ? "Còn " + con.length + " câu chưa đưa vào ngân hàng " : "Đưa câu vào ngân hàng ") + (QT.MON[o.mon] || ""), "📚", luoi(k.o));
    const t2 = QT.el("div", "fm-than lop-them-hs"); t2.append(QT.el("p", "fm-nguon", "Tích các câu cùng một bài, chọn Chủ đề và Tiêu đề bài cho các câu đó rồi bấm “Đưa vào”. Câu của bài khác thì đưa ở lượt sau." + (daCo && !daVao.length ? " Bỏ qua " + daCo + " câu đã có trong ngân hàng." : "")), cong, list, loi);
    box.appendChild(t2);
    const ok = await QT.dialog("Đưa câu vào ngân hàng", box, [{ t: daVao.length ? "Xong" : "Thôi", v: 0, cls: "alt" }, { t: "Đưa vào", v: 1, check: () => { const p = k.lay();
      if (thieuCB(p.chu_de, p.bai)) { QT.msg(loi, MSG_CB); (p.chu_de ? k.bai : k.cd).focus(); return false; }
      if (!chon.size) { QT.msg(loi, "Chưa chọn câu nào. Tích ô vuông cạnh câu."); return false; } return true; } }], true);
    if (!ok) break;
    const p = k.lay(), ch = con.filter((q) => chon.has(q)), n = await ghi(ch, p); tong += n; if (n < ch.length) break;
    daVao.push(tenKhoi(p.khoi) + " · " + (p.bai || p.chu_de)); truoc = { khoi: p.khoi, chu_de: p.chu_de, bai: "" };
    con = con.filter((q) => !chon.has(q)); QT.toast("Đã đưa " + n + " câu vào ngân hàng (" + tenKhoi(p.khoi) + " · " + (p.bai || p.chu_de) + ")" + (con.length ? ". Còn " + con.length + " câu." : ""));
  }
  if (tong) NH.bank = []; // lần mở ngân hàng sau tải lại
  return tong;
}

/* ---------- ô "Đưa các câu này vào ngân hàng" khi tải đề lên (khung xem trước #impPrev) ---------- */
let choVao = null; // { texts:Set, khoi, chu_de, bai }
function dungOVao() { return; /* 24/12: bỏ, đưa câu vào ngân hàng làm ở mục câu hỏi trong trang soạn đề */
  const prev = QT.$("#impPrev"); if (!prev || prev.querySelector(".m-nh-vao")) return;
  const chk = QT.el("input"); chk.type = "checkbox"; const lb = QT.el("label", "nh-bat"); lb.append(chk, document.createTextNode("Đưa các câu này vào ngân hàng câu hỏi (sau khi bấm Lưu đề)"));
  const k = boKCB({ khoi: (QT.$("#fKhoi") && QT.$("#fKhoi").value) || "10", mon: () => (QT.$("#fMon") && QT.$("#fMon").value) || "", ghiCd: "(để trống: giữ chủ đề của từng câu)" });
  const chiTiet = luoi(k.o); chiTiet.hidden = true;
  const ghi = QT.el("p", "fm-nguon", "Câu đã có trong ngân hàng được bỏ qua. Câu còn thiếu đáp án không được đưa vào."); ghi.hidden = true;
  chk.addEventListener("change", () => { chiTiet.hidden = ghi.hidden = !chk.checked; if (chk.checked) { const fk = QT.$("#fKhoi"); if (fk && fk.value) k.kh.value = fk.value; k.goi(); } });
  const t1 = QT.el("div", "fm-than"); t1.append(lb, ghi);
  const f = QT.el("div", "fm m-nh-vao"); f.append(t1, chiTiet);
  const nut = QT.$("#btnImpAdd"); const cho = nut && nut.parentNode && prev.contains(nut.parentNode) ? nut.parentNode : null;
  if (cho) prev.insertBefore(f, cho); else prev.appendChild(f);
  const bat = () => { if (!chk.checked || !QT.impData || !Array.isArray(QT.impData.cau)) return;
    if (!NH.bank.length) QT.sb.from("ngan_hang").select("mon, khoi, chu_de" + (NH.coBai ? ", bai" : "")).limit(5000).then((a) => { if (!a.error) NH.bank = a.data || []; }, () => {});
    const p = k.lay(); choVao = { texts: new Set(QT.impData.cau.map((q) => QT.HT.vanBan(q.noi_dung || "").trim())), ...p };
    QT.toast("Các câu vừa tải sẽ vào ngân hàng (" + tenKhoi(p.khoi) + (p.bai ? " · " + p.bai : "") + ") khi thầy cô bấm Lưu đề"); };
  ["#btnImpAdd", "#btnImpReplace"].forEach((s) => { const b = QT.$(s); if (b) b.addEventListener("click", bat, true); });
}
window.addEventListener("hashchange", () => { choVao = null; });
window.addEventListener("hctp:da-luu-de", async (e) => {
  if (!choVao) return; const c = choVao; choVao = null; const d = (e && e.detail) || {};
  const ds = (QT.qs || []).filter((q) => c.texts.has(QT.HT.vanBan(q.noi_dung || "").trim())); if (!ds.length) return;
  try { await nhDuaCauVao(ds, { mon: d.mon || (QT.$("#fMon") && QT.$("#fMon").value), khoi: c.khoi, chu_de: c.chu_de, bai: c.bai, hoi: false }); } catch (er) { QT.toast(QT.viErr(er)); }
});

/* ---------- gắn vào trang quản trị ---------- */
/* ---------- đợt G 22/12 (Phong: “ngân hàng đề cũng có thể cho chọn nhiều bộ đề thêm vào”) ----------
   Nút “📑 Lấy câu từ nhiều đề”: tích nhiều đề đã có, đưa hết câu của các đề đó vào ngân hàng một lần.
   Dùng lại hộp nhDuaCauVao (chọn khối, chủ đề, bài; bỏ câu đã có). Đề khác môn thì đưa lần lượt theo từng môn. */
async function layTuNhieuDe() {
  let r = await QT.sb.from("de_thi").select("id, tieu_de, mon, khoi, cau_truc, created_at, cau_hoi(count)").order("created_at", { ascending: false });
  if (r.error) r = await QT.sb.from("de_thi").select("id, tieu_de, mon, khoi, cau_truc, created_at").order("created_at", { ascending: false });
  if (r.error) return QT.toast(QT.viErr(r.error));
  const soCau = (d) => (Array.isArray(d.cau_hoi) && d.cau_hoi[0] ? Number(d.cau_hoi[0].count) || 0 : null);
  const des = (r.data || []).filter((d) => soCau(d) !== 0);
  if (!des.length) return QT.dialog("Chưa có đề nào", "Thầy cô chưa có đề nào có câu hỏi để đưa vào ngân hàng.", [{ t: "Đã hiểu", v: 0 }]);
  const chon = new Set(), box = QT.el("div", "lop-them-hs nh-nhieu-de");
  const tim = QT.el("input", "inp"); tim.type = "search"; tim.placeholder = "Tìm tên đề"; tim.setAttribute("aria-label", "Tìm đề");
  const cong = QT.el("div", "lop-them-cong"), hl = QT.el("label", "lop-them-het"), het = QT.el("input"); het.type = "checkbox"; hl.append(het, " Chọn tất cả đề đang hiện");
  const dem = QT.el("span", "hint"); cong.append(hl, dem);
  const list = QT.el("div", "lop-them-ds"); list.setAttribute("role", "group"); list.setAttribute("aria-label", "Các đề đã có");
  const dong = des.map((d) => { const lb = QT.el("label", "lop-them-dong"), cb = QT.el("input"); cb.type = "checkbox"; const n = soCau(d);
    lb.append(cb, QT.el("b", "", d.tieu_de || "(đề chưa có tên)"), QT.el("small", "", [QT.MON[d.mon] || d.mon || "", d.khoi ? "Lớp " + d.khoi : "", n != null ? n + " câu" : ""].filter(Boolean).join(" · ")));
    list.appendChild(lb); cb.addEventListener("change", () => { cb.checked ? chon.add(d.id) : chon.delete(d.id); lb.classList.toggle("chon", cb.checked); ve(); });
    return { d, lb, cb, k: QT.D.boDau(d.tieu_de || "") }; });
  const khop = QT.el("p", "hint", "Không có đề nào khớp."); khop.hidden = true;
  box.append(QT.el("p", "", "Tích các đề cần lấy câu, chọn được nhiều đề. Bước sau thầy cô chọn khối, chủ đề, bài; câu đã có trong ngân hàng tự bỏ qua."), tim, cong, list, khop);
  const hien = () => dong.filter((x) => !x.lb.hidden); let bt = null;
  const ve = () => { const v = hien(); het.checked = v.length > 0 && v.every((x) => chon.has(x.d.id)); het.indeterminate = !het.checked && v.some((x) => chon.has(x.d.id)); het.disabled = !v.length;
    const nc = dong.filter((x) => chon.has(x.d.id)).reduce((s, x) => s + (soCau(x.d) || 0), 0);
    dem.textContent = chon.size ? "Đã chọn " + chon.size + " đề" + (nc ? ", khoảng " + nc + " câu" : "") : "Chưa chọn đề nào";
    if (bt) bt.textContent = chon.size ? "Lấy câu từ " + chon.size + " đề" : "Lấy câu"; };
  tim.addEventListener("input", () => { const q = QT.D.boDau(tim.value.trim()); dong.forEach((x) => (x.lb.hidden = !!q && !x.k.includes(q))); khop.hidden = !q || hien().length > 0; ve(); });
  het.addEventListener("change", () => { hien().forEach((x) => { x.cb.checked = het.checked; het.checked ? chon.add(x.d.id) : chon.delete(x.d.id); x.lb.classList.toggle("chon", het.checked); }); ve(); });
  const p = QT.dialog("Lấy câu từ nhiều đề vào ngân hàng", box, [{ t: "Thôi", v: 0, cls: "alt" }, { t: "Lấy câu", v: 1, check: () => { if (!chon.size) { QT.toast("Chưa chọn đề nào. Tích ô vuông cạnh tên đề."); return false; } return true; } }], true);
  bt = QT.$("#dlgBtns")?.lastChild || null; ve(); setTimeout(() => tim.focus(), 60);
  if (!(await p)) return;
  // đọc câu của các đề đã chọn
  const ds = des.filter((d) => chon.has(d.id)), ids = ds.map((d) => d.id), cau = [];
  for (let i = 0; i < ids.length; i += 40) {
    const q = await QT.sb.from("cau_hoi").select("*").in("de_id", ids.slice(i, i + 40)).order("phan").order("thu_tu").order("id");
    if (q.error) return QT.toast(QT.viErr(q.error)); cau.push(...(q.data || [])); }
  const theoDe = new Map(ds.map((d) => [d.id, QT.ctOf(d)]));
  const nhom = new Map(); // môn -> { qs, khoi:Set }
  ds.forEach((d) => { const m = d.mon || ""; if (!nhom.has(m)) nhom.set(m, { qs: [], khoi: new Set() }); if (d.khoi) nhom.get(m).khoi.add(String(d.khoi)); });
  cau.forEach((c) => { const d = ds.find((x) => x.id === c.de_id); if (!d) return; const q = QT.tuDong(c), ct = theoDe.get(d.id);
    q.phan = Math.min(Math.max(q.phan || 1, 1), ct.length); q._lo = QT.loaiOf(q, ct); nhom.get(d.mon || "").qs.push(q); });
  if (!cau.length) return QT.toast("Các đề đã chọn chưa có câu hỏi nào.");
  let tong = 0;
  for (const [mon, g] of nhom) { if (!g.qs.length) continue;
    tong += (await nhDuaCauVao(g.qs, { mon, khoi: g.khoi.size === 1 ? [...g.khoi][0] : "10", loaiOf: (q) => q._lo })) || 0; }
  if (nhom.size > 1) QT.toast("Xong. Đã đưa tổng cộng " + tong + " câu mới từ " + ds.length + " đề vào ngân hàng.");
  if (!QT.$("#vBank")?.hidden) await openBank();
}

const xuat = { openBank, mBocChoDeMoi, nhDuaCauVao, nhBank: () => NH.bank, nhCoBai: () => NH.coBai };
Object.entries(xuat).forEach(([k, v]) => Object.defineProperty(QT, k, { value: v, configurable: true, enumerable: true, writable: true }));
QT.nhChonBai = (kho, cd) => [...new Set(kho.filter((c) => !cd || (c.chu_de || "") === cd).map((c) => c.bai || ""))].filter(Boolean).sort(ss);
/* Ô chọn "Chủ đề / Bài" gộp cho phần Lấy từ ngân hàng của trang soạn đề: mỗi chủ đề là một nhóm, trong nhóm có "Cả chủ đề" và từng bài.
   s.cd() / s.bai() trả chủ đề / bài đang chọn ("" = mọi). */
QT.nhSelCdBai = (kho, cd, bai) => { if (cd === "\u0002") cd = "__"; const s = QT.el("select", "inp"); s.appendChild(new Option("Mọi chủ đề, mọi bài", "")); const SEP = "\u0001";
  const nhom = new Map(); kho.forEach((c) => { const k = c.chu_de || ""; if (!nhom.has(k)) nhom.set(k, new Map()); const b = c.bai || ""; nhom.get(k).set(b, (nhom.get(k).get(b) || 0) + 1); });
  [...nhom.keys()].sort((a, b) => (!a) - (!b) || ss(a, b)).forEach((k) => { const bs = nhom.get(k), tong = [...bs.values()].reduce((a, b) => a + b, 0), ten = k || "Chưa có chủ đề";
    const baiCo = [...bs.keys()].filter(Boolean).sort(ss);
    if (!baiCo.length) { s.appendChild(new Option(ten + " (" + tong + ")", k || "__")); return; }
    const g = QT.el("optgroup"); g.label = ten; g.appendChild(new Option("Cả chủ đề (" + tong + " câu)", k || "__"));
    baiCo.forEach((b) => g.appendChild(new Option(b + " (" + bs.get(b) + ")", (k || "__") + SEP + b))); if (bs.has("")) g.appendChild(new Option("Chưa gắn bài (" + bs.get("") + ")", (k || "__") + SEP)); s.appendChild(g); });
  const v = cd || bai ? (cd || "__") + (bai === "\u0002" ? SEP : bai ? SEP + bai : "") : ""; s.value = [...s.options].some((o) => o.value === v) ? v : [...s.options].some((o) => o.value === (cd || "__")) && cd ? cd : "";
  s.cd = () => { const v = s.value.split(SEP)[0]; return v === "__" ? "\u0002" : v; }; // \u0002 = câu chưa có chủ đề
  s.bai = () => { const p = s.value.split(SEP); return p.length < 2 ? "" : p[1] === "" ? "\u0002" : p[1]; };
  s.hop = (c) => { const a = s.cd(), b = s.bai(); return (!a || (a === "\u0002" ? !c.chu_de : (c.chu_de || "") === a)) && (!b || (b === "\u0002" ? !c.bai : (c.bai || "") === b)); };
  s.ten = () => { const o = s.options[s.selectedIndex]; return s.value ? (o.parentNode.label ? o.parentNode.label + " · " : "") + o.text.replace(/ \(\d+( câu)?\)$/, "") : ""; };
  return s; };
dungKhung(); dungOVao();

/* Trợ lý trang quản trị: mục hỏi đáp của phần này. Sửa chức năng ngân hàng thì sửa luôn ở đây. */
try { if (window.TROLY && typeof window.TROLY.them === "function") window.TROLY.them([
    { t: "Tìm câu hỏi trong ngân hàng", go: "bank",
      k: "tim cau hoi tim kiem ngan hang tim noi dung tim phuong an tim dap an tim theo bai tim theo chu de tim khong dau o tim cau",
      b: "Ở “Ngân hàng câu hỏi”, gõ vào ô “Tìm nội dung, phương án, đáp án, bài...”. Trang tìm trong nội dung câu, 4 phương án, đáp án, lời giải, tên chủ đề và tên bài. Gõ không dấu vẫn ra; gõ nhiều từ thì câu phải có đủ các từ (ví dụ “mang lan”). Kết quả còn lọc theo khối, chủ đề, bài, môn, loại câu, mức độ đang chọn; ô “Đang lọc” cho biết số câu khớp." },
    { t: "Lấy câu từ nhiều đề vào ngân hàng một lần", go: "bank",
      k: "lay cau tu nhieu de chon nhieu de nhieu bo de dua de vao ngan hang them nhieu de vao ngan hang gom cau hoi tu de cu de da co ngan hang de",
      b: "Mở “Ngân hàng câu hỏi” → bấm “📑 Lấy câu từ nhiều đề”:\n1. Tích các đề cần lấy câu (gõ tên để tìm; “Chọn tất cả đề đang hiện” để chọn hết).\n2. Bấm “Lấy câu từ … đề”.\n3. Tích các câu cùng một bài, chọn khối, Chủ đề và Tiêu đề bài (bắt buộc), bấm “Đưa vào”. Câu của bài khác thì đưa ở lượt sau, bấm “Xong” khi đủ.\nCâu đã có trong ngân hàng (cùng loại, cùng nội dung) tự bỏ qua; câu còn thiếu đáp án cũng bỏ qua. Đề khác môn thì trang hỏi lần lượt từng môn. Xong trang báo số câu đã thêm." },
    { t: "Ngân hàng câu hỏi chia theo khối và bài", go: "bank",
      k: "ngan hang cau hoi theo khoi lop 10 lop 11 lop 12 chung tach khoi tieu de bai ten bai chu de bai cay thu muc loc theo bai cau nay cua bai nao xem cau theo lop",
      b: "Mở “Ngân hàng câu hỏi”:\n• Hàng nút trên cùng: Lớp 10, Lớp 11, Lớp 12, Chung, Tất cả. Bấm một khối để chỉ xem câu của khối đó (số bên cạnh là số câu).\n• Cột trái: chủ đề, bấm chủ đề để mở ra các bài bên trong (▸/▾). Bấm một bài để xem câu của bài đó. Câu chưa gắn bài nằm ở “Chưa gắn bài”.\n• Cột “Chủ đề · Bài” trong bảng cho biết câu thuộc bài nào.\n• Chọn một bài rồi bấm “✎ Đổi tên bài”, “📝 Tạo đề từ bài này” hoặc “🎮 Cho trò chơi dùng bài này”." },
    { t: "Gắn bài cho nhiều câu một lần (quên gắn bài khi nhập)", go: "bank",
      k: "gan bai hang loat quen gan bai chua gan bai gan bai cho tat ca gan nhieu cau mot lan khong le tim tung cau gan bai tu dong goi y bai muc luc lan nhap de goc nguon cau",
      b: "Mở “Ngân hàng câu hỏi”, có 3 cách, không phải gắn từng câu:\n1. 🏷 Gắn bài tự động (nút trên cùng hoặc trên dải “… câu chưa gắn bài”): bước 1 xem mục lục bài (Chủ đề | Tên bài | từ khóa; có sẵn mục lục gợi ý Tin học 10, 12; sửa hoặc dán mục lục khác được, máy nhớ cho lần sau). Bước 2 máy gợi ý bài cho từng câu; các câu nhập cùng một lần (cùng một tệp) được xếp chung một bài. Thầy cô đổi bài ở ô chọn nếu sai rồi bấm “Đồng ý, gắn” (hoặc “Chỉ gắn câu chắc”).\n2. Theo nguồn: ô “Mọi nguồn” cạnh ô lọc mức độ, chọn “Lần nhập …” (mỗi lần tải một tệp) hoặc “Từ đề …”, rồi bấm “🏷 Gắn chủ đề · bài cho N câu”.\n3. Ở cột trái, bấm “Chưa gắn bài” rồi “🏷 Gắn bài cho tất cả”, hoặc bấm ⋯ (hay chuột phải) cạnh chủ đề, bài để gắn, đổi tên, chọn hết.\nGắn xong hộp tự đóng và báo số câu đã gắn." },
    { t: "Sửa mục lục bài (dùng cho gắn bài tự động)", go: "bank",
      k: "sua muc luc bai muc luc sach muc luc gan bai tu dong ten bai sach giao khoa sgk them bai sua tu khoa muc luc tin hoc lop 10 lop 12",
      b: "Mở “Ngân hàng câu hỏi” → bấm “📖 Mục lục bài”: chọn môn, sửa từng dòng “Chủ đề | Tên bài | từ khóa”, bấm “Lưu mục lục”. Có sẵn mục lục Tin học 10, Tin học 12 (Kết nối tri thức); bấm “↺ Dùng mục lục gợi ý” để lấy lại bản gợi ý. Quản trị lưu thì mọi thầy cô dùng chung; giáo viên lưu thì lưu trên máy mình. Mục lục chỉ dùng để máy gợi ý bài; muốn đổi tên bài của các câu đã gắn thì bấm ⋯ cạnh bài > “✎ Đổi tên bài”." },
    { t: "Đổi tên chủ đề hoặc bài trong ngân hàng", go: "bank",
      k: "doi ten chu de doi ten bai sua ten bai sua ten chu de gop bai gop chu de quen ten bai go sai ten bai",
      b: "Ở cột trái của “Ngân hàng câu hỏi”, bấm ⋯ cạnh chủ đề hoặc bài (hoặc chuột phải vào nó) > “✎ Đổi tên chủ đề” / “✎ Đổi tên bài”, gõ tên mới, bấm “Đổi tên”. Mọi câu của chủ đề, bài đó (trong khối đang xem) đổi theo. Gõ trùng tên một bài khác thì hai bài gộp làm một." },
    { t: "Thêm chủ đề hoặc bài mới trong ngân hàng", go: "bank",
      k: "them chu de them bai tao chu de moi tao bai moi chu de moi bai moi them ten bai them muc",
      b: "Mở “Ngân hàng câu hỏi”, bấm Lớp 10, 11 hoặc 12. Thêm chủ đề: bấm “＋ Chủ đề” ở đầu cột trái, gõ tên chủ đề (có thể gõ luôn bài đầu tiên), bấm “Thêm”. Thêm bài: bấm ⋯ cạnh chủ đề > “＋ Thêm bài vào chủ đề này”, hoặc chọn chủ đề rồi bấm nút đó dưới cây. Chủ đề, bài mới hiện ngay dù chưa có câu; muốn đổi tên hay xóa thì bấm ⋯ cạnh nó." },
    { t: "Xóa chủ đề hoặc bài trong ngân hàng", go: "bank",
      k: "xoa chu de xoa bai bo chu de bo bai khong xoa duoc chu de xoa ten bai chu de thua bai thua",
      b: "Ở cột trái của “Ngân hàng câu hỏi”, bấm ⋯ cạnh chủ đề hoặc bài (hoặc chuột phải) > “🗑 Xóa chủ đề” / “🗑 Xóa bài”, hoặc chọn nó rồi bấm nút “🗑 Xóa” dưới cây. Hộp xác nhận cho biết số câu bị ảnh hưởng và chọn: giữ câu (chỉ bỏ tên, câu chuyển về “Chưa có chủ đề”/“Chưa gắn bài”) hoặc xóa luôn các câu. Tên cũng bỏ khỏi mục lục bài của lớp đang xem. Câu đã dùng trong đề vẫn còn trong đề." },
    { t: "Gắn bài cho câu hỏi, chuyển câu sang lớp hoặc bài khác", go: "bank",
      k: "gan bai cho cau hoi doi bai chuyen bai chuyen lop chuyen khoi chuyen chu de sua tieu de bai cau chua gan bai nhieu cau cung luc",
      b: "• Một câu: bấm “Sửa”, chọn Lớp (khối), gõ hoặc chọn Chủ đề và Tiêu đề bài, rồi bấm “Lưu câu”. Lưu xong hộp tự đóng, câu vừa lưu được tô sáng trong bảng.\n• Nhiều câu: tích ô đầu dòng các câu, bấm “🏷 Gắn chủ đề · bài”, chọn lớp, chủ đề, bài rồi bấm “Gắn cho N câu”. Để trống bài là bỏ bài của các câu đó. Muốn chọn cả nhóm: lọc “Mọi nguồn” theo lần nhập hoặc theo đề, hoặc bấm ⋯ cạnh chủ đề > “☑ Chọn hết”.\n• Đổi tên cả một bài: bấm ⋯ cạnh bài ở cột trái (hoặc chuột phải) > “✎ Đổi tên bài”. Gõ trùng tên bài khác thì hai bài gộp làm một." },
    { t: "Nhập câu hỏi vào ngân hàng theo bài (Word, Excel)", go: "bank",
      k: "nhap cau hoi vao ngan hang theo bai nhap file word excel csv vao ngan hang file mau excel cot bai tai len ngan hang dan chu",
      b: "Ở “Ngân hàng câu hỏi” bấm “⬆ Nhập câu hỏi theo bài”:\n1. Chọn Lớp (khối), gõ hoặc chọn Chủ đề và Tiêu đề bài, chọn môn.\n2. Tải file Word (.docx) hoặc Excel/CSV (kéo thả được), hoặc bấm “Dán chữ”.\n3. Xem số câu đọc được rồi bấm “Thêm vào ngân hàng”. Câu đã có trong ngân hàng được bỏ qua.\nChủ đề và Tiêu đề bài là bắt buộc: câu không có chủ đề hoặc tên bài thì không đưa vào ngân hàng được (trừ khi file Excel đã ghi cột Chủ đề, Bài cho câu đó).\nFile Excel có thể có cột “Chủ đề” và cột “Bài” riêng cho từng câu: bấm “Tải file Excel mẫu (có cột Bài)” để lấy mẫu." },
    { t: "Đưa câu hỏi của đề thi vào ngân hàng", go: "new",
      k: "dua cau hoi trong de vao ngan hang khi tai de len upload de vao ngan hang luu cau cua de vao ngan hang dua vao ngan hang chon khoi chon bai bo cau trung de thi vao ngan hang bat buoc chu de bai",
      b: "Mở đề trong trang soạn đề, xuống mục câu hỏi của đề, bấm “Đưa vào ngân hàng” (đề có hình mới tải thì bấm Lưu đề trước):\n1. Tích các câu cùng một bài (máy đã bỏ câu đã có trong ngân hàng và câu còn thiếu đáp án).\n2. Chọn Lớp, Chủ đề và Tiêu đề bài: bắt buộc, thiếu thì không đưa vào được.\n3. Bấm “Đưa vào”. Còn câu của bài khác thì hộp hiện lại để đưa tiếp; bấm “Xong” khi đủ.\nLúc tải đề lên không còn ô đưa câu vào ngân hàng, để câu nào vào ngân hàng cũng đã có chủ đề và bài." },
    { t: "Câu hỏi bắt buộc có chủ đề và tên bài trong ngân hàng", go: "bank",
      k: "bat buoc chu de bat buoc ten bai khong cho dua vao ngan hang chua gan bai thieu chu de thieu bai khong luu duoc cau",
      b: "Mọi câu đưa vào ngân hàng (thêm câu, nhập file, đưa từ đề) phải có Chủ đề và Tiêu đề bài, để không còn câu “Chưa gắn bài”. Ô có dấu * là bắt buộc; thiếu thì trang báo và chưa lưu. Câu cũ chưa gắn bài vẫn còn, thầy cô gắn dần bằng “🏷 Gắn chủ đề · bài”." },
    { t: "Trò chơi lấy câu hỏi ngẫu nhiên theo khối và bài", go: "bank",
      k: "tro choi lay cau hoi ngau nhien tu ngan hang theo khoi theo bai cho tro choi dung bai nay hoc sinh tu luyen",
      b: "Trò chơi chỉ lấy những câu thầy cô đã bật “🎮 Cho trò chơi dùng”. Trong Ngân hàng, chọn khối, chọn bài (hoặc chủ đề) ở cột trái rồi bấm “🎮 Cho trò chơi dùng bài này”. Trò chơi lấy câu ngẫu nhiên theo khối, chủ đề hoặc bài đó. Câu tự luận không dùng cho trò chơi. Đáp án không gửi về máy học sinh." },
  ]); } catch (e) {}
