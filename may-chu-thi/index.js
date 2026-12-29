/* Máy chủ thi riêng của Học cùng thầy Phong (Cloudflare Workers + D1, gói miễn phí).
   Đợt AG 28/12/2026 — thầy Phong: "vẫn còn hiện tượng hs không đăng nhập được và máy chủ bị xử lý chậm hãy fix lại và tìm phương án dự phòng
   để hs thi"; 18:01 "Làm phương án 3", "Giờ làm luôn".
   - Học sinh vào phòng bằng mã phòng + mã định danh (không cần đăng nhập Supabase), mỗi em một máy; làm bài, lưu, nộp.
   - Giáo viên (đăng nhập Supabase, máy chủ kiểm phiên bằng khóa công khai của Supabase) đưa đề lên, xem bài, nhận bài về Sổ điểm.
   - Máy chủ chỉ giữ mã băm của mã định danh, không giữ đáp án, không giữ mật khẩu. Không có khóa bí mật nào trong tệp này.
   Đợt AH 29/12/2026 — thầy Phong: "Chuyển thành chính thức lun đi": thành phòng thi chính. Thêm trộn câu/đáp án theo mã đề, chia giờ
   trắc nghiệm/tự luận, nộp trắc nghiệm trước, đếm rời trang (quá số lần thì tự nộp), ghi vi phạm camera, hỏi thầy cô trong phòng,
   mở lại phần tự luận, vào bằng tài khoản đang đăng nhập (phiên Supabase) thay cho mã định danh. */

const KHO = "https://qoigfrlxvkekimkkzydk.supabase.co";
const KHOA_CONG_KHAI = "sb_publishable_7pQgfP01rwPhTF5JJsmgcw_4pFDj5Z0";
const NGUON = ["https://thitructuyenys.github.io", "http://127.0.0.1:8766", "http://localhost:8766"];
const TOI_DA_BAI = 1800000; // byte, dưới giới hạn 2 MB mỗi dòng của D1
const PHIEN_GV_GIU = 6 * 3600 * 1000;

const gio = () => Date.now();
function cors(req) {
  const o = req.headers.get("Origin") || "";
  return { "Access-Control-Allow-Origin": NGUON.includes(o) ? o : NGUON[0], "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization,X-Ve", "Access-Control-Max-Age": "86400", Vary: "Origin" };
}
function tra(req, obj, st = 200) {
  return new Response(JSON.stringify(obj), { status: st, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...cors(req) } });
}
const loi = (req, chu, st = 400, them) => tra(req, { loi: chu, ...(them || {}) }, st);
async function bam(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
function ngauNhien(n = 24) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((x) => x.toString(16).padStart(2, "0")).join(""); }
const chuanMa = (s) => String(s || "").replace(/\D/g, "").slice(0, 20);
const chuanPhong = (s) => String(s || "").trim().toLowerCase().slice(0, 40);
const ip = (req) => req.headers.get("CF-Connecting-IP") || "?";

/* ---------- kiểm phiên giáo viên: chữ ký ES256 của Supabase + hỏi Supabase một lần mỗi 6 giờ ---------- */
let JWKS = null, JWKS_LUC = 0;
async function layJwks() {
  if (JWKS && gio() - JWKS_LUC < 3600000) return JWKS;
  const r = await fetch(KHO + "/auth/v1/.well-known/jwks.json", { cf: { cacheTtl: 3600 } });
  if (!r.ok) throw new Error("jwks " + r.status);
  JWKS = (await r.json()).keys || []; JWKS_LUC = gio(); return JWKS;
}
const b64u = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
async function kiemJwt(tok) {
  const p = String(tok || "").split("."); if (p.length !== 3) return null;
  let h, pl; try { h = JSON.parse(new TextDecoder().decode(b64u(p[0]))); pl = JSON.parse(new TextDecoder().decode(b64u(p[1]))); } catch (e) { return null; }
  if (h.alg !== "ES256") return null;
  const k = (await layJwks()).find((x) => x.kid === h.kid); if (!k) return null;
  const key = await crypto.subtle.importKey("jwk", k, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, b64u(p[2]), new TextEncoder().encode(p[0] + "." + p[1]));
  if (!ok || pl.iss !== KHO + "/auth/v1" || !pl.sub || (pl.exp && pl.exp * 1000 < gio() - 30000)) return null;
  return pl;
}
async function laGv(env, req) {
  if (env.CHE_DO_THU === "1" && req.headers.get("X-Gv-Thu")) return { id: req.headers.get("X-Gv-Thu"), qt: true }; // chỉ khi chạy thử trên máy, không có ở máy chủ thật
  const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const pl = await kiemJwt(tok); if (!pl) return null;
  const c = await env.DB.prepare("select gv, qt, het from gv where id = ?").bind(pl.sub).first();
  if (c && c.het > gio()) return c.gv ? { id: pl.sub, qt: !!c.qt } : null;
  const r = await fetch(KHO + "/rest/v1/rpc/mt_la_gv", { method: "POST", headers: { apikey: KHOA_CONG_KHAI, Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: "{}" });
  if (!r.ok) { if (c) return c.gv ? { id: pl.sub, qt: !!c.qt } : null; return null; } // Supabase bận: dùng kết quả cũ nếu có
  const j = await r.json(); const gv = j && j.gv ? 1 : 0, qt = j && j.qt ? 1 : 0;
  await env.DB.prepare("insert into gv (id, gv, qt, het) values (?, ?, ?, ?) on conflict(id) do update set gv = excluded.gv, qt = excluded.qt, het = excluded.het").bind(pl.sub, gv, qt, gio() + PHIEN_GV_GIU).run();
  return gv ? { id: pl.sub, qt: !!qt } : null;
}

/* ---------- chặn đoán mã ---------- */
/* Cả trường dùng chung một địa chỉ mạng, nên tính theo từng máy (địa chỉ + mã máy); cả địa chỉ chỉ chặn khi sai rất nhiều. */
const khoaMay = (req, may) => ip(req) + "|" + String(may || "").slice(0, 64);
async function biChan(env, req, may) {
  const [a, b] = await env.DB.batch([env.DB.prepare("select count(*) n from sai where ip = ? and luc > ?").bind(khoaMay(req, may), gio() - 15 * 60000),
    env.DB.prepare("select count(*) n from sai where ip like ? and luc > ?").bind(ip(req) + "|%", gio() - 15 * 60000)]);
  return (a.results[0].n >= 15) || (b.results[0].n >= 600);
}
async function ghiSai(env, req, may) {
  await env.DB.batch([env.DB.prepare("insert into sai (ip, luc) values (?, ?)").bind(khoaMay(req, may), gio()),
    env.DB.prepare("delete from sai where luc < ?").bind(gio() - 86400000)]);
}

/* ---------- học sinh ---------- */
function goiDeHs(p) {
  const d = JSON.parse(p.du_lieu || "{}");
  return { id: p.de_id, tieu_de: p.tieu_de, mon: d.mon, che_do: d.che_do, thoi_gian_phut: d.thoi_gian_phut, nop_sau_phut: d.nop_sau_phut,
    thang_diem: d.thang_diem, cau_truc: d.cau_truc, cau_hoi: d.cau_hoi, so_lan_roi_toi_da: d.so_lan_roi_toi_da ?? null,
    tl_roi_tab_khong_tinh: d.tl_roi_tab_khong_tinh !== false, nop_tn_truoc: !!d.nop_tn_truoc, hai_phan: !!d.hai_phan,
    phut_tn: d.phut_tn || null, phut_tl: d.phut_tl || null, bat_camera: !!d.bat_camera && d.che_do === "thi" };
}
/* Bài đã khóa phần trắc nghiệm: đã nộp phần trắc nghiệm, hoặc đề 2 phần đã quá giờ trắc nghiệm. Khi khóa, bài gửi lên ghi vào tl_phan;
   lúc nhận về Supabase chỉ lấy phần tự luận trong tl_phan (rieng.gop_tu_luan), nên không sửa được trắc nghiệm nữa. */
const khoaTN = (bai, bay) => !!bai.chi_tl || (!!bai.han_tn && bay > bai.han_tn + 60000);
const vaoTraVe = (bai, hs, p, bay) => ({ ve: bai.ve, ho_ten: hs.ho_ten, lop: hs.lop, de: goiDeHs(p), bat_dau: bai.bat_dau, han: bai.han, gio: bay,
  tra_loi: bai.tra_loi || "{}", tl_phan: bai.tl_phan || null, thu_tu: bai.thu_tu ? JSON.parse(bai.thu_tu) : null, ma_de: bai.ma_de || null,
  han_tn: bai.han_tn || null, tn_nop: bai.tn_nop || null, chi_tl: !!bai.chi_tl, mo_lai: !!bai.mo_lai, so_roi: bai.so_roi || 0 });
/* hỏi Supabase bằng phiên của chính em: em có được làm đề này không (như trang thi cũ kiểm), kèm đề không đáp án khi máy chủ thi cần */
async function hoiKho(env, tok, de, mp, canDe, ham) {
  const kho = env.CHE_DO_THU === "1" && env.KHO_THU ? env.KHO_THU : KHO; // chạy thử trên máy: kho giả
  const r = await fetch(kho + "/rest/v1/rpc/" + (ham || "mt_vao_hs"), { method: "POST", signal: AbortSignal.timeout(9000),
    headers: { apikey: KHOA_CONG_KHAI, Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ p_de: de, p_ma: mp || null, p_can_de: !!canDe }) });
  if (r.status === 401) return { loi: "can_dang_nhap" };
  if (!r.ok) throw new Error("kho " + r.status);
  return r.json();
}
function traKho(req, k) {
  if (!k || typeof k !== "object") return loi(req, "Máy chủ đang bận. Em thử lại nhé.", 503, { thu_lai: true });
  if (k.trang_cu || k.loi === "giao_vien") return loi(req, "Em làm bài này ở trang thi thường.", 409, { trang_cu: true });
  if (k.loi === "can_dang_nhap") return loi(req, "Phiên đăng nhập đã hết. Em đăng nhập lại rồi vào thi nhé.", 401, { het_phien: true });
  if (k.loi === "khach") return loi(req, "Đề thi chỉ dành cho học sinh có lớp. Em làm các đề luyện tập nhé.", 403);
  if (k.het_lan) return loi(req, "Em đã làm đủ số lần cho đề này.", 403, { het_lan: true });
  if (k.loi === "khong_lop") return loi(req, "Đề này thầy cô giao cho lớp khác. Em hỏi thầy cô nếu cần làm nhé.", 403);
  if (k.loi === "khong_khoi") return loi(req, "Đề này dành cho khối khác. Em chọn đề của khối mình nhé.", 403);
  if (k.loi === "tat_quyen") return loi(req, "Thầy cô đang tắt phần làm bài thi cho tài khoản của em. Em nhắn thầy cô nếu cần nhé.", 403);
  if (k.loi) return loi(req, "Không tìm thấy đề thi này.", 404);
  if (k.chua_mo) { const mo = Date.parse(k.chua_mo); return loi(req, "Đề chưa mở. Em quay lại lúc " + new Date(mo).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" }) + " nhé.", 403, { chua_mo: mo }); }
  if (k.da_dong) return loi(req, "Đề đã đóng.", 403);
  if (k.can_ma) return loi(req, "Mã phòng chưa đúng. Em kiểm lại mã thầy cô cho.", 403, { can_ma: true });
  if (!k.ok) return loi(req, "Máy chủ đang bận. Em thử lại nhé.", 503, { thu_lai: true });
  return null;
}
async function vao(env, req) {
  let b; try { b = await req.json(); } catch (e) { return loi(req, "Dữ liệu gửi lên không đọc được."); }
  const mp = chuanPhong(b.ma_phong), ma = chuanMa(b.ma), may = String(b.may || "").slice(0, 64), coJwt = !!b.jwt;
  if (await biChan(env, req, may)) return loi(req, "Máy này nhập sai quá nhiều lần. Em chờ 15 phút rồi thử lại, hoặc báo thầy cô.", 429);
  if (may.length < 8) return loi(req, "Máy này chưa có mã máy. Em tải lại trang rồi thử lại.");
  let p, hs;
  if (coJwt) {
    /* em đã đăng nhập trang web: kiểm phiên bằng khóa công khai của Supabase, không cần mã định danh.
       Thầy Phong 29/12 07:19 "giống như hôm qua hs chỉ vào thi": đề chưa có trên máy chủ thi thì máy chủ tự hỏi Supabase (bằng phiên của chính em)
       xem em có được làm không, rồi tự lấy đề không đáp án. Giáo viên không phải mở phòng trước. */
    const pl = env.CHE_DO_THU === "1" && /^thu:/.test(String(b.jwt)) ? { sub: String(b.jwt).slice(4) } : await kiemJwt(b.jwt); // "thu:" chỉ khi chạy thử trên máy
    if (!pl) return loi(req, "Phiên đăng nhập đã hết. Em đăng nhập lại rồi vào thi nhé.", 401, { het_phien: true });
    const de = +b.de; if (!de) return loi(req, "Thiếu đề.");
    /* đợt AJ 29/12 (thầy Phong "2 việc này làm luôn"): em đã có bài trên Supabase (co_bai). Bài thầy cô mở lại phần tự luận thì máy chủ thi
       lấy bài em đã làm về đây để em làm tiếp phần tự luận; nộp xong đồng bộ về như bài mở lại ở phòng thi mới. Bài làm dở thường: trang thi cũ. */
    const coBai = !!b.co_bai;
    const bai0 = await env.DB.prepare("select nop_luc, dong_bo from bai2 where de_id = ? and hs_id = ?").bind(de, pl.sub).first();
    p = await env.DB.prepare("select * from phong where de_id = ?").bind(de).first();
    if (p && !p.mo && !bai0 && !coBai)
      return loi(req, "Đề này làm ở trang thi thường.", 409, { trang_cu: true }); // thầy cô đóng phòng ở Giám sát: em chưa vào thì làm ở trang thi cũ, đang làm dở thì làm tiếp
    hs = p ? await env.DB.prepare("select * from hs2 where de_id = ? and hs_id = ?").bind(de, pl.sub).first() : null;
    /* em có trong danh sách thầy cô đã đưa lên (mở phòng ở Giám sát) thì máy chủ thi tự kiểm, không cần hỏi Supabase */
    if (!coBai && hs && !hs.da_kiem && !hs.mo_rieng && p.ma_phong && p.ma_phong !== "?" && mp !== p.ma_phong) { await ghiSai(env, req, may); return loi(req, mp ? "Mã phòng chưa đúng. Em kiểm lại mã thầy cô cho." : "Em nhập mã phòng thầy cô cho nhé.", 403, { can_ma: true }); }
    if (!hs || (coBai && (!bai0 || (bai0.nop_luc && bai0.dong_bo)))) {
      {
        const canDe = !p || !p.cap_nhat || gio() - p.cap_nhat > 10 * 60000;
        let k; try { k = await hoiKho(env, b.jwt, de, mp, canDe); } catch (e) { return loi(req, "Máy chủ đang bận. Em chờ ít giây, trang tự thử lại.", 503, { thu_lai: true }); }
        const tl = traKho(req, k); if (tl) { if (k.can_ma) await ghiSai(env, req, may); return tl; }
        const bay0 = gio(), h = k.hs || {}, lenh = [];
        if (k.de) {
          const g = k.de, du = JSON.stringify({ mon: g.mon, che_do: g.che_do, thoi_gian_phut: g.thoi_gian_phut, mo_tu: g.mo_tu, dong_luc: g.dong_luc, nop_sau_phut: g.nop_sau_phut,
            thang_diem: g.thang_diem, cau_truc: g.cau_truc, cau_hoi: g.cau_hoi, so_lan_roi_toi_da: g.so_lan_roi_toi_da ?? null, tl_roi_tab_khong_tinh: g.tl_roi_tab_khong_tinh !== false,
            nop_tn_truoc: !!g.nop_tn_truoc, hai_phan: !!g.hai_phan, phut_tn: g.phut_tn || null, phut_tl: g.phut_tl || null, bat_camera: !!g.bat_camera });
          if (du.length > TOI_DA_BAI) return loi(req, "Đề quá lớn cho máy chủ thi.", 413, { trang_cu: true });
          const mpMoi = k.ma_phong ? chuanPhong(k.ma_phong) : (k.co_ma_phong ? "?" : "");
          lenh.push(env.DB.prepare("insert into phong (de_id, ma_phong, tieu_de, du_lieu, mo, gv, cap_nhat) values (?, ?, ?, ?, 1, null, ?) on conflict(de_id) do update set ma_phong = case when excluded.ma_phong = '?' then phong.ma_phong else excluded.ma_phong end, tieu_de = excluded.tieu_de, du_lieu = excluded.du_lieu, cap_nhat = excluded.cap_nhat")
            .bind(de, mpMoi, String(g.tieu_de || "").slice(0, 200), du, bay0));
        } else if (k.ma_phong && p && p.ma_phong === "?") lenh.push(env.DB.prepare("update phong set ma_phong = ? where de_id = ?").bind(chuanPhong(k.ma_phong), de));
        lenh.push(env.DB.prepare("insert into hs2 (de_id, hs_id, ma_bam, ho_ten, lop, mo_rieng, thu_tu, ma_de, da_kiem) values (?, ?, '-', ?, ?, ?, ?, ?, 1) on conflict(de_id, hs_id) do update set ho_ten = excluded.ho_ten, lop = excluded.lop, mo_rieng = excluded.mo_rieng, thu_tu = coalesce(hs2.thu_tu, excluded.thu_tu), ma_de = coalesce(hs2.ma_de, excluded.ma_de), da_kiem = 1")
          .bind(de, pl.sub, String(h.ho_ten || "").slice(0, 120), String(h.lop || "").slice(0, 30), h.mo_rieng ? 1 : 0, h.thu_tu ? JSON.stringify(h.thu_tu) : null, +h.ma_de || null));
        if (k.bai && typeof k.bai === "object") { // bài thầy cô mở lại phần tự luận: lấy bài em đã làm, chỉ còn phần tự luận
          const kb = k.bai, tl = typeof kb.tra_loi === "object" && kb.tra_loi ? JSON.stringify(kb.tra_loi) : "{}", han = Date.parse(kb.han) || 0;
          if (tl.length > TOI_DA_BAI || !han || han <= bay0) return loi(req, "Em làm tiếp bài này ở trang thi thường.", 409, { trang_cu: true });
          lenh.push(env.DB.prepare("insert into bai2 (de_id, hs_id, ve, may, bat_dau, han, han_tn, thu_tu, ma_de, tra_loi, cap_nhat, tn_nop, chi_tl, mo_lai, dong_bo, so_roi) values (?, ?, ?, null, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 0, ?) on conflict(de_id, hs_id) do update set nop_luc = null, tu_dong = 0, chi_tl = 1, mo_lai = 1, dong_bo = 0, may = null, tl_phan = null, ve = excluded.ve, han = excluded.han, tra_loi = excluded.tra_loi, tn_nop = coalesce(bai2.tn_nop, excluded.tn_nop), cap_nhat = excluded.cap_nhat")
            .bind(de, pl.sub, ngauNhien(), Date.parse(kb.bat_dau) || bay0, han, Date.parse(kb.han_tn) || null, kb.thu_tu ? JSON.stringify(kb.thu_tu) : null, +kb.ma_de || null, tl, bay0, Date.parse(kb.tn_nop) || bay0, +kb.so_roi || 0));
        } else if (coBai && !bai0 && !k.de && !p) return loi(req, "Em làm tiếp bài này ở trang thi thường.", 409, { trang_cu: true });
        await env.DB.batch(lenh);
        p = await env.DB.prepare("select * from phong where de_id = ?").bind(de).first();
        hs = await env.DB.prepare("select * from hs2 where de_id = ? and hs_id = ?").bind(de, pl.sub).first();
        if (!p || !hs) return loi(req, "Máy chủ thi chưa ghi được. Em thử lại nhé.", 503, { thu_lai: true });
      }
    }
  } else {
    if (!mp || mp === "?" || ma.length < 6) return loi(req, "Em nhập mã phòng và mã định danh (số căn cước) nhé.");
    p = await env.DB.prepare("select * from phong where ma_phong = ? and mo = 1 order by cap_nhat desc limit 1").bind(mp).first();
    if (!p) { await ghiSai(env, req, may); return loi(req, "Chưa có phòng thi nào mở với mã phòng này. Em kiểm lại mã phòng thầy cô cho.", 404); }
    const h = await bam(p.de_id + ":" + ma);
    hs = await env.DB.prepare("select * from hs2 where de_id = ? and ma_bam = ?").bind(p.de_id, h).first();
    if (!hs) { await ghiSai(env, req, may); return loi(req, "Mã định danh này không có trong danh sách phòng thi. Em kiểm lại, hoặc báo thầy cô.", 404); }
  }
  const d = JSON.parse(p.du_lieu || "{}"), bay = gio();
  let bai = await env.DB.prepare("select * from bai2 where de_id = ? and hs_id = ?").bind(p.de_id, hs.hs_id).first();
  if (bai && bai.nop_luc) return tra(req, { da_nop: true, tieu_de: p.tieu_de, ho_ten: hs.ho_ten, nop_luc: bai.nop_luc });
  if (bai && bai.may && bai.may !== may) return loi(req, "Em đã vào bài này ở một máy khác. Em làm tiếp ở máy đó, hoặc nhờ thầy cô bấm “Cho vào máy khác” ở Giám sát.", 423);
  if (!bai) {
    const mo = d.mo_tu ? Date.parse(d.mo_tu) : 0, dong = d.dong_luc ? Date.parse(d.dong_luc) : 0, tg = (+d.thoi_gian_phut || 45) * 60000;
    if (!hs.mo_rieng && mo && bay < mo) return loi(req, "Đề chưa mở. Em quay lại lúc " + new Date(mo).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" }) + " nhé.", 403, { chua_mo: mo });
    if (!hs.mo_rieng && dong && bay >= dong) return loi(req, "Đề đã đóng.", 403);
    let goc = bay; if (!hs.mo_rieng && d.che_do === "thi" && mo && bay < mo + tg) goc = mo;
    let han = goc + tg; if (!hs.mo_rieng && dong) han = Math.min(han, dong); if (hs.mo_rieng) { goc = bay; han = bay + tg; }
    const hanTn = d.hai_phan && d.phut_tn ? Math.min(goc + d.phut_tn * 60000, han) : null;
    await env.DB.prepare("insert or ignore into bai2 (de_id, hs_id, ve, may, bat_dau, han, han_tn, thu_tu, ma_de, tra_loi, cap_nhat) values (?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', ?)")
      .bind(p.de_id, hs.hs_id, ngauNhien(), may, bay, han, hanTn, hs.thu_tu || null, hs.ma_de || null, bay).run();
    bai = await env.DB.prepare("select * from bai2 where de_id = ? and hs_id = ?").bind(p.de_id, hs.hs_id).first();
  } else if (!bai.may) {
    await env.DB.prepare("update bai2 set may = ?, ve = ? where de_id = ? and hs_id = ?").bind(may, ngauNhien(), p.de_id, hs.hs_id).run();
    bai = await env.DB.prepare("select * from bai2 where de_id = ? and hs_id = ?").bind(p.de_id, hs.hs_id).first();
  }
  if (bai.may !== may) return loi(req, "Em đã vào bài này ở một máy khác.", 423);
  return tra(req, vaoTraVe(bai, hs, p, bay));
}
/* ---------- luyện đề (đợt AI 29/12, thầy Phong "Phần thi và phần luyện đề cũng giống vậy") ----------
   Em đã đăng nhập mở đề luyện tập: máy chủ thi giữ sẵn đề (không đáp án) 10 phút cho cả lớp dùng chung, và nhớ 1 giờ em được làm đề này
   (Supabase kiểm một lần bằng phiên của em: lớp, khối, quyền, số lần, mã phòng; khách vãng lai vẫn làm được đề luyện).
   Em làm, bài lưu trên máy em; nộp thì trang gửi thẳng một lần về Supabase để chấm. Máy chủ thi không giữ bài luyện tập. */
async function ltVao(env, req) {
  let b; try { b = await req.json(); } catch (e) { return loi(req, "Dữ liệu gửi lên không đọc được."); }
  const pl = env.CHE_DO_THU === "1" && /^thu:/.test(String(b.jwt)) ? { sub: String(b.jwt).slice(4) } : await kiemJwt(b.jwt);
  if (!pl) return loi(req, "Phiên đăng nhập đã hết. Em đăng nhập lại nhé.", 401, { het_phien: true });
  const de = +b.de, mp = chuanPhong(b.ma_phong), bay = gio(); if (!de) return loi(req, "Thiếu đề.");
  let d = await env.DB.prepare("select du_lieu, cap_nhat from lt_de where de_id = ?").bind(de).first();
  let q = await env.DB.prepare("select thu_tu, ma_de, het from lt_quyen where de_id = ? and hs_id = ?").bind(de, pl.sub).first();
  const deCu = !d || bay - d.cap_nhat > 10 * 60000;
  if (!q || q.het < bay || deCu || b.lam_lai) {
    let k; try { k = await hoiKho(env, b.jwt, de, mp, deCu, "mt_vao_lt"); } catch (e) { return loi(req, "Máy chủ đang bận. Em thử lại nhé.", 503, { thu_lai: true }); }
    const tl = traKho(req, k); if (tl) return tl;
    const lenh = [env.DB.prepare("insert into lt_quyen (de_id, hs_id, thu_tu, ma_de, het) values (?, ?, ?, ?, ?) on conflict(de_id, hs_id) do update set thu_tu = excluded.thu_tu, ma_de = excluded.ma_de, het = excluded.het")
      .bind(de, pl.sub, k.thu_tu ? JSON.stringify(k.thu_tu) : null, +k.ma_de || null, bay + 3600000)];
    if (k.de) { const du = JSON.stringify(k.de); if (du.length > TOI_DA_BAI) return loi(req, "Đề quá lớn.", 413, { trang_cu: true });
      lenh.push(env.DB.prepare("insert into lt_de (de_id, du_lieu, cap_nhat) values (?, ?, ?) on conflict(de_id) do update set du_lieu = excluded.du_lieu, cap_nhat = excluded.cap_nhat").bind(de, du, bay)); }
    await env.DB.batch(lenh);
    d = await env.DB.prepare("select du_lieu, cap_nhat from lt_de where de_id = ?").bind(de).first();
    q = { thu_tu: k.thu_tu ? JSON.stringify(k.thu_tu) : null, ma_de: +k.ma_de || null, het: bay + 3600000 };
    if (!d) return loi(req, "Máy chủ thi chưa có đề này. Em thử lại nhé.", 503, { thu_lai: true });
  }
  return tra(req, { ok: true, de: JSON.parse(d.du_lieu), thu_tu: q.thu_tu ? JSON.parse(q.thu_tu) : null, ma_de: q.ma_de || null, gio: bay });
}
/* trang thi thường hỏi: đề này đã mở phòng trên máy chủ thi chưa (không lộ mã phòng) */
async function coPhong(env, req) {
  const de = +new URL(req.url).searchParams.get("de"); if (!de) return tra(req, { mo: false });
  const p = await env.DB.prepare("select mo from phong where de_id = ?").bind(de).first();
  return tra(req, { mo: !!(p && p.mo) });
}
async function baiTheoVe(env, req) {
  const ve = String(req.headers.get("X-Ve") || "").slice(0, 80); if (ve.length < 20) return null;
  return env.DB.prepare("select * from bai2 where ve = ?").bind(ve).first();
}
async function hoiMoi(env, bai, tu) {
  const r = await env.DB.prepare("select id, hs_id, noi_dung, tra_loi, luc, tra_luc from hoi where de_id = ? and (hs_id = ? or hs_id = '*') and coalesce(tra_luc, luc) > ? order by id limit 20")
    .bind(bai.de_id, bai.hs_id, +tu || 0).all();
  return (r.results || []).map((x) => ({ id: x.id, ca_phong: x.hs_id === "*", hoi: x.hs_id === "*" ? null : x.noi_dung, tra_loi: x.hs_id === "*" ? x.noi_dung : x.tra_loi, luc: x.luc, tra_luc: x.tra_luc || x.luc }));
}
async function luu(env, req, nop) {
  const bai = await baiTheoVe(env, req); if (!bai) return loi(req, "Phiên làm bài không còn. Em vào lại phòng thi.", 401);
  const bay = gio(), u = new URL(req.url);
  const them = u.searchParams.has("tu") ? { hoi: await hoiMoi(env, bai, u.searchParams.get("tu")) } : {};
  if (bai.nop_luc) return tra(req, { da_nop: true, nop_luc: bai.nop_luc, gio: bay, ...them });
  const t = await req.text();
  if (t.length > TOI_DA_BAI) return loi(req, "Bài làm quá lớn (ảnh hoặc tệp nhiều quá). Em bỏ bớt ảnh, tệp rồi lưu lại.", 413);
  if (t && t[0] !== "{") return loi(req, "Bài làm gửi lên không đúng.");
  if (t.length < 200000) { try { JSON.parse(t); } catch (e) { return loi(req, "Bài làm gửi lên không đúng."); } }
  const conHan = bay <= bai.han + 60000, khoa = khoaTN(bai, bay), cot = khoa ? "tl_phan" : "tra_loi";
  const tuDong = u.searchParams.get("tu_dong") === "1";
  const tnTuDong = !bai.chi_tl && !bai.tn_nop && bai.han_tn && bay > bai.han_tn + 60000 ? bai.han_tn : null; // quá giờ trắc nghiệm: ghi giờ nộp TN
  if (nop) {
    const p = await env.DB.prepare("select du_lieu from phong where de_id = ?").bind(bai.de_id).first();
    const d = JSON.parse((p && p.du_lieu) || "{}"), phut = +d.nop_sau_phut || 0;
    if (!tuDong && !bai.chi_tl && phut && conHan && bay < Math.min(bai.bat_dau + phut * 60000, bai.han) - 5000)
      return loi(req, "Chưa tới giờ được nộp. Em làm tiếp và nộp sau " + phut + " phút kể từ lúc bắt đầu.", 409);
    const luc = Math.min(bay, bai.han + 60000);
    await env.DB.prepare("update bai2 set " + cot + " = case when ? then ? else " + cot + " end, tn_nop = coalesce(tn_nop, ?), nop_luc = ?, tu_dong = ?, cap_nhat = ? where de_id = ? and hs_id = ? and nop_luc is null")
      .bind(conHan ? 1 : 0, t || "{}", tnTuDong, luc, tuDong ? 1 : 0, bay, bai.de_id, bai.hs_id).run();
    return tra(req, { da_nop: true, nop_luc: luc, gio: bay, ...them });
  }
  if (!conHan) return tra(req, { het_gio: true, han: bai.han, gio: bay, ...them });
  if (t) await env.DB.prepare("update bai2 set " + cot + " = ?, tn_nop = coalesce(tn_nop, ?), cap_nhat = ? where de_id = ? and hs_id = ? and nop_luc is null").bind(t, tnTuDong, bay, bai.de_id, bai.hs_id).run();
  return tra(req, { ok: true, han: bai.han, han_tn: bai.han_tn || null, khoa_tn: khoa, gio: bay, ...them });
}
/* nộp phần trắc nghiệm trước (đề có nộp trắc nghiệm trước, hoặc đề chia 2 phần giờ) */
async function nopTn(env, req) {
  const bai = await baiTheoVe(env, req); if (!bai) return loi(req, "Phiên làm bài không còn. Em vào lại phòng thi.", 401);
  const bay = gio(); if (bai.nop_luc) return tra(req, { da_nop: true, nop_luc: bai.nop_luc, gio: bay });
  if (bai.chi_tl) return tra(req, { ok: true, chi_tl: true, tn_nop: bai.tn_nop, han: bai.han, gio: bay });
  const p = await env.DB.prepare("select du_lieu from phong where de_id = ?").bind(bai.de_id).first(); const d = JSON.parse((p && p.du_lieu) || "{}");
  if (!d.nop_tn_truoc && !d.hai_phan) return loi(req, "Đề này nộp một lần, em bấm Nộp bài nhé.", 409);
  if (bay > bai.han + 60000) return loi(req, "Đã hết giờ làm bài.", 409);
  const t = await req.text(); if (t.length > TOI_DA_BAI || (t && t[0] !== "{")) return loi(req, "Bài làm gửi lên không đúng.");
  const qua = bai.han_tn && bay > bai.han_tn + 60000, u = new URL(req.url), tuDong = u.searchParams.get("tu_dong") === "1", phut = +d.nop_sau_phut || 0;
  if (!qua && !tuDong && phut && bay < Math.min(bai.bat_dau + phut * 60000, bai.han_tn || bai.han) - 5000)
    return loi(req, "Chưa tới giờ được nộp. Em làm tiếp và nộp sau " + phut + " phút kể từ lúc bắt đầu.", 409);
  const luc = qua ? bai.han_tn : bay;
  await env.DB.prepare("update bai2 set tra_loi = case when ? then tra_loi else ? end, chi_tl = 1, tn_nop = ?, cap_nhat = ? where de_id = ? and hs_id = ? and nop_luc is null")
    .bind(qua ? 1 : 0, t || "{}", luc, bay, bai.de_id, bai.hs_id).run();
  return tra(req, { ok: true, chi_tl: true, tn_nop: luc, han: bai.han, gio: bay });
}
/* rời trang, thoát toàn màn hình, vi phạm camera. Quá số lần rời trang cho phép thì máy chủ tự nộp bài. */
async function suKien(env, req) {
  const bai = await baiTheoVe(env, req); if (!bai) return loi(req, "Phiên làm bài không còn.", 401);
  const bay = gio(); if (bai.nop_luc) return tra(req, { da_nop: true, nop_luc: bai.nop_luc });
  const b = await req.json().catch(() => ({})); const ly = String(b.ly_do || "roi_tab").replace(/[^a-z_:]/g, "").slice(0, 40) || "roi_tab";
  const p = await env.DB.prepare("select du_lieu from phong where de_id = ?").bind(bai.de_id).first(); const d = JSON.parse((p && p.du_lieu) || "{}");
  let nk = []; try { nk = JSON.parse(bai.nhat_ky || "[]"); } catch (e) {} if (nk.length > 300) nk = nk.slice(-300);
  const vp = ly.startsWith("cam:");
  if (vp) { const cuoi = nk.filter((x) => x.ly_do === ly).pop(); if (cuoi && bay - Date.parse(cuoi.luc) < 10000) return tra(req, { ok: true, so_vp: bai.so_vp || 0, bo_qua: true }); }
  const khongTinh = vp || (bai.chi_tl && (d.tl_roi_tab_khong_tinh !== false || !!bai.han_tn));
  nk.push({ luc: new Date(bay).toISOString(), ly_do: khongTinh && !vp ? "tu_luan:" + ly : ly, ...(khongTinh ? { khong_tinh: true } : {}), ...(vp ? { vi_pham: true } : {}) });
  const soRoi = (bai.so_roi || 0) + (khongTinh ? 0 : 1), soVp = (bai.so_vp || 0) + (vp ? 1 : 0), max = d.so_lan_roi_toi_da;
  const phaiNop = !khongTinh && max != null && soRoi > max;
  await env.DB.prepare("update bai2 set nhat_ky = ?, so_roi = ?, so_vp = ?, cap_nhat = ?" + (phaiNop ? ", nop_luc = ?, tu_dong = 1" : "") + " where de_id = ? and hs_id = ? and nop_luc is null")
    .bind(JSON.stringify(nk), soRoi, soVp, bay, ...(phaiNop ? [Math.min(bay, bai.han + 60000)] : []), bai.de_id, bai.hs_id).run();
  return tra(req, { ok: true, so_roi: soRoi, toi_da: max ?? null, so_vp: soVp, khong_tinh: khongTinh, phai_nop: phaiNop });
}
/* học sinh hỏi thầy cô trong lúc thi */
async function hoi(env, req) {
  const bai = await baiTheoVe(env, req); if (!bai) return loi(req, "Phiên làm bài không còn.", 401);
  const u = new URL(req.url), bay = gio();
  if (req.method === "GET") return tra(req, { hoi: await hoiMoi(env, bai, u.searchParams.get("tu")), gio: bay });
  const b = await req.json().catch(() => ({})); const nd = String(b.noi_dung || "").trim().slice(0, 500);
  if (!nd) return loi(req, "Em viết câu hỏi trước nhé.");
  const n = await env.DB.prepare("select count(*) n from hoi where de_id = ? and hs_id = ?").bind(bai.de_id, bai.hs_id).first();
  if (n && n.n >= 20) return loi(req, "Em đã hỏi nhiều lần rồi. Em giơ tay báo thầy cô nhé.", 429);
  await env.DB.prepare("insert into hoi (de_id, hs_id, noi_dung, luc) values (?, ?, ?, ?)").bind(bai.de_id, bai.hs_id, nd, bay).run();
  return tra(req, { ok: true, gio: bay });
}

/* ---------- giáo viên ---------- */
async function moPhong(env, req, gv) {
  let g; try { g = await req.json(); } catch (e) { return loi(req, "Gói đề không đọc được."); }
  const de = +g.id; if (!de || !Array.isArray(g.cau_hoi) || !g.cau_hoi.length) return loi(req, "Gói đề thiếu câu hỏi.");
  const mp = chuanPhong(g.ma_phong); if (!mp || mp.length < 3) return loi(req, "Đề cần có mã phòng (từ 3 ký tự) để học sinh vào phòng thi riêng. Thầy cô đặt mã phòng ở Sửa đề.");
  const dongMa = await env.DB.prepare("select de_id from phong where ma_phong = ? and mo = 1 and de_id <> ?").bind(mp, de).first();
  if (dongMa) return loi(req, "Mã phòng này đang dùng cho một đề khác trên máy chủ thi. Thầy cô đóng đề kia hoặc đổi mã phòng.", 409);
  const ds = Array.isArray(g.hs) ? g.hs : [];
  const du = JSON.stringify({ mon: g.mon, che_do: g.che_do, thoi_gian_phut: g.thoi_gian_phut, mo_tu: g.mo_tu, dong_luc: g.dong_luc, nop_sau_phut: g.nop_sau_phut,
    thang_diem: g.thang_diem, cau_truc: g.cau_truc, cau_hoi: g.cau_hoi, so_lan_roi_toi_da: g.so_lan_roi_toi_da ?? null, tl_roi_tab_khong_tinh: g.tl_roi_tab_khong_tinh !== false,
    nop_tn_truoc: !!g.nop_tn_truoc, hai_phan: !!g.hai_phan, phut_tn: g.phut_tn || null, phut_tl: g.phut_tl || null, bat_camera: !!g.bat_camera });
  if (du.length > 1800000) return loi(req, "Đề quá lớn để đưa lên máy chủ thi.");
  const bay = gio(), lenh = [env.DB.prepare("insert into phong (de_id, ma_phong, tieu_de, du_lieu, mo, gv, cap_nhat) values (?, ?, ?, ?, 1, ?, ?) on conflict(de_id) do update set ma_phong = excluded.ma_phong, tieu_de = excluded.tieu_de, du_lieu = excluded.du_lieu, mo = 1, gv = excluded.gv, cap_nhat = excluded.cap_nhat")
    .bind(de, mp, String(g.tieu_de || "").slice(0, 200), du, gv.id, bay)];
  const rieng = new Set((g.mo_rieng || []).map(String));
  for (const h of ds) {
    if (!h.id) continue; const ma = chuanMa(h.ma); // em chưa có mã định danh vẫn vào được bằng tài khoản đang đăng nhập
    const tt = h.thu_tu && typeof h.thu_tu === "object" ? JSON.stringify(h.thu_tu) : null;
    lenh.push(env.DB.prepare("insert into hs2 (de_id, hs_id, ma_bam, ho_ten, lop, mo_rieng, thu_tu, ma_de) values (?, ?, ?, ?, ?, ?, ?, ?) on conflict(de_id, hs_id) do update set ma_bam = excluded.ma_bam, ho_ten = excluded.ho_ten, lop = excluded.lop, mo_rieng = excluded.mo_rieng, thu_tu = coalesce(hs2.thu_tu, excluded.thu_tu), ma_de = coalesce(hs2.ma_de, excluded.ma_de)")
      .bind(de, String(h.id), ma.length >= 6 ? await bam(de + ":" + ma) : "-", String(h.ho_ten || "").slice(0, 120), String(h.lop || "").slice(0, 30), h.mo_rieng || rieng.has(String(h.id)) ? 1 : 0, tt, +h.ma_de || null));
  }
  for (let i = 0; i < lenh.length; i += 90) await env.DB.batch(lenh.slice(i, i + 90));
  return tra(req, { ok: true, de, so_hs: lenh.length - 1, ma_phong: mp });
}
async function dongPhong(env, req) {
  const b = await req.json().catch(() => ({})); const de = +b.de; if (!de) return loi(req, "Thiếu đề.");
  await env.DB.prepare("update phong set mo = ?, cap_nhat = ? where de_id = ?").bind(b.mo ? 1 : 0, gio(), de).run();
  return tra(req, { ok: true });
}
async function dsBai(env, req) {
  const u = new URL(req.url), de = +u.searchParams.get("de"), du = u.searchParams.get("day_du") === "1";
  if (!de) return loi(req, "Thiếu đề.");
  const p = await env.DB.prepare("select de_id, ma_phong, tieu_de, mo, cap_nhat, json_extract(du_lieu, '$.so_lan_roi_toi_da') roi_toi_da from phong where de_id = ?").bind(de).first();
  const sql = du
    ? "select b.hs_id, b.bat_dau, b.han, b.nop_luc, b.tu_dong, b.tra_loi, b.tl_phan, b.thu_tu, b.ma_de, b.han_tn, b.tn_nop, b.chi_tl, b.so_roi, b.so_vp, b.nhat_ky, b.mo_lai from bai2 b where b.de_id = ? and b.dong_bo = 0 and (b.nop_luc is not null or b.han + 60000 < ?) limit 20"
    : "select h.hs_id, h.ho_ten, h.lop, b.bat_dau, b.han, b.nop_luc, b.tu_dong, b.cap_nhat, b.dong_bo, (b.may is not null) co_may, b.so_roi, b.so_vp, b.chi_tl, b.tn_nop, b.mo_lai, (select count(*) from hoi q where q.de_id = h.de_id and q.hs_id = h.hs_id and q.tra_luc is null) hoi_cho from hs2 h left join bai2 b on b.de_id = h.de_id and b.hs_id = h.hs_id where h.de_id = ? and ? > 0";
  const r = await env.DB.prepare(sql).bind(de, gio()).all();
  return tra(req, { phong: p || null, gio: gio(), bai: r.results || [] });
}
async function daDongBo(env, req) {
  const b = await req.json().catch(() => ({})); const de = +b.de, ds = Array.isArray(b.hs) ? b.hs.slice(0, 200) : [];
  if (!de || !ds.length) return tra(req, { ok: true });
  await env.DB.batch(ds.map((h) => env.DB.prepare("update bai2 set dong_bo = 1, nop_luc = coalesce(nop_luc, min(han + 60000, ?)), tu_dong = case when nop_luc is null then 1 else tu_dong end where de_id = ? and hs_id = ?").bind(gio(), de, String(h))));
  return tra(req, { ok: true });
}
async function moKhoa(env, req) {
  const b = await req.json().catch(() => ({})); const de = +b.de, ds = Array.isArray(b.hs) ? b.hs.slice(0, 200) : [], phut = Math.max(0, Math.min(600, +b.them_phut || 0));
  if (!de || !ds.length) return loi(req, "Thiếu đề hoặc học sinh.");
  const lenh = ds.map((h) => env.DB.prepare("update bai2 set may = null" + (phut ? ", han = max(han, ?) + ?" : "") + " where de_id = ? and hs_id = ?")
    .bind(...(phut ? [gio(), phut * 60000] : []), de, String(h)));
  await env.DB.batch(lenh); return tra(req, { ok: true });
}
async function nopHo(env, req) {
  const b = await req.json().catch(() => ({})); const de = +b.de, ds = Array.isArray(b.hs) ? b.hs.slice(0, 200) : [];
  if (!de || !ds.length) return loi(req, "Thiếu đề hoặc học sinh.");
  await env.DB.batch(ds.map((h) => env.DB.prepare("update bai2 set nop_luc = min(?, han + 60000), tu_dong = 1, cap_nhat = ? where de_id = ? and hs_id = ? and nop_luc is null").bind(gio(), gio(), de, String(h))));
  return tra(req, { ok: true });
}
/* mở lại phần tự luận cho em đã nộp: em vào lại làm tiếp phần tự luận, trắc nghiệm giữ nguyên */
async function moLai(env, req) {
  const b = await req.json().catch(() => ({})); const de = +b.de, ds = Array.isArray(b.hs) ? b.hs.slice(0, 200) : [], phut = Math.max(5, Math.min(600, +b.phut || 15));
  if (!de || !ds.length) return loi(req, "Thiếu đề hoặc học sinh.");
  const bay = gio();
  await env.DB.batch(ds.map((h) => env.DB.prepare("update bai2 set nop_luc = null, chi_tl = 1, tn_nop = coalesce(tn_nop, nop_luc), mo_lai = 1, dong_bo = 0, may = null, han = ?, cap_nhat = ? where de_id = ? and hs_id = ? and nop_luc is not null")
    .bind(bay + phut * 60000, bay, de, String(h))));
  return tra(req, { ok: true });
}
async function gvHoi(env, req) {
  const de = +new URL(req.url).searchParams.get("de"); if (!de) return loi(req, "Thiếu đề.");
  const r = await env.DB.prepare("select q.id, q.hs_id, h.ho_ten, h.lop, q.noi_dung, q.tra_loi, q.luc, q.tra_luc from hoi q left join hs2 h on h.de_id = q.de_id and h.hs_id = q.hs_id where q.de_id = ? order by q.id desc limit 100").bind(de).all();
  return tra(req, { hoi: r.results || [], gio: gio() });
}
async function traLoi(env, req) {
  const b = await req.json().catch(() => ({})); const nd = String(b.noi_dung || "").trim().slice(0, 500), bay = gio();
  if (!nd) return loi(req, "Thầy cô viết câu trả lời trước nhé.");
  if (b.ca_phong) { const de = +b.de; if (!de) return loi(req, "Thiếu đề."); await env.DB.prepare("insert into hoi (de_id, hs_id, noi_dung, luc, tra_luc) values (?, '*', ?, ?, ?)").bind(de, nd, bay, bay).run(); return tra(req, { ok: true }); }
  const id = +b.id; if (!id) return loi(req, "Thiếu câu hỏi.");
  await env.DB.prepare("update hoi set tra_loi = ?, tra_luc = ? where id = ?").bind(nd, bay, id).run();
  return tra(req, { ok: true });
}
/* các đề còn bài chưa về Sổ điểm (đã nộp hoặc hết giờ): trang quản trị đang mở ở máy thầy cô nào thì tự đồng bộ, không cần bấm */
async function nhatKy(env, req) {
  const u = new URL(req.url), de = +u.searchParams.get("de"), hs = String(u.searchParams.get("hs") || "").slice(0, 64); if (!de || !hs) return loi(req, "Thiếu đề hoặc học sinh.");
  const r = await env.DB.prepare("select nhat_ky, so_roi, so_vp from bai2 where de_id = ? and hs_id = ?").bind(de, hs).first();
  return tra(req, { nhat_ky: r && r.nhat_ky ? r.nhat_ky : "[]", so_roi: r ? r.so_roi : 0, so_vp: r ? r.so_vp : 0 });
}
async function choDongBo(env, req) {
  const r = await env.DB.prepare("select de_id, count(*) n from bai2 where dong_bo = 0 and (nop_luc is not null or han + 60000 < ?) group by de_id limit 50").bind(gio()).all();
  return tra(req, { de: r.results || [], gio: gio() });
}
async function tinhTrang(env, req) {
  const hom = new Date(); hom.setUTCHours(0, 0, 0, 0);
  const [a, b, c] = await env.DB.batch([env.DB.prepare("select count(*) n from phong where mo = 1"),
    env.DB.prepare("select count(*) n from bai2 where cap_nhat >= ?").bind(hom.getTime()),
    env.DB.prepare("select count(*) n from bai2 where dong_bo = 0 and nop_luc is not null")]);
  return tra(req, { ok: true, gio: gio(), phong_mo: a.results[0].n, bai_hom_nay: b.results[0].n, cho_dong_bo: c.results[0].n });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, "") || "/";
    try {
      if (p === "/" || p === "/suc-khoe") return tra(req, { ok: true, ten: "may-chu-thi", gio: gio() });
      if (req.method === "POST" && p === "/vao") return await vao(env, req);
      if (req.method === "POST" && p === "/luu") return await luu(env, req, false);
      if (req.method === "POST" && p === "/nop") return await luu(env, req, true);
      if (req.method === "POST" && p === "/nop-tn") return await nopTn(env, req);
      if (req.method === "POST" && p === "/su-kien") return await suKien(env, req);
      if (p === "/hoi") return await hoi(env, req);
      if (req.method === "GET" && p === "/co-phong") return await coPhong(env, req);
      if (req.method === "POST" && p === "/lt/vao") return await ltVao(env, req);
      if (p.startsWith("/gv/")) {
        const gv = await laGv(env, req); if (!gv) return loi(req, "Chỉ giáo viên đã đăng nhập mới dùng được mục này.", 401);
        if (req.method === "POST" && p === "/gv/mo-phong") return await moPhong(env, req, gv);
        if (req.method === "POST" && p === "/gv/dong-phong") return await dongPhong(env, req);
        if (req.method === "GET" && p === "/gv/bai") return await dsBai(env, req);
        if (req.method === "POST" && p === "/gv/da-dong-bo") return await daDongBo(env, req);
        if (req.method === "POST" && p === "/gv/mo-khoa") return await moKhoa(env, req);
        if (req.method === "POST" && p === "/gv/nop-ho") return await nopHo(env, req);
        if (req.method === "GET" && p === "/gv/tinh-trang") return await tinhTrang(env, req);
        if (req.method === "POST" && p === "/gv/mo-lai") return await moLai(env, req);
        if (req.method === "GET" && p === "/gv/hoi") return await gvHoi(env, req);
        if (req.method === "GET" && p === "/gv/cho-dong-bo") return await choDongBo(env, req);
        if (req.method === "GET" && p === "/gv/nhat-ky") return await nhatKy(env, req);
        if (req.method === "POST" && p === "/gv/tra-loi") return await traLoi(env, req);
      }
      return loi(req, "Không có đường này.", 404);
    } catch (e) {
      return loi(req, "Máy chủ thi gặp lỗi, em thử lại sau ít giây.", 500, { chi_tiet: String((e && e.message) || e).slice(0, 200) });
    }
  },
};
