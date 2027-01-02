/* Thư viện đọc đề dán từ Word/Excel (quản trị). Tách từ quan-tri.html, đợt B 21/12/2026. */
/* Đọc đề trắc nghiệm từ chữ (dán, Word) hoặc bảng (Excel/CSV). Dùng chung cho trang quản trị. */
(function (root) {
  var MK1 = "\u0001", MK2 = "\u0002"; // bao quanh phần chữ gạch chân, tô đỏ hoặc tô nền (đánh dấu đáp án mạnh)
  var MB1 = "\u0005", MB2 = "\u0006"; // bao quanh phần chữ chỉ in đậm (đánh dấu yếu)

  function boDau(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();
  }

  function mucDo(s) {
    var t = boDau(s).replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
    if (!t) return null;
    if (/^(vdc|van dung cao)\b/.test(t)) return "van_dung_cao";
    if (/^(vd|van dung)\b/.test(t)) return "van_dung";
    if (/^(th|thong hieu|hieu)\b/.test(t)) return "hieu";
    if (/^(nb|nhan biet|biet)\b/.test(t)) return "biet";
    return null;
  }

  // **chữ** do thầy tự gõ cũng tính là đánh dấu
  function starsToMarks(s) { return String(s).replace(/\*\*([^*]+?)\*\*/g, MB1 + "$1" + MB2).replace(/\*\*\*\*/g, ""); }

  // Tách chuỗi có dấu đánh dấu thành mảng ký tự kèm cờ đậm
  function toChars(s) {
    var out = [], st = false, bo = false;
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === MK1) { st = true; continue; }
      if (c === MK2) { st = false; continue; }
      if (c === MB1) { bo = true; continue; }
      if (c === MB2) { bo = false; continue; }
      out.push({ c: c, m: st || bo, s: st });
    }
    return out;
  }
  function plainOf(ch) { return ch.map(function (x) { return x.c; }).join(""); }
  function markedRatio(ch, a, b, manh) {
    var n = 0, m = 0;
    for (var i = a; i < b && i < ch.length; i++) { if (/\s/.test(ch[i].c)) continue; n++; if (manh ? ch[i].s : ch[i].m) m++; }
    return n ? m / n : 0;
  }
  function nhanDam(ch, a, b) { var n = 0, m = 0; for (var i = a; i < b && i < ch.length; i++) if (/[A-Da-d]/.test(ch[i].c)) { n++; if (ch[i].m) m++; } return n > 0 && m === n; }
  function coManh(ch, a, b) { for (var i = a; i < b && i < ch.length; i++) if (ch[i].s && /[A-Da-d]/.test(ch[i].c)) return true; return false; }

  var RE_CAU = /^\s*(?:\(?\[?(NB|TH|VDC|VD|Nhận biết|Thông hiểu|Vận dụng cao|Vận dụng)\]?\)?\s*[-:.]?\s*)?C[âa]u\s*(?:h[ỏo]i\s*)?(\d+)\s*(?:[(\[]\s*([^)\]]*?)\s*[)\]])?\s*[:.)\-]?\s*(.*)$/i;
  var RE_OPT_START = /^\s*\*?\s*[A-D]\s*[.)]/;
  var RE_STMT = /^\s*\*?\s*([a-dA-D])\s*[.)]\s*/;
  var RE_DA = /^\s*(?:đáp\s*án|đ\.?\s*án|ĐA|answer|hướng\s*dẫn\s*chấm|gợi\s*ý\s*đáp\s*án)(?:\s*đúng)?\s*(?:là)?\s*[:.\-]?\s*(.*)$/i;
  var RE_LG = /^\s*(?:lời\s*giải|hướng\s*dẫn\s*giải|hướng\s*dẫn|giải\s*thích|giải)(?:\s*chi\s*tiết)?\s*[:.\-]?\s*(.*)$/i;
  var RE_SKIP = /^\s*(mã đề|ma de|họ và tên|ho va ten|lớp:|thời gian|-{3,}|hết\b|---)/i;
  var RE_LV = /^\s*[(\[]\s*(NB|TH|VDC|VD)\s*[)\]]\s*[:.\-]?\s*/i;

  function loaiPhan(t) {
    var x = boDau(t);
    if (/dung\s*\/?\s*sai|dung hay sai/.test(x)) return "ds";
    if (/tra loi ngan|dien dap an|dien ket qua|dien khuyet|dang so|tra loi so|dien so/.test(x)) return "tln";
    if (/tu luan/.test(x)) return "tl";
    return "tn";
  }
  function laTieuDePhan(t) { var x = boDau(t); var m = /^phan\s+([ivxlc]+|\d+)\b\s*[.:\-–)]?\s*(.*)$/.exec(x); return m ? m : null; }
  function loaiCot(s) { var x = boDau(s).replace(/[^a-z]/g, ""); if (!x) return null; if (x === "ds" || x === "dungsai") return "ds"; if (x === "tln" || x === "traloingan" || x === "ngan" || x === "so" || x === "dangso") return "tln"; if (x === "tl" || x === "tuluan") return "tl"; if (x === "tn" || x === "tracnghiem" || x === "nhieuluachon") return "tn"; return null; }
  function chuoiDS(body) {
    var b = String(body || ""), pairs = {}, m, re = /(?:^|[\s,;])([a-dA-D])\s*[).:\-]?\s*(đúng|sai|Đ|đ|D|S|s)(?![a-zà-ỹ])/gi, n = 0;
    while ((m = re.exec(b))) { pairs["abcd".indexOf(m[1].toLowerCase())] = /^(đ|d|đúng)$/i.test(m[2]) ? "D" : "S"; n++; }
    if (n >= 2) { var o = ""; for (var i = 0; i < 4; i++) o += pairs[i] || "-"; return o; }
    var t = b.replace(/đúng/gi, "Đ").replace(/sai/gi, "S").toUpperCase().replace(/[^ĐDS]/g, "").replace(/Đ/g, "D");
    return t.length >= 2 ? t.slice(0, 4) : null;
  }

  // Tìm các nhãn A. B. C. D. theo đúng thứ tự trên một dòng
  function splitOptions(ch) {
    var plain = plainOf(ch), want = "ABCD", found = [], from = 0, k;
    var m0 = /^\s*(\*?)\s*([A-D])\s*[.)]\s*/.exec(plain);
    if (!m0) return null;
    k = want.indexOf(m0[2]);
    found.push({ L: m0[2], star: !!m0[1], start: 0, cs: m0[0].length });
    from = m0[0].length;
    while (k < 3) {
      var next = want[k + 1];
      var re = new RegExp("(\\s)(\\*?)\\s*" + next + "\\s*[.)]\\s*", "g");
      re.lastIndex = from;
      var m = re.exec(plain);
      if (!m) break;
      found.push({ L: next, star: !!m[2], start: m.index + 1, cs: m.index + m[0].length });
      from = m.index + m[0].length;
      k++;
    }
    var res = [];
    for (var i = 0; i < found.length; i++) {
      var end = i + 1 < found.length ? found[i + 1].start : plain.length;
      var txt = plain.slice(found[i].cs, end).trim();
      res.push({ L: found[i].L, text: txt, strong: found[i].star || coManh(ch, found[i].start, found[i].cs) || markedRatio(ch, found[i].cs, end, true) >= 0.6, marked: markedRatio(ch, found[i].cs, end) >= 0.6, lbl: nhanDam(ch, found[i].start, found[i].cs) });
    }
    return res;
  }

  function parseDiem(s) {
    var m = /([\d]+(?:[.,]\d+)?)\s*(?:đ|điểm|d\b)/i.exec(s || "");
    return m ? parseFloat(m[1].replace(",", ".")) : null;
  }

  function parseText(text, opts) {
    opts = opts || {};
    var lines = starsToMarks(String(text || "").replace(/\r/g, "")).split("\n");
    var qs = [], cur = null, lastOpt = null, key = {}, errors = [], imgs = opts.imgs || [], mo = 0, phan = [], inDA = false, inLG = false;
    // đợt F 22/12: phần dẫn chung (chữ + hình) nằm giữa tiêu đề phần và câu đầu tiên, hoặc trước câu 1 của đề:
    // gắn vào câu kế tiếp; ở phần tự luận, hình dẫn chung gắn cho mọi câu của phần đó (đề hay ghi "như trên").
    var danTxt = [], danHinh = [], hinhPhanTL = [];
    function loaiNow() { return phan.length ? phan[phan.length - 1].loai : "tn"; }
    function finish() { if (cur) qs.push(cur); cur = null; lastOpt = null; inDA = false; inLG = false; }

    for (var li = 0; li < lines.length; li++) {
      var raw = lines[li].replace(/ /g, " "), hn = [];
      raw = raw.replace(/\u0003(\d+)\u0004/g, function (_, k) { hn.push(imgs[+k]); return " "; });
      var ch = toChars(raw), plain = plainOf(ch).replace(/\s+$/, ""), t = plain.trim();
      var laTD = !!t && laTieuDePhan(t) && !RE_CAU.test(t);
      if (laTD) { finish(); phan.push({ ten: t.replace(/\s+/g, " "), loai: loaiPhan(t), diem: parseDiem(t), laSo: /dang so|tra loi so|dien so/.test(boDau(t)) || undefined }); danTxt = []; danHinh = hn.filter(Boolean); hinhPhanTL = []; continue; }
      if (hn.length && !RE_CAU.test(t)) { var hv = hn.filter(Boolean); if (cur && inLG) cur.lg_hinh = (cur.lg_hinh || []).concat(hv); /* ĐỢT I-QT: hình của lời giải không gắn vào câu hỏi */ else if (cur) cur.hinh = (cur.hinh || []).concat(hv); else danHinh = danHinh.concat(hv); }
      if (!t) continue;

      var mc = RE_CAU.exec(t);
      if (mc) {
        finish();
        var paren = mc[3] || "";
        cur = { so: parseInt(mc[2], 10), phan: phan.length || 1, loai: loaiNow(), muc_do: mucDo(mc[1] || "") || mucDo(paren) || null, noi_dung: "", A: "", B: "", C: "", D: "", dap_an: null, diem: parseDiem(paren), _marks: {}, _strong: {}, _lbl: {}, _lv: [], hinh: hn.filter(Boolean) };
        var coDanHinh = danHinh.length > 0;
        if (danHinh.length) { if (cur.loai === "tl") hinhPhanTL = hinhPhanTL.concat(danHinh); cur.hinh = danHinh.concat(cur.hinh); danHinh = []; }
        else if (cur.loai === "tl" && hinhPhanTL.length) cur.hinh = hinhPhanTL.filter(function (u) { return cur.hinh.indexOf(u) < 0; }).concat(cur.hinh);
        var danCau = coDanHinh ? danTxt.filter(function (x) { return !/(thí sinh|thi sinh|trả lời từ câu|tra loi tu cau|mỗi câu|moi cau|chỉ chọn|chi chon)/i.test(x); }).join("\n").trim() : ""; danTxt = [];
        var rest = mc[4] || "";
        var restIdx = plain.lastIndexOf(rest);
        var restCh = rest ? ch.slice(restIdx) : [];
        var cut = cur.loai === "tn" ? /(^|\s)\*?\s*A\s*[.)]\s/.exec(rest) : null;
        if (cut && rest && cut.index > 0) { cur.noi_dung = rest.slice(0, cut.index).trim(); handleOpts(restCh.slice(cut.index + cut[1].length)); }
        else if (cut && cut.index === 0) handleOpts(restCh);
        else cur.noi_dung = rest.trim();
        if (danCau) cur.noi_dung = danCau + (cur.noi_dung ? "\n" + cur.noi_dung : "");
        continue;
      }

      if (inLG) { if (RE_SKIP.test(t)) { finish(); continue; } cur.loi_giai = (cur.loi_giai ? cur.loi_giai + "\n" : "") + t; continue; }
      var mg = cur && cur.loai !== "tl" ? RE_LG.exec(t) : null;
      if (mg) {
        var gb = mg[1] || "", ga;
        if (cur.loai === "tn" && !cur.dap_an && (ga = /(?:chọn|đáp\s*án(?:\s*đúng)?(?:\s*là)?)\s*[:.\-]?\s*\(?([A-D])\b/i.exec(gb))) cur.dap_an = ga[1].toUpperCase();
        else if (cur.loai === "ds" && !cur.dap_an && /^[\sĐđDdSs,;.-]+$/.test(gb) && chuoiDS(gb)) cur.dap_an = chuoiDS(gb);
        if (gb.trim()) cur.loi_giai = gb.trim(); inLG = true; continue;
      }
      var md = RE_DA.exec(t);
      if (md) {
        var body = (md[1] || "").trim(), lo = cur ? cur.loai : loaiNow();
        if (lo === "tn") {
          var pairs = [], rp = /(\d+)\s*[.:\-)]?\s*([A-D])\b/g, p;
          while ((p = rp.exec(body))) pairs.push(p);
          if (pairs.length >= 2 || (pairs.length === 1 && /^\d+\s*[.:\-)]?\s*[A-D]\s*$/i.test(body))) { var pk = phan.length || 1; key[pk] = key[pk] || {}; pairs.forEach(function (x) { key[pk][parseInt(x[1], 10)] = x[2]; }); finish(); continue; }
          var one = /^\(?\s*([A-D])\b/i.exec(body);
          if (one && cur) { cur.dap_an = one[1].toUpperCase(); continue; }
          if (!cur) continue;
        } else if (cur) {
          if (lo === "ds") { var ds = chuoiDS(body); if (ds) { cur.dap_an = ds; continue; } }
          else if (lo === "tln") { if (body) { cur.dap_an = body; continue; } }
          else { cur.dap_an = body; inDA = true; continue; }
        } else continue;
      }

      if (!cur) { if (phan.length && !/^(đề|de|mã đề|ma de|họ|ho va ten|họ và tên|lớp|lop|thời gian|thoi gian|trường|truong|sở|so gd|kiểm tra|kiem tra)\b/i.test(t) && t.length <= 2000) danTxt.push(t); continue; }
      if (RE_SKIP.test(t)) { finish(); continue; }
      if (inDA) { cur.dap_an = (cur.dap_an ? cur.dap_an + "\n" : "") + t; continue; }
      if (cur.loai === "tn" && RE_OPT_START.test(t)) { handleOpts(ch); continue; }
      if (cur.loai === "ds") {
        var ms = RE_STMT.exec(t);
        if (ms) {
          var L = "ABCD"["abcd".indexOf(ms[1].toLowerCase())], st = t.slice(ms[0].length), lv = RE_LV.exec(st);
          if (lv) { cur._lv.push(mucDo(lv[1])); st = st.slice(lv[0].length); }
          var off = plain.indexOf(t) + ms[0].length;
          var lb = plain.indexOf(t);
          cur[L] = st.trim(); cur._marks[L] = markedRatio(ch, off + (lv ? lv[0].length : 0), ch.length) >= 0.6; cur._lbl[L] = nhanDam(ch, lb, off);
          cur._strong[L] = /^\s*\*/.test(t) || coManh(ch, lb, off) || markedRatio(ch, off + (lv ? lv[0].length : 0), ch.length, true) >= 0.6; lastOpt = L; continue;
        }
      }
      if (lastOpt) cur[lastOpt] = (cur[lastOpt] + " " + t).trim();
      else cur.noi_dung = (cur.noi_dung ? cur.noi_dung + "\n" : "") + t;
    }
    finish();

    function handleOpts(chs) {
      var i = 0; while (i < chs.length && /\s/.test(chs[i].c)) i++;
      var o = splitOptions(chs.slice(i));
      if (!o) return;
      o.forEach(function (x) { cur[x.L] = x.text; cur._marks[x.L] = x.marked; cur._strong[x.L] = x.strong; cur._lbl[x.L] = x.lbl; lastOpt = x.L; });
    }

    function escP(x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function bangRa(v) {
      if (!v || String(v).indexOf("\u0007") < 0) return v;
      var h = ""; String(v).split(/\u0007([\s\S]*?)\u0008/).forEach(function (p, i) {
        if (i % 2) h += "<table><tbody>" + p + "</tbody></table>";
        else p.split("\n").forEach(function (l) { l = l.replace(/[ \t]{2,}/g, " ").trim(); if (l) h += "<p>" + escP(l) + "</p>"; });
      });
      return h;
    }
    qs.forEach(function (q) { ["noi_dung", "A", "B", "C", "D"].forEach(function (k) { q[k] = bangRa(q[k]); }); if (q.dap_an) q.dap_an = bangRa(q.dap_an); });
    var out = qs.map(function (q) {
      var err = [], lo = q.loai;
      if (lo === "tn") {
        var nhieu = false;
        if (!q.dap_an) {
          var sk = "ABCD".split("").filter(function (L) { return q._strong[L]; }), mk = "ABCD".split("").filter(function (L) { return q._marks[L]; });
          var lk = "ABCD".split("").filter(function (L) { return q._lbl[L]; });
          if (sk.length === 1) q.dap_an = sk[0]; else if (sk.length > 1) nhieu = true; else if (mk.length === 1) q.dap_an = mk[0]; else if (mk.length > 1 && mk.length < 4) nhieu = true; else if (lk.length === 1) q.dap_an = lk[0]; else if (lk.length > 1 && lk.length < 4) nhieu = true;
        }
        if (!q.dap_an && key[q.phan] && key[q.phan][q.so]) q.dap_an = key[q.phan][q.so];
        var miss = "ABCD".split("").filter(function (L) { return !q[L]; });
        if (miss.length) err.push("thiếu phương án " + miss.join(", ") + (miss.length === 4 ? " (nếu là câu Đúng/Sai, trả lời ngắn hay tự luận, thầy thêm dòng tiêu đề “PHẦN II. Trắc nghiệm đúng sai” ... trước các câu đó)" : ""));
        if (!q.dap_an) err.push(nhieu ? "có nhiều phương án được đánh dấu, thầy chọn lại đáp án đúng" : "chưa xác định được đáp án đúng (gạch chân, tô đỏ hoặc in đậm phương án đúng)");
      } else if (lo === "ds") {
        if (!q.dap_an) { var coK = function (K) { return "ABCD".split("").some(function (L) { return K[L]; }); }, soLbl = "ABCD".split("").filter(function (L) { return q._lbl[L]; }).length; var dsK = coK(q._strong) ? q._strong : coK(q._marks) ? q._marks : soLbl < 4 ? q._lbl : {}; var any = "ABCD".split("").some(function (L) { return dsK[L]; }); if (any) q.dap_an = "ABCD".split("").map(function (L) { return dsK[L] ? "D" : "S"; }).join(""); }
        var missS = "ABCD".split("").filter(function (L) { return !q[L]; });
        if (missS.length) err.push("thiếu ý " + missS.map(function (L) { return L.toLowerCase(); }).join(", "));
        if (!q.dap_an || /-/.test(q.dap_an) || q.dap_an.length < 4) err.push("chưa đủ đáp án Đúng/Sai cho 4 ý (gạch chân, tô đỏ hoặc in đậm ý đúng, hoặc ghi “Đáp án: ĐSĐS”)");
        if (!q.muc_do && q._lv.length) q.muc_do = q._lv[0];
      } else if (lo === "tln") {
        if (!q.dap_an) err.push("chưa có đáp án (ghi “Đáp án: ...”)");
      }
      if (!q.noi_dung) err.push("thiếu nội dung câu hỏi");
      if (err.length) errors.push((phan.length > 1 ? "Phần " + q.phan + ", " : "") + "Câu " + q.so + ": " + err.join("; "));
      return { so: q.so, phan: q.phan, loai: lo, muc_do: q.muc_do || opts.mucDoMacDinh || "biet", noi_dung: q.noi_dung.replace(/[ \t]{2,}/g, " "),
        A: lo === "tn" || lo === "ds" ? q.A : "", B: lo === "tn" || lo === "ds" ? q.B : "", C: lo === "tn" || lo === "ds" ? q.C : "", D: lo === "tn" || lo === "ds" ? q.D : "",
        dap_an: q.dap_an ? String(q.dap_an).trim() : null, diem: q.diem, hinh: q.hinh || [], loi_giai: q.loi_giai || "", lg_hinh: q.lg_hinh || [], loi: err };
    });
    mo += danHinh.length;
    if (mo) errors.push("Có " + mo + " hình không nằm dưới câu nào, trang bỏ qua.");
    return { cau: out, loi: errors, phan: phan };
  }

  // Excel/CSV: mảng các hàng (mảng ô)
  function parseRows(rows, opts) {
    opts = opts || {};
    rows = (rows || []).map(function (r) { return (r || []).map(function (c) { return c == null ? "" : String(c).trim(); }); });
    var hi = -1, col = {};
    for (var i = 0; i < Math.min(rows.length, 15); i++) {
      var h = rows[i].map(boDau);
      var qi = h.findIndex(function (x) { return /^(cau hoi|noi dung|de bai|question)/.test(x); });
      if (qi >= 0) {
        hi = i;
        h.forEach(function (x, j) {
          if (/^(stt|so thu tu|cau so|#)$/.test(x)) col.so = j;
          else if (/^(phan|part)\b/.test(x)) col.phan = j;
          else if (/^(loai|kieu|dang)\b/.test(x)) col.loai = j;
          else if (/^(chu de|bai|topic)/.test(x)) col.chude = j;
          else if (/^(muc do|cap do|level)/.test(x)) col.muc = j;
          else if (/^(cau hoi|noi dung|de bai|question)/.test(x)) col.nd = j;
          else if (/^(phuong an |pa |dap an |lua chon |y )?a$/.test(x)) col.A = j;
          else if (/^(phuong an |pa |dap an |lua chon |y )?b$/.test(x)) col.B = j;
          else if (/^(phuong an |pa |dap an |lua chon |y )?c$/.test(x)) col.C = j;
          else if (/^(phuong an |pa |dap an |lua chon |y )?d$/.test(x)) col.D = j;
          else if (/^(dap an|da|dap an dung|answer|key|huong dan cham)/.test(x)) col.da = j;
          else if (/^(diem|so diem|point)/.test(x)) col.diem = j;
          else if (/^(hinh|anh|link hinh|image)/.test(x)) col.hinh = j;
        });
        break;
      }
    }
    if (hi < 0) { hi = -1; col = { so: 0, muc: 1, nd: 2, A: 3, B: 4, C: 5, D: 6, da: 7, diem: 8 }; }
    var out = [], errors = [], n = 0, phanMap = {}, phan = [];
    for (var r = hi + 1; r < rows.length; r++) {
      var row = rows[r]; var g = function (k) { return col[k] == null ? "" : (row[col[k]] || ""); };
      if (!g("nd") && !g("A") && !g("B")) continue;
      n++;
      var lo = loaiCot(g("loai")) || null, pso = parseInt(g("phan"), 10) || (/^[ivx]+$/i.test(g("phan")) ? ["i", "ii", "iii", "iv", "v", "vi"].indexOf(g("phan").toLowerCase()) + 1 : 0) || 0;
      if (!lo) lo = pso && phanMap[pso] ? phanMap[pso].loai : (g("A") || g("B") ? "tn" : "tl");
      if (!pso) pso = phan.length && phan[phan.length - 1].loai === lo ? phan[phan.length - 1].so : (phan.find(function (x) { return x.loai === lo; }) || {}).so || 0;
      var laSoCot = /^(so|dangso)$/.test(boDau(g("loai")).replace(/[^a-z]/g, ""));
      if (!pso || !phanMap[pso]) { if (!pso) pso = phan.length + 1; phanMap[pso] = { so: pso, loai: lo, ten: "", diem: null }; phan.push(phanMap[pso]); }
      if (laSoCot && phanMap[pso].loai === "tln") phanMap[pso].laSo = true;
      lo = phanMap[pso].loai;
      var raw = g("da"), da = null;
      if (lo === "tn") { da = (/[A-D]/i.exec(raw) || [""])[0].toUpperCase() || null; if (!da && /^[1-4]$/.test(raw)) da = "ABCD"[parseInt(raw, 10) - 1]; }
      else if (lo === "ds") da = chuoiDS(raw); else da = raw || null;
      var diem = g("diem") ? parseFloat(g("diem").replace(",", ".")) : null;
      var q = { so: parseInt(g("so"), 10) || n, phan: pso, loai: lo, chu_de: g("chude") || null, muc_do: mucDo(g("muc")) || opts.mucDoMacDinh || "biet", noi_dung: g("nd"), A: g("A"), B: g("B"), C: g("C"), D: g("D"), dap_an: da, diem: isNaN(diem) ? null : diem,
        hinh: g("hinh").split(/[\s,;]+/).filter(function (u) { return /^https:\/\//i.test(u); }) };
      var err = [];
      if (!q.noi_dung) err.push("thiếu nội dung câu hỏi");
      if (lo === "tn") { var miss = "ABCD".split("").filter(function (L) { return !q[L]; }); if (miss.length) err.push("thiếu phương án " + miss.join(", ")); if (!q.dap_an) err.push("thiếu đáp án (ghi A, B, C hoặc D)"); }
      else if (lo === "ds") { var ms = "ABCD".split("").filter(function (L) { return !q[L]; }); if (ms.length) err.push("thiếu ý " + ms.join(", ")); if (!q.dap_an || q.dap_an.length < 4 || /-/.test(q.dap_an)) err.push("đáp án cần 4 chữ Đ/S, ví dụ ĐSĐS"); }
      else { q.A = q.B = q.C = q.D = ""; if (lo === "tln" && !q.dap_an) err.push("thiếu đáp án"); }
      if (err.length) errors.push("Dòng " + (r + 1) + ": " + err.join("; "));
      q.loi = err; out.push(q);
    }
    // đánh số phần liên tục 1..n theo thứ tự xuất hiện
    var ord = phan.slice().sort(function (a, b) { return a.so - b.so; }), idx = {};
    ord.forEach(function (p, k) { idx[p.so] = k + 1; });
    out.forEach(function (q) { q.phan = idx[q.phan]; });
    return { cau: out, loi: errors, phan: phan.length > 1 || (phan[0] && phan[0].loai !== "tn") ? ord.map(function (p) { return { ten: "", loai: p.loai, diem: null, laSo: p.laSo || undefined }; }) : [] };
  }

  // HTML (dán từ Word/Google Docs, hoặc từ mammoth) -> chữ có đánh dấu đậm/gạch chân
  function htmlToText(html, imgs) {
    if (root.TrinhSoan && root.TrinhSoan.wordHtmlDoiCongThuc) html = root.TrinhSoan.wordHtmlDoiCongThuc(html, "text");
    var box = new DOMParser().parseFromString("<div>" + html + "</div>", "text/html").body;
    var out = [];
    var BLOCK = /^(P|DIV|LI|TR|H[1-6]|BR|TABLE|UL|OL|BLOCKQUOTE|SECTION)$/;
    var RED = /(^|;)\s*color\s*:\s*(red|#f00\b|#ff0000|#e00000|#c00000|#ee0000|#ff0000|rgb\(\s*(2[0-5]\d|1[89]\d)\s*,\s*[0-6]?\d\s*,\s*[0-6]?\d\s*\))/i;
    function laDo(st) { if (RED.test(st)) return true; var m = /(?:^|;)\s*color\s*:\s*#([0-9a-f]{6})\b/i.exec(st); if (!m) return false; var r = parseInt(m[1].slice(0, 2), 16), g = parseInt(m[1].slice(2, 4), 16), b = parseInt(m[1].slice(4, 6), 16); return r >= 176 && g <= 96 && b <= 96; }
    function mucMark(el) { // 2: gạch chân, tô đỏ, tô nền; 1: in đậm; 0: không; -1: tắt in đậm
      var st = el.getAttribute && (el.getAttribute("style") || "");
      if (/^(U|MARK|INS)$/.test(el.tagName) || /text-decoration[^;]*underline/i.test(st) || laDo(st) || /(^|;)\s*background(-color)?\s*:\s*(yellow|#ff0|#ffff00|lime|#0f0|#00ff00|aqua|cyan)/i.test(st)) return 2;
      var fw = /(?:^|;)\s*font-weight\s*:\s*([a-z0-9]+)/i.exec(st);
      if (fw) return fw[1] === "bold" || fw[1] === "bolder" || parseInt(fw[1], 10) >= 600 ? 1 : -1;
      if (/^(B|STRONG)$/.test(el.tagName)) return 1;
      return 0;
    }
    function walk(node, lv) {
      if (node.nodeType === 3) { var t = node.nodeValue.replace(/[\r\n]+/g, " "); if (t) out.push(lv && t.trim() ? (lv === 2 ? MK1 + t + MK2 : MB1 + t + MB2) : t); return; }
      if (node.nodeType !== 1) return;
      var tag = node.tagName;
      if (tag === "STYLE" || tag === "SCRIPT" || tag === "HEAD") return;
      if (tag === "BR") { out.push("\n"); return; }
      if (node.hasAttribute && node.hasAttribute("data-latex")) { out.push("$" + node.getAttribute("data-latex") + "$"); return; }
      if (tag === "IMG") { if (Array.isArray(imgs)) { var src = node.getAttribute("src") || ""; if (src) { imgs.push(src); out.push("\u0003" + (imgs.length - 1) + "\u0004"); } } return; }
      if (tag === "TABLE" && laBangDL(node)) { out.push("\n\u0007" + bangHtml(node) + "\u0008\n"); return; }
      if (tag === "TD" || tag === "TH") out.push(" ");
      var mm = mucMark(node), m = mm < 0 ? (lv === 2 ? 2 : 0) : Math.max(lv, mm);
      for (var c = node.firstChild; c; c = c.nextSibling) walk(c, m);
      if (BLOCK.test(tag)) out.push("\n");
    }
    // Bảng số liệu (không phải bảng chứa phương án A. B. C. D. hay chứa cả câu hỏi) giữ thành bảng HTML
    function oBang(t) { var r = []; for (var i = 0; i < t.rows.length; i++) for (var j = 0; j < t.rows[i].cells.length; j++) r.push(t.rows[i].cells[j]); return r; }
    function laBangDL(t) {
      if (!t.rows || !t.rows.length || t.querySelector("table")) return false;
      var cs = oBang(t); if (cs.length < 2) return false;
      for (var i = 0; i < cs.length; i++) { var x = (cs[i].textContent || "").replace(/\u00a0/g, " ");
        if (/^\s*\*?\s*[A-D]\s*[.)]/.test(x) || /^\s*[a-d]\s*\)/.test(x) || /c\u00e2u\s*\d/i.test(x) || /^\s*(ph\u1ea7n|phan)\s+([ivx]+|\d)/i.test(x) || /^\s*(\u0111\u00e1p\s*\u00e1n|l\u1eddi\s*gi\u1ea3i)/i.test(x)) return false; }
      return true;
    }
    function escH(x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function oHtml(n) {
      var h = "";
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { h += escH(c.nodeValue.replace(/[\r\n]+/g, " ")); continue; }
        if (c.nodeType !== 1) continue;
        var tg = c.tagName;
        if (tg === "STYLE" || tg === "SCRIPT") continue;
        if (c.hasAttribute("data-latex")) { h += escH("$" + c.getAttribute("data-latex") + "$"); continue; }
        if (tg === "BR") { h += "<br>"; continue; }
        if (tg === "IMG") { if (Array.isArray(imgs)) { var src = c.getAttribute("src") || ""; if (src) { imgs.push(src); h += "\u0003" + (imgs.length - 1) + "\u0004"; } } continue; }
        var inner = oHtml(c), w = { B: "strong", STRONG: "strong", I: "em", EM: "em", U: "u", SUB: "sub", SUP: "sup" }[tg];
        if (w && inner.trim()) h += "<" + w + ">" + inner + "</" + w + ">";
        else if (/^(P|DIV|LI|H[1-6])$/.test(tg)) h += (h && !/<br>$/.test(h) ? "<br>" : "") + inner;
        else h += inner;
      }
      return h;
    }
    function bangHtml(t) {
      var h = "";
      for (var i = 0; i < t.rows.length; i++) {
        h += "<tr>";
        for (var j = 0; j < t.rows[i].cells.length; j++) { var c = t.rows[i].cells[j], tg = c.tagName === "TH" ? "th" : "td", at = "";
          var cs = parseInt(c.getAttribute("colspan"), 10), rs = parseInt(c.getAttribute("rowspan"), 10);
          if (cs > 1) at += ' colspan="' + Math.min(cs, 30) + '"'; if (rs > 1) at += ' rowspan="' + Math.min(rs, 60) + '"';
          h += "<" + tg + at + ">" + oHtml(c).replace(/^(<br>)+|(<br>)+$/g, "").trim() + "</" + tg + ">"; }
        h += "</tr>";
      }
      return h;
    }
    walk(box, 0);
    return out.join("").replace(new RegExp(MK2 + "(\\s*)" + MK1, "g"), "$1").replace(new RegExp(MB2 + "(\\s*)" + MB1, "g"), "$1");
  }


  // File Word kiểu Azota: đáp án thường tô đỏ hoặc tô nền. Thư viện đọc Word bỏ mất màu chữ,
  // nên trước khi đọc, đổi chữ tô đỏ / tô nền thành gạch chân để trang nhận ra.
  function laMauDo(v) { if (!/^[0-9a-f]{6}$/i.test(v || "")) return false; var r = parseInt(v.slice(0, 2), 16), g = parseInt(v.slice(2, 4), 16), b = parseInt(v.slice(4, 6), 16); return r >= 176 && g <= 96 && b <= 96; }
  function xmlDanhDau(xml) {
    var so = 0;
    var x = xml.replace(/<w:rPr>([\s\S]*?)<\/w:rPr>/g, function (all, inner) {
      if (/<w:u\b(?![^>]*w:val="none")/.test(inner)) return all;
      var c = /<w:color\b[^>]*w:val="([0-9A-Fa-f]{6})"/.exec(inner), h = /<w:highlight\b[^>]*w:val="([a-zA-Z]+)"/.exec(inner), sh = /<w:shd\b[^>]*w:fill="([0-9A-Fa-f]{6})"/.exec(inner);
      var mau = (c && laMauDo(c[1])) || (h && h[1].toLowerCase() !== "none") || (sh && /^(FFFF00|00FF00|00FFFF)$/i.test(sh[1]));
      if (!mau) return all;
      so++;
      return "<w:rPr>" + inner.replace(/<w:u\b[^>]*\/>/g, "") + "<w:u w:val=\"single\"/></w:rPr>";
    });
    return { xml: x, so: so };
  }
  async function docxDanhDau(buf, JSZip) {
    var zip = await JSZip.loadAsync(buf), f = zip.file("word/document.xml");
    if (!f) return { buf: buf, so: 0 };
    var r = xmlDanhDau(await f.async("string"));
    if (!r.so) return { buf: buf, so: 0 };
    zip.file("word/document.xml", r.xml);
    return { buf: await zip.generateAsync({ type: "arraybuffer" }), so: r.so };
  }

  var api = { parseText: parseText, parseRows: parseRows, htmlToText: htmlToText, mucDo: mucDo, boDau: boDau, chuoiDS: chuoiDS, loaiPhan: loaiPhan, MK1: MK1, MK2: MK2, MB1: MB1, MB2: MB2, xmlDanhDau: xmlDanhDau, docxDanhDau: docxDanhDau };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.DocDe = api;
})(this);
