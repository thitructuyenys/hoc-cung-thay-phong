/* Máy chủ thi riêng của Học cùng thầy Phong (Cloudflare Workers + D1, gói miễn phí).
   Đợt AG 28/12/2026 — thầy Phong: "vẫn còn hiện tượng hs không đăng nhập được và máy chủ bị xử lý chậm hãy fix lại và tìm phương án dự phòng
   để hs thi"; 18:01 "Làm phương án 3", "Giờ làm luôn".
   - Học sinh vào phòng bằng mã phòng + mã định danh (không cần đăng nhập Supabase), mỗi em một máy; làm bài, lưu, nộp.
   - Giáo viên (đăng nhập Supabase, máy chủ kiểm phiên bằng khóa công khai của Supabase) đưa đề lên, xem bài, nhận bài về Sổ điểm.
   - Máy chủ chỉ giữ mã băm của mã định danh, không giữ đáp án, không giữ mật khẩu. Không có khóa bí mật nào trong tệp này. */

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
    thang_diem: d.thang_diem, cau_truc: d.cau_truc, cau_hoi: d.cau_hoi };
}
async function vao(env, req) {
  let b; try { b = await req.json(); } catch (e) { return loi(req, "Dữ liệu gửi lên không đọc được."); }
  const mp = chuanPhong(b.ma_phong), ma = chuanMa(b.ma), may = String(b.may || "").slice(0, 64);
  if (await biChan(env, req, may)) return loi(req, "Máy này nhập sai quá nhiều lần. Em chờ 15 phút rồi thử lại, hoặc báo thầy cô.", 429);
  if (!mp || ma.length < 6 || may.length < 8) return loi(req, "Em nhập mã phòng và mã định danh (số căn cước) nhé.");
  const p = await env.DB.prepare("select * from phong where ma_phong = ? and mo = 1 order by cap_nhat desc limit 1").bind(mp).first();
  if (!p) { await ghiSai(env, req, may); return loi(req, "Chưa có phòng thi nào mở với mã phòng này. Em kiểm lại mã phòng thầy cô cho.", 404); }
  const h = await bam(p.de_id + ":" + ma);
  const hs = await env.DB.prepare("select * from hs where de_id = ? and ma_bam = ?").bind(p.de_id, h).first();
  if (!hs) { await ghiSai(env, req, may); return loi(req, "Mã định danh này không có trong danh sách phòng thi. Em kiểm lại, hoặc báo thầy cô.", 404); }
  const d = JSON.parse(p.du_lieu || "{}"), bay = gio();
  let bai = await env.DB.prepare("select * from bai where de_id = ? and hs_id = ?").bind(p.de_id, hs.hs_id).first();
  if (bai && bai.nop_luc) return tra(req, { da_nop: true, tieu_de: p.tieu_de, ho_ten: hs.ho_ten, nop_luc: bai.nop_luc });
  if (bai && bai.may && bai.may !== may) return loi(req, "Em đã vào bài này ở một máy khác. Em làm tiếp ở máy đó, hoặc nhờ thầy cô bấm “Cho vào máy khác” ở Giám sát.", 423);
  if (!bai) {
    const mo = d.mo_tu ? Date.parse(d.mo_tu) : 0, dong = d.dong_luc ? Date.parse(d.dong_luc) : 0, tg = (+d.thoi_gian_phut || 45) * 60000;
    if (!hs.mo_rieng && mo && bay < mo) return loi(req, "Đề chưa mở. Em quay lại lúc " + new Date(mo).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" }) + " nhé.", 403);
    if (!hs.mo_rieng && dong && bay >= dong) return loi(req, "Đề đã đóng.", 403);
    let goc = bay; if (!hs.mo_rieng && d.che_do === "thi" && mo && bay < mo + tg) goc = mo;
    let han = goc + tg; if (!hs.mo_rieng && dong) han = Math.min(han, dong); if (hs.mo_rieng) han = bay + tg;
    await env.DB.prepare("insert or ignore into bai (de_id, hs_id, ve, may, bat_dau, han, tra_loi, cap_nhat) values (?, ?, ?, ?, ?, ?, '{}', ?)")
      .bind(p.de_id, hs.hs_id, ngauNhien(), may, bay, han, bay).run();
    bai = await env.DB.prepare("select * from bai where de_id = ? and hs_id = ?").bind(p.de_id, hs.hs_id).first();
  } else if (!bai.may) {
    await env.DB.prepare("update bai set may = ?, ve = ? where de_id = ? and hs_id = ?").bind(may, ngauNhien(), p.de_id, hs.hs_id).run();
    bai = await env.DB.prepare("select * from bai where de_id = ? and hs_id = ?").bind(p.de_id, hs.hs_id).first();
  }
  if (bai.may !== may) return loi(req, "Em đã vào bài này ở một máy khác.", 423);
  return tra(req, { ve: bai.ve, ho_ten: hs.ho_ten, lop: hs.lop, de: goiDeHs(p), bat_dau: bai.bat_dau, han: bai.han, gio: bay, tra_loi: bai.tra_loi || "{}" });
}
async function baiTheoVe(env, req) {
  const ve = String(req.headers.get("X-Ve") || "").slice(0, 80); if (ve.length < 20) return null;
  return env.DB.prepare("select * from bai where ve = ?").bind(ve).first();
}
async function luu(env, req, nop) {
  const bai = await baiTheoVe(env, req); if (!bai) return loi(req, "Phiên làm bài không còn. Em vào lại phòng thi bằng mã phòng và mã định danh.", 401);
  const bay = gio();
  if (bai.nop_luc) return tra(req, { da_nop: true, nop_luc: bai.nop_luc, gio: bay });
  const t = await req.text();
  if (t.length > TOI_DA_BAI) return loi(req, "Bài làm quá lớn (ảnh hoặc tệp nhiều quá). Em bỏ bớt ảnh, tệp rồi lưu lại.", 413);
  if (t && t[0] !== "{") return loi(req, "Bài làm gửi lên không đúng.");
  if (t.length < 200000) { try { JSON.parse(t); } catch (e) { return loi(req, "Bài làm gửi lên không đúng."); } }
  const conHan = bay <= bai.han + 60000;
  const u = new URL(req.url), tuDong = u.searchParams.get("tu_dong") === "1";
  if (nop) {
    const p = await env.DB.prepare("select du_lieu from phong where de_id = ?").bind(bai.de_id).first();
    const d = JSON.parse((p && p.du_lieu) || "{}"), phut = +d.nop_sau_phut || 0;
    if (!tuDong && phut && conHan && bay < Math.min(bai.bat_dau + phut * 60000, bai.han) - 5000)
      return loi(req, "Chưa tới giờ được nộp. Em làm tiếp và nộp sau " + phut + " phút kể từ lúc bắt đầu.", 409);
    const luc = Math.min(bay, bai.han + 60000);
    await env.DB.prepare("update bai set tra_loi = case when ? then ? else tra_loi end, nop_luc = ?, tu_dong = ?, cap_nhat = ? where de_id = ? and hs_id = ? and nop_luc is null")
      .bind(conHan ? 1 : 0, t || "{}", luc, tuDong ? 1 : 0, bay, bai.de_id, bai.hs_id).run();
    return tra(req, { da_nop: true, nop_luc: luc, gio: bay });
  }
  if (!conHan) return tra(req, { het_gio: true, han: bai.han, gio: bay });
  if (t) await env.DB.prepare("update bai set tra_loi = ?, cap_nhat = ? where de_id = ? and hs_id = ? and nop_luc is null").bind(t, bay, bai.de_id, bai.hs_id).run();
  return tra(req, { ok: true, han: bai.han, gio: bay });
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
    thang_diem: g.thang_diem, cau_truc: g.cau_truc, cau_hoi: g.cau_hoi });
  if (du.length > 1800000) return loi(req, "Đề quá lớn để đưa lên máy chủ thi.");
  const bay = gio(), lenh = [env.DB.prepare("insert into phong (de_id, ma_phong, tieu_de, du_lieu, mo, gv, cap_nhat) values (?, ?, ?, ?, 1, ?, ?) on conflict(de_id) do update set ma_phong = excluded.ma_phong, tieu_de = excluded.tieu_de, du_lieu = excluded.du_lieu, mo = 1, gv = excluded.gv, cap_nhat = excluded.cap_nhat")
    .bind(de, mp, String(g.tieu_de || "").slice(0, 200), du, gv.id, bay)];
  const rieng = new Set((g.mo_rieng || []).map(String));
  for (const h of ds) {
    const ma = chuanMa(h.ma); if (!h.id || ma.length < 6) continue;
    lenh.push(env.DB.prepare("insert into hs (de_id, hs_id, ma_bam, ho_ten, lop, mo_rieng) values (?, ?, ?, ?, ?, ?) on conflict(de_id, hs_id) do update set ma_bam = excluded.ma_bam, ho_ten = excluded.ho_ten, lop = excluded.lop, mo_rieng = excluded.mo_rieng")
      .bind(de, String(h.id), await bam(de + ":" + ma), String(h.ho_ten || "").slice(0, 120), String(h.lop || "").slice(0, 30), rieng.has(String(h.id)) ? 1 : 0));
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
  const p = await env.DB.prepare("select de_id, ma_phong, tieu_de, mo, cap_nhat from phong where de_id = ?").bind(de).first();
  const sql = du
    ? "select b.hs_id, b.bat_dau, b.han, b.nop_luc, b.tu_dong, b.tra_loi from bai b where b.de_id = ? and b.dong_bo = 0 and (b.nop_luc is not null or b.han + 60000 < ?) limit 20"
    : "select h.hs_id, h.ho_ten, h.lop, b.bat_dau, b.han, b.nop_luc, b.tu_dong, b.cap_nhat, b.dong_bo, (b.may is not null) co_may, length(b.tra_loi) dai from hs h left join bai b on b.de_id = h.de_id and b.hs_id = h.hs_id where h.de_id = ? and ? > 0";
  const r = await env.DB.prepare(sql).bind(de, gio()).all();
  return tra(req, { phong: p || null, gio: gio(), bai: r.results || [] });
}
async function daDongBo(env, req) {
  const b = await req.json().catch(() => ({})); const de = +b.de, ds = Array.isArray(b.hs) ? b.hs.slice(0, 200) : [];
  if (!de || !ds.length) return tra(req, { ok: true });
  await env.DB.batch(ds.map((h) => env.DB.prepare("update bai set dong_bo = 1, nop_luc = coalesce(nop_luc, min(han + 60000, ?)), tu_dong = case when nop_luc is null then 1 else tu_dong end where de_id = ? and hs_id = ?").bind(gio(), de, String(h))));
  return tra(req, { ok: true });
}
async function moKhoa(env, req) {
  const b = await req.json().catch(() => ({})); const de = +b.de, ds = Array.isArray(b.hs) ? b.hs.slice(0, 200) : [], phut = Math.max(0, Math.min(600, +b.them_phut || 0));
  if (!de || !ds.length) return loi(req, "Thiếu đề hoặc học sinh.");
  const lenh = ds.map((h) => env.DB.prepare("update bai set may = null" + (phut ? ", han = max(han, ?) + ?" : "") + " where de_id = ? and hs_id = ?")
    .bind(...(phut ? [gio(), phut * 60000] : []), de, String(h)));
  await env.DB.batch(lenh); return tra(req, { ok: true });
}
async function nopHo(env, req) {
  const b = await req.json().catch(() => ({})); const de = +b.de, ds = Array.isArray(b.hs) ? b.hs.slice(0, 200) : [];
  if (!de || !ds.length) return loi(req, "Thiếu đề hoặc học sinh.");
  await env.DB.batch(ds.map((h) => env.DB.prepare("update bai set nop_luc = min(?, han + 60000), tu_dong = 1, cap_nhat = ? where de_id = ? and hs_id = ? and nop_luc is null").bind(gio(), gio(), de, String(h))));
  return tra(req, { ok: true });
}
async function tinhTrang(env, req) {
  const hom = new Date(); hom.setUTCHours(0, 0, 0, 0);
  const [a, b, c] = await env.DB.batch([env.DB.prepare("select count(*) n from phong where mo = 1"),
    env.DB.prepare("select count(*) n from bai where cap_nhat >= ?").bind(hom.getTime()),
    env.DB.prepare("select count(*) n from bai where dong_bo = 0 and nop_luc is not null")]);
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
      if (p.startsWith("/gv/")) {
        const gv = await laGv(env, req); if (!gv) return loi(req, "Chỉ giáo viên đã đăng nhập mới dùng được mục này.", 401);
        if (req.method === "POST" && p === "/gv/mo-phong") return await moPhong(env, req, gv);
        if (req.method === "POST" && p === "/gv/dong-phong") return await dongPhong(env, req);
        if (req.method === "GET" && p === "/gv/bai") return await dsBai(env, req);
        if (req.method === "POST" && p === "/gv/da-dong-bo") return await daDongBo(env, req);
        if (req.method === "POST" && p === "/gv/mo-khoa") return await moKhoa(env, req);
        if (req.method === "POST" && p === "/gv/nop-ho") return await nopHo(env, req);
        if (req.method === "GET" && p === "/gv/tinh-trang") return await tinhTrang(env, req);
      }
      return loi(req, "Không có đường này.", 404);
    } catch (e) {
      return loi(req, "Máy chủ thi gặp lỗi, em thử lại sau ít giây.", 500, { chi_tiet: String((e && e.message) || e).slice(0, 200) });
    }
  },
};
