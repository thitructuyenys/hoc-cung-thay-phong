/* Trợ lý trang quản trị: hỏi đáp thường gặp cho thầy cô. Tách từ quan-tri.html, đợt B 21/12/2026. */
/* Trợ lý hướng dẫn trong trang quản trị: trả lời từ tài liệu có sẵn, không cần dịch vụ AI */
(function () {
  "use strict";
  /* ===== Kiến thức của trợ lý: mỗi mục gồm tiêu đề (t), từ khóa và cách hỏi khác (k), mục cần mở (go), nội dung (b) ===== */
  var TL = [
    /* ---------- Tổng quan ---------- */
    { t: "Trang web gồm những trang nào", go: "",
      k: "cau truc trang web so do trang tong quan gom nhung trang nao co bao nhieu trang file trang chu index thi quan tri menu duong link dia chi github pages ten mien website",
      b: "Trang web Học cùng thầy Phong có 3 trang chính, đặt miễn phí trên GitHub Pages:\n• Trang chủ (index.html): giới thiệu, bài giảng, luyện tập, công cụ, hoạt động, liên hệ; nơi học sinh đăng ký và đăng nhập.\n• Trang thi (thi.html): học sinh làm bài thi, luyện tập.\n• Trang quản trị (quan-tri.html, trang này): chỉ tài khoản giáo viên vào được.\nThêm thư mục tro-choi/lam-muoi/ chứa game Hành trình làm muối 3D.\nTrang cai-app.html hướng dẫn cài trang thành ứng dụng (sw.js và thư mục pwa/ giúp cài được, miễn phí).\nĐịa chỉ: thitructuyenys.github.io/hoc-cung-thay-phong. Mã nguồn ở kho GitHub thitructuyenys/hoc-cung-thay-phong; dữ liệu ở Supabase." },
    { t: "Menu của trang chủ", go: "",
      k: "menu trang chu thanh menu muc tren cung trang chu tin hoc toan luyen tap cong cu hoat dong lien he menu ngang muc con tha xuong o tim kiem",
      b: "Menu ngang ở trang chủ:\n• Trang chủ.\n• Tin học: bài giảng lớp 10, 11, 12, thêm “Thi trắc nghiệm” và “Quản trị đề thi”.\n• Toán: bài giảng lớp 10, 11, 12 và “Thi trắc nghiệm Toán”.\n• Luyện tập: các bộ trắc nghiệm 5 câu có lời giải.\n• Công cụ: Đổi hệ đếm, Đồng hồ Pomodoro.\n• Hoạt động: Công dân số, cuộc thi AI, chứng chỉ MOS, CLB Minecraft.\n• Liên hệ: học sinh soạn tin hỏi thầy.\nÔ tìm kiếm trên cùng tìm nhanh trang, bài giảng, bộ luyện tập." },
    { t: "Menu của trang quản trị", go: "list",
      k: "menu trang quan tri cot trai thanh ben trai cac muc quan tri tong quan trang quan tri co gi chuc nang nao dieu huong",
      b: "Cột bên trái trang quản trị có 3 nhóm:\n• Đề thi: Danh sách đề, Tạo đề mới, Ngân hàng câu hỏi.\n• Kết quả: Giám sát phòng thi, Bảng điểm, Thống kê & phân tích.\n• Lớp học: Lớp học & học sinh (tạo lớp, xếp lớp, danh sách lớp, tài khoản học sinh), Thông báo & bài đăng.\n• Hệ thống (chỉ quản trị): Người dùng & phân quyền, Môn học, Trang chủ, Dung lượng & lưu trữ.\nNút đang mở ở cột trái luôn sáng viền; rê chuột lên nút nào, nút đó sáng lên. Trên điện thoại cột trái thành dải biểu tượng vuốt ngang.\nỞ mỗi đề trong Danh sách đề có một nút “⋯” nhỏ ở cuối dòng. Bấm “⋯” (chuột trái) mở menu: Sửa, Giám sát, Bảng điểm, Phân tích, Chép link, Nhân bản, Xóa. Bấm chuột phải vào dòng đề cũng mở menu đó. Góc trên có nút Đăng xuất. Nút 💬 Trợ lý ở góc dưới bên phải là khung chat này." },
    { t: "Dữ liệu lưu ở đâu (Supabase)", go: "",
      k: "du lieu luu o dau supabase co so du lieu csdl database bang table profiles de_thi cau_hoi bai_lam ngan_hang danh_sach_hs bai_hoc storage kho tep anh luu tru may chu server backend sao luu",
      b: "Mọi dữ liệu lưu trên Supabase (dự án hoc-cung-thay-phong, gói miễn phí). Các bảng:\n• profiles: tài khoản (họ tên, lớp, vai trò giáo viên hay học sinh).\n• de_thi: thông tin đề (giờ mở, giờ đóng, cấu trúc phần, cách thi).\n• cau_hoi: câu hỏi của từng đề.\n• bai_lam: bài làm, đáp án đã chọn, điểm, số lần rời trang, ghi chú.\n• ngan_hang: ngân hàng câu hỏi.\n• danh_sach_hs: danh sách học sinh theo lớp.\n• bai_hoc: bài giảng và trò chơi thầy thêm ở trang chủ.\nTệp, ảnh học sinh nộp ở phần tự luận nằm trong kho tệp bai-lam. Game làm muối ghi vào một dự án Supabase riêng." },
    { t: "Bảo mật và phân quyền", go: "",
      k: "bao mat phan quyen an toan hoc sinh xem duoc gi quyen giao vien vai tro rls chinh sach ai sua duoc de hoc sinh co xem dap an khong lo dap an",
      b: "Mỗi bảng trên Supabase có quy tắc quyền riêng:\n• Học sinh chỉ đọc được bài làm của chính mình.\n• Học sinh không đọc được đáp án; máy chủ tự chấm khi nộp.\n• Chỉ tài khoản có vai trò giáo viên mới tạo, sửa, xóa đề, xem điểm cả lớp.\n• Đồng hồ làm bài tính theo giờ máy chủ nên học sinh chỉnh giờ máy cũng không có thêm thời gian.\nKhóa công khai trong mã trang là loại được phép công khai; khóa quản trị không nằm trên trang." },
    { t: "Vào trang quản trị, quyền giáo viên", go: "",
      k: "dang nhap trang quan tri vao trang quan tri khong vao duoc bi chan quyen giao vien vai tro giao_vien cap quyen them giao vien tai khoan giao vien dang xuat",
      b: "Cách vào:\n1. Mở trang chủ, đăng nhập bằng tài khoản của thầy.\n2. Menu Tin học → “Quản trị đề thi” (hoặc mở thẳng quan-tri.html).\nChỉ tài khoản có vai trò giáo_vien trong bảng profiles mới vào được. Muốn cho thêm một giáo viên khác: người đó đăng ký tài khoản, rồi trên Supabase (Table Editor → profiles) đổi cột vai_tro của họ thành giao_vien." },

    /* ---------- Soạn đề ---------- */
    { t: "Tạo đề mới", go: "new",
      k: "tao de moi them de soan de lam de moi ra de dang de bat dau tao de cac buoc tao de",
      b: "Các bước:\n1. Bấm “Tạo đề mới” ở cột trái.\n2. Mục 1. Thông tin đề: tên đề, môn, lớp, thời gian, giờ mở và đóng.\n3. Mục 2. Cách thi: chế độ, số lần được làm, trộn đề, mã phòng.\n4. Mục 3. Cấu trúc đề: thêm các phần và điểm.\n5. Mục 4. Nhập câu hỏi nhanh: dán chữ, file Word hoặc Excel.\n6. Mục 5. Câu hỏi: xem lại, sửa từng câu.\n7. Tick “Hiện đề cho học sinh” khi muốn học sinh thấy.\n8. Bấm “Lưu đề” ở thanh dưới cùng." },
    { t: "Sửa một đề đã có", go: "list",
      k: "sua de chinh sua de doi de mo lai de cu sua cau hoi trong de cap nhat de thay doi de da tao",
      b: "1. Vào Danh sách đề.\n2. Ở dòng của đề, bấm “Sửa”.\n3. Đổi những gì cần, rồi bấm “Lưu đề”.\nNếu đã có học sinh nộp bài và thầy sửa đáp án, vào Bảng điểm bấm “Chấm lại theo đáp án hiện tại” để tính lại điểm." },
    { t: "Nhân bản đề (sao chép đề)", go: "list",
      k: "nhan ban de sao chep de copy de tao ban sao dung lai de cu de cho lop khac de giong nhau",
      b: "1. Vào Danh sách đề.\n2. Ở dòng của đề, bấm nút “⋯” > “Nhân bản đề”, rồi bấm “Nhân bản” trong hộp xác nhận.\nBản sao có đủ câu hỏi và cấu trúc, để ở trạng thái ẩn. Thầy sửa tên, giờ mở, lớp, rồi tick “Hiện đề cho học sinh” và lưu." },
    { t: "Gửi link đề cho học sinh", go: "list",
      k: "chep link gui link de link de thi duong dan de chia se de gui cho hoc sinh zalo",
      b: "Ở Danh sách đề, bấm “Chép link” trên dòng của đề; link được chép vào bộ nhớ, thầy dán vào Zalo hoặc nhóm lớp. Học sinh mở link, đăng nhập là vào thẳng đề đó. Học sinh cũng có thể vào trang chủ → Tin học → Thi trắc nghiệm để thấy mọi đề đang hiện." },
    { t: "Ẩn hoặc hiện đề cho học sinh", go: "new",
      k: "an de hien de cong bo de mo de cho hoc sinh thay hoc sinh khong thay de hien de cho hoc sinh trang thai de nhap",
      b: "Trong trang soạn đề, mục 1. Thông tin đề có ô tick “Hiện đề cho học sinh”. Bỏ tick là ẩn: học sinh không thấy và không vào được. Nhớ bấm “Lưu đề”. Nếu đã tick mà học sinh vẫn chưa thấy, xem lại giờ mở đề và lớp của đề." },
    { t: "Giờ mở, giờ đóng và thời gian làm bài", go: "new",
      k: "gio mo gio dong ngay gio thoi gian lam bai bao nhieu phut mo de luc dong de luc hen gio mac dinh het gio dem nguoc thoi han",
      b: "Ở mục 1. Thông tin đề:\n• Thời gian (phút): mỗi em có chừng ấy phút tính từ lúc bấm Bắt đầu.\n• Mở đề từ: ô tự điền giờ hiện tại trên máy; bỏ trống là mở ngay.\n• Đóng đề lúc: tự điền giờ mở cộng thời gian làm bài; bỏ trống là không bao giờ đóng.\nĐến giờ mở, nút Bắt đầu ở trang thi tự sáng, học sinh không cần tải lại trang. Hết giờ mà em chưa nộp thì máy chủ tự nộp." },
    { t: "Chế độ thi và luyện tập", go: "new",
      k: "che do thi kiem tra luyen tap on tap lam thu kiem tra thuong xuyen giua ky cuoi ky",
      b: "Ở mục 2. Cách thi, ô “Chế độ”:\n• Thi / kiểm tra: làm theo số lần thầy cho, đáp án hiện theo cài đặt.\n• Luyện tập: học sinh làm lại thoải mái, xem đáp án ngay sau khi nộp." },
    { t: "Số lần được làm (cho thi lại)", go: "new",
      k: "so lan duoc lam thi lai lam lai nhieu lan thi lan 2 lan 3 cho lam lai gioi han so lan luot thi",
      b: "Ở mục 2. Cách thi, ô “Số lần được làm”: gõ số lần (ví dụ 2). Máy chủ chặn khi em làm quá số lần. Ở trang thi, học sinh thấy nút “Thi lần 2”, “Thi lần 3”. Bảng điểm hiện mọi lượt; bảng xếp hạng lấy lượt điểm cao nhất của mỗi em." },
    { t: "Trộn đề và mã đề", go: "new",
      k: "tron de ma de tron cau tron phuong an tron dap an abcd moi em mot thu tu chong nhin bai dao cau so ma de",
      b: "Ở mục 2. Cách thi:\n• “Số mã đề”: mỗi em một thứ tự riêng, hoặc chọn 2, 4, 6, 8, 12, 24 mã.\n• Tick “Trộn thứ tự câu trong từng phần”.\n• Tick “Trộn thứ tự phương án A, B, C, D”.\nMáy vẫn chấm theo đáp án gốc. Bảng điểm và phiếu in ghi mã đề của từng em." },
    { t: "Mã vào phòng thi", go: "new",
      k: "ma phong ma vao phong mat khau de tao ma khoa de chi cho lop trong phong vao",
      b: "Ở mục 2. Cách thi, ô “Mã vào phòng thi”: gõ mã hoặc bấm “Tạo mã”. Học sinh phải nhập đúng mã mới bắt đầu được. Bỏ trống là không cần mã. Thầy đọc mã cho lớp lúc vào giờ để học sinh ở nhà không vào trước." },
    { t: "Chống gian lận, rời trang", go: "new",
      k: "chong gian lan roi trang thoat tab chuyen tab mo tab khac tim kiem dap an google canh bao tu nop sao chep boi den copy chup man hinh quay cop",
      b: "Ở mục 1, ô “Số lần rời trang cho phép trước khi tự nộp”:\n• 0: rời trang một lần là nộp ngay.\n• 1, 2, 3, 5 lần.\n• Không giới hạn (chỉ ghi lại).\nMỗi lần em chuyển tab, mở ứng dụng khác hoặc thu nhỏ cửa sổ, trang thi hiện hộp cảnh báo và ghi lại. Thầy xem số lần ở Giám sát phòng thi và Bảng điểm. Trang thi còn chặn bôi đen và chép đề." },
    { t: "Học sinh xem đáp án", go: "new",
      k: "xem dap an sau khi nop hien dap an khi de dong ket qua xem loi giai an dap an",
      b: "Ở mục 2. Cách thi:\n• Tick “Cho học sinh xem đáp án sau khi nộp”.\n• Tick thêm “Chỉ hiện đáp án khi đề đã đóng” để lớp thi sau không xem được đáp án sớm.\nKhông tick thì học sinh chỉ thấy điểm." },
    { t: "Cấu trúc đề: phần, số câu, điểm", go: "new",
      k: "cau truc de phan diem tung phan diem tung cau diem moi cau 0,25 them phan so cau tong diem chia phan phan 1 phan 2 phan 3 phan 4 doi diem vuot so cau",
      b: "Mục 3. Cấu trúc đề:\n1. Bấm “+ Thêm phần”.\n2. Chọn loại câu cho phần: trắc nghiệm nhiều lựa chọn, đúng sai, trả lời ngắn hoặc tự luận.\n3. Nhập số câu và điểm mỗi câu (trắc nghiệm mặc định 0,25). Điểm phần tự tính.\n4. Sửa điểm phần thì điểm mỗi câu tự chia lại.\n5. Câu nào cần điểm riêng thì sửa ô “Điểm câu này” ở câu đó.\nNhập quá số câu đã đặt cho phần thì trang báo. Không phải đề nào cũng cần đủ 4 loại; thầy chọn phần nào thì thêm phần đó." },
    { t: "Cách chấm câu đúng sai", go: "new",
      k: "cham dung sai cau dung sai 4 y y a b c d diem dung sai 0,1 0,25 0,5 1 tinh diem dung sai",
      b: "Câu đúng sai có 4 ý, chấm theo số ý đúng: 1 ý 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1 điểm (tính theo tỉ lệ điểm của câu). Nhập đáp án dạng ĐĐSĐ, hoặc gạch chân, tô đỏ các ý đúng khi dán đề." },
    { t: "Câu trả lời ngắn", go: "new",
      k: "tra loi ngan dien so dien dap so cau tra loi ngan nhieu dap an chap nhan dau phay dau cham",
      b: "Phần trả lời ngắn: học sinh gõ đáp số. Khi nhập đề ghi “Đáp án: 2,5”. Nhiều đáp án chấp nhận thì cách nhau dấu chấm phẩy, ví dụ “Đáp án: 2,5; 2.5”. Máy chấm bỏ qua khoảng trắng và chữ hoa thường." },
    { t: "Câu tự luận", go: "new",
      k: "tu luan cau tu luan phan tu luan huong dan cham dinh kem tep anh hoc sinh nop anh chup bai giay",
      b: "Thêm phần loại Tự luận ở mục 3. Ở trang thi, học sinh gõ bài vào ô và đính kèm tệp hoặc ảnh (ví dụ chụp bài làm trên giấy). Hướng dẫn chấm ghi ở dòng “Đáp án:” khi nhập đề. Phần tự luận chờ thầy chấm trong Bảng điểm → “Chấm tự luận”." },

    /* ---------- Nhập câu hỏi ---------- */
    { t: "Nhập đề bằng cách dán chữ", go: "new",
      k: "nhap de dan chu dan van ban copy de paste doc de mau chep mau phan i phan ii dap an dinh dang de mau trinh bay",
      b: "Mục 4. Nhập câu hỏi nhanh, thẻ “Dán chữ”:\n1. Bấm “Chép mẫu” hoặc “Dán thử mẫu vào ô” để xem cách trình bày.\n2. Dán đề vào ô, bấm “Đọc đề”.\n3. Xem trước, rồi bấm “Thêm vào đề” hoặc “Thay toàn bộ câu hỏi và cấu trúc”.\nQuy ước:\n• Chia phần bằng dòng “PHẦN I. ...”, “PHẦN II. Trắc nghiệm đúng sai”, “PHẦN III. Trả lời ngắn”, “PHẦN IV. Tự luận”.\n• Câu bắt đầu bằng “Câu 1.”; phương án A. B. C. D.\n• Đáp án: gạch chân, tô đỏ, in đậm, hoặc dòng “Đáp án: B”.\n• Đúng sai: “Đáp án: ĐĐSĐ”. Công thức viết $x^2$." },
    { t: "Nhập đề từ file Word (mẫu Azota)", go: "new",
      k: "upload word tai word len word docx file word azota mau azota tai file word len upload word gach chan in dam to do to vang highlight equation cong thuc word doc cu",
      b: "Mục 4, thẻ “File Word (.docx)”:\n1. Chọn file Word trình bày theo mẫu Azota hoặc như mẫu Dán chữ.\n2. Xem trước câu hỏi đọc được.\n3. Bấm “Thêm vào đề” hoặc “Thay toàn bộ câu hỏi và cấu trúc”.\nĐáp án đúng có thể gạch chân, in đậm, tô chữ đỏ hoặc tô nền vàng. Công thức Equation trong Word được chuyển thành công thức trên web. File .doc đời cũ: mở bằng Word, “Lưu thành” .docx rồi chọn lại." },
    { t: "Nhập đề từ Excel hoặc CSV", go: "new",
      k: "upload excel tai excel len excel csv xlsx file excel file mau cot stt phan loai muc do chu de cau hoi dap an diem hinh tai file mau bang tinh google sheets",
      b: "Mục 4, thẻ “File Excel / CSV”:\n1. Bấm “Tải file mẫu Excel” (hoặc CSV) để có đúng các cột.\n2. Mỗi dòng một câu, cột: STT, Phần, Loại, Mức độ, Chủ đề, Câu hỏi, A, B, C, D, Đáp án, Điểm, Hình.\n3. Bấm “Tải lên từ máy tính” (hoặc kéo thả file vào), xem trước, bấm “Thêm vào đề”.\nCột Loại ghi TN, ĐS, TLN hoặc TL. Đúng sai: 4 ý ở cột A–D, đáp án ĐĐSĐ. Trả lời ngắn: nhiều đáp án cách nhau dấu ;. Tự luận: hướng dẫn chấm ở cột Đáp án. Google Sheets thì tải về dạng .xlsx hoặc .csv." },
    { t: "Soạn câu hỏi, công thức toán", go: "new",
      k: "soan cau hoi sua tung cau bo soan thao cong thuc toan ctrl m in dam chi so tren duoi phan so can bac hai mathlive go cong thuc latex",
      b: "Ở mục 5. Câu hỏi, bấm vào ô chữ để soạn. Thanh công cụ có in đậm, nghiêng, gạch chân, chỉ số trên, dưới, mã lệnh, danh sách và nút ∑ Công thức (hoặc Ctrl+M). Bộ công thức là bàn phím toán trực quan: phân số, căn, mũ, tích phân… Bấm vào công thức đã chèn để sửa." },
    { t: "Đánh dấu đáp án đúng khi tải đề", go: "bank",
      k: "danh dau dap an dap an dung gach chan in dam to do to vang highlight nhan dap an khong nhan dap an chua xac dinh duoc dap an",
      b: "Khi dán chữ, chọn file Word hoặc nhập vào ngân hàng, trang nhận đáp án đúng nếu phương án đó được:\n• gạch chân,\n• in đậm,\n• tô chữ đỏ,\n• tô nền vàng (highlight),\nhoặc có dòng “Đáp án: B”. Câu đúng sai: đánh dấu các ý đúng, hoặc ghi “Đáp án: ĐSĐS”.\nLưu ý: nếu cả 4 phương án đều in đậm thì trang không đoán được, thầy chỉ in đậm phương án đúng. Chữ “Câu 1:” in đậm không ảnh hưởng. Gạch chân, tô đỏ được ưu tiên hơn in đậm." },
    { t: "Hình trong file Word bị lệch hoặc mất", go: "bank",
      k: "hinh trong word hinh bi lech hinh bi mat hinh nhay sang cau khac in line with text layout options cung dong voi van ban hinh tha noi square tight behind text shapes smartart text box hop chu chup anh png jpg",
      b: "Để hình trong file Word lên đúng câu:\n• Đặt hình ở chế độ In Line with Text (Cùng dòng với văn bản): bấm vào hình, chọn biểu tượng Layout Options cạnh hình, rồi chọn In Line with Text.\n• Hình thả nổi (Square, Tight, Behind Text...) dễ bị lệch sang câu khác hoặc bị mất.\n• Hình nên là ảnh PNG, JPG. Hình vẽ bằng Shapes, SmartArt hay hộp chữ (Text Box) không lên được: thầy chụp lại thành ảnh rồi dán vào." },
    { t: "Chèn hình vào câu hỏi, nén ảnh", go: "new",
      k: "chen hinh them hinh anh hinh minh hoa anh cau hoi nen anh dung luong anh vo hinh mat hinh phong to anh",
      b: "Dưới mỗi câu có nút thêm hình. Ảnh được nén nhỏ trên máy trước khi tải lên (giữ rõ nét, giảm dung lượng), nên lưu nhanh và đỡ tốn chỗ. Học sinh bấm vào hình để phóng to. Ảnh trong file Word cũng được lấy theo câu (để hình ở chế độ In Line with Text, xem mục “Hình trong file Word bị lệch hoặc mất”)." },
    { t: "Đổi thứ tự, xóa câu hỏi", go: "new",
      k: "xoa cau doi thu tu cau len xuong di chuyen cau sap xep cau hoi bo cau",
      b: "Ở mục 5. Câu hỏi, mỗi câu có nút lên, xuống để đổi thứ tự trong phần và nút xóa. Xong bấm “Lưu đề”. Xóa câu sau khi học sinh đã làm thì nên “Chấm lại theo đáp án hiện tại” trong Bảng điểm." },
    { t: "Ngân hàng câu hỏi", go: "bank",
      k: "ngan hang cau hoi kho cau hoi luu cau dung lai rut tu ngan hang dua vao ngan hang chu de muc do nhan biet thong hieu van dung loc cau",
      b: "• Mục “Ngân hàng câu hỏi” ở cột trái: xem, lọc câu theo môn, lớp, chủ đề, mức độ; bấm “+ Thêm câu” để soạn thẳng.\n• Lưu câu của một đề vào ngân hàng: trong trang soạn đề bấm “Đưa vào ngân hàng”.\n• Lấy câu từ ngân hàng vào đề: trong trang soạn đề bấm “Lấy từ ngân hàng”: bốc ngẫu nhiên theo ma trận hoặc tự chọn từng câu (xem mục “Tạo đề từ ngân hàng”).\n• Bên trái bảng là thư mục chủ đề: bấm một chủ đề để chỉ xem câu của chủ đề đó, kèm số câu từng mức NB, TH, VD, VDC." },
    { t: "Xem và sửa câu hỏi theo chủ đề", go: "bank",
      k: "thu muc chu de xem theo chu de loc chu de doi ten chu de gop chu de chuyen chu de doi muc do xoa nhieu cau chon nhieu cau da dung chua dung",
      b: "Trong “Ngân hàng câu hỏi”, cột trái là các thư mục chủ đề (có “Chưa có chủ đề” cho câu chưa xếp).\n• Bấm một chủ đề để lọc; vẫn lọc thêm được theo loại, mức độ, ô tìm.\n• Bấm “✎ Đổi tên chủ đề”; gõ trùng tên chủ đề khác thì hai chủ đề gộp làm một.\n• Tick ô đầu dòng (hoặc ô ở tiêu đề bảng để chọn cả trang), rồi bấm “📁 Chuyển chủ đề”, “🎚 Đổi mức độ” hoặc “🗑 Xóa các câu đã chọn”.\n• Cột “Đã dùng” cho biết câu đã nằm trong bao nhiêu đề và ngày gần nhất; rê chuột lên để xem tên các đề." },
    { t: "Tạo đề từ ngân hàng: bốc ngẫu nhiên hoặc tự chọn câu", go: "new",
      k: "tao de tu chu de boc cau ngau nhien tu chon cau ma tran de rut de trung cau tranh trung de truoc doi cau lay tu ngan hang muc do so cau",
      b: "Cách nhanh: trong Ngân hàng bấm một chủ đề, rồi bấm “📝 Tạo đề từ chủ đề này”. Hoặc trong trang soạn đề bấm “Lấy từ ngân hàng”.\n• 🎲 Bốc ngẫu nhiên: mỗi dòng ma trận chọn phần, chủ đề, mức độ và số câu. Cột Kho ghi số câu “mới” (chưa dùng gần đây) trên tổng số.\n• ✋ Tự chọn từng câu: tick từng câu; mỗi câu ghi đã dùng ở đề nào, ngày nào. Có ô “Ẩn câu đã dùng gần đây”.\n• Ô “Tránh câu đã dùng ở … đề gần nhất” (mặc định 2) giúp đề lần này không trùng câu với các đề trước của cùng môn. Nếu không đủ câu mới, trang báo và mới lấy lại câu cũ.\n• Sau khi đưa vào đề, câu lấy từ ngân hàng có nhãn “📚 ngân hàng” và nút 🔄 để đổi sang câu khác cùng chủ đề, cùng mức độ. Xem lại xong bấm Lưu đề." },
    { t: "Dung lượng và bộ nhớ có bị đầy không", go: "dl",
      k: "dung luong bo nho day het cho het dung luong supabase 500mb 1gb mien phi canh bao 80 phan tram anh tep nen anh",
      b: "(Từ 18/12 xem thêm mục “Dung lượng đã dùng, cảnh báo 80%”.) Mở “Dung lượng & lưu trữ” ở cột trái, có thanh đo: dữ liệu (gói miễn phí 500 MB) và ảnh, tệp (1 GB). Thanh chuyển vàng khi quá 60%, đỏ khi quá 80%; khi quá 80% trang tự hiện hộp nhắc một lần mỗi phiên.\nẢnh học sinh chụp ở phần tự luận được nén còn khoảng 300 KB trước khi tải lên, nên 1 GB chứa được khoảng 3.000 ảnh. Bài làm chữ rất nhẹ, cả năm học chỉ vài chục MB." },
    { t: "Dọn dữ liệu cuối học kỳ", go: "dl",
      k: "don du lieu cuoi hoc ky xoa bai lam cu xoa anh cu giai phong dung luong xuat bang diem excel truoc khi xoa",
      b: "(Cách làm mới, có lưu trữ ảnh .zip: xem mục “Lưu trữ cuối học kỳ và dọn dữ liệu kỳ cũ”.) Mở “Dung lượng & lưu trữ”:\n1. Chọn ngày: trang đếm các bài nộp trước ngày đó và ảnh, tệp kèm theo.\n2. Bấm “⬇ Xuất bảng điểm ra Excel” (bắt buộc làm trước), mở file kiểm tra.\n3. Chọn “🗑 Xóa ảnh và tệp” (giữ điểm và câu trả lời chữ) hoặc “🗑 Xóa cả bài làm” (gõ XÓA để xác nhận).\nTài khoản, danh sách lớp, đề và ngân hàng câu hỏi luôn được giữ. Xóa rồi không khôi phục được." },
    { t: "Kho phụ: dùng dự án Supabase thứ hai khi đầy", go: "",
      k: "kho phu du an thu hai supabase thu hai tran du lieu dong bo hai csdl day kho chinh chuyen anh sang kho phu nam hoc sau",
      b: "Kho chính luôn giữ tài khoản, lớp, đề, ngân hàng và bài làm (để chấm điểm, xếp hạng, tự nộp đúng). Khi ảnh, tệp ở kho chính vượt 80%, ảnh và tệp bài làm MỚI tự đi sang kho phụ; trang quản trị và trang thi đọc được cả hai kho.\nPhần mã đã cài sẵn và đang tắt. Khi cần bật:\n1. Gói miễn phí cho tối đa 2 dự án đang chạy; dự án game làm muối đang chiếm một chỗ, nên xóa game trước (nhắn Claude khi học sinh chơi xong).\n2. Tạo dự án Supabase mới; nhắn Claude để tạo kho tệp bai-lam trong dự án đó.\n3. Vào dự án chính hoc-cung-thay-phong → Edge Functions → Secrets, thêm KHO_PHU_URL (địa chỉ dự án mới) và KHO_PHU_KEY (khóa secret hoặc service_role của dự án mới). Thầy tự dán khóa này, không gửi cho ai.\n4. Mở “💾 Dung lượng & dọn dữ liệu”, bấm “Kiểm tra kết nối kho phụ”, rồi tick ô bật kho phụ." },
    { t: "Nhập câu hỏi vào ngân hàng theo chủ đề", go: "bank",
      k: "nhap cau hoi ngan hang theo chu de import ngan hang nhap file word excel vao ngan hang tao chu de moi upload cau hoi chu de azota dap an gach chan in dam to do to vang",
      b: "Ở mục “Ngân hàng câu hỏi” bấm “⬆ Nhập câu hỏi theo chủ đề”:\n1. Gõ chủ đề mới hoặc chọn chủ đề có sẵn, chọn môn, lớp.\n2. Bấm “Tải lên từ máy tính” chọn file Word (.docx) hoặc Excel/CSV (kéo thả cũng được), hoặc bấm “Dán chữ”. Trang đọc cùng mẫu với phần Tạo đề, kể cả mẫu Azota. Đáp án đúng nhận được khi gạch chân, in đậm, tô chữ đỏ hoặc tô nền vàng.\n3. Xem số câu sẽ thêm, rồi bấm “Thêm vào ngân hàng”.\nCâu đã có hoặc còn thiếu đáp án được bỏ qua. Tick ô “giữ chủ đề riêng” nếu file Excel đã có cột Chủ đề cho từng câu." },
    { t: "Xóa đề, xóa hàng loạt", go: "list",
      k: "xoa de xoa nhieu de xoa hang loat xoa tat ca chon nhieu de don dep de cu",
      b: "• Xóa một đề: mở đề, bấm “Xóa đề” ở thanh dưới.\n• Xóa nhiều đề: ở Danh sách đề tick ô đầu dòng các đề (hoặc ô chọn tất cả), bấm “Xóa các đề đã chọn”.\nHộp xác nhận cho biết đề nào đã có bài làm. Xóa đề là xóa luôn câu hỏi và bài làm, nên thầy “Xuất Excel” bảng điểm trước." },

    /* ---------- Trong giờ thi ---------- */
    { t: "Học sinh nhắn hỏi giáo viên khi đang thi", go: "live",
      k: "chat tin nhan nhan tin hoi giao vien hoc sinh hoi trong luc thi chatbox tro chuyen tra loi hoc sinh tuc truc trac loi hinh mat cau tin moi cham do xoa tin nhan",
      b: "Khi đang làm bài, học sinh có nút “💬 Hỏi giáo viên” ở góc dưới bên phải trang thi. Tin nhắn chỉ có chữ, chỉ em đó và thầy cô xem được, gửi tối đa 8 tin mỗi phút. Em chỉ nhắn được khi đang làm bài.\nỞ Giám sát phòng thi:\n• Nút “💬 Tin nhắn” cạnh chữ Trực tiếp hiện số tin chưa đọc; bấm để xem danh sách em đã nhắn.\n• Mỗi dòng học sinh có nút 💬 (có số đỏ khi có tin mới); bấm để mở khung trả lời. Enter để gửi, Shift+Enter để xuống dòng.\n• Có tin mới, góc màn hình hiện thông báo.\n• Nút “Xóa tin nhắn của đề” xóa toàn bộ tin của đề đang chọn." },
    { t: "Giám sát phòng thi", go: "live",
      k: "giam sat phong thi theo doi truc tiep xem hoc sinh dang lam ai dang thi tien do cham do im lang mat ket noi realtime",
      b: "Mục “Giám sát phòng thi” (hoặc nút “Giám sát” ở dòng đề) cập nhật trực tiếp: ai đang làm, đã làm bao nhiêu câu, số lần rời trang, ai đã nộp. Máy em nào im lặng quá 90 giây (mất mạng, tắt máy) hiện chấm đỏ. Có nút “Cộng giờ” và “Mở lại” cho từng em." },
    { t: "Mất điện, mất mạng khi thi", go: "grade",
      k: "mat dien mat mang tat may sap nguon het pin rot mang mo lai bai cong gio luu tam an toan khong mat bai lam tiep",
      b: "Bài làm được lưu trên máy em và gửi lên máy chủ sau mỗi câu trả lời, nên mất điện không mất bài.\n1. Có mạng lại, em mở trang thi, đăng nhập, bấm vào đề là làm tiếp; giờ vẫn tính theo máy chủ.\n2. Nếu em mất nhiều thời gian: thầy bấm “Cộng giờ” cho em đó (ở Giám sát hoặc Bảng điểm).\n3. Nếu bài đã bị tự nộp vì hết giờ: thầy bấm “Mở lại” cho em, có thể kèm cộng giờ." },
    { t: "Học sinh ngủ, không làm, hết giờ tự nộp", go: "grade",
      k: "het gio tu nop tu dong nop bai khong nop hoc sinh ngu khong lam bai bo do quen nop",
      b: "Hết giờ làm bài mà em chưa bấm Nộp, máy chủ tự nộp bài với những câu em đã trả lời (chạy mỗi phút, kể cả khi em đã tắt máy). Bài tự nộp được đánh dấu trong Bảng điểm." },

    { t: "Cho trò chơi dùng câu trong ngân hàng", go: "bank",
      k: "tro choi dung ngan hang cau hoi game lay cau tu ngan hang bat tat tro choi chu de cho tro choi dung cau hoi cho game kho tro choi on tap o nha",
      b: "Câu trong ngân hàng mặc định KHÔNG dùng cho trò chơi. Bật theo chủ đề:\n1. Mở “Ngân hàng câu hỏi”, bấm một chủ đề ở cột trái.\n2. Bấm “🎮 Cho trò chơi dùng chủ đề này”, xác nhận. Hoặc tích vài câu rồi bấm “🎮 Cho trò chơi dùng” ở thanh chọn.\n3. Câu đã bật có nhãn “🎮 Trò chơi”; cây chủ đề ghi số câu đã bật (· 🎮 n). Tắt: bấm “🎮 Tắt trò chơi cho chủ đề này” hoặc “Tắt trò chơi”.\n• Chỉ dùng được câu trắc nghiệm, đúng sai, trả lời ngắn.\n• Học sinh và khách tự luyện ở nhà được với các câu đã bật; trang không gửi đáp án về máy, chỉ báo đúng hay sai sau khi trả lời.\n• Bộ câu thầy cô tải lên cho trò chơi chỉ dùng trên lớp." },
    { t: "Đưa điểm trò chơi vào Sổ điểm", go: "sd",
      k: "diem tro choi vao so diem game vao so van tro choi luu diem tro choi ghi diem tro choi tx cot thuong xuyen diem game quy doi thang 10",
      b: "Điểm trò chơi chỉ vào Sổ điểm khi thầy cô duyệt từng ván:\n1. Ở trang Trò chơi, mở phòng có lưu điểm cho một lớp. Học sinh đăng nhập tài khoản có lớp rồi vào phòng bằng điện thoại.\n2. Hết ván, mở “Sổ điểm”, chọn đúng lớp, môn, học kỳ, năm học.\n3. Bấm “🎮 Đưa điểm trò chơi vào sổ”, chọn ván (xem trước điểm từng em), chọn cột TX1 … TX5, bấm “Đưa điểm vào sổ”.\n• Điểm 10 = số câu đúng ÷ số câu × 10.\n• Ô đã khóa giữ nguyên. Em chưa có trong danh sách lớp bị bỏ qua. Khách không có điểm trong sổ.\n• Ván đã đưa vào sổ có ghi chú “đã vào TX…”; ghi lại thì trang hỏi trước." },
    { t: "Sổ điểm: đưa điểm bài thi vào sổ", go: "sd",
      k: "so diem dua diem bai thi vao so diem de thi vao so ghi diem vao so tx1 gk ck tt22 so diem lop",
      b: "1. Khi soạn đề, ở mục “2. Cách thi” chọn “Ghi điểm vào Sổ điểm” (TX1 … CK1) và học kỳ, rồi Lưu đề. Từ đó em nào nộp bài thì điểm tự vào sổ.\n2. Bài đã nộp trước đó: mở “Sổ điểm”, chọn lớp, môn, học kỳ, bấm “📥 Đưa điểm bài thi vào sổ”, chọn đề.\n3. Sửa tay: gõ vào ô rồi bấm “Lưu”. Ô đã khóa giữ nguyên.\nĐiểm trò chơi thì dùng nút “🎮 Đưa điểm trò chơi vào sổ”." },
    { t: "Trang web chia thành các module, sửa một phần không ảnh hưởng phần khác", go: "",
      k: "module modun tach module phien json phien ban nap js tat module loi mot phan trang loi tai len 2 tep cap nhat chuc nang tab quan tri loi o cam qt nap core mod thu vien",
      b: "Cả 3 trang (trang chủ, trang thi, quản trị) đã tách thành các tệp riêng (20–21/12): phần chung ở thư mục core/, từng phần chức năng ở mod/<tên phần>/, thư viện dùng chung ở thu-vien/.\n• Cả 3 trang dùng chung một kết nối Supabase trong core/hctp.js.\n• Trang quản trị nạp từng tab (soạn đề, ngân hàng, sổ điểm, lớp học, thông báo, tin nhắn, người dùng, môn học, dung lượng, trang chủ…) qua core/qt-nap.js. Một tab bị lỗi thì chỉ tab đó không chạy, góc dưới hiện ô cam \"Phần … đang tạm lỗi\", các tab khác vẫn dùng được.\n• Tệp phien.json ghi số phiên bản từng tệp. Sửa một phần chỉ cần tải tệp đó và phien.json, không phải tải lại cả trang.\n• Khi cần tắt gấp một phần bị lỗi: thêm mã phần vào mục \"tat\" trong phien.json (ví dụ [\"so-diem\"]).\n• Sau mỗi lần tải lên, chờ khoảng 10 phút để GitHub Pages cập nhật." },
    /* ---------- Sau giờ thi ---------- */
    { t: "Xem bảng điểm", go: "grade",
      k: "bang diem xem diem ket qua diem ca lop loc lop xem bai lam tung em chi tiet bai lam ma de",
      b: "Vào “Bảng điểm” ở cột trái (hoặc nút “Điểm” ở dòng đề), chọn đề. Bảng có điểm từng phần, tổng điểm, mã đề, số lần rời trang, thời gian nộp. Lọc theo lớp ở ô phía trên. Bấm “Xem bài” để xem từng câu em đã chọn. “Tải lại” để lấy điểm mới nhất." },
    { t: "Sửa điểm, ghi chú lỗi đề", go: "grade",
      k: "sua diem chinh diem cong diem tru diem ghi chu note loi de cau sai dap an sai linh dong cho diem phuc khao",
      b: "Trong Bảng điểm:\n• Sửa điểm tổng hoặc ghi chú: gõ vào ô rồi bấm ra ngoài là tự lưu.\n• Lọc theo môn: chọn ô Môn trước, rồi chọn đề.\n• Các thao tác với bài một em: bấm ⋯ cuối dòng hoặc chuột phải vào dòng.\n• Sửa điểm một câu: chọn “Sửa điểm từng câu” trong menu ⋯ của em, nhập điểm và ghi chú (ví dụ “lỗi đề”).\n• Câu bị sai cho cả lớp: chọn áp dụng cho mọi bài của đề.\n• Sửa đáp án trong đề rồi bấm “Chấm lại theo đáp án hiện tại”; điểm thầy đã sửa tay được giữ nguyên." },
    { t: "Chấm tự luận", go: "grade",
      k: "cham tu luan cham bai tu luan xem anh hoc sinh nop tep dinh kem nhan xet cho diem tu luan cho cham",
      b: "1. Vào Bảng điểm, chọn đề.\n2. Bấm “Chấm tự luận” (cả đề) hoặc bấm ✍️ ở dòng một em (hay chọn “Chấm tự luận” trong menu ⋯).\n3. Xem bài viết và tệp, ảnh đính kèm; nhập điểm và nhận xét từng câu.\n4. Lưu. Tổng điểm tự cộng lại. Bài còn chờ chấm được đánh dấu." },
    { t: "Xuất Excel bảng điểm", go: "grade",
      k: "xuat excel tai bang diem file diem nhap diem vnedu so diem luu diem xuat file",
      b: "Trong Bảng điểm, chọn đề, lọc lớp nếu cần, bấm “Xuất Excel”. File có họ tên, lớp, email, điểm từng phần, tổng điểm, số lần rời trang, ghi chú, để thầy chép sang sổ điểm." },
    { t: "In phiếu bài làm", go: "grade",
      k: "in phieu in bai lam luu ho so in an a4 nop truong luu tru minh chung pdf",
      b: "Trong Bảng điểm, lọc lớp cần in, bấm “In phiếu bài làm (lớp đang lọc)”. Mỗi em một trang A4: thông tin, mã đề, từng câu trả lời, điểm, ghi chú và chỗ ký. Trong hộp in chọn máy in, hoặc “Lưu dưới dạng PDF” để lưu hồ sơ." },
    { t: "Bảng xếp hạng, chúc mừng top 3", go: "grade",
      k: "bang xep hang xep hang top 3 vinh danh chuc mung nhac huy chuong buc phao giay cong bo chieu len lop ai cao diem nhat",
      b: "1. Bảng xếp hạng chỉ hiện ở trang thi, cho học sinh đã làm xong và nộp bài; trang quản trị không chiếu bảng này.\n2. Bảng chỉ ghi thứ hạng, họ tên, lớp và thời gian làm, không hiện điểm của từng bạn.\n3. Xếp theo bài tốt nhất của mỗi em; bằng nhau thì ai làm nhanh hơn đứng trước. Top 3 có bục huy chương, pháo giấy và nhạc vui (có nút tắt nhạc).\n4. Mặc định học sinh thấy bảng khi đề đóng. Muốn các em vừa nộp đã thấy ngay: vào Bảng điểm, chọn đề, tick “Học sinh đã nộp bài xem được xếp hạng ngay”." },
    { t: "Tên lớp viết hoa, viết thường", go: "hs",
      k: "lop viet hoa viet thuong 12c3 12C3 tach lop gop lop khoang trang ten lop",
      b: "Tên lớp được gộp tự động, không phân biệt chữ hoa, chữ thường và khoảng trắng: “12c3”, “12 C3” và “12C3” đều thành “12C3”. Áp dụng cho học sinh tự đăng ký, danh sách nhập từ Excel và dữ liệu cũ." },
    { t: "Thống kê và phân tích câu hỏi", go: "stats",
      k: "thong ke phan tich do kho do phan biet pho diem bieu do diem trung binh cau lam kem phuong an nhieu chat luong cau hoi bao cao",
      b: "Mục “Thống kê & phân tích” (hoặc nút “Phân tích” ở dòng đề):\n• Điểm trung bình từng phần, phổ điểm, các câu làm kém nhất.\n• Độ khó = tỉ lệ điểm đạt: trên 70% dễ, 30–70% vừa, dưới 30% khó.\n• Độ phân biệt (so nhóm 27% cao với 27% thấp): từ 0,4 tốt, 0,2–0,4 tạm, dưới 0,2 nên xem lại câu.\n• Phương án nhiễu kém: phương án sai dưới 5% học sinh chọn." },

    /* ---------- Học sinh ---------- */
    { t: "Thêm, đổi tên, xóa môn học", go: "mon",
      k: "mon hoc them mon moi doi ten mon xoa mon vat li hoa hoc sinh hoc ngu van tieng anh lich su dia li thu tu mon chon mon",
      b: "Mở “Môn học” ở cột trái (nhóm Hệ thống, chỉ quản trị).\n• Thêm: gõ tên môn rồi bấm “+ Thêm môn”.\n• Đổi tên: bấm “Đổi tên”; đề và câu hỏi cũ vẫn giữ nguyên.\n• Thứ tự: dùng ↑ ↓; thứ tự này dùng cho ô chọn môn và nút lọc môn ở trang thi.\n• Xóa: chỉ xóa được môn chưa có đề và chưa có câu trong ngân hàng (bảng có cột đếm sẵn)." },
    { t: "Phân quyền: Quản trị, Giáo viên, Học sinh", go: "users",
      k: "phan quyen quyen han ai duoc lam gi giao vien duoc lam gi hoc sinh duoc lam gi nguoi dung vai tro quan tri giao vien hoc sinh them giao vien thay co khac cap quyen khoa tai khoan mo khoa nang quyen admin user tai khoan giao vien rieng du lieu rieng",
      b: "Trang có 3 vai trò:\n• 🛡 Quản trị (thầy): quyền cao nhất, thấy mọi đề, mọi lớp, đổi bố cục và cấu trúc trang, bật tắt khung thông báo, phân quyền, thêm giáo viên, dọn dữ liệu.\n• 👩‍🏫 Giáo viên: vào trang quản trị nhưng chỉ thấy đề, ngân hàng câu, danh sách lớp và bảng điểm của riêng mình. Giáo viên được tạo lớp, thêm tài khoản học sinh, đặt lại mật khẩu học sinh, đăng thông báo và bài viết; KHÔNG được đổi bố cục trang chủ, bật tắt khung, tạo hay đặt lại tài khoản giáo viên, quản trị.\n• Gán môn dạy: ở dòng giáo viên bấm “Môn dạy”, tích một hay nhiều môn, bấm Lưu. Giáo viên đó chỉ soạn đề và câu ngân hàng ở các môn này, xem được đề và bảng điểm của mọi giáo viên cùng môn nhưng chỉ sửa, xóa đề của mình. Chưa tích môn nào thì như cũ (soạn mọi môn, chỉ thấy đề của mình). Quản trị luôn thấy hết.\n• 🎒 Học sinh: xem bài, làm bài, chơi trò chơi, nhắn tin cho giáo viên. Học sinh chưa có lớp là khách vãn lai (điểm không vào Sổ điểm).\nThêm thầy cô khác: bấm “➕ Thêm người dùng” và chọn vai trò Giáo viên; hoặc thầy cô đó tự đăng ký ở Trang chủ, rồi thầy mở “Người dùng & phân quyền” (cột trái, nhóm Hệ thống), tìm tên, bấm “Vai trò” → Giáo viên. Bấm “Khóa” để chặn đăng nhập (dữ liệu giữ nguyên), “Mở khóa” để cho vào lại. Không tự đổi vai trò hay khóa tài khoản của chính mình được." },
    { t: "Xóa người dùng, tự xóa tài khoản không hoạt động", go: "users",
      k: "xoa nguoi dung xoa tai khoan khong hoat dong lau khong dang nhap tu dong xoa tu xoa 365 ngay don du lieu nhat ky xoa sap bi xoa hoat dong lan cuoi xuat excel",
      b: "Ở “Người dùng & phân quyền” (nhóm Hệ thống, chỉ quản trị):\n• Cột “Hoạt động lần cuối” tính cả đăng nhập, làm bài, nhắn tin, soạn đề. Ô “Không hoạt động trên N ngày” lọc người lâu không vào.\n• Xóa tay: tích chọn (hoặc ô chọn tất cả ở đầu bảng) → “🗑 Xóa người dùng” → gõ XÓA. Bài làm, điểm, ảnh, tệp, tin nhắn của họ bị xóa theo, không khôi phục được. Đề của giáo viên bị xóa vẫn giữ. Không xóa được Quản trị và chính mình.\n• Trước khi xóa nên bấm “⬇ Xuất Excel trước” để lưu tên, lớp và điểm.\n• Tự xóa: tích “Tự xóa tài khoản không hoạt động quá … ngày” (mặc định 365, ít nhất 30) rồi bấm Lưu. Mặc định tắt. Chạy mỗi ngày lúc 2 giờ sáng, không xóa Quản trị; Giáo viên chỉ bị xóa khi tích “Gồm cả giáo viên”. Khi bật, khung hiện số tài khoản sắp bị xóa trong 30 ngày, bấm “Xem danh sách” để xem.\n• “📜 Nhật ký xóa tài khoản” ở cuối trang ghi lúc nào, ai xóa (hoặc tự xóa), bao nhiêu tài khoản." },
    { t: "Sửa trang chủ: chữ, menu, thứ tự khối, màu nền", go: "tc",
      k: "trang chu sua trang chu bo cuc giao dien trang chu menu khoi an hien keo tha thu tu mau nen chu chay gioi thieu khung chao nut the lo trinh chan trang footer facebook zalo xem truoc khoi phuc mac dinh doi moi 5 tieng code",
      b: "Mục “🏠 Trang chủ” (cột trái, nhóm Hệ thống, chỉ quản trị):\n• Bố cục: kéo ⠿ hoặc bấm ↑ ↓ để đổi thứ tự các khối, bỏ tích để ẩn khối.\n• Menu trên cùng: đổi tên, đổi thứ tự, ẩn mục.\n• Sửa chữ và liên kết của khung chào, 4 thẻ, Lộ trình, Về thầy, chân trang. Viết **Toán:** để in đậm.\n• Màu nền, câu giới thiệu, dải chữ chạy, đoạn code và số giờ tự đổi.\n• “👁 Xem trước” mở trang chủ ở tab mới, tự cập nhật khi sửa. Học sinh chỉ thấy sau khi bấm “Lưu”.\n• “Khôi phục mặc định” đưa trang chủ về như ban đầu." },
    { t: "Thêm khối mới vào trang chủ, nhân bản, xóa, dùng lại bản cũ", go: "tc",
      k: "them khoi khoi moi doan chu luoi the anh hinh youtube video nut code nhan ban xoa khoi ban luu cu hoan tac dung lai trang chu tu them",
      b: "Trong “🏠 Trang chủ”, phần Bố cục có hàng “➕ Thêm khối”: Đoạn chữ, Lưới thẻ (2, 3, 4 cột), Hình ảnh, Video YouTube, Hàng nút, Khung code.\n• Khối mới nằm cuối trang, kéo ⠿ để đưa lên chỗ muốn.\n• Mỗi khối tự thêm có ✏️ Sửa, ⧉ Nhân bản, 🗑 Xóa. Chọn được màu nền, khoảng cách, căn lề.\n• Ảnh: bấm “Tải ảnh lên” (ảnh tự nén) hoặc dán link https://. Video: dán link YouTube bất kỳ.\n• Khối có sẵn (khung chào, 4 thẻ, Lộ trình…) chỉ ẩn hiện và đổi chỗ, không xóa được.\n• “🕘 Các bản lưu trước” giữ 5 lần lưu gần nhất: Xem trước hoặc Dùng lại, rồi bấm Lưu.\nTrên iPad lưới tự về 2 cột, điện thoại 1 cột." },
    { t: "Danh sách học sinh theo lớp", go: "hs",
      k: "danh sach hoc sinh lop nhap danh sach import ten hoc sinh nhap lop import excel csv file mau them hoc sinh ghep email doi chieu ai chua lam bai si so",
      b: "Mục “Lớp học & học sinh” (cột trái, nhóm Lớp học), thẻ “📋 Danh sách lớp” (hoặc nút “👥 Nhập danh sách lớp” ở Danh sách đề):\n1. Bấm “Tải file mẫu” để có cột STT, Họ và tên, Lớp, Email, Ngày sinh.\n2. Bấm “Tải lên danh sách từ máy tính”, chọn file. Thiếu cột Lớp thì trang hỏi tên lớp.\n3. Thêm từng em bằng “+ Thêm học sinh”.\nHọc sinh tự đăng ký bằng đúng email trong danh sách sẽ được lấy họ tên, lớp theo danh sách. Chọn một đề ở ô đối chiếu để thấy em nào chưa làm." },
    { t: "Sửa thông tin, xóa danh sách lớp", go: "hs",
      k: "sua ten hoc sinh doi lop sua email xoa hoc sinh xoa danh sach lop cap nhat ho ten lop cho tai khoan sai ten",
      b: "Trong Danh sách học sinh:\n• Bấm “Sửa” ở dòng một em để đổi họ tên, lớp, email, ngày sinh.\n• “Cập nhật họ tên, lớp cho tài khoản”: sửa lại tài khoản các em đã đăng ký trước khi có danh sách.\n• “Xóa danh sách lớp này”: xóa danh sách của lớp đang chọn (tài khoản và bài làm của các em vẫn giữ).\n• “Xuất Excel”: tải danh sách." },
    { t: "Học sinh đăng ký và vào thi", go: "",
      k: "hoc sinh dang ky tao tai khoan dang nhap vao thi bat dau lam bai khong thay de quen mat khau email xac nhan nut bat dau",
      b: "1. Học sinh mở trang chủ, bấm Đăng ký: họ tên, lớp, email, mật khẩu (ít nhất 6 ký tự). Em có tài khoản thầy cô tạo sẵn thì bấm Đăng nhập, gõ email hoặc tên đăng nhập và mật khẩu 123456, rồi đổi mật khẩu mới.\n2. Vào menu Tin học → “Thi trắc nghiệm”.\n3. Chọn đề, nhập mã phòng nếu có, bấm Bắt đầu.\n4. Nộp xong, trang đưa em về trang chủ.\nKhông thấy đề: kiểm tra đề đã tick “Hiện đề cho học sinh”, đúng lớp, đã tới giờ mở. Đến giờ mở, nút Bắt đầu tự sáng, không cần tải lại trang." },
    { t: "Trang thi của học sinh có gì", go: "",
      k: "trang thi thi.html giao dien hoc sinh lam bai dong ho dem nguoc danh dau cau bang cau hoi nop bai danh sach de",
      b: "Trang thi (thi.html):\n• Danh sách đề lọc theo môn, lớp; nút Bắt đầu, Thi lần 2, Xem xếp hạng (chỉ khi em đã nộp bài).\n• Khi làm: đồng hồ đếm ngược theo giờ máy chủ, bảng số câu để nhảy nhanh, câu đã làm được tô màu.\n• Mỗi câu trả lời được lưu ngay.\n• Rời trang bị cảnh báo và đếm.\n• Phần tự luận có ô gõ và nút đính kèm tệp, ảnh.\n• Nộp bài có hộp xác nhận; nộp xong về trang chủ." },
    { t: "Tài khoản học sinh, quên mật khẩu", go: "hs",
      k: "tai khoan hoc sinh quen mat khau doi mat khau tao san tai khoan cho hoc sinh hoc sinh quen mat khau khong dang nhap duoc",
      b: "Học sinh tự đăng ký bằng email của mình. Em nào quên mật khẩu: thầy vào Danh sách học sinh → thẻ “🔑 Tài khoản học sinh”, bấm “Đặt lại MK” ở dòng của em đó. Mật khẩu về 123456, lần đăng nhập sau em phải đặt mật khẩu mới. Tạo sẵn tài khoản cho cả lớp: thẻ “🔑 Tài khoản học sinh” → “➕ Thêm học sinh” (thêm một em, dán danh sách hoặc tải file Excel/CSV), không cần email, chỉ cần tên đăng nhập; xem mục “Thêm người dùng: từng người hoặc nhiều người”." },
    { t: "Đặt lại mật khẩu học sinh về 123456", go: "hs",
      k: "dat lai mat khau reset mat khau reset password hoc sinh mat khau mac dinh 123456 quen mat khau doi mat khau cho hoc sinh cap lai mat khau",
      b: "1. Vào “Danh sách học sinh” ở cột trái (nhóm Lớp học), bấm thẻ “🔑 Tài khoản học sinh”.\n2. Chọn lớp; tick ô từng em, hoặc ô ở dòng tên lớp để chọn cả lớp.\n3. Bấm “🔑 Đặt lại mật khẩu” (hoặc nút “Đặt lại MK” trên một dòng), xác nhận.\nMật khẩu về 123456 và em đó bị đăng xuất. Lần đăng nhập sau, trang buộc em đặt mật khẩu mới (gợi ý: ít nhất 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt như ! @ # $ %); trong lúc chờ, dòng của em có nhãn “Chờ đổi mật khẩu”. Bài làm không bị ảnh hưởng.\nGiáo viên và quản trị đều đặt lại được mật khẩu học sinh. Giáo viên không đặt lại được tài khoản giáo viên, quản trị; quản trị làm việc đó ở “Người dùng & phân quyền”." },
    { t: "Xóa tài khoản học sinh", go: "hs",
      k: "xoa hoc sinh xoa tai khoan hoc sinh xoa nhieu hoc sinh xoa hang loat tai khoan don dep hoc sinh nghi hoc chuyen lop",
      b: "1. Vào “Danh sách học sinh” → thẻ “🔑 Tài khoản học sinh”, chọn lớp.\n2. Tick các em cần xóa (ô ở dòng tên lớp chọn cả lớp), bấm “🗑 Xóa tài khoản”, hoặc nút “Xóa” trên một dòng.\n3. Hộp xác nhận cho biết số bài đã nộp sẽ mất; gõ chữ XÓA rồi bấm “Xóa vĩnh viễn”.\nXóa tài khoản là xóa luôn bài làm, điểm của em đó và không khôi phục được, nên thầy xuất hoặc in kết quả trước. Chỉ xóa được tài khoản học sinh, không xóa được tài khoản giáo viên. Tên em trong Danh sách lớp vẫn giữ." },

    /* ---------- Mới 18/12: lớp học, người dùng, thông báo, bài đăng, tin nhắn, dung lượng, cài ứng dụng ---------- */
    { t: "Tạo lớp và xếp học sinh vào lớp", go: "hs",
      k: "tao lop them lop moi lop hoc xep lop xep hoc sinh vao lop dua hoc sinh vao lop phan lop chuyen lop bo khoi lop doi ten lop xoa lop 10a1 khoi nam hoc buoc 1 buoc 2 gan lop",
      b: "Mở “Lớp học & học sinh” (cột trái), thẻ “🏫 Lớp học”:\n1. Bước 1 · Tạo lớp: gõ tên lớp (ví dụ 10A1), khối tự nhận theo tên, năm học điền sẵn; bấm “➕ Tạo lớp”.\n2. Bước 2 · Xếp học sinh vào lớp: chọn lớp đích, tích các em (lọc theo lớp hoặc gõ tên để tìm; ô ở dòng tiêu đề chọn tất cả), bấm “🏫 Đưa … em vào lớp”. Ở một lớp có nút “🧑‍🎓 Xếp học sinh vào lớp này”.\n• “Bỏ khỏi lớp”: em đó thành khách vãn lai (không mất tài khoản, không mất điểm).\n• “✎ Đổi tên”: tên lớp trong tài khoản, danh sách lớp và Sổ điểm đổi theo.\n• “🗑 Xóa lớp”: chỉ xóa tên lớp; học sinh trong lớp thành chưa có lớp.\nXếp vào lớp xong, điểm bài làm của em tự vào Sổ điểm của lớp đó. Giáo viên và quản trị đều làm được." },
    { t: "Khách vãn lai: học sinh chưa có lớp", go: "hs",
      k: "khach vang lai khach hoc sinh chua co lop khong co lop khong can lop nguoi chua dang nhap diem khong vao so diem dong bo diem so diem lop tu do hoc sinh truong khac",
      b: "Học sinh chưa được xếp lớp (hoặc người chưa đăng nhập) là khách vãn lai:\n• Vẫn làm bài, luyện tập, chơi trò chơi và xem điểm của mình.\n• Điểm KHÔNG vào Sổ điểm của lớp nào.\n• Khi thầy cô xếp em vào lớp (Lớp học & học sinh → 🏫 Lớp học → Bước 2), các bài sau tự đồng bộ vào Sổ điểm lớp đó.\nNgười chưa đăng nhập chơi trò chơi vẫn thấy điểm, nhưng điểm không được lưu." },
    { t: "Thêm người dùng: từng người hoặc nhiều người", go: "hs",
      k: "them nguoi dung them hoc sinh tao tai khoan tao tai khoan hang loat tao nhieu tai khoan cap tai khoan nhap excel csv dan danh sach them mot em them giao vien ten dang nhap khong can email khong co email mat khau dau 123456 tai khoan cho ca lop",
      b: "Giáo viên: “Lớp học & học sinh” → thẻ “🔑 Tài khoản học sinh” → “➕ Thêm học sinh”. Quản trị: “Người dùng & phân quyền” → “➕ Thêm người dùng” (thêm được cả giáo viên).\n• Thêm một em: điền Họ và tên, Email hoặc tên đăng nhập, Lớp, bấm Tạo tài khoản.\n• Thêm nhiều em: dán danh sách, mỗi dòng “Họ và tên; email hoặc tên đăng nhập; lớp”, hoặc bấm “Tải lên file Excel/CSV” (cột Họ và tên, Lớp, Email hoặc Tên đăng nhập; kéo thả file vào được).\n• Không cần email: chỉ cần tên đăng nhập (chữ thường không dấu, số, dấu chấm, gạch; 3–30 ký tự), ví dụ an.nguyen. Học sinh đăng nhập bằng đúng tên đó.\n• Mật khẩu đầu mặc định 123456; lần đầu đăng nhập các em phải đổi mật khẩu mới.\n• Cột Kết quả báo dòng nào tạo được, dòng nào lỗi (trùng tên đăng nhập, lớp chưa có…). Lớp phải được tạo trước ở thẻ 🏫 Lớp học.\nGiáo viên chỉ tạo được tài khoản học sinh." },
    { t: "Đăng nhập bằng tên đăng nhập (không có email)", go: "",
      k: "dang nhap bang ten dang nhap ten dang nhap username khong co email hoc sinh khong co email o email hoac ten dang nhap hs.hoccungthayphong.local dang nhap khong duoc",
      b: "Ô đăng nhập ghi “Email hoặc tên đăng nhập”. Học sinh có tên đăng nhập (ví dụ an.nguyen) chỉ cần gõ tên đó, không cần gõ @…: trang tự hiểu. Em có email thì gõ email như cũ.\nKhông đăng nhập được: kiểm tra gõ đúng chữ thường, không dấu; quên mật khẩu thì thầy cô đặt lại về 123456." },
    { t: "Mật khẩu mạnh, đổi mật khẩu lần đầu", go: "hs",
      k: "mat khau manh ky tu dac biet doi mat khau lan dau bat doi mat khau 123456 phai doi mat khau quy tac mat khau chu hoa chu thuong so vi du mat khau an toan cho doi mat khau",
      b: "Tài khoản mới hoặc vừa được đặt lại có mật khẩu 123456 và nhãn “Chờ đổi mật khẩu”. Lần đăng nhập đầu, trang buộc em đặt mật khẩu mới rồi mới vào được.\nMật khẩu mạnh nên có:\n• Ít nhất 8 ký tự.\n• Chữ hoa, chữ thường, chữ số.\n• Ký tự đặc biệt như ! @ # $ %.\nVí dụ kiểu: Hoa@Tim2026, MayXanh#88, Sao!Bang24 (đừng dùng đúng các ví dụ này). Ký tự đặc biệt làm mật khẩu khó đoán hơn rất nhiều. Không dùng tên, ngày sinh, 12345678." },
    { t: "Thông báo cho học sinh", go: "tb",
      k: "thong bao dang thong bao gui thong bao thong bao lop thong bao chung ghim thong bao het han khung thong bao ben phai chuong thong bao tren dien thoai bat tat khung thong bao an khung thong bao sua xoa thong bao nhac lich",
      b: "Mở “Thông báo & bài đăng” (cột trái), phần Thông báo:\n1. Gõ Tiêu đề (tối đa 150 ký tự) và Nội dung (tối đa 2000 ký tự).\n2. “Gửi cho”: Chung (mọi người) hoặc một lớp.\n3. Tích “Ghim” để thông báo luôn nằm trên cùng; chọn “Hết hạn” nếu muốn tự ẩn sau một ngày.\n4. Bấm Đăng thông báo.\nTrên máy tính, thông báo hiện ở khung bên phải trang chủ; trên điện thoại hiện ở nút chuông 🔔 (có số tin mới). Học sinh chỉ thấy thông báo chung và thông báo của lớp mình.\nQuản trị bật/tắt cả khung bằng ô “Hiện khung thông báo”. Giáo viên sửa, xóa được thông báo của mình; quản trị sửa, xóa được tất cả." },
    { t: "Bộ đếm lượt ghé thăm trên trang chủ", go: "tb",
      k: "bo dem luot ghe tham luot xem luot truy cap dem luot bat tat bo dem an bo dem cong them luot cu chinh so luot hom nay so nguoi vao trang",
      b: "Chỉ quản trị: mở “Thông báo & bài đăng”, thẻ “Bộ đếm lượt ghé thăm trên trang chủ”:\n1. Gạt “Hiện bộ đếm ở chân trang chủ” để bật hoặc tắt.\n2. Tích “Hiện cả số lượt hôm nay” nếu muốn hiện thêm số hôm nay.\n3. Ô “Cộng thêm số lượt”: thêm lượt cũ trước khi có bộ đếm, số âm để bớt.\n4. Bấm “Lưu bộ đếm”.\nMỗi trình duyệt được đếm một lượt mỗi ngày. Máy chủ chỉ lưu tổng theo ngày, không lưu ai ghé thăm." },
    { t: "Bài đăng trên trang chủ (ảnh, tóm tắt, XEM CHI TIẾT)", go: "tb",
      k: "bai dang viet bai bai viet tin tuc dang bai trang chu anh bai dang tom tat xem chi tiet the bai viet anh ben trai ghim bai cong khai an bai sua bai xoa bai dinh dang in dam chen lien ket",
      b: "Mở “Thông báo & bài đăng”, chọn Loại nội dung là Bài viết:\n1. Gõ Tiêu đề, Tóm tắt (vài câu hiện trên thẻ) và Nội dung (in đậm, nghiêng, danh sách, liên kết…).\n2. Ảnh: bấm “Chọn ảnh” hoặc “Chụp ảnh” (ảnh tự nén nhỏ), hoặc dán link ảnh https://.\n3. Tích “Công khai” để mọi người xem; “Ghim” để bài nằm đầu.\n4. Bấm Đăng.\nTrên trang chủ mỗi bài là một thẻ: ảnh bên trái, tiêu đề và tóm tắt bên phải, nút “XEM CHI TIẾT” mở toàn bài. Trên điện thoại ảnh nằm trên, chữ ở dưới. Giáo viên và quản trị đều đăng được; chỉ sửa, xóa bài của mình (quản trị sửa được tất cả)." },
    { t: "Học sinh nhắn tin cho giáo viên (ngoài giờ thi)", go: "",
      k: "nhan tin tin nhan chat hoc sinh nhan giao vien hoi thay co chon giao vien bieu tuong cam xuc emoji tha cam xuc tha tim gui anh dang soan tin da xem tra loi tin nhan chat ngoai gio thi",
      b: "Học sinh đã đăng nhập bấm 💬 để nhắn giáo viên:\n1. Chọn giáo viên muốn hỏi (danh sách ghi môn dạy).\n2. Gõ tin; bấm 😀 để chèn biểu tượng cảm xúc; bấm 📷 để gửi ảnh (ảnh tự nén nhỏ, tối đa 2 MB).\n3. Giữ hoặc rê chuột lên một tin để thả cảm xúc 👍 ❤️ 😂 😮 😢.\nKhi bên kia đang gõ, khung hiện “đang soạn tin…”; tin đã được đọc có chữ “Đã xem”. Chỉ học sinh và giáo viên trong cuộc trò chuyện đọc được tin. Khung “Hỏi giáo viên” lúc đang thi cũng có biểu tượng cảm xúc, thả cảm xúc và gửi ảnh." },
    { t: "Ai đang online", go: "home",
      k: "dang online ai dang online nguoi dang truy cap hoc sinh dang lam gi dang lam bai dang choi so nguoi online khung online truc tuyen",
      b: "Khung “Đang online” ở màn Tổng quan của trang quản trị cho biết ai đang mở trang (học sinh, giáo viên, khách) và đang làm gì, ví dụ đang làm một đề hay đang chơi trò chơi. Danh sách tự cập nhật, không lưu lại lịch sử. Người chưa đăng nhập hiện là “Khách”." },
    { t: "Dung lượng đã dùng, cảnh báo 80%", go: "dl",
      k: "dung luong da dung dung luong con lai canh bao 80 phan tram day bo nho het cho 500mb 1gb goi mien phi kiem tra dung luong csdl anh tep",
      b: "Mở “Dung lượng & lưu trữ” (cột trái, chỉ quản trị; Tổng quan cũng có ô “Dung lượng đã dùng”). Có hai thanh đo:\n• Dữ liệu (đề, câu hỏi, bài làm, tài khoản): gói miễn phí 500 MB.\n• Ảnh, tệp: gói miễn phí 1 GB.\nKhi một thanh vượt 80%, trang hiện “⚠️ Đã dùng hơn 80%” và nhắc thầy lưu trữ cuối học kỳ rồi dọn dữ liệu kỳ cũ. Ảnh được nén tự động nên dung lượng tăng rất chậm." },
    { t: "Lưu trữ cuối học kỳ và dọn dữ liệu kỳ cũ", go: "dl",
      k: "luu tru cuoi hoc ky luu tru bang diem don du lieu ky cu xoa du lieu cu xoa bai lam cu xoa anh cu tai zip xuat excel hoc ky 1 hoc ky 2 cuoi nam giai phong dung luong",
      b: "Mở “Dung lượng & lưu trữ” → “Lưu trữ cuối học kỳ”:\n1. Chọn mốc lưu trữ (ví dụ Học kỳ I năm học…, hoặc chọn ngày): trang đếm số bài làm, ảnh, tệp nộp trước ngày đó.\n2. Bấm “Xuất bảng điểm ra Excel” và mở file kiểm tra.\n3. Bấm “Tải ảnh, tệp bài làm (.zip)” để giữ ảnh tự luận trên máy.\n4. “Dọn dữ liệu kỳ cũ”: gõ XÓA để xác nhận. Ảnh, tệp và bài làm của kỳ cũ bị xóa vĩnh viễn.\nLuôn giữ nguyên: tài khoản, danh sách lớp, đề thi, ngân hàng câu hỏi, Sổ điểm. Nút dọn chỉ mở khi bước 2 và 3 đã tải xong." },
    { t: "Nén ảnh tự động", go: "",
      k: "nen anh tu dong anh nhe giam dung luong anh webp jpg anh qua lon anh mo anh chup dien thoai kich thuoc anh",
      b: "Mọi ảnh tải lên trang đều được nén ngay trên máy trước khi gửi: ảnh tự luận, ảnh bài đăng, ảnh trong tin nhắn. Ảnh được thu nhỏ cạnh dài về khoảng 1600 điểm ảnh và lưu dạng WebP (máy cũ thì JPEG), thường chỉ còn 150–400 KB mà vẫn rõ chữ. Ảnh đã nhỏ (dưới 200 KB) giữ nguyên. Thầy cô và học sinh không phải làm gì thêm." },
    { t: "Cài ứng dụng trên điện thoại, máy tính, iPhone", go: "",
      k: "cai ung dung cai app tai app apk app android bung ra trang web mo ra trang web zalo ung dung dien thoai app tren may tinh them vao man hinh chinh them vao mh chinh iphone ipad safari android chrome edge pwa bieu tuong man hinh ch play app store",
      b: "Trang cài được thành ứng dụng, miễn phí, không qua CH Play hay App Store:\n• Android (nên dùng): app Android (.apk) tải ở trang cai-app.html (nút “Tải app Android”). App mở thẳng trang chủ, nhớ đăng nhập, chưa đăng nhập thì tự hiện khung đăng nhập. Tệp .apk do GitHub Actions dựng (workflow “Tạo app Android”, mục Actions của kho), đặt ở Releases → app-android. Muốn dựng lại: Actions → Tạo app Android → Run workflow; bản dựng lại có chữ ký mới nên HS phải gỡ app cũ rồi cài lại (nội dung web vẫn tự cập nhật, ít khi cần dựng lại).\n• Android (cách khác, Chrome): bấm ⋮ → “Cài đặt ứng dụng” → Cài đặt.\n• Máy tính (Chrome, Edge): bấm biểu tượng cài ở cuối thanh địa chỉ → Cài đặt.\n• iPhone, iPad: phải mở bằng Safari, bấm nút Chia sẻ → “Thêm vào MH chính” → Thêm. Mở từ Zalo, Messenger hay Chrome rồi cài thì biểu tượng chỉ mở ra trang web thường; trang cai-app.html tự nhắc HS mở bằng Safari. Trang chủ trên iPhone Safari hiện gợi ý cài nhỏ, tối đa 1 lần mỗi 7 ngày.\nỞ trang chủ, nút Hỗ trợ (góc phải dưới) và thẻ tài khoản có mục “📲 Cài ứng dụng”; trang hướng dẫn có hình từng bước là cai-app.html. Ứng dụng tự cập nhật khi có mạng; mất mạng sẽ hiện “Không có mạng”." },

    /* ---------- Trang chủ ---------- */
    { t: "Hình và thông tin thẻ trò chơi trên trang chủ", go: "tc",
      k: "hinh tro choi anh tro choi doi hinh the tro choi anh the hinh the game sua tro choi them tro choi xoa tro choi an tro choi vua hoc vua choi bai giang trang chu sua bai giang lien ket choi ngay",
      b: "Chỉ quản trị: mở tab “Trang chủ”, kéo xuống thẻ “🎮 Trò chơi và bài giảng ở trang chủ”:\n1. Ô lọc chọn Trò chơi, Bài giảng hoặc Tất cả.\n2. Bấm “🖼 Đổi hình” ở dòng trò chơi, chọn ảnh: ảnh tự thu về khung 16:9 (480×270) và lưu ngay.\n3. Bấm ✏️ để sửa tên, loại, lớp, mô tả, liên kết, tích “Hiện trên trang chủ” để ẩn hoặc hiện, chọn hoặc bỏ hình, rồi bấm “💾 Lưu”.\n4. Bấm “➕ Thêm mục mới” để thêm trò chơi hoặc bài giảng; bấm 🗑 để xóa thẻ (trò chơi gốc ở liên kết vẫn còn).\nMỗi mục lưu ngay vào bảng bai_hoc, không cần bấm Lưu trang chủ. Hình hiện ở đầu mỗi thẻ mục “Vừa học vừa chơi”; thẻ chưa có hình vẫn hiện bình thường." },
    { t: "Thêm bài giảng hoặc trò chơi lên trang chủ", go: "",
      k: "them bai giang them tro choi dang bai len trang chu canva google drive youtube wordwall blooket lien ket bai hoc xoa bai giang",
      b: "1. Đăng nhập trang chủ bằng tài khoản giáo viên.\n2. Vào mục Bài giảng (menu Tin học hoặc Toán).\n3. Ở khung “Thêm bài giảng hoặc trò chơi” (chỉ thầy thấy): nhập tiêu đề, mô tả, loại, lớp, liên kết (Canva, Drive, YouTube, Wordwall, Blooket…).\n4. Bấm “Thêm vào trang”.\nMỗi bài có nút “Xóa” chỉ thầy thấy. Dữ liệu lưu ở bảng bai_hoc." },
    { t: "Luyện tập, công cụ, hoạt động, liên hệ ở trang chủ", go: "",
      k: "luyen tap trang chu bo cau hoi 5 cau cong cu doi he dem nhi phan thap luc phan pomodoro hoat dong cong dan so cuoc thi ai mos minecraft lien he hoi thay tin nhan",
      b: "• Luyện tập: các bộ 5 câu từ Biết đến Vận dụng, có điểm và lời giải, không cần đăng nhập.\n• Công cụ: Đổi hệ đếm (nhị phân, thập phân, thập lục phân) và Đồng hồ Pomodoro (học 25 phút, nghỉ 5 phút).\n• Hoạt động: Hành trình Công dân Số, Ôn luyện cuộc thi AI, Chứng chỉ MOS, CLB Lập trình Minecraft.\n• Liên hệ “Hỏi thầy”: học sinh soạn tin, bấm sao chép rồi tự gửi thầy qua email hoặc Zalo; trang không tự gửi thư." },
    { t: "Game Hành trình làm muối 3D", go: "",
      k: "game tro choi lam muoi hanh trinh lam muoi 3d lien hoan phim khoa hoc choi game xoa game du lieu game",
      b: "Game ở thư mục tro-choi/lam-muoi/ của trang web, ghi kết quả vào một dự án Supabase riêng (không chung với đề thi). Khi học sinh chơi xong, thầy nhắn để xóa game và dữ liệu của game." },

    /* ---------- Sự cố thường gặp ---------- */
    { t: "Sự cố thường gặp", go: "",
      k: "loi su co khong duoc bi loi trang trang khong tai duoc khong luu duoc hoc sinh khong vao duoc khong thay nut bat dau xu ly loi thong bao loi",
      b: "• Học sinh không thấy đề: kiểm tra tick “Hiện đề cho học sinh”, lớp của đề, giờ mở.\n• Nút Bắt đầu chưa sáng: chưa tới giờ mở; tới giờ nút tự sáng.\n• Báo hết số lần làm: tăng “Số lần được làm” hoặc bấm “Mở lại” cho em đó.\n• Đọc file Word thiếu câu: kiểm tra mỗi câu bắt đầu bằng “Câu …” và phương án A. B. C. D.\n• Sửa đề xong mà điểm cũ: bấm “Chấm lại theo đáp án hiện tại”.\n• Trang trắng hoặc lỗi lạ: tải lại trang (Ctrl+F5) rồi đăng nhập lại." },
    { t: "Sửa giao diện hoặc mã nguồn trang", go: "",
      k: "sua giao dien doi mau doi chu sua ma nguon cap nhat trang web github sua file html them chuc nang moi",
      b: "Mã nguồn nằm ở kho GitHub thitructuyenys/hoc-cung-thay-phong: index.html (trang chủ), thi.html, quan-tri.html, thư mục tro-choi. Sửa file trên GitHub và lưu thì vài phút sau GitHub Pages cập nhật trang. Muốn thêm chức năng, thầy nhắn em trong Claude Duet." }
  ];

  /* Từ gần nghĩa: mỗi từ thầy gõ được hiểu thêm các từ bên phải */
  var DN = {
    "upload": "tai len nhap", "import": "nhap", "tai": "nhap", "len": "nhap", "doc": "word", "docx": "word", "xls": "excel", "xlsx": "excel", "sheet": "excel", "sheets": "excel",
    "hs": "hoc sinh", "gv": "giao vien", "kq": "ket qua diem", "ket": "diem", "qua": "diem", "diem": "bang diem", 
    "cau": "cau hoi", "dap": "dap an", "bo": "xoa", "chinh": "sua", "doi": "sua",
    "copy": "sao chep nhan ban", "nhan": "nhan ban", "ban": "nhan ban", "link": "chep link", "zalo": "chep link",
    "gio": "thoi gian", "phut": "thoi gian", "han": "dong de", "deadline": "dong de", "het": "tu nop",
    "tron": "tron de ma de", "gian": "chong gian lan", "lan": "chong gian lan roi trang", "tab": "roi trang", "thoat": "roi trang", "google": "roi trang",
    "xep": "xep hang", "hang": "xep hang", "top": "xep hang", "nhac": "xep hang", "vinh": "xep hang",
    "in": "in phieu", "pdf": "in phieu", "xuat": "xuat excel", "vnedu": "xuat excel",
    "thong": "thong ke", "tich": "phan tich", "kho": "do kho",
    "ngan": "ngan hang", "lop": "lop danh sach", "danh": "danh sach", "sach": "danh sach",
    "mat": "mat dien mat mang", "dien": "mat dien tra loi ngan", "mang": "mat mang", "sap": "mat dien",
    "anh": "hinh anh", "hinh": "hinh anh", "nen": "nen anh", "cong": "cong thuc", "thuc": "cong thuc", "toan": "cong thuc", "latex": "cong thuc",
    "luyen": "luyen tap", "tap": "luyen tap", "game": "tro choi", "choi": "tro choi", "muoi": "lam muoi",
    "supabase": "du lieu", "csdl": "du lieu", "database": "du lieu", "github": "trang web", "web": "trang web", "website": "trang web",
    "quyen": "phan quyen", "bao": "bao mat",
    "loi": "su co", "bug": "su co", "hu": "su co",
    "giam": "giam sat", "sat": "giam sat", "theo": "giam sat",
    "reset": "dat lai mat khau", "password": "mat khau", "pass": "mat khau", "mk": "mat khau", "username": "ten dang nhap", "account": "tai khoan",
    "app": "ung dung cai", "pwa": "ung dung cai", "install": "cai ung dung", "iphone": "cai ung dung", "ipad": "cai ung dung", "android": "cai ung dung",
    "chat": "nhan tin", "inbox": "tin nhan", "emoji": "bieu tuong cam xuc", "icon": "bieu tuong cam xuc",
    "online": "dang online", "khach": "khach vang lai", "class": "lop hoc", "post": "bai dang", "news": "bai dang", "chuong": "thong bao", "ghim": "thong bao",
    "luu": "luu tru", "tru": "luu tru", "zip": "luu tru", "webp": "nen anh"
  };

  function bo(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9,. ]+/g, " "); }
  var STOP = { "the": 1, "nao": 1, "lam": 1, "sao": 1, "cho": 1, "toi": 1, "cua": 1, "va": 1, "la": 1, "co": 1, "duoc": 1, "o": 1, "de": 0, "a": 1, "nhu": 1, "thi": 0, "minh": 1, "em": 1, "thay": 1, "can": 1, "muon": 1, "giup": 1, "voi": 1, "trong": 1, "tren": 1 };
  TL.forEach(function (a) { a._t = bo(a.t); a._k = bo(a.t + " " + a.k); a._b = bo(a.b); });
  var IDF = {};
  function idf(x) {
    if (IDF[x] == null) { var re = new RegExp("(^| )" + x + "( |$)"), df = 0; TL.forEach(function (a) { if (re.test(a._k) || re.test(a._b)) df++; }); IDF[x] = Math.max(0.25, Math.log((TL.length + 1) / (df + 1))) ; }
    return IDF[x];
  }
  function tim(q) {
    var w = bo(q).split(/[ ,.]+/).filter(function (x) { return x.length > 1 && !STOP[x]; });
    if (!w.length) return [];
    var bi = []; for (var i = 0; i + 1 < w.length; i++) bi.push(w[i] + " " + w[i + 1]);
    var them = [], bi2 = [];
    w.forEach(function (x) { if (DN[x]) { var p = DN[x].split(" "); p.forEach(function (y) { if (y && w.indexOf(y) < 0 && them.indexOf(y) < 0) them.push(y); }); if (p.length > 1) bi2.push(DN[x]); } });
    function diem(a, ds, nang) {
      var s = 0;
      ds.forEach(function (x) { var re = new RegExp("(^| )" + x + "( |$)"), g = nang * idf(x); if (re.test(a._k)) s += 3 * g; else if (x.length > 2 && a._k.indexOf(x) >= 0) s += 1.5 * g; if (re.test(a._b)) s += 1 * g; });
      return s;
    }
    return TL.map(function (a) {
      var s = diem(a, w, 1) + diem(a, them, 0.4);
      bi.forEach(function (x) { if (a._k.indexOf(x) >= 0) s += 5; else if (a._b.indexOf(x) >= 0) s += 2; });
      bi2.forEach(function (x) { if (a._k.indexOf(x) >= 0) s += 2.5; });
      var qq = bo(q).replace(/\s+/g, " ").trim(); if (qq.length > 3 && (" " + a._t + " ").indexOf(" " + qq + " ") >= 0) s += 6;
      return { a: a, s: s / Math.sqrt(w.length) };
    }).filter(function (r) { return r.s >= 3; }).sort(function (x, y) { return y.s - x.s; }).slice(0, 3);
  }

  var CSS = ".tl-fab{position:fixed;right:18px;bottom:18px;z-index:70;border:0;border-radius:999px;background:var(--brand);color:var(--brand-ink);font:700 .95rem var(--font);padding:12px 16px;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer;display:flex;gap:8px;align-items:center}" +
    ".tl-box{position:fixed;right:18px;bottom:18px;z-index:71;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 90px));background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.28);display:flex;flex-direction:column;overflow:hidden;font-family:var(--font)}" +
    ".tl-hd{background:var(--brand);color:var(--brand-ink);padding:10px 12px;display:flex;align-items:center;gap:8px}.tl-hd b{flex:1;font-size:1rem}.tl-hd small{display:block;font-weight:500;opacity:.85;font-size:.75rem}" +
    ".tl-hd button{background:transparent;border:1.5px solid rgba(255,255,255,.45);color:inherit;border-radius:8px;padding:2px 9px;cursor:pointer;font-weight:700}" +
    ".tl-ms{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px;background:var(--bg)}" +
    ".tl-m{max-width:88%;padding:9px 12px;border-radius:14px;white-space:pre-line;line-height:1.5;font-size:.92rem;overflow-wrap:anywhere}" +
    ".tl-m.u{align-self:flex-end;background:var(--brand);color:var(--brand-ink);border-bottom-right-radius:4px}.tl-m.b{align-self:flex-start;background:var(--surface);border:1px solid var(--line);border-bottom-left-radius:4px}" +
    ".tl-m.b h4{margin:0 0 4px;font-size:.93rem;color:var(--brand)}.tl-m.b .tl-go{margin-top:6px;border:1.5px solid var(--brand);background:transparent;color:var(--brand);border-radius:8px;padding:3px 10px;font-weight:700;cursor:pointer;font-size:.84rem}" +
    ".tl-m.b .tl-more{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.tl-ch{border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:4px 11px;font-size:.82rem;font-weight:600;cursor:pointer}.tl-ch:hover{border-color:var(--brand);color:var(--brand)}" +
    ".tl-m.cho{color:var(--muted);font-style:italic}" +
    ".tl-in{display:flex;gap:6px;padding:10px;border-top:1px solid var(--line);background:var(--surface)}.tl-in textarea{flex:1;resize:none;height:42px;max-height:110px;padding:9px 11px;border:1.5px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-size:.92rem}" +
    ".tl-in button{border:0;border-radius:12px;background:var(--brand);color:var(--brand-ink);font-weight:700;padding:0 14px;cursor:pointer}.tl-in button:disabled{opacity:.5}" +
    ".tl-nt{font-size:.72rem;color:var(--muted);padding:0 12px 8px;background:var(--surface)}" +
    "@media print{.tl-fab,.tl-box{display:none!important}}";

  var opts = {}, box, ms, ta, sendBtn, fab;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function cuon() { ms.scrollTop = ms.scrollHeight; }
  function chip(txt, onClick) { var c = el("button", "tl-ch", txt); c.type = "button"; c.addEventListener("click", onClick || function () { hoi(txt); }); return c; }
  function themU(t) { ms.appendChild(el("div", "tl-m u", t)); cuon(); }
  function themBai(a, ghi) {
    var m = el("div", "tl-m b"); if (ghi) m.appendChild(el("div", "", ghi));
    m.appendChild(el("h4", "", a.t)); m.appendChild(el("div", "", a.b));
    if (a.go !== "" && opts.mo && coMuc(a.go)) { var g = el("button", "tl-go", "Mở mục này"); g.type = "button"; g.addEventListener("click", function () { opts.mo(a.go); if (window.innerWidth < 700) dong(); }); m.appendChild(g); }
    ms.appendChild(m); cuon(); return m;
  }
  function coMuc(v) { if (!document.querySelector(".side")) return true; var b = document.querySelector('.side button[data-v="' + v + '"]'); return !!b && !b.hidden; }
  function themChu(t, them) { var m = el("div", "tl-m b", t); if (them) m.appendChild(them); ms.appendChild(m); cuon(); return m; }
  function goiY(ds) { var w = el("div", "tl-more"); ds.forEach(function (a) { w.appendChild(chip(a.t, function () { themU(a.t); themBai(a); })); }); return w; }

  function traLoiSan(q) {
    var dung1 = TL.filter(function (a) { return a.t === q; })[0];
    if (dung1) { themBai(dung1); return; }
    var kq = tim(q);
    if (!kq.length) {
      var d = ["Tạo đề mới", "Nhập đề từ file Word (mẫu Azota)", "Sửa điểm, ghi chú lỗi đề", "Danh sách học sinh theo lớp", "Trang web gồm những trang nào"].map(function (t) { return TL.filter(function (a) { return a.t === t; })[0]; }).filter(Boolean);
      themChu("Em chưa tìm thấy mục nào khớp câu hỏi này trong tài liệu hướng dẫn. Thầy thử hỏi bằng từ khác, hoặc chọn một chủ đề:", goiY(d)); return;
    }
    var m = themBai(kq[0].a);
    if (kq.length > 1) { var t = el("div", "", "Có thể thầy cũng cần:"); t.style.marginTop = "8px"; t.style.fontSize = ".82rem"; t.style.color = "var(--muted)"; m.appendChild(t); m.appendChild(goiY(kq.slice(1).map(function (r) { return r.a; }))); }
  }

  function taiLieu() { return TL.map(function (a) { return "## " + a.t + "\n" + a.b; }).join("\n\n"); }

  function hoi(q) {
    q = String(q || "").trim(); if (!q) return;
    themU(q); ta.value = ""; traLoiSan(q);
  }

  var note;
  function capNhatNote() { if (note) note.textContent = "Trợ lý trả lời từ tài liệu hướng dẫn có sẵn trên trang, không cần mạng AI."; }

  function dung() {
    if (box) return;
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    fab = el("button", "tl-fab"); fab.type = "button"; fab.innerHTML = "<span aria-hidden=\"true\">💬</span><span>Trợ lý</span>"; fab.setAttribute("aria-label", "Mở trợ lý hướng dẫn");
    fab.addEventListener("click", mo); document.body.appendChild(fab);
    box = el("section", "tl-box"); box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Trợ lý hướng dẫn");
    var hd = el("div", "tl-hd"); var tt = el("b", "", "Trợ lý trang quản trị"); tt.appendChild(el("small", "", "Hỏi về cấu trúc trang và cách sử dụng"));
    var x = el("button", "", "✕"); x.type = "button"; x.setAttribute("aria-label", "Đóng trợ lý"); x.addEventListener("click", dong);
    hd.appendChild(tt); hd.appendChild(x); box.appendChild(hd);
    ms = el("div", "tl-ms"); ms.setAttribute("aria-live", "polite"); box.appendChild(ms);
    note = el("div", "tl-nt"); capNhatNote();
    var f = el("form", "tl-in"); ta = el("textarea"); ta.placeholder = "Thầy hỏi gì cũng được…"; ta.setAttribute("aria-label", "Câu hỏi cho trợ lý");
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); hoi(ta.value); } });
    sendBtn = el("button", "", "Gửi"); sendBtn.type = "submit"; f.appendChild(ta); f.appendChild(sendBtn);
    f.addEventListener("submit", function (e) { e.preventDefault(); hoi(ta.value); });
    box.appendChild(f); box.appendChild(note); document.body.appendChild(box);
    var w = el("div", "tl-more"); ["Tạo lớp và xếp học sinh vào lớp", "Thêm người dùng: từng người hoặc nhiều người", "Thông báo cho học sinh", "Nhập đề từ file Word (mẫu Azota)", "Lưu trữ cuối học kỳ và dọn dữ liệu kỳ cũ"].forEach(function (t) { w.appendChild(chip(t)); });
    themChu("Chào thầy! Em là trợ lý của trang quản trị. Em đã học hết cấu trúc trang web và cách dùng từng chức năng. Thầy hỏi tự nhiên, ví dụ “làm sao cho thi lại” hay “học sinh mất điện thì sao”, hoặc chọn nhanh:", w);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) dong(); });
  }
  function mo() { box.hidden = false; fab.hidden = true; setTimeout(function () { ta.focus(); }, 30); cuon(); }
  function dong() { box.hidden = true; fab.hidden = false; }

  /* Tách module B4: module đăng ký mục hỏi đáp qua lõi (HCTP.dangKyModule({ faq: [...] })), Trợ lý học thêm các mục đó. */
  function them(ds) {
    var n = 0;
    (ds || []).forEach(function (x) {
      if (!x || x._daHoc) return; x._daHoc = true;
      if (x.vai && x.vai !== "moi" && x.vai !== "gv" && x.vai !== "qt") return;
      var b = Array.isArray(x.a) ? x.a.map(function (t) { return typeof t === "string" ? t : (t && t.chu) || ""; }).join("\n") : String(x.b || x.a || "");
      var a = { t: String(x.h || x.t || ""), go: x.go || "", k: String(x.tu || x.k || ""), b: b };
      if (!a.t || !a.b) return;
      a._t = bo(a.t); a._k = bo(a.t + " " + a.k); a._b = bo(a.b); TL.push(a); n++;
    });
    if (n) IDF = {};
    return n;
  }
  function hocTuLoi() { var H = window.HCTP; if (H && Array.isArray(H.faqDs)) them(H.faqDs); }
  hocTuLoi(); window.addEventListener("hctp:faq", hocTuLoi);

  window.TROLY = {
    them: them,
    init: function (o) { opts = o || {}; },
    hien: function (on) { if (on) { dung(); if (box.hidden) fab.hidden = false; } else if (box) { box.hidden = true; fab.hidden = true; } },
    tim: tim, taiLieu: taiLieu, _tl: TL
  };
})();
