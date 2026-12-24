/* Module trang chủ: các màn, công cụ, nội dung tự đổi, chữ bay, cấu hình trang chủ, hình Toán.
   Tách từ index.html (đợt B, 21/12/2026). Mỗi khối chạy riêng trong try/catch: một khối lỗi không làm hỏng khối khác. */

/* ---- khối dòng 1296 ---- */
try {
(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

  /* ---- Giao diện sáng / tối ---- */
  var root=document.documentElement,saved=store('hctp-theme');
  if(saved)root.setAttribute('data-theme',saved);
  $('#themeBtn').addEventListener('click',function(){
    var dark=root.getAttribute('data-theme')==='dark'||(!root.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme:dark)').matches);
    var next=dark?'light':'dark';root.setAttribute('data-theme',next);store('hctp-theme',next);
  });

  /* ---- Chuyển màn theo menu ---- */
  var views=['trang-chu','tro-choi','bai-giang','luyen-tap','cong-cu','hoat-dong','lien-he','tro-giup','dieu-khoan'];
  /* đợt L: mục Trò chơi dùng chung khung trò chơi của trang chủ (chuyển khung qua lại, không tải lại) */
  var gmCho=null;function gmChuyen(h){try{var g=document.getElementById('homeGame'),giu=document.getElementById('trcGiu');if(!g||!giu)return;
    if(h==='tro-choi'){if(g.parentNode!==giu){gmCho=document.createComment('homeGame');g.parentNode.insertBefore(gmCho,g);giu.appendChild(g);}g.classList.add('o-muc');}
    else if(gmCho&&gmCho.parentNode){gmCho.parentNode.replaceChild(g,gmCho);gmCho=null;g.classList.remove('o-muc');}}catch(e){}}
  function route(){
    var h=(location.hash||'').replace('#','');if(views.indexOf(h)<0)h='trang-chu';gmChuyen(h);
    views.forEach(function(v){$('#v-'+v).classList.toggle('on',v===h)});
    setActive(h);closeMobile();
    window.scrollTo(0,0);
    if(pendingAct){var f=pendingAct;pendingAct=null;setTimeout(f,0)}
  }
  addEventListener('hashchange',route);

  var up=$('#up');
  addEventListener('scroll',function(){up.classList.toggle('on',scrollY>400)},{passive:true});
  up.addEventListener('click',function(){scrollTo({top:0})});

  /* ---- Bài giảng ---- */
  var lessons=[
    {s:'tin',l:'10',t:'Máy tính và xã hội tri thức',d:'Vai trò của thông tin và máy tính trong đời sống.',k:'Chủ đề 1'},
    {s:'tin',l:'10',t:'Mạng máy tính và Internet',d:'Mạng LAN, Internet, địa chỉ IP, dịch vụ web.',k:'Chủ đề 2',q:'net'},
    {s:'tin',l:'10',t:'Đạo đức, pháp luật và văn hóa trong môi trường số',d:'Ứng xử, bản quyền và trách nhiệm khi dùng công nghệ.',k:'Chủ đề 3',q:'cds'},
    {s:'tin',l:'10',t:'Ứng dụng tin học',d:'Phần mềm ứng dụng phục vụ học tập và công việc.',k:'Chủ đề 4'},
    {s:'tin',l:'10',t:'Giải quyết vấn đề với sự trợ giúp của máy tính',d:'Làm quen lập trình Python, biến, vòng lặp.',k:'Chủ đề 5',q:'py'},
    {s:'tin',l:'10',t:'Hướng nghiệp với Tin học',d:'Các ngành nghề liên quan đến công nghệ thông tin.',k:'Chủ đề 6'},
    {s:'tin',l:'10',t:'Hành trình Công dân Số',d:'An toàn thông tin, dấu chân số, ứng xử văn minh trên mạng.',k:'Chuyên đề',q:'cds'},
    {s:'tin',l:'11',t:'Hành trình Công dân Số',d:'Phiên bản dành cho lớp 11, nâng cao tình huống thực tế.',k:'Chuyên đề',q:'cds'},
    {s:'tin',l:'11',t:'Tin học ứng dụng ICT',d:'Danh sách bài chi tiết: (cần bổ sung).',k:'Định hướng ICT'},
    {s:'tin',l:'12',t:'Ôn luyện cuộc thi về AI',d:'Bộ đề luyện tập vòng cấp cơ sở, ví dụ AI or Behind.',k:'Ôn luyện'},
    {s:'tin',l:'12',t:'Chủ đề lớp 12',d:'Danh sách bài chi tiết: (cần bổ sung).',k:'Chương trình'},
    {s:'tin',l:'chung',t:'Python cơ bản qua ví dụ ngắn',d:'In ra màn hình, kiểu dữ liệu, phép toán, vòng lặp for.',k:'Lập trình',q:'py'},
    {s:'tin',l:'chung',t:'Lập trình Minecraft với MakeCode',d:'Làm quen khối lệnh trong Minecraft Education.',k:'CLB'},
    {s:'tin',l:'chung',t:'MOS Generative AI',d:'Ôn luyện nội dung chứng chỉ. Tài liệu: (cần bổ sung).',k:'Chứng chỉ'},
    {s:'toan',l:'10',t:'Mệnh đề và tập hợp',d:'Mệnh đề, tập hợp, các phép toán trên tập hợp.',k:'Chương I',q:'toan10'},
    {s:'toan',l:'10',t:'Bất phương trình và hệ bất phương trình bậc nhất hai ẩn',d:'Biểu diễn miền nghiệm trên mặt phẳng tọa độ.',k:'Chương II'},
    {s:'toan',l:'10',t:'Hệ thức lượng trong tam giác',d:'Định lí côsin, định lí sin, diện tích tam giác.',k:'Chương III'},
    {s:'toan',l:'10',t:'Vectơ',d:'Khái niệm vectơ, tổng, hiệu, tích vectơ với một số.',k:'Chương IV'},
    {s:'toan',l:'10',t:'Các số đặc trưng đo xu thế trung tâm',d:'Số trung bình, trung vị, tứ phân vị, mốt.',k:'Chương V'},
    {s:'toan',l:'10',t:'Hàm số, đồ thị và ứng dụng',d:'Hàm số bậc hai, parabol, đỉnh và giá trị lớn nhất, nhỏ nhất.',k:'Chương VI',q:'toan10'},
    {s:'toan',l:'10',t:'Phương pháp tọa độ trong mặt phẳng',d:'Tọa độ vectơ, đường thẳng, đường tròn trong mặt phẳng.',k:'Chương VII'},
    {s:'toan',l:'10',t:'Đại số tổ hợp',d:'Quy tắc đếm, hoán vị, chỉnh hợp, tổ hợp.',k:'Chương VIII'},
    {s:'toan',l:'10',t:'Tính xác suất theo định nghĩa cổ điển',d:'Biến cố, không gian mẫu, xác suất.',k:'Chương IX'},
    {s:'toan',l:'11',t:'Hàm số lượng giác và phương trình lượng giác',d:'Giá trị lượng giác, hàm số lượng giác, phương trình cơ bản.',k:'Chủ đề',q:'toan11'},
    {s:'toan',l:'11',t:'Dãy số, cấp số cộng và cấp số nhân',d:'Số hạng tổng quát, công sai, công bội, tổng n số hạng.',k:'Chủ đề',q:'toan11'},
    {s:'toan',l:'11',t:'Các số đặc trưng đo mức độ phân tán',d:'Khoảng biến thiên, phương sai, độ lệch chuẩn.',k:'Chủ đề'},
    {s:'toan',l:'11',t:'Quan hệ song song trong không gian',d:'Đường thẳng và mặt phẳng song song.',k:'Chủ đề'},
    {s:'toan',l:'11',t:'Giới hạn và hàm số liên tục',d:'Giới hạn dãy số, giới hạn hàm số, tính liên tục.',k:'Chủ đề'},
    {s:'toan',l:'11',t:'Hàm số mũ và hàm số lôgarit',d:'Lũy thừa, lôgarit, phương trình và bất phương trình.',k:'Chủ đề'},
    {s:'toan',l:'11',t:'Đạo hàm',d:'Định nghĩa, quy tắc tính đạo hàm.',k:'Chủ đề',q:'toan11'},
    {s:'toan',l:'11',t:'Quan hệ vuông góc trong không gian',d:'Đường thẳng, mặt phẳng vuông góc, khoảng cách, góc.',k:'Chủ đề'},
    {s:'toan',l:'11',t:'Các quy tắc tính xác suất',d:'Biến cố hợp, biến cố giao, quy tắc cộng và nhân.',k:'Chủ đề'},
    {s:'toan',l:'12',t:'Ứng dụng đạo hàm để khảo sát hàm số',d:'Tính đơn điệu, cực trị, GTLN và GTNN, đường tiệm cận, vẽ đồ thị.',k:'Chương I',q:'toan12'},
    {s:'toan',l:'12',t:'Vectơ và hệ toạ độ trong không gian',d:'Vectơ và các phép toán, toạ độ của vectơ, biểu thức toạ độ.',k:'Chương II'},
    {s:'toan',l:'12',t:'Số đặc trưng đo mức độ phân tán cho mẫu số liệu ghép nhóm',d:'Khoảng biến thiên, khoảng tứ phân vị, phương sai, độ lệch chuẩn.',k:'Chương III'},
    {s:'toan',l:'12',t:'Nguyên hàm. Tích phân',d:'Nguyên hàm, tích phân, ứng dụng hình học của tích phân.',k:'Chương IV',q:'toan12'},
    {s:'toan',l:'12',t:'Phương trình mặt phẳng, đường thẳng, mặt cầu',d:'Phương trình mặt phẳng, đường thẳng trong không gian, mặt cầu.',k:'Chương V'},
    {s:'toan',l:'12',t:'Xác suất có điều kiện',d:'Xác suất có điều kiện, công thức xác suất toàn phần và Bayes.',k:'Chương VI',q:'toan12'}
  ];
  var quizNames={net:'Internet và mạng máy tính',cds:'Công dân số',py:'Python cơ bản'};
  var lf='all',lq='',lm='tin';
  function lopLabel(l){return l==='chung'?'Chung':'Lớp '+l}
  function renderLessons(){
    var q=lq.trim().toLowerCase();
    var list=lessons.filter(function(x){
      return x.s===lm&&(lf==='all'||x.l===lf)&&(!q||(x.t+' '+x.d+' '+x.k).toLowerCase().indexOf(q)>=0);
    });
    $('#lsCount').textContent=(lm==='tin'?'Tin học':'Toán')+' · '+list.length+' chủ đề';
    $('#lsNote').textContent=lm==='toan'?'Lớp 12 theo mục lục SGK Toán 12 Chân trời sáng tạo. Lớp 10 và 11 là danh sách tham khảo, cần đối chiếu SGK.':'';
    $('#lsChips [data-f="chung"]').hidden=(lm==='toan');
    var g=$('#lsGrid');g.innerHTML='';
    if(!list.length){g.innerHTML='<div class="empty" style="grid-column:1/-1">Chưa có chủ đề nào khớp. Thử từ khóa khác hoặc chọn “Tất cả”.</div>';return}
    list.forEach(function(x){
      var el=document.createElement('article');el.className='card lesson';
      el.innerHTML='<div class="row"><span class="pill">'+lopLabel(x.l)+'</span><span class="pill t">'+x.k+'</span></div><h3></h3><p></p><div class="foot"></div>';
      $('h3',el).textContent=x.t;$('p',el).textContent=x.d;
      var f=$('.foot',el);
      if(x.q&&boMau()){var b=document.createElement('a');b.className='btn';b.style.padding='8px 14px';b.href='#luyen-tap';b.textContent='Luyện tập';
        b.addEventListener('click',function(){pendingSet=x.q});f.appendChild(b)}
      else{var s=document.createElement('span');s.className='pill o';s.textContent='Đang cập nhật';f.appendChild(s)}
      g.appendChild(el);
    });
  }
  $('#lsSearch').addEventListener('input',function(e){lq=e.target.value;renderLessons()});
  $$('#lsChips .chip').forEach(function(c){c.addEventListener('click',function(){
    lf=c.dataset.f;$$('#lsChips .chip').forEach(function(o){o.setAttribute('aria-pressed',o===c?'true':'false')});renderLessons();
  })});
  renderLessons();

  /* ---- Luyện tập ---- */
  var pendingSet=null;
  var quiz={
    net:{s:'tin',ls:[10],name:'Internet và mạng máy tính',lop:'Lớp 10',qs:[
      {lv:'Biết',q:'WWW là viết tắt của cụm từ nào?',o:['World Wide Wire','World Wide Web','Web Wide World','Wide World Web'],a:1,e:'WWW là World Wide Web, hệ thống các trang web liên kết với nhau trên Internet.'},
      {lv:'Biết',q:'Thiết bị nào thường dùng để nối các máy tính trong cùng một mạng LAN?',o:['Máy in','Loa','Bộ chuyển mạch (switch)','Bàn phím'],a:2,e:'Switch nhận và chuyển dữ liệu giữa các máy trong cùng mạng LAN.'},
      {lv:'Hiểu',q:'Địa chỉ IP dùng để làm gì?',o:['Xác định một thiết bị trong mạng','Đặt tên cho trang web','Tăng tốc độ ổ cứng','Lưu mật khẩu'],a:0,e:'Mỗi thiết bị trong mạng có một địa chỉ IP để các thiết bị khác tìm và gửi dữ liệu đúng nơi.'},
      {lv:'Hiểu',q:'HTTPS khác HTTP ở điểm nào?',o:['Chạy nhanh gấp đôi','Chỉ dùng cho video','Dữ liệu được mã hóa khi truyền','Không cần Internet'],a:2,e:'HTTPS mã hóa dữ liệu giữa trình duyệt và máy chủ nên an toàn hơn HTTP.'},
      {lv:'Vận dụng',q:'Em nhận được email báo trúng thưởng và yêu cầu nhập mật khẩu qua một đường link lạ. Em nên làm gì?',o:['Bấm vào link để nhận thưởng','Chuyển cho bạn bè cùng xem','Không bấm link, xóa thư và báo thầy cô','Nhập mật khẩu giả để thử'],a:2,e:'Đây là dấu hiệu lừa đảo (phishing). Không bấm link, không nhập thông tin và báo người lớn.'}]},
    cds:{s:'tin',ls:[10,11],name:'Công dân số',lop:'Lớp 10, 11',qs:[
      {lv:'Biết',q:'Mật khẩu nào mạnh nhất?',o:['12345678','tenem2008','matkhau','T!n_H0c#2026'],a:3,e:'Mật khẩu mạnh dài, có chữ hoa, chữ thường, số và ký hiệu, không dùng thông tin dễ đoán.'},
      {lv:'Biết',q:'“Dấu chân số” là gì?',o:['Vết bẩn trên bàn phím','Dữ liệu em để lại khi dùng Internet','Một phần mềm diệt virus','Tên của bộ vi xử lý'],a:1,e:'Dấu chân số gồm bài đăng, bình luận, lịch sử truy cập… và rất khó xóa hết.'},
      {lv:'Hiểu',q:'Vì sao không nên đăng công khai địa chỉ nhà và số điện thoại?',o:['Vì tốn dung lượng','Vì người xấu có thể lợi dụng','Vì mạng sẽ chậm','Vì bị khóa máy'],a:1,e:'Thông tin cá nhân công khai có thể bị lợi dụng để lừa đảo hoặc làm phiền.'},
      {lv:'Hiểu',q:'Em dùng ảnh tìm trên mạng cho bài thuyết trình. Việc đúng là gì?',o:['Xóa tên tác giả cho gọn','Ghi rõ nguồn hoặc chọn ảnh được phép dùng','Nói là ảnh của mình','Sửa màu rồi không cần ghi gì'],a:1,e:'Tôn trọng bản quyền nghĩa là ghi nguồn và chỉ dùng nội dung được phép.'},
      {lv:'Vận dụng',q:'Có người bình luận ác ý về em trên mạng xã hội. Cách xử lý phù hợp nhất?',o:['Đáp trả bằng lời lẽ tương tự','Lưu lại bằng chứng, chặn, báo cáo và nói với thầy cô hoặc phụ huynh','Xóa tài khoản và im lặng','Đăng bài kêu gọi mọi người tấn công lại'],a:1,e:'Không đáp trả. Lưu bằng chứng, dùng công cụ chặn và báo cáo, rồi nhờ người lớn hỗ trợ.'}]},
    py:{s:'tin',ls:[10,11,12],name:'Python cơ bản',lop:'Chung',qs:[
      {lv:'Biết',q:'Lệnh nào in nội dung ra màn hình trong Python?',o:['echo()','print()','show()','write()'],a:1,e:'print() in giá trị ra màn hình.'},
      {lv:'Biết',q:'Giá trị 3.14 thuộc kiểu dữ liệu nào?',o:['int','str','float','bool'],a:2,e:'Số thực có phần thập phân là kiểu float.'},
      {lv:'Hiểu',q:'Kết quả của 7 // 2 là bao nhiêu?',o:['3.5','4','3','1'],a:2,e:'Phép // là chia lấy phần nguyên: 7 chia 2 được 3.'},
      {lv:'Hiểu',q:'Kết quả của 7 % 2 là bao nhiêu?',o:['1','3','0','3.5'],a:0,e:'Phép % là chia lấy phần dư: 7 chia 2 dư 1.'},
      {lv:'Vận dụng',q:'Đoạn lệnh <code class="i">for i in range(3): print(i)</code> in ra gì?',o:['1 2 3 (mỗi số một dòng)','0 1 2 3','1 2','0 1 2 (mỗi số một dòng)'],a:3,e:'range(3) tạo ra 0, 1, 2 nên in ba dòng: 0, 1, 2.'}]},
    toan10:{s:'toan',ls:[10],name:'Mệnh đề, tập hợp và hàm số bậc hai',lop:'Lớp 10',qs:[
      {lv:'Biết',q:'Mệnh đề nào sau đây đúng?',o:['9 là số nguyên tố','5 chia hết cho 2','2 là số nguyên tố','−3 là số tự nhiên'],a:2,e:'2 chỉ có hai ước là 1 và 2 nên là số nguyên tố.'},
      {lv:'Biết',q:'Tập hợp A = {1; 2; 3} có bao nhiêu phần tử?',o:['2','3','4','6'],a:1,e:'A liệt kê ba phần tử 1, 2, 3.'},
      {lv:'Hiểu',q:'Cho A = {1; 2; 3} và B = {2; 3; 4}. Tập A ∩ B là gì?',o:['{1; 2; 3; 4}','{1; 4}','{3}','{2; 3}'],a:3,e:'Giao của hai tập là các phần tử thuộc cả A và B, đó là 2 và 3.'},
      {lv:'Hiểu',q:'Hoành độ đỉnh của parabol y = x² − 4x + 3 là bao nhiêu?',o:['−2','2','4','3'],a:1,e:'Hoành độ đỉnh là −b/(2a) = 4/2 = 2.'},
      {lv:'Vận dụng',q:'Giá trị nhỏ nhất của hàm số y = x² − 4x + 3 là bao nhiêu?',o:['0','1','3','−1'],a:3,e:'Tại x = 2 ta có y = 4 − 8 + 3 = −1, và a > 0 nên đây là giá trị nhỏ nhất.'}]},
    toan11:{s:'toan',ls:[11],name:'Dãy số, cấp số và đạo hàm',lop:'Lớp 11',qs:[
      {lv:'Biết',q:'Cấp số cộng 2; 5; 8; … có công sai bằng bao nhiêu?',o:['2','3','5','10'],a:1,e:'Công sai d = 5 − 2 = 3.'},
      {lv:'Biết',q:'Với mọi x, sin²x + cos²x bằng bao nhiêu?',o:['0','2','1','sin 2x'],a:2,e:'Đây là hệ thức lượng giác cơ bản: sin²x + cos²x = 1.'},
      {lv:'Hiểu',q:'Cấp số nhân có số hạng đầu bằng 2 và công bội bằng 3. Số hạng thứ ba là bao nhiêu?',o:['8','12','54','18'],a:3,e:'u₃ = u₁ · q² = 2 · 9 = 18.'},
      {lv:'Hiểu',q:'Đạo hàm của hàm số y = x³ là gì?',o:['3x²','x²','3x','x⁴/4'],a:0,e:'Theo quy tắc (xⁿ)′ = n·xⁿ⁻¹ ta có (x³)′ = 3x².'},
      {lv:'Vận dụng',q:'Cấp số cộng có u₁ = 1 và d = 2. Tổng 5 số hạng đầu là bao nhiêu?',o:['15','20','25','30'],a:2,e:'Năm số hạng đầu là 1, 3, 5, 7, 9 nên tổng bằng 25.'}]},
    toan12:{s:'toan',ls:[12],name:'Đạo hàm, nguyên hàm và xác suất',lop:'Lớp 12',qs:[
      {lv:'Biết',q:'Đạo hàm của hàm số y = x² là gì?',o:['x','2x','x²','2'],a:1,e:'(x²)′ = 2x.'},
      {lv:'Biết',q:'Họ nguyên hàm của hàm số f(x) = 2x là gì?',o:['x² + C','2x² + C','2 + C','x + C'],a:0,e:'Đạo hàm của x² + C bằng 2x nên đó là một nguyên hàm.'},
      {lv:'Hiểu',q:'Nếu y′ > 0 trên khoảng (a; b) thì hàm số y = f(x) có tính chất gì trên khoảng đó?',o:['Nghịch biến','Đồng biến','Không đổi','Có cực tiểu'],a:1,e:'Đạo hàm dương trên một khoảng thì hàm số đồng biến trên khoảng đó.'},
      {lv:'Hiểu',q:'Tích phân của 2x dx từ 0 đến 1 bằng bao nhiêu?',o:['0','2','1','1/2'],a:2,e:'Nguyên hàm là x², nên tích phân bằng 1² − 0² = 1.'},
      {lv:'Vận dụng',q:'Cho P(A) = 0,5 và P(A ∩ B) = 0,2. Xác suất có điều kiện P(B | A) bằng bao nhiêu?',o:['0,1','0,7','0,4','2,5'],a:2,e:'P(B | A) = P(A ∩ B) / P(A) = 0,2 / 0,5 = 0,4.'}]}
  };
  var pick=$('#quizPick'),run=$('#quizRun'),st=null;
  /* Đợt Q 24/12 (thầy Phong "Các bộ đề này tắt đi không cần thiết nữa"): bộ mẫu 5 câu ẩn mặc định, quản trị bật lại trong Sửa trang chủ */
  function boMau(){return !!(window.HCTP&&window.HCTP.boMau)}
  var ltNoiDung=$('#h-lt')&&$('#h-lt').parentNode.querySelector('p'),ltGoc=ltNoiDung?ltNoiDung.textContent:'';
  document.addEventListener('hctp:bo-mau',function(){if(!st||!boMau()){st=null;run.hidden=true;pick.hidden=false;renderPick()}renderLessons()});
  function best(k){var v=store('hctp-best-'+k);return v===null?null:v}
  var qf={s:null,l:null};
  function qLabel(){return qf.s?(qf.s==='tin'?'Tin học':'Toán')+(qf.l?' · Lớp '+qf.l:''):'Tất cả môn'}
  function renderPick(){
    pick.innerHTML='';
    if(ltNoiDung)ltNoiDung.textContent=boMau()?ltGoc:'Đề luyện tập thầy cô soạn theo từng khối. Làm xong xem điểm và đáp án ngay.';
    if(!boMau()){$('#quizFilter').innerHTML='';$('#quizFilter').hidden=true;pick.hidden=true;return}
    $('#quizFilter').hidden=false;
    var keys=Object.keys(quiz).filter(function(k){var q=quiz[k];return (!qf.s||q.s===qf.s)&&(!qf.l||q.ls.indexOf(qf.l)>=0)});
    var fb=$('#quizFilter');fb.innerHTML='';
    var sp=document.createElement('span');sp.textContent='Đang xem: '+qLabel()+' · '+keys.length+' bộ';fb.appendChild(sp);
    if(qf.s){var bt=document.createElement('button');bt.type='button';bt.className='chip';bt.textContent='Xem tất cả';bt.addEventListener('click',function(){setQuizFilter(null,null)});fb.appendChild(bt)}
    if(!keys.length){pick.innerHTML='<div class="empty" style="grid-column:1/-1">Chưa có bộ luyện tập cho mục này. (cần bổ sung)</div>';return}
    keys.forEach(function(k){
      var s=quiz[k],b=document.createElement('button');b.type='button';b.className='set';
      var bs=best(k);
      b.innerHTML='<span class="pill">'+(s.s==='tin'?'Tin học':'Toán')+' · '+s.lop+'</span><h3>'+s.name+'</h3><p>5 câu · Biết → Hiểu → Vận dụng</p><span class="best">'+(bs!==null?'Điểm cao nhất: '+bs+'/5':'Chưa làm')+'</span>';
      b.addEventListener('click',function(){start(k)});pick.appendChild(b);
    });
  }
  function setQuizFilter(sub,l){qf.s=sub;qf.l=l;st=null;run.hidden=true;pick.hidden=false;renderPick()}
  window.hctpLocLuyenTap=setQuizFilter; /* 23/12: khung đề luyện tập (luyen-tap-de.js) đổi khối thì bộ trắc nghiệm có sẵn đổi theo */
  function start(k){if(!boMau())return;st={k:k,i:0,score:0,done:false,log:[]};pick.hidden=true;run.hidden=false;showQ()}
  function showQ(){
    var s=quiz[st.k],q=s.qs[st.i],n=s.qs.length;
    run.innerHTML='<div class="card"><div class="segbar qseg" id="qSeg">'+s.qs.map(function(_,j){return '<span class="'+(j<st.i?'done':j===st.i?'cur':'')+'"><i></i></span>'}).join('')+'</div>'+
      '<div class="qmeta"><span>'+s.name+'</span><span>Câu '+(st.i+1)+'/'+n+' · '+q.lv+'</span></div>'+
      '<div class="qtext">Câu '+(st.i+1)+' ('+q.lv+'): '+q.q+'</div><div class="opts" id="opts"></div><div id="fb"></div>'+
      '<div class="qact"><button class="btn alt" type="button" id="qExit">Chọn bộ khác</button><button class="btn" type="button" id="qNext" hidden>'+(st.i===n-1?'Xem kết quả':'Câu tiếp')+'</button></div></div>';
    var box=$('#opts');
    q.o.forEach(function(t,idx){
      var b=document.createElement('button');b.type='button';b.className='opt';
      b.innerHTML='<b>'+'ABCD'[idx]+'</b><span>'+t+'</span>';
      b.addEventListener('click',function(){answer(idx)});box.appendChild(b);
    });
    $('#qExit').addEventListener('click',exit);
    $('#qNext').addEventListener('click',function(){st.i++;if(st.i>=n)finish();else showQ()});
    $('#qNext').hidden=true;
  }
  function answer(idx){
    var q=quiz[st.k].qs[st.i],ok=idx===q.a;
    if(ok)st.score++;st.log.push(ok);
    $$('#opts .opt').forEach(function(b,i){b.disabled=true;if(i===q.a)b.classList.add('good');else if(i===idx)b.classList.add('bad')});
    $('#fb').innerHTML='<div class="fb"><b>'+(ok?'Chính xác. ':'Chưa đúng. Đáp án là '+'ABCD'[q.a]+'. ')+'</b>'+q.e+'</div>';
    var cs=$('#qSeg .cur');if(cs){cs.classList.remove('cur');cs.classList.add('done')}$('#qNext').hidden=false;$('#qNext').focus();
  }
  function finish(){
    var s=quiz[st.k],n=s.qs.length,sc=st.score,prev=best(st.k);
    if(prev===null||sc>Number(prev))store('hctp-best-'+st.k,String(sc));
    var msg=sc===n?'Tuyệt vời, em làm đúng tất cả.':sc>=3?'Khá tốt. Xem lại các câu sai để nhớ lâu hơn.':'Em ôn lại bài giảng rồi thử lại nhé.';
    var rev=s.qs.map(function(q,i){return '<div><b>'+(st.log[i]?'Đúng':'Sai')+'</b><span>Câu '+(i+1)+' ('+q.lv+'): '+q.e+'</span></div>'}).join('');
    run.innerHTML='<div class="card result"><span class="pill o">'+s.name+'</span><div class="score">'+sc+'/'+n+'</div><p>'+msg+'</p><div class="review">'+rev+'</div>'+
      '<div class="qact" style="justify-content:center"><button class="btn" type="button" id="again">Làm lại</button><button class="btn alt" type="button" id="qExit">Chọn bộ khác</button></div></div>';
    $('#again').addEventListener('click',function(){start(st.k)});$('#qExit').addEventListener('click',exit);
  }
  function exit(){run.hidden=true;pick.hidden=false;renderPick();st=null}
  renderPick();
  addEventListener('hashchange',function(){
    if(location.hash==='#luyen-tap'&&pendingSet){var k=pendingSet;pendingSet=null;start(k)}
  });

  /* ---- Đổi hệ đếm ---- */
  var dec=$('#cvDec'),bin=$('#cvBin'),hex=$('#cvHex'),cm=$('#cvMsg');
  function setAll(n,except){
    if(except!==dec)dec.value=n.toString(10);
    if(except!==bin)bin.value=n.toString(2);
    if(except!==hex)hex.value=n.toString(16).toUpperCase();
  }
  function conv(el,re,base,name){
    el.addEventListener('input',function(){
      var v=el.value.trim();
      [dec,bin,hex].forEach(function(x){x.classList.remove('err')});
      if(v===''){dec.value=bin.value=hex.value='';cm.textContent='Gõ vào một ô, hai ô còn lại tự đổi.';return}
      if(!re.test(v)){el.classList.add('err');cm.textContent='Ô '+name+' chỉ nhận ký tự hợp lệ của hệ này.';return}
      var n=parseInt(v,base);
      if(!isFinite(n)||n>Number.MAX_SAFE_INTEGER){el.classList.add('err');cm.textContent='Số quá lớn, hãy nhập số nhỏ hơn.';return}
      setAll(n,el);cm.textContent=v+' (hệ '+base+') = '+n+' (hệ 10)';
    });
  }
  conv(dec,/^[0-9]+$/,10,'thập phân');conv(bin,/^[01]+$/,2,'nhị phân');conv(hex,/^[0-9a-fA-F]+$/,16,'thập lục phân');

  /* ---- Pomodoro ---- */
  var pm={min:25,left:25*60,t:null};
  function fmt(s){var m=Math.floor(s/60),r=s%60;return (m<10?'0':'')+m+':'+(r<10?'0':'')+r}
  function pmDraw(){$('#pmClock').textContent=fmt(pm.left)}
  function pmStop(){clearInterval(pm.t);pm.t=null;$('#pmGo').textContent='Bắt đầu'}
  $('#pmGo').addEventListener('click',function(){
    if(pm.t){pmStop();$('#pmMsg').textContent='Đã tạm dừng.';return}
    if(pm.left<=0)pm.left=pm.min*60;
    $('#pmGo').textContent='Tạm dừng';$('#pmMsg').textContent=pm.min===25?'Đang học, tập trung nào.':'Đang nghỉ, đứng dậy vận động một chút.';
    pm.t=setInterval(function(){
      pm.left--;pmDraw();
      if(pm.left<=0){pmStop();$('#pmMsg').textContent=pm.min===25?'Hết giờ học. Em nghỉ 5 phút nhé.':'Hết giờ nghỉ. Sẵn sàng học tiếp.'}
    },1000);
  });
  $('#pmReset').addEventListener('click',function(){pmStop();pm.left=pm.min*60;pmDraw();$('#pmMsg').textContent='Đã đặt lại.'});
  $$('[data-m]').forEach(function(b){b.addEventListener('click',function(){
    pmStop();pm.min=Number(b.dataset.m);pm.left=pm.min*60;pmDraw();
    $$('[data-m]').forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false')});
    $('#pmMsg').textContent=pm.min===25?'Học tập trung 25 phút, rồi nghỉ 5 phút.':'Nghỉ 5 phút để não thư giãn.';
  })});

  /* ---- Liên hệ ---- */
  var outText='';
  $('#ctForm').addEventListener('submit',function(e){
    e.preventDefault();
    var n=$('#ctName').value.trim(),m=$('#ctMsg').value.trim();
    if(!n||!m){$('#ctErr').textContent='Em điền họ tên và nội dung trước khi soạn tin.';return}
    $('#ctErr').textContent='';
    outText='Chào thầy Phong,\nEm là '+n+', học sinh lớp '+$('#ctClass').value+'.\nEm muốn hỏi về: '+$('#ctTopic').value+'.\n\n'+m+'\n\nEm cảm ơn thầy.';
    $('#ctOut').textContent=outText;$('#ctCopy').disabled=false;$('#ctCopied').textContent='';
  });
  $('#ctCopy').addEventListener('click',function(){
    try{navigator.clipboard.writeText(outText).then(function(){$('#ctCopied').textContent='Đã sao chép.'},function(){$('#ctCopied').textContent='Không sao chép được, hãy bôi đen và chép tay.'})}
    catch(e){$('#ctCopied').textContent='Không sao chép được, hãy bôi đen và chép tay.'}
  });

  /* ---- Menu động: sinh từ dữ liệu ---- */
  var pendingAct=null;
  function curHash(){return (location.hash||'').replace('#','')||'trang-chu'}
  function setFilter(mon,l){
    lm=mon;lf=(mon==='toan'&&l==='chung')?'all':(l||'all');lq='';$('#lsSearch').value='';
    $$('#lsMon .chip').forEach(function(o){o.setAttribute('aria-pressed',o.dataset.mon===lm?'true':'false')});
    $$('#lsChips .chip').forEach(function(o){o.setAttribute('aria-pressed',o.dataset.f===lf?'true':'false')});
    renderLessons();setActive(curHash());
  }
  function toTool(id,focusId){var el=$('#'+id);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});if(focusId)setTimeout(function(){$('#'+focusId).focus({preventScroll:true})},350)}}
  function monRows(mon){
    return [10,11,12].map(function(l){
      var name=(mon==='tin'?'Tin học ':'Toán ')+l;
      return {label:'Lớp '+l,note:name,acts:[
        {t:'Bài giảng',view:'bai-giang',fn:function(){setFilter(mon,String(l))}},
        {t:'Luyện tập',view:'luyen-tap',fn:function(){setQuizFilter(mon,l)}}]};
    });
  }
  var MENU=[
    {id:'trang-chu',label:'Trang chủ'},
    {id:'bai-giang',mon:'tin',btn:true,label:'Tin học',sub:monRows('tin').concat([{label:'Thi trắc nghiệm',note:'Làm bài thi, luyện tập có tính giờ, xem điểm ngay',href:'thi.html?mon=tin_hoc'}])},
    {id:'bai-giang',mon:'toan',btn:true,label:'Toán',sub:[{label:'Trắc nghiệm Toán',note:'Danh sách đề Toán: thi, luyện tập có tính giờ',href:'thi.html?mon=toan'}].concat(monRows('toan'))},
    {id:'luyen-tap',label:'Luyện tập',act:function(){setQuizFilter(null,null)}},
    {id:'cong-cu',label:'Công cụ',sub:[
      {label:'Đổi hệ đếm',note:'Nhị phân, thập phân, thập lục phân',act:function(){toTool('cardCv','cvDec')}},
      {label:'Đồng hồ Pomodoro',note:'Học 25 phút, nghỉ 5 phút',act:function(){toTool('cardPm','pmGo')}}]},
    {id:'hoat-dong',label:'Hoạt động'},
    {id:'lien-he',label:'Liên hệ'}
  ];
  var menuEl=$('#menu'),topEl=$('#top'),ind=document.createElement('span'),mq=matchMedia('(min-width:1201px)'),closeT=null;
  ind.className='ind';ind.setAttribute('aria-hidden','true');menuEl.appendChild(ind);

  function go(view,fn){pendingAct=fn||null;if(location.hash==='#'+view)route();else location.hash=view}
  function closeAll(except){$$('#menu>li.open').forEach(function(l){if(l!==except){l.classList.remove('open');$('.caret',l).setAttribute('aria-expanded','false')}})}
  function openLi(li){closeAll(li);li.classList.add('open');$('.caret',li).setAttribute('aria-expanded','true')}
  function closeLi(li){li.classList.remove('open');$('.caret',li).setAttribute('aria-expanded','false')}
  function closeMobile(){topEl.classList.remove('menu-open');$('#burger').setAttribute('aria-expanded','false')}
  function activeLi(){return menuEl.querySelector('li.active')}
  function moveInd(li){
    $$('#menu>li').forEach(function(x){x.classList.toggle('hot',x===li)});
    if(!li||!mq.matches){ind.style.opacity=0;return}
    ind.style.left=li.offsetLeft+'px';ind.style.width=li.offsetWidth+'px';ind.style.opacity=1;
  }
  function isOn(m,h){return m.btn?(h==='bai-giang'&&lm===m.mon):m.id===h}
  function setActive(h){
    $$('#menu>li').forEach(function(li){
      var on=isOn(li._m,h);li.classList.toggle('active',on);
      var a=$('.top-a',li);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    moveInd(activeLi());
  }

  MENU.forEach(function(m){
    var li=document.createElement('li');li._m=m;
    var a=document.createElement(m.btn?'button':'a');a.className='top-a';a.textContent=m.label;li.appendChild(a);
    if(m.btn){a.type='button';a.setAttribute('aria-haspopup','true')}
    else{
      a.href='#'+m.id;
      a.addEventListener('click',function(e){
        closeMobile();closeAll();if(m.act)pendingAct=m.act;
        if(location.hash==='#'+m.id){e.preventDefault();route()}
      });
    }
    if(m.sub){
      li.classList.add('has-sub');
      var c=document.createElement('button');c.type='button';c.className='caret';c.textContent='▾';
      c.setAttribute('aria-haspopup','true');c.setAttribute('aria-expanded','false');c.setAttribute('aria-label','Mở mục con của '+m.label);
      li.appendChild(c);
      var ul=document.createElement('ul');ul.className='sub';ul.setAttribute('aria-label',m.label);
      m.sub.forEach(function(s){
        var sl=document.createElement('li');
        var t=document.createElement('span');t.textContent=s.label;var n=document.createElement('small');n.textContent=s.note;
        if(s.acts){
          sl.className='row';var lab=document.createElement('span');lab.className='lab';lab.appendChild(t);lab.appendChild(n);
          var box=document.createElement('span');box.className='acts';
          s.acts.forEach(function(x){
            var b=document.createElement('button');b.type='button';b.className='mini';b.textContent=x.t;
            b.addEventListener('click',function(){closeAll();closeMobile();go(x.view,x.fn)});box.appendChild(b);
          });
          sl.appendChild(lab);sl.appendChild(box);
        }else{
          var b2=document.createElement('button');b2.type='button';b2.appendChild(t);b2.appendChild(n);
          b2.addEventListener('click',function(){closeAll();closeMobile();if(s.href){location.href=s.href}else go(m.id,s.act)});sl.appendChild(b2);
        }
        ul.appendChild(sl);
      });
      li.appendChild(ul);
      c.addEventListener('click',function(){if(li.classList.contains('open'))closeLi(li);else openLi(li)});
      if(m.btn)a.addEventListener('click',function(){if(li.classList.contains('open')&&!mq.matches)closeLi(li);else openLi(li)});
      var focusSub=function(i){var bs=$$('.sub button',li);if(bs.length)bs[(i+bs.length)%bs.length].focus()};
      li.addEventListener('keydown',function(e){
        var bs=$$('.sub button',li),i=bs.indexOf(document.activeElement);
        if(e.key==='ArrowDown'){e.preventDefault();if(!li.classList.contains('open'))openLi(li);focusSub(i<0?0:i+1)}
        else if(e.key==='ArrowUp'&&i>=0){e.preventDefault();focusSub(i-1)}
        else if(e.key==='Escape'&&li.classList.contains('open')){closeLi(li);c.focus()}
      });
      li.addEventListener('mouseenter',function(){if(mq.matches){clearTimeout(closeT);openLi(li)}});
      li.addEventListener('mouseleave',function(){if(mq.matches){closeT=setTimeout(function(){closeLi(li)},160)}});
    }
    li.addEventListener('mouseenter',function(){if(mq.matches)moveInd(li)});
    li.addEventListener('focusin',function(){if(mq.matches)moveInd(li)});
    menuEl.insertBefore(li,ind);
  });
  menuEl.addEventListener('mouseleave',function(){moveInd(activeLi())});
  menuEl.addEventListener('focusout',function(e){if(!menuEl.contains(e.relatedTarget)){moveInd(activeLi())}});
  document.addEventListener('click',function(e){if(!e.target.closest('#menu'))closeAll()});
  addEventListener('resize',function(){moveInd(activeLi());if(mq.matches)closeMobile()});
  $('#burger').addEventListener('click',function(){
    var on=topEl.classList.toggle('menu-open');$('#burger').setAttribute('aria-expanded',on?'true':'false');
  });
  $$('#lsMon .chip').forEach(function(c){c.addEventListener('click',function(){setFilter(c.dataset.mon,lf)})});

  /* thanh tiến độ cuộn và thu gọn header */
  function onScroll(){
    topEl.classList.toggle('sm',scrollY>40);
    var h=document.documentElement.scrollHeight-innerHeight;
    $('#prog').style.width=(h>0?Math.min(100,scrollY/h*100):0)+'%';
    moveInd(menuEl.matches(':hover')?menuEl.querySelector('li.hot'):activeLi());
  }
  addEventListener('scroll',onScroll,{passive:true});

  /* hộp tìm nhanh Ctrl K */
  function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d')}
  var pal=[];
  MENU.forEach(function(m){
    if(!m.btn)pal.push({label:m.label,note:'Trang',run:function(){go(m.id,m.act)}});
    (m.sub||[]).forEach(function(s){
      if(s.acts)s.acts.forEach(function(x){pal.push({label:m.label+' '+s.label+' · '+x.t,note:'Menu '+m.label,run:function(){go(x.view,x.fn)}})});
      else pal.push({label:s.label,note:m.label,run:function(){if(s.href){location.href=s.href}else go(m.id,s.act)}});
    });
  });
  lessons.forEach(function(x){pal.push({label:x.t,note:'Bài giảng · '+(x.s==='tin'?'Tin học ':'Toán ')+lopLabel(x.l),run:function(){go('bai-giang',function(){setFilter(x.s,'all');lq=x.t;$('#lsSearch').value=x.t;renderLessons()})}})});
  Object.keys(quiz).forEach(function(k){pal.push({label:quiz[k].name,note:'Luyện tập · '+(quiz[k].s==='tin'?'Tin học':'Toán'),mau:1,run:function(){go('luyen-tap',function(){start(k)})}})});
  var pb=$('#palBack'),pin=$('#palIn'),plist=$('#palList'),pres=[],psel=0,pfrom=null;
  function palRender(){
    var q=norm(pin.value.trim());
    var tk=q.split(/\s+/).filter(Boolean);pres=pal.filter(function(p){if(p.mau&&!boMau())return false;var h=norm(p.label+' '+p.note);return tk.every(function(t){return h.indexOf(t)>=0})}).slice(0,20);
    if(psel>=pres.length)psel=0;plist.innerHTML='';
    if(!pres.length){plist.innerHTML='<li style="padding:14px;color:var(--muted)">Không có kết quả khớp.</li>';return}
    pres.forEach(function(p,i){
      var li=document.createElement('li');li.setAttribute('role','option');li.setAttribute('aria-selected',i===psel?'true':'false');
      var b=document.createElement('button');b.type='button';b.tabIndex=-1;
      var s1=document.createElement('span');s1.textContent=p.label;var s2=document.createElement('small');s2.textContent=p.note;
      b.appendChild(s1);b.appendChild(s2);
      b.addEventListener('click',function(){palRun(p)});b.addEventListener('mousemove',function(){psel=i;palMark()});
      li.appendChild(b);plist.appendChild(li);
    });
  }
  function palMark(){$$('#palList li').forEach(function(li,i){li.setAttribute('aria-selected',i===psel?'true':'false')});var el=$$('#palList li')[psel];if(el)el.scrollIntoView({block:'nearest'})}
  function palOpen(){pfrom=document.activeElement;pb.classList.add('on');pin.value='';psel=0;palRender();pin.focus()}
  function palClose(){pb.classList.remove('on');if(pfrom&&pfrom.focus)pfrom.focus()}
  function palRun(p){pb.classList.remove('on');closeMobile();p.run()}
  $('#palBtn').addEventListener('click',palOpen);
  pb.addEventListener('mousedown',function(e){if(e.target===pb)palClose()});
  pin.addEventListener('input',function(){psel=0;palRender()});
  pin.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){e.preventDefault();if(pres.length){psel=(psel+1)%pres.length;palMark()}}
    else if(e.key==='ArrowUp'){e.preventDefault();if(pres.length){psel=(psel-1+pres.length)%pres.length;palMark()}}
    else if(e.key==='Enter'){e.preventDefault();if(pres[psel])palRun(pres[psel])}
  });
  document.addEventListener('keydown',function(e){
    var t=e.target,typing=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT');
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pb.classList.contains('on')?palClose():palOpen()}
    else if(e.key==='/'&&!typing&&!pb.classList.contains('on')){e.preventDefault();palOpen()}
    else if(e.key==='Escape'){if(pb.classList.contains('on'))palClose();else{closeAll();closeMobile()}}
  });

  route();onScroll();

})();
} catch (e) { try { console.error("[trang-chu] khối 1296", e); } catch (x) {} }

/* ---- khối dòng 2034 ---- */
try {
/* 16/12: nội dung trang chủ tự đổi theo khung giờ (mặc định 5 tiếng), mọi máy cùng một bộ trong cùng khung */
window.XOAY_MAC_DINH = {"chu_ky_gio": 5, "code": ["<span class=\"c\"># Bài học hôm nay</span>\n<span class=\"k\">ten</span> = <span class=\"s\">\"Học cùng thầy Phong\"</span>\n<span class=\"k\">for</span> i <span class=\"k\">in</span> range(<span class=\"s\">3</span>):\n    print(<span class=\"s\">\"Xin chào\"</span>, ten)\n<span class=\"c\">&gt;&gt;&gt;</span> Xin chào Học cùng thầy Phong\n<span class=\"c\">&gt;&gt;&gt;</span> <span class=\"cursor\"></span>", "<span class=\"c\"># Tổng các số từ 1 đến n</span>\n<span class=\"k\">n</span> = <span class=\"s\">10</span>\n<span class=\"k\">tong</span> = sum(range(<span class=\"s\">1</span>, n + <span class=\"s\">1</span>))\nprint(<span class=\"s\">\"Tổng =\"</span>, tong)\n<span class=\"c\">&gt;&gt;&gt;</span> Tổng = 55\n<span class=\"c\">&gt;&gt;&gt;</span> <span class=\"cursor\"></span>", "<span class=\"c\"># Số chẵn hay số lẻ?</span>\n<span class=\"k\">x</span> = <span class=\"s\">7</span>\n<span class=\"k\">if</span> x % <span class=\"s\">2</span> == <span class=\"s\">0</span>: print(<span class=\"s\">\"Chẵn\"</span>)\n<span class=\"k\">else</span>: print(<span class=\"s\">\"Lẻ\"</span>)\n<span class=\"c\">&gt;&gt;&gt;</span> Lẻ\n<span class=\"c\">&gt;&gt;&gt;</span> <span class=\"cursor\"></span>", "<span class=\"c\"># Đổi thập phân sang nhị phân</span>\n<span class=\"k\">so</span> = <span class=\"s\">13</span>\n<span class=\"k\">nhi_phan</span> = bin(so)[<span class=\"s\">2</span>:]\nprint(so, <span class=\"s\">\"->\"</span>, nhi_phan)\n<span class=\"c\">&gt;&gt;&gt;</span> 13 -&gt; 1101\n<span class=\"c\">&gt;&gt;&gt;</span> <span class=\"cursor\"></span>", "<span class=\"c\"># Tìm điểm cao nhất</span>\n<span class=\"k\">diem</span> = [<span class=\"s\">7.5</span>, <span class=\"s\">9</span>, <span class=\"s\">8.25</span>, <span class=\"s\">6</span>]\n<span class=\"k\">cao</span> = max(diem)\nprint(<span class=\"s\">\"Điểm cao nhất:\"</span>, cao)\n<span class=\"c\">&gt;&gt;&gt;</span> Điểm cao nhất: 9\n<span class=\"c\">&gt;&gt;&gt;</span> <span class=\"cursor\"></span>", "<span class=\"c\"># Đếm ngược tới giờ ra chơi</span>\n<span class=\"k\">t</span> = <span class=\"s\">3</span>\n<span class=\"k\">while</span> t &gt; <span class=\"s\">0</span>:\n    print(t, end=<span class=\"s\">\" \"</span>); t -= <span class=\"s\">1</span>\n<span class=\"c\">&gt;&gt;&gt;</span> 3 2 1\n<span class=\"c\">&gt;&gt;&gt;</span> <span class=\"cursor\"></span>"], "gioi_thieu": ["Bài giảng gọn, bài tập có chấm điểm ngay, công cụ nhỏ giúp em hiểu Tin học dễ hơn mỗi ngày.", "Mỗi ngày một bài nhỏ: đọc bài giảng, làm vài câu luyện tập, xem lời giải ngay.", "Học Tin học và Toán theo lớp 10, 11, 12, có bài luyện tập chấm điểm tự động.", "Hiểu bài trước, làm bài sau: lý thuyết ngắn gọn, ví dụ rõ ràng, bài tập vừa sức.", "Thử viết đoạn code đầu tiên, đổi hệ nhị phân, luyện đề trắc nghiệm ngay trên trang.", "Học đều mỗi ngày một chút, kiến thức sẽ vững dần. Cố lên các em!"], "chu_chay": [["Chào mừng các em đến với Học cùng thầy Phong", "Làm bài luyện tập mỗi ngày để nhớ bài lâu hơn", "Đăng nhập để vào thi trắc nghiệm", "Xem bài giảng theo lớp 10, 11, 12", "Chúc các em học tốt!"], ["Mẹo nhỏ: đọc kỹ đề trước khi chọn đáp án", "Câu nào chưa chắc, đánh dấu lại rồi quay về sau", "Trò chơi học tập nằm ở mục Vừa học vừa chơi", "Học sai không sao, quan trọng là hiểu vì sao sai"], ["Tin học: 1 byte = 8 bit", "Toán: (a + b)² = a² + 2ab + b²", "Python: range(1, 5) cho các số 1, 2, 3, 4", "Nhị phân 1010 bằng 10 trong hệ thập phân", "Thử ngay ở mục Công cụ!"], ["Học 25 phút, nghỉ 5 phút: thử đồng hồ Pomodoro ở mục Công cụ", "Ngủ đủ giấc giúp nhớ bài tốt hơn", "Gặp lỗi khi thi, bấm nút Hỏi giáo viên", "Chúc các em một ngày học vui!"], ["Công dân số: giữ mật khẩu cho riêng mình", "Không chia sẻ thông tin cá nhân lên mạng tùy tiện", "Kiểm tra nguồn tin trước khi chia sẻ", "Lịch sự khi bình luận trên mạng"], ["Toán: đạo hàm của x² là 2x", "Tin học: thuật toán là dãy các bước giải bài toán", "Bài thi tự lưu, mất mạng vẫn làm tiếp được", "Luyện đề nhiều lần để quen dạng bài", "Cố lên các em!"]], "toan": [{"a": -3, "b": 5, "nhieu": ["2x", "15", "8x"]}, {"a": 2, "b": 4, "nhieu": ["6x", "−8", "−4x"]}, {"a": -1, "b": -6, "nhieu": ["−7x", "−6", "6x"]}, {"a": 7, "b": -2, "nhieu": ["5x", "14", "9x"]}, {"a": -4, "b": 1, "nhieu": ["−3x", "4", "5x"]}, {"a": 3, "b": -6, "nhieu": ["−3x", "18", "9x"]}]};
window.XOAY = (function () {
  var X = { D: window.XOAY_MAC_DINH };
  function gio() { var g = +X.D.chu_ky_gio; return g > 0 ? g : 5; }
  function khung() { return Math.floor((Date.now() + 7 * 3600e3) / (gio() * 3600e3)); }
  function chon(ds) { return ds && ds.length ? ds[((khung() % ds.length) + ds.length) % ds.length] : null; }
  X.khung = khung; X.chon = chon; return X;
})();
(function () {
  var lead = document.getElementById("heroLead"), pre = document.getElementById("termCode");
  var l = XOAY.chon(XOAY.D.gioi_thieu); if (lead && l) lead.textContent = l;
  var c = XOAY.chon(XOAY.D.code); if (pre && c) pre.innerHTML = c;
})();
} catch (e) { try { console.error("[trang-chu] khối 2034", e); } catch (x) {} }

/* ---- khối dòng 2050 ---- */
try {
(function () {
  var giam = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KH = ["{ }", "</>", "01", "π", "∑", "√x", "if", "for", "AI", "x²", "#", "=="];
  function thaBay(hop, n, co) { for (var i = 0; i < n; i++) { var s = document.createElement("span"); s.className = "bay"; s.setAttribute("aria-hidden", "true");
    s.textContent = KH[(Math.random() * KH.length) | 0]; s.style.left = (Math.random() * 96) + "%"; s.style.fontSize = (co[0] + Math.random() * co[1]) + "rem";
    s.style.animationDuration = (9 + Math.random() * 10) + "s"; s.style.animationDelay = (-Math.random() * 14) + "s"; hop.appendChild(s); } }
  // Màn chào: mỗi phiên trình duyệt chỉ hiện một lần, bấm để bỏ qua
  var daXem = false; try { daXem = sessionStorage.getItem("hctp-splash") === "1"; sessionStorage.setItem("hctp-splash", "1"); } catch (e) {}
  if (!giam && !daXem) {
    var sp = document.createElement("div"); sp.className = "splash"; sp.setAttribute("role", "dialog"); sp.setAttribute("aria-label", "Học cùng thầy Phong");
    var t = "Học cùng ", t2 = "thầy Phong", h = "", k = 0;
    function chu(x, cls) { var o = ""; for (var j = 0; j < x.length; j++) { var c = x[j]; o += c === " " ? " " : '<span style="--i:' + (k++) + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + c + "</span>"; } return o; }
    h = chu(t) + chu(t2, "vang");
    sp.innerHTML = '<div class="sp-in"><div class="sp-logo" aria-hidden="true"><svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2.25" y="2.25" width="59.5" height="59.5" rx="15" fill="#f0f8f2" stroke="#e9801a" stroke-width="2.5"/><path d="M10 26Q21 22 31 27.5V52Q21 46.5 10 50Z" fill="#0f5a3c"/><path d="M54 26Q43 22 33 27.5V52Q43 46.5 54 50Z" fill="#1a7a52"/><path d="M14.5 32Q21 30.2 27 33M14.5 37.5Q21 35.7 27 38.5M37 33Q43 30.2 49.5 32M37 38.5Q43 35.7 49.5 37.5" stroke="#8cbea5" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M22 9.5L30 15 22 20.5" fill="none" stroke="#e9801a" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="33" y="17.2" width="10" height="3.8" rx="1.9" fill="#e9801a"/></svg></div><div class="sp-t" aria-hidden="true">' + h + '</div><div class="sp-s" aria-hidden="true"></div><div class="sp-seg"><span><i></i></span><span><i></i></span><span><i></i></span><span><i></i></span></div></div><button class="sp-skip" type="button">Bỏ qua ›</button>';
    thaBay(sp, window.innerWidth < 600 ? 10 : 18, [1, 1.6]);
    document.body.appendChild(sp); document.documentElement.style.overflow = "hidden";
    var cau = ["Tin học · Toán THPT", "Học mỗi ngày, tiến bộ mỗi ngày!"], ci = 0, li = 0, sEl = sp.querySelector(".sp-s");
    var go = setInterval(function () { if (li <= cau[ci].length) { sEl.textContent = cau[ci].slice(0, li++); } else if (ci < cau.length - 1) { ci++; li = 0; } }, 38);
    var tat = function () { if (sp.classList.contains("het")) return; sp.classList.add("het"); clearInterval(go); document.documentElement.style.overflow = ""; setTimeout(function () { sp.remove(); }, 600); document.removeEventListener("keydown", tat); };
    sp.addEventListener("click", tat); document.addEventListener("keydown", tat); setTimeout(tat, 2900);
  }
  // Chữ bay trong khung chào trên trang chủ
  var hero = document.querySelector(".hero");
  if (hero && !giam) {
    thaBay(hero, window.innerWidth < 600 ? 6 : 12, [1, 1.4]);
    var h1 = hero.querySelector("h1"); if (h1) { h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim()); var n = 0;
      [].slice.call(h1.childNodes).forEach(function (nd) {
        if (nd.nodeType === 3) { var f = document.createDocumentFragment(); nd.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; } var s = document.createElement("span"); s.className = "w"; s.setAttribute("aria-hidden", "true"); s.style.setProperty("--i", n++); s.textContent = w; f.appendChild(s); }); h1.replaceChild(f, nd); }
        else if (nd.nodeType === 1) { var wr = document.createElement("span"); wr.className = "w"; wr.setAttribute("aria-hidden", "true"); wr.style.setProperty("--i", n++); h1.replaceChild(wr, nd); wr.appendChild(nd); } }); } }
  // Chữ chạy
  var home = document.querySelector("#v-trang-chu");
  if (home && hero) { var cb = document.createElement("div"); cb.className = "chay"; cb.setAttribute("role", "marquee"); cb.setAttribute("aria-label", "Thông báo");
    var tin = (window.XOAY && XOAY.chon(XOAY.D.chu_chay)) || ["Chào mừng các em đến với Học cùng thầy Phong", "Chúc các em học tốt!"];
    tin = tin.map(function (x) { return String(x).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); });
    var one = tin.map(function (x) { return "<span>" + x + "</span>"; }).join("");
    cb.innerHTML = '<div class="chay-in">' + one + '<span aria-hidden="true" style="display:contents">' + one + "</span></div>"; hero.parentNode.insertBefore(cb, hero); }
  // Thẻ hiện dần khi cuộn tới
  if (!giam && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("ra"); io.unobserve(e.target); } }); }, { threshold: .12 });
    [".grid4 .go", ".path .card", ".card.about"].forEach(function (q) { [].slice.call(document.querySelectorAll(q)).forEach(function (el, i) { el.classList.add("hien"); el.style.setProperty("--i", i % 6); io.observe(el); }); });
  }
})();
} catch (e) { try { console.error("[trang-chu] khối 2050", e); } catch (x) {} }

/* ---- khối dòng 2117 ---- */
try {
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

/* Việc 13: áp cấu hình trang chủ do quản trị soạn (bảng cau_hinh, khóa trang_chu) */
(function () {
  var home = document.getElementById("v-trang-chu"); if (!home || !window.TC) return;
  var KEY = "hctp-tc", KEY_XEM = "hctp-tc-xem", xem = /[?&]xem_truoc=1(&|$)/.test(location.search);
  function $(s, r) { return (r || document).querySelector(s); }
  function q(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function doc(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function an(el, hien) { if (!el) return; el.hidden = !hien; el.style.display = hien ? "" : "none"; }
  function chu(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function datLink(a, h) {
    if (!a) return; var L = TC.link(h); a.removeAttribute("data-dk"); a.removeAttribute("target"); a.removeAttribute("rel");
    if (!L) { a.removeAttribute("href"); return; }
    a.setAttribute("href", L.href); if (L.dk) a.setAttribute("data-dk", L.dk); if (L.ngoai) { a.target = "_blank"; a.rel = "noopener"; }
  }
  function web(a, h) { if (a && /^https?:\/\/[^\s"'<>]+$/i.test(h)) a.setAttribute("href", h); }
  var MD = TC.MD, h1 = document.getElementById("h-home"), goc = { h1: h1 ? h1.innerHTML : "", h1nhan: h1 ? h1.getAttribute("aria-label") : "" }, truoc = {};
  function doi(ten, v) { var s = JSON.stringify(v); if (truoc[ten] === s) return false; truoc[ten] = s; return true; }
  function apDung(c) {
    var C = TC.gop(c);
    try { window.HCTP = window.HCTP || {}; window.HCTP.oDt = C.o_dt; document.dispatchEvent(new CustomEvent("hctp:o-dt", { detail: C.o_dt })); } catch (e) {}
    try { if (window.HCTP.boMau !== C.bo_mau) { window.HCTP.boMau = C.bo_mau; document.dispatchEvent(new CustomEvent("hctp:bo-mau")); } } catch (e) {}
    if (doi("nen", C.nen)) {
      var st = document.getElementById("tc-nen"); if (!st) { st = document.createElement("style"); st.id = "tc-nen"; document.head.appendChild(st); }
      st.textContent = C.nen ? "body{background-color:" + C.nen + "!important;background-image:radial-gradient(circle at 1px 1px,rgba(16,82,55,.10) 1px,transparent 1.4px)!important;background-size:22px 22px!important}" +
        "@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) body{background:var(--bg)!important}}:root[data-theme=\"dark\"] body{background:var(--bg)!important}" : "";
    }
    if (doi("dau", C.dau)) {
      var d = C.dau, hr = $(".hero", home);
      chu($(".pill", hr), d.nhan); an($(".pill", hr), !!d.nhan.trim());
      if (h1) {
        if (d.tieu_de === MD.dau.tieu_de && d.nhan_manh === MD.dau.nhan_manh) { if (h1.innerHTML !== goc.h1) { h1.innerHTML = goc.h1; if (goc.h1nhan) h1.setAttribute("aria-label", goc.h1nhan); } }
        else { h1.innerHTML = TC.esc(d.tieu_de) + (d.nhan_manh ? " <em>" + TC.esc(d.nhan_manh) + "</em>" : ""); h1.setAttribute("aria-label", (d.tieu_de + " " + d.nhan_manh).trim()); }
      }
      q(".actions a", hr).forEach(function (a, i) { var n = i ? d.nut2 : d.nut1; chu(a, n.chu); datLink(a, n.link); an(a, !!n.chu.trim()); });
    }
    if (doi("the", C.the)) q(".grid4 > a.card", home).forEach(function (a, i) {
      var t = C.the[i]; if (!t) return; chu($(".klbl", a), t.nhan); chu($("h3", a), t.tieu_de); chu($("p", a), t.mo_ta); datLink(a, t.link); an(a, t.hien);
    });
    if (doi("lo", C.lo_trinh)) {
      var w = $('[data-khoi="lo-trinh"]', home), L = C.lo_trinh;
      chu($(".eyebrow", w), L.nhan); chu($("h2", w), L.tieu_de);
      q(".path > .card", w).forEach(function (cd, i) {
        var k = L.cot[i]; if (!k) return; chu($("h3", cd), k.tieu_de);
        $("ul", cd).innerHTML = k.dong.map(function (x) { return "<li>" + TC.esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + "</li>"; }).join("");
      });
    }
    if (doi("ve", C.ve_thay)) { var ab = $(".about", home); chu($("h3", ab), C.ve_thay.tieu_de); chu($("h3 + p", ab), C.ve_thay.noi_dung); }
    if (doi("chan", C.chan)) {
      var F = C.chan;
      q(".ft .ft-col").forEach(function (col, i) {
        var k = F.cot[i]; if (!k) return; chu($("h4", col), k.tieu_de);
        q("a", col).forEach(function (a) { a.remove(); });
        k.lien_ket.forEach(function (x) { var a = document.createElement("a"); a.textContent = x.chu; datLink(a, x.link); if (a.hasAttribute("href")) col.appendChild(a); });
      });
      var qr = $(".ft .ft-qr"); if (qr) { chu($("h4", qr), F.qr_tieu_de); chu($("small", qr), F.qr_chu); web($("a", qr), F.zalo); }
      var bot = $(".ft .ft-bot > span"); if (bot) { var y = $("#ftYear"); var nam = y ? y.textContent : String(new Date().getFullYear()); bot.innerHTML = '© <span id="ftYear">' + TC.esc(nam) + "</span> " + TC.esc(F.ten); }
      var so = q(".ft .ft-soc a"); web(so[0], F.fb); web(so[1], F.zalo);
      if (window.hctpHoTroLink) window.hctpHoTroLink(F.fb, F.zalo);
    }
    if (doi("menu", C.menu)) {
      var ul = document.getElementById("menu"), li = q("#menu > li"), theo = {};
      li.forEach(function (x) { var m = x._m; if (m) theo[m.btn ? m.mon : m.id] = x; });
      C.menu.forEach(function (m) { var x = theo[m.id]; if (!x) return; ul.appendChild(x); var a = $(".top-a", x); chu(a, m.chu); if (x._m) x._m.label = m.chu; an(x, m.hien); var c = $(".caret", x); if (c) c.setAttribute("aria-label", "Mở mục con của " + m.chu); });
      try { window.dispatchEvent(new Event("resize")); } catch (e) {}
    }
    if (doi("xoay", C.xoay) && window.XOAY) {
      var X0 = window.XOAY_MAC_DINH, X = C.xoay;
      XOAY.D = { chu_ky_gio: X.chu_ky_gio, gioi_thieu: X.gioi_thieu, chu_chay: X.chu_chay, toan: X0.toan,
        code: X.code.map(function (t) { var j = MD.xoay.code.indexOf(t); return j >= 0 && X0.code[j] ? X0.code[j] : TC.code(t); }) };
      var lead = document.getElementById("heroLead"), pre = document.getElementById("termCode");
      var l = XOAY.chon(XOAY.D.gioi_thieu); if (lead && l) chu(lead, l);
      var cd2 = XOAY.chon(XOAY.D.code); if (pre && cd2 && pre.innerHTML !== cd2) pre.innerHTML = cd2;
      var ch = $(".chay-in", home), tin = XOAY.chon(XOAY.D.chu_chay);
      if (ch && tin) { var one = tin.map(function (x) { return "<span>" + TC.esc(x) + "</span>"; }).join(""); var html = one + '<span aria-hidden="true" style="display:contents">' + one + "</span>"; if (ch.innerHTML !== html) ch.innerHTML = html; }
    }
    if (doi("khoi", C.khoi)) {
      var ch2 = $(".chay", home); if (ch2) ch2.setAttribute("data-khoi", "chay");
      var giu = {}; C.khoi.forEach(function (k) { if (k.loai) giu[k.id] = 1; });
      q("[data-tc-rieng]", home).forEach(function (el) { if (!giu[el.getAttribute("data-khoi")]) el.remove(); });
      C.khoi.forEach(function (k) {
        var el = $('[data-khoi="' + k.id + '"]', home);
        if (k.loai) { var moi = veKhoi(k); if (el) el.replaceWith(moi); el = moi; }
        if (!el) return; home.appendChild(el); an(el, k.hien && !el.hasAttribute("data-trong"));
      });
      var tc = C.khoi.filter(function (k) { return k.id === "tro-choi"; })[0]; an($(".gm-link"), !tc || tc.hien);
    }
  }
  /* Đợt 2: vẽ khối tự thêm */
  function the(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function veKhoi(k) {
    var w = the("section", "tc-k tc-k-" + k.loai + " cach-" + k.cach); w.setAttribute("data-khoi", k.id); w.setAttribute("data-tc-rieng", "1");
    if (k.mau) { w.classList.add("co-nen"); w.style.setProperty("--k-bg", k.mau); w.style.setProperty("--k-ink", TC.chuTren(k.mau)); }
    if (k.can) w.classList.add("can-" + k.can);
    if (k.tieu_de) { var h = the("h2", "tc-k-tt"); h.textContent = k.tieu_de; w.appendChild(h); }
    if (k.loai === "chu") w.appendChild(the("div", "tc-nd", TC.dinhDang(k.noi_dung)));
    else if (k.loai === "luoi") {
      var g = the("div", "tc-luoi-k cot-" + k.cot), mau = ["v", "x", "c", "l"];
      k.the.forEach(function (t, i) {
        var L = t.link ? TC.link(t.link) : null, c = the(L ? "a" : "div", "card tc-the-k" + (k.kieu === "mau" ? " kcard " + mau[i % 4] : ""));
        if (L) { c.setAttribute("href", L.href); if (L.dk) c.setAttribute("data-dk", L.dk); if (L.ngoai) { c.target = "_blank"; c.rel = "noopener"; } c.classList.add("go"); }
        if (t.anh) { var im = the("img", "tc-the-anh"); im.src = t.anh; im.alt = ""; im.loading = "lazy"; im.decoding = "async"; c.appendChild(im); }
        if (t.nhan) { var n = the("span", "klbl"); n.textContent = t.nhan; c.appendChild(n); }
        if (t.tieu_de) { var h3 = the("h3"); h3.textContent = t.tieu_de; c.appendChild(h3); }
        if (t.mo_ta) c.appendChild(the("p", "", TC.dinhDang(t.mo_ta).replace(/^<p>|<\/p>$/g, "")));
        g.appendChild(c);
      });
      w.appendChild(g);
    }
    else if (k.loai === "anh") {
      if (k.anh) {
        var f = the("figure", "tc-hinh"), im2 = the("img"); im2.src = k.anh; im2.alt = k.chu_thich || k.tieu_de || "Hình"; im2.loading = "lazy"; im2.decoding = "async"; f.style.width = k.rong + "%";
        var L2 = k.link ? TC.link(k.link) : null;
        if (L2) { var a = the("a"); a.setAttribute("href", L2.href); if (L2.dk) a.setAttribute("data-dk", L2.dk); if (L2.ngoai) { a.target = "_blank"; a.rel = "noopener"; } a.appendChild(im2); f.appendChild(a); } else f.appendChild(im2);
        if (k.chu_thich) { var fc = the("figcaption"); fc.textContent = k.chu_thich; f.appendChild(fc); }
        w.appendChild(f);
      }
    }
    else if (k.loai === "youtube") {
      if (k.video) {
        var b = the("div", "tc-yt"), ifr = the("iframe");
        ifr.src = "https://www.youtube-nocookie.com/embed/" + k.video; ifr.title = k.tieu_de || k.chu_thich || "Video YouTube"; ifr.loading = "lazy";
        ifr.setAttribute("allow", "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"); ifr.setAttribute("allowfullscreen", ""); ifr.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        b.appendChild(ifr); w.appendChild(b);
        if (k.chu_thich) { var cp = the("p", "tc-chu-thich"); cp.textContent = k.chu_thich; w.appendChild(cp); }
      }
    }
    else if (k.loai === "nut") {
      var hn = the("div", "actions tc-nut-k");
      k.nut.forEach(function (n) { if (!n.chu.trim()) return; var a2 = the("a", "btn" + (n.kieu === "cam" ? " orange" : n.kieu === "vien" ? " alt" : "")); a2.textContent = n.chu; datLink(a2, n.link); if (a2.hasAttribute("href")) hn.appendChild(a2); });
      w.appendChild(hn);
    }
    else if (k.loai === "code") {
      var t2 = the("div", "term tc-term"), bar = the("div", "term-bar", "<i></i><i></i><i></i>");
      if (k.ngon_ngu) { var nn = the("span", "tc-nn"); nn.textContent = k.ngon_ngu; bar.appendChild(nn); }
      t2.append(bar, the("pre", "", TC.code(k.noi_dung))); w.appendChild(t2);
    }
    if (!w.querySelector(".tc-nd,.tc-the-k,figure,iframe,.tc-nut-k a,pre")) w.setAttribute("data-trong", "1");
    return w;
  }
  window.hctpTCApDung = apDung;
  var dau = xem ? doc(KEY_XEM) : doc(KEY);
  try { apDung(dau); } catch (e) { console.warn("Cấu hình trang chủ lỗi", e); }
  if (xem) {
    var b = document.createElement("div"); b.className = "tc-xem"; b.setAttribute("role", "status");
    b.innerHTML = "<b>Đang xem trước</b> trang chủ, chưa lưu. Học sinh vẫn thấy bản cũ. <button type=\"button\">Đóng</button>";
    b.querySelector("button").onclick = function () { b.remove(); }; document.body.appendChild(b);
    addEventListener("storage", function (e) { if (e.key === KEY_XEM) try { apDung(JSON.parse(e.newValue || "null")); } catch (x) {} });
    return;
  }
  if (!window.fetch) return;
  fetch("https://qoigfrlxvkekimkkzydk.supabase.co/rest/v1/cau_hinh?k=eq.trang_chu&select=v", { headers: { apikey: "sb_publishable_7pQgfP01rwPhTF5JJsmgcw_4pFDj5Z0", Accept: "application/json" } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (rows) { var v = rows && rows[0] ? rows[0].v : null; try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {} apDung(v); })
    .catch(function () {});
})();
} catch (e) { try { console.error("[trang-chu] khối 2117", e); } catch (x) {} }

/* ---- khối dòng 2546 ---- */
try {
/* 16/12: hình minh họa Toán trên trang chủ (chỉ để trang trí, không lưu điểm) */
(function(){
  var card=document.getElementById('toanMinh');if(!card)return;
  var BT=(window.XOAY&&XOAY.chon(XOAY.D.toan))||{a:-3,b:5,nhieu:['2x','15','8x']};
  function so(n){return (n<0?'−':'')+Math.abs(n)}
  function hx(n){return n===1?'x':n===-1?'−x':so(n)+'x'}
  function dau(n){return n<0?'− '+Math.abs(n):'+ '+n}
  var XB=hx(BT.b),AX=hx(BT.a),AB=so(BT.a*BT.b),TONG=BT.a+BT.b;
  var THE=[XB,AX].concat(BT.nhieu.slice(0,1),[AB],BT.nhieu.slice(1));
  (function(){var q=card.querySelector('.m-q');if(q)q.textContent='(x '+dau(BT.a)+')(x '+dau(BT.b)+') = ?';
    var tx=card.querySelectorAll('.m-ex text');[].forEach.call(tx,function(t){if(t.textContent==='− 3')t.textContent=dau(BT.a);else if(t.textContent==='+ 5')t.textContent=dau(BT.b)});
    var sv=card.querySelector('.m-ex');if(sv)sv.setAttribute('aria-label','Nhân từng hạng tử: x nhân x, x nhân '+so(BT.b)+', '+so(BT.a)+' nhân x, '+so(BT.a)+' nhân '+so(BT.b));
    var sl=card.querySelectorAll('.slot');if(sl.length===3){sl[0].setAttribute('aria-label','Ô trống 1: x nhân '+so(BT.b));sl[1].setAttribute('aria-label','Ô trống 2: '+so(BT.a)+' nhân x');sl[2].setAttribute('aria-label','Ô trống 3: '+so(BT.a)+' nhân '+so(BT.b))}})();
  var KQ='<i>x</i>²'+(TONG?(TONG<0?' − ':' + ')+hx(Math.abs(TONG)).replace('x','<i>x</i>'):'')+(BT.a*BT.b<0?' − ':' + ')+Math.abs(BT.a*BT.b);
  var slots=[].slice.call(card.querySelectorAll('.slot')),box=card.querySelector('.m-cards'),msg=card.querySelector('.m-msg');
  var val=[null,null,null],btns=[],busy=false;
  function fmt(t){return t.replace(/x/,'<i>x</i>')}
  var THU=[0,2,1,4,3,5].map(function(i){return (i+XOAY_K())%6});
  function XOAY_K(){return window.XOAY?XOAY.khung()%6:0}
  THU.forEach(function(i){var t=THE[i];
    var b=document.createElement('button');b.type='button';b.className='mc';b.innerHTML=fmt(t);b.setAttribute('aria-label','Thẻ '+t.replace('−','trừ '));
    b.draggable=true;
    b.addEventListener('click',function(){var c=cur();if(c>=0)dat(c,i)});
    b.addEventListener('dragstart',function(e){e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'});
    box.appendChild(b);btns[i]=b;
  });
  slots.forEach(function(s,k){
    s.addEventListener('click',function(){if(busy||card.classList.contains('win'))return;if(val[k]!==null){val[k]=null;ve()}});
    s.addEventListener('dragover',function(e){e.preventDefault();s.classList.add('over')});
    s.addEventListener('dragleave',function(){s.classList.remove('over')});
    s.addEventListener('drop',function(e){e.preventDefault();s.classList.remove('over');var i=parseInt(e.dataTransfer.getData('text/plain'),10);if(!isNaN(i))dat(k,i)});
  });
  function cur(){return val.indexOf(null)}
  function dat(k,i){if(busy||card.classList.contains('win'))return;var o=val.indexOf(i);if(o>=0)val[o]=null;val[k]=i;msg.textContent='';msg.classList.remove('sai');ve();if(cur()<0)cham()}
  function ve(){
    var c=cur();
    slots.forEach(function(s,k){s.innerHTML=val[k]===null?'':fmt(THE[val[k]]);s.classList.toggle('full',val[k]!==null);s.classList.toggle('cur',k===c)});
    btns.forEach(function(b,i){b.classList.toggle('used',val.indexOf(i)>=0)});
    [].forEach.call(card.querySelectorAll('[data-a]'),function(a){var n=+a.getAttribute('data-a');a.classList.toggle('cur',n===c);a.classList.toggle('ok',val[n]!==null&&n!==c)});
  }
  function dung(k){var t=val[k]===null?'':THE[val[k]];if(k===2)return t===AB;return (t===XB||t===AX)&&THE[val[1-k]]!==t}
  function cham(){
    var ok=[0,1,2].map(dung);
    if(ok.every(Boolean)){slots.forEach(function(s){s.classList.add('ok')});card.classList.add('win');msg.classList.remove('sai');msg.innerHTML='Chính xác! Gộp lại: '+KQ;return}
    busy=true;msg.classList.add('sai');msg.textContent='Chưa đúng, em xem lại đường nối rồi thử lại nhé.';
    slots.forEach(function(s,k){if(!ok[k])s.classList.add('sai')});
    setTimeout(function(){slots.forEach(function(s,k){s.classList.remove('sai');if(!ok[k])val[k]=null});busy=false;ve()},900);
  }
  document.getElementById('mLai').addEventListener('click',function(){val=[null,null,null];busy=false;card.classList.remove('win');slots.forEach(function(s){s.classList.remove('ok','sai')});msg.textContent='';msg.classList.remove('sai');ve()});
  ve();
})();
(function(){var y=document.getElementById('ftYear');if(y)y.textContent=new Date().getFullYear();
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-dk]');if(!a)return;var id=a.getAttribute('data-dk');setTimeout(function(){var t=document.getElementById(id);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})},60)});})();
} catch (e) { try { console.error("[trang-chu] khối 2546", e); } catch (x) {} }

try { if (window.HCTP && typeof window.HCTP.dangKyModule === "function") window.HCTP.dangKyModule({ id: "trang-chu", ten: "Module trang ch\u1ee7" }); } catch (e) {}
