/* Trợ lý trang quản trị: hỏi đáp thường gặp cho thầy cô. Tách từ quan-tri.html, đợt B 21/12/2026. */
/* Trợ lý hướng dẫn trong trang quản trị: trả lời từ tài liệu có sẵn, không cần dịch vụ AI */
(function () {
  "use strict";
  /* ===== Kiến thức của trợ lý: mỗi mục gồm tiêu đề (t), từ khóa và cách hỏi khác (k), mục cần mở (go), nội dung (b) ===== */
  /* Đợt C (21/12/2026): mục hỏi đáp của từng phần (soạn đề, thi, lớp học, thông báo, tin nhắn, dung lượng, trang chủ…) nằm cuối tệp của phần đó
     và tự thêm vào đây qua window.TROLY.them(). Ở đây chỉ giữ mục chung: tổng quan, tài khoản, sự cố. */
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

    /* ---------- Tài khoản, online, nén ảnh, cài ứng dụng (mục của từng phần nằm trong tệp của phần đó, đợt C 21/12) ---------- */
    { t: "Đăng nhập bằng mã định danh hoặc tên đăng nhập", go: "",
      k: "dang nhap bang ma dinh danh ma hoc sinh hoc sinh trong truong hoc sinh ngoai truong dang nhap bang ten khach van lai khach ngoai truong ten dang nhap username khong co email o email hoac ten dang nhap hs.hoccungthayphong.local dang nhap khong duoc",
      b: "Ô đăng nhập ghi “Mã định danh hoặc tên đăng nhập”.\n• Học sinh trong trường: gõ mã định danh (chỉ số; gõ kèm dấu cách cũng được, trang tự bỏ).\n• Học sinh ngoài trường (khách vãn lai): gõ tên đăng nhập thầy cô cấp (ví dụ annv), không cần gõ @….\n• Thầy cô: gõ email.\nTạo tài khoản: “Thêm học sinh” > ô Học sinh chọn “Trong trường” (nhập mã định danh) hoặc “Ngoài trường” (để trống, trang tự tạo tên đăng nhập từ họ tên). Dán nhiều em: mỗi dòng Họ và tên; mã định danh; lớp.\nKhông đăng nhập được: kiểm tra gõ đúng chữ thường, không dấu; quên mật khẩu thì thầy cô đặt lại về 123456." },
    { t: "Mật khẩu mạnh, đổi mật khẩu lần đầu", go: "hs",
      k: "mat khau manh ky tu dac biet doi mat khau lan dau bat doi mat khau 123456 phai doi mat khau quy tac mat khau chu hoa chu thuong so vi du mat khau an toan cho doi mat khau",
      b: "Tài khoản mới hoặc vừa được đặt lại có mật khẩu 123456 và nhãn “Chờ đổi mật khẩu”. Lần đăng nhập đầu, trang buộc em đặt mật khẩu mới rồi mới vào được.\nMật khẩu mạnh nên có:\n• Ít nhất 8 ký tự.\n• Chữ hoa, chữ thường, chữ số.\n• Ký tự đặc biệt như ! @ # $ %.\nVí dụ kiểu: Hoa@Tim2026, MayXanh#88, Sao!Bang24 (đừng dùng đúng các ví dụ này). Ký tự đặc biệt làm mật khẩu khó đoán hơn rất nhiều. Không dùng tên, ngày sinh, 12345678." },
    { t: "Lưu xong thì màn hình đi đâu", go: "list",
      k: "luu xong roi dau luu chua da luu chua bao da luu thoat man hinh soan dong khung soan tro ve danh sach to vang vua luu khung trong lai",
      b: "Mỗi lần lưu thành công, em hiện hộp “✓ Xong” ghi rõ đã lưu gì, rồi đưa thầy ra khỏi chỗ đang soạn:\n• Soạn đề: về Danh sách đề, đề vừa lưu tô vàng vài giây.\n• Thông báo, bài đăng: khung soạn trống lại, mục vừa lưu tô vàng ở danh sách bên dưới.\n• Thêm tài khoản: khung nhập đóng lại, chỉ còn bảng kết quả và nút tải Excel (bấm “Thêm tiếp” nếu cần thêm nữa).\n• Trang chủ: các khối đang sửa thu gọn, trang cuộn về đầu.\n• Hộp sửa (câu hỏi, học sinh, điểm): tự đóng.\nNếu lưu chưa được, em báo lỗi và giữ nguyên màn hình để thầy sửa." },
    { t: "Số lượt làm, đang làm, đã nộp của mỗi đề", go: "list",
      k: "luot lam bao nhieu luot lam dang lam dang online bao nhieu bai da nop so bai nop cot bai lam cot luot lam bao nhieu hoc sinh dang thi",
      b: "Ở Danh sách đề, cột “Lượt làm” của mỗi đề có 3 số:\n• Số lớn: tổng lượt làm (cả bài đang làm).\n• ● đang làm (chữ xanh): số em đã vào làm, chưa nộp và còn giờ.\n• ✓ đã nộp: số bài đã nộp.\nCác số tự cập nhật mỗi 30 giây khi thầy đang mở Danh sách đề. Muốn xem từng em đang làm tới đâu, bấm “⋯” → Giám sát phòng thi." },
    { t: "Ai đang online", go: "home",
      k: "dang online ai dang online nguoi dang truy cap hoc sinh dang lam gi dang lam bai dang choi so nguoi online khung online truc tuyen",
      b: "Khung “Đang online” ở màn Tổng quan của trang quản trị cho biết ai đang mở trang (học sinh, giáo viên, khách) và đang làm gì, ví dụ đang làm một đề hay đang chơi trò chơi. Danh sách tự cập nhật, không lưu lại lịch sử. Người chưa đăng nhập hiện là “Khách”.\nNgoài ra: nút “🟢 … đang online” ở đầu trang quản trị (bấm để xem danh sách, bấm tên học sinh để nhắn tin), và chấm xanh cạnh tên người đang online ở danh sách lớp, tin nhắn." },
    { t: "Phím tắt Esc và Enter", go: "",
      k: "phim tat phim esc phim enter thoat dong hop dong khung huy xac nhan luu nhanh ban phim go enter de luu esc de thoat",
      b: "Trang quản trị dùng được bàn phím:\n• Esc: đóng hộp thoại (chọn nút an toàn như “Thôi”, “Ở lại”), thoát màn soạn đề, hoặc đóng khung đang mở (nút ✕, “Hủy”). Khung có chữ vừa gõ mà chưa lưu thì trang hỏi trước khi bỏ.\n• Enter: đang gõ trong ô của hộp thoại thì Enter bấm nút chính (ví dụ “Tạo lớp”, “Đổi tên”, “Lưu”). Trong khung nhập theo mẫu, Enter ở ô một dòng bấm nút chính của khung.\n• Hộp hỏi xóa: con trỏ đứng sẵn ở nút “Thôi”, nên Enter không xóa nhầm.\n• Ô nhiều dòng (soạn câu hỏi, tin nhắn): Enter xuống dòng như thường.\nTrang làm bài của học sinh: Esc đóng hộp thoại bằng nút an toàn; hộp “Nộp bài?” và “Đăng xuất?” đứng sẵn ở “Làm tiếp”, “Ở lại”, nên bấm Enter không nộp bài nhầm." },
    { t: "Nén ảnh tự động", go: "",
      k: "nen anh tu dong anh nhe giam dung luong anh webp jpg anh qua lon anh mo anh chup dien thoai kich thuoc anh",
      b: "Mọi ảnh tải lên trang đều được nén ngay trên máy trước khi gửi: ảnh tự luận, ảnh bài đăng, ảnh trong tin nhắn. Ảnh được thu nhỏ cạnh dài về khoảng 1600 điểm ảnh và lưu dạng WebP (máy cũ thì JPEG), thường chỉ còn 150–400 KB mà vẫn rõ chữ. Ảnh đã nhỏ (dưới 200 KB) giữ nguyên. Thầy cô và học sinh không phải làm gì thêm." },
    { t: "Cài ứng dụng trên điện thoại, máy tính, iPhone", go: "",
      k: "cai ung dung cai app tai app apk app android bung ra trang web mo ra trang web zalo ung dung dien thoai app tren may tinh them vao man hinh chinh them vao mh chinh iphone ipad safari android chrome edge pwa bieu tuong man hinh ch play app store",
      b: "Trang cài được thành ứng dụng, miễn phí, không qua CH Play hay App Store:\n• Android (nên dùng): app Android (.apk) tải ở trang cai-app.html (nút “Tải app Android”). App mở thẳng trang chủ, nhớ đăng nhập, chưa đăng nhập thì tự hiện khung đăng nhập. Tệp .apk do GitHub Actions dựng (workflow “Tạo app Android”, mục Actions của kho), đặt ở Releases → app-android. Muốn dựng lại: Actions → Tạo app Android → Run workflow; bản dựng lại có chữ ký mới nên HS phải gỡ app cũ rồi cài lại (nội dung web vẫn tự cập nhật, ít khi cần dựng lại).\n• Android (cách khác, Chrome): bấm ⋮ → “Cài đặt ứng dụng” → Cài đặt.\n• Máy tính (Chrome, Edge): bấm biểu tượng cài ở cuối thanh địa chỉ → Cài đặt.\n• iPhone, iPad: phải mở bằng Safari, bấm nút Chia sẻ → “Thêm vào MH chính” → Thêm. Mở từ Zalo, Messenger hay Chrome rồi cài thì biểu tượng chỉ mở ra trang web thường; trang cai-app.html tự nhắc HS mở bằng Safari. Trang chủ trên iPhone Safari hiện gợi ý cài nhỏ, tối đa 1 lần mỗi 7 ngày.\nỞ trang chủ, nút Hỗ trợ (góc phải dưới) và thẻ tài khoản có mục “📲 Cài ứng dụng”; trang hướng dẫn có hình từng bước là cai-app.html. Ứng dụng tự cập nhật khi có mạng; mất mạng sẽ hiện “Không có mạng”." },

    /* ---------- Sự cố thường gặp ---------- */
    { t: "Sự cố thường gặp", go: "",
      k: "loi su co khong duoc bi loi trang trang khong tai duoc khong luu duoc hoc sinh khong vao duoc khong thay nut bat dau xu ly loi thong bao loi",
      b: "• Học sinh không thấy đề: kiểm tra tick “Hiện đề cho học sinh”, lớp của đề, giờ mở.\n• Nút Bắt đầu chưa sáng: chưa tới giờ mở; tới giờ nút tự sáng.\n• Báo hết số lần làm: tăng “Số lần được làm” hoặc bấm “Mở lại” cho em đó.\n• Đọc file Word thiếu câu: kiểm tra mỗi câu bắt đầu bằng “Câu …” và phương án A. B. C. D.\n• Sửa đề xong mà điểm cũ: bấm “🔄 Cần chấm lại” cạnh tên đề, hoặc “⋯” > “Chấm lại các bài đã nộp”.\n• Trang trắng hoặc lỗi lạ: tải lại trang (Ctrl+F5) rồi đăng nhập lại." },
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
