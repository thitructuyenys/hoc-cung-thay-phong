/* Module trang chủ: kết nối Supabase (đăng nhập, bài giảng, trò chơi).
   Tách từ index.html (đợt B, 21/12/2026). */
/* ---- Kết nối Supabase: đăng nhập, bài giảng và trò chơi từ CSDL ---- */
import { createClient } from "../../core/hctp.js?v=20261224p";
const SUPABASE_URL = "https://qoigfrlxvkekimkkzydk.supabase.co";
const SUPABASE_KEY = "sb_publishable_7pQgfP01rwPhTF5JJsmgcw_4pFDj5Z0";
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
window.HCTP = Object.assign(window.HCTP || {}, { sb, trang: "chu", nguoi: null });
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

let user = null, profile = null, items = [];
const isTeacher = () => ["giao_vien", "quan_tri"].includes(profile?.vai_tro);

function msg(el, text, ok) { el.textContent = text || ""; el.className = "amsg" + (text ? (ok ? " ok" : " err") : ""); }
function viErr(e) {
  const m = (e && e.message) || String(e);
  if (/Invalid login credentials/i.test(m)) return "Email hoặc mật khẩu chưa đúng.";
  if (/Email not confirmed/i.test(m)) return "Email chưa được xác nhận. Em mở hộp thư để bấm link xác nhận nhé.";
  if (/already registered|already exists/i.test(m)) return "Email này đã có tài khoản. Em hãy đăng nhập.";
  if (/Password should be/i.test(m)) return "Mật khẩu cần ít nhất 6 ký tự.";
  if (/sending confirmation email|Error sending/i.test(m)) return "Chưa gửi được email xác nhận. Em báo thầy Phong giúp nhé.";
  if (/rate limit/i.test(m)) return "Hệ thống đang bận, em thử lại sau ít phút nhé.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "Không kết nối được máy chủ. Em kiểm tra mạng rồi thử lại.";
  return "Có lỗi: " + m;
}
function safeUrl(u) { try { const x = new URL(u); return ["http:", "https:"].includes(x.protocol) ? x.href : null; } catch { return null; } }
function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); }

/* ---- Hộp tài khoản: thẻ đăng nhập / tạo tài khoản / quên mật khẩu / đặt mật khẩu mới ---- */
const back = $("#authBack"), authMsg = $("#authMsg");
let lastFocus = null, recovering = false, authView = "in";
const VIEWS = {
  in: ["Đăng nhập", "Chào em! Đăng nhập để làm bài thi và xem điểm.", "#inEmail"],
  up: ["Tạo tài khoản", "Chỉ mất một phút. Em dùng email thật để nhận link xác nhận.", "#upName"],
  quen: ["Quên mật khẩu", "Nhập email đã đăng ký, trang sẽ gửi link đặt lại mật khẩu vào hộp thư của em. Tài khoản thầy tạo sẵn theo lớp thì em nhắn thầy để đặt lại nhé.", "#quenEmail"],
  moi: ["Đặt mật khẩu mới", "Em nhập mật khẩu mới hai lần giống nhau rồi bấm Lưu.", "#moiPass"],
};
const FORMS = { in: "#fIn", up: "#fUp", quen: "#fQuen", moi: "#fMoi" };
function showView(v, focus) {
  if (!VIEWS[v]) v = "in";
  authView = v;
  Object.keys(FORMS).forEach((k) => { $(FORMS[k]).hidden = k !== v; });
  $("#authTitle").textContent = VIEWS[v][0]; $("#authSub").textContent = VIEWS[v][1];
  if (v === "quen" && !$("#quenEmail").value) $("#quenEmail").value = $("#inEmail").value.trim();
  if (window.hctpAnMK) window.hctpAnMK();
  msg(authMsg, "");
  if (focus) { const f = $(VIEWS[v][2]); if (f) f.focus(); }
}
function openAuth() {
  lastFocus = document.activeElement; msg(authMsg, ""); back.classList.add("on");
  if (recovering) showView("moi"); else if (authView === "moi") showView("in");
  const f = $(recovering ? "#moiPass" : user ? "#btnOut" : VIEWS[authView][2]); if (f) f.focus();
}
function closeAuth() { back.classList.remove("on"); if (window.hctpAnMK) window.hctpAnMK(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
window.hctpMoDangNhap = openAuth;
if (location.hash === "#dang-ky") { history.replaceState(null, "", location.pathname + location.search); setTimeout(() => { showView("up"); openAuth(); }, 0); }
$("#authBtn").addEventListener("click", openAuth);
$("#authClose").addEventListener("click", closeAuth);
back.addEventListener("mousedown", (e) => { if (e.target === back) closeAuth(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && back.classList.contains("on")) closeAuth(); });
$$("[data-tab]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.tab, true)));
$("#fQuen").addEventListener("submit", async (ev) => {
  ev.preventDefault(); const email = $("#quenEmail").value.trim();
  if (!email) return msg(authMsg, "Em nhập email trước nhé.");
  const nut = ev.target.querySelector("[type=submit]"); nut.disabled = true;
  msg(authMsg, "Đang gửi...", true);
  try {
    /* Link trong thư mở lại trang chủ; trang chủ bắt sự kiện PASSWORD_RECOVERY và hiện ô đặt mật khẩu mới */
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) return msg(authMsg, viErr(error));
    msg(authMsg, "Đã gửi. Em mở hộp thư (xem cả mục Thư rác), bấm link trong thư để đặt mật khẩu mới.", true);
  } catch (e) { msg(authMsg, viErr(e)); } finally { nut.disabled = false; }
});
$("#fMoi").addEventListener("submit", async (ev) => {
  ev.preventDefault(); const a = $("#moiPass").value, b = $("#moiPass2").value;
  if (a.length < 6) return msg(authMsg, "Mật khẩu cần ít nhất 6 ký tự.");
  if (a !== b) return msg(authMsg, "Hai lần gõ chưa giống nhau.");
  msg(authMsg, "Đang lưu...", true);
  const { error } = await sb.auth.updateUser({ password: a });
  if (error) return msg(authMsg, /different from the old/i.test(error.message || "") ? "Mật khẩu mới phải khác mật khẩu cũ." : viErr(error));
  recovering = false; ev.target.reset(); showView("in");
  $("#authOut").hidden = !!user; $("#authIn").hidden = !user;
  msg(authMsg, "Đã đổi mật khẩu. Lần sau em đăng nhập bằng mật khẩu mới nhé.", true);
});

/* đợt R 24/12: em có mã định danh gắn vào tài khoản email cũ thì gõ mã cũng đăng nhập được (máy chủ kiểm mật khẩu rồi trả email) */
async function dangNhapMa(sb, v, mk) {
  let e = String(v || "").trim(); const so = /^[\d\s.\-]+$/.test(e) && /\d/.test(e) ? e.replace(/\D/g, "") : "";
  if (so) e = so; const email = e.includes("@") ? e : e.toLowerCase() + "@hs.hoccungthayphong.local";
  const r = await sb.auth.signInWithPassword({ email, password: mk });
  /* đợt U 24/12 (Phong: "bắt buộc hs đăng nhập bằng mã định danh"): học sinh đã có mã mà gõ email thì không cho vào */
  if (!r.error && e.includes("@")) { let bat = false; try { const k = await sb.rpc("phai_dung_ma"); bat = !k.error && k.data === true; } catch (x) {}
    if (bat) { try { await sb.auth.signOut({ scope: "local" }); } catch (x) {} return { data: null, error: { message: "Em là học sinh của trường nên đăng nhập bằng mã định danh (dãy số thầy cô cấp), không dùng email nữa. Mật khẩu vẫn như cũ." } }; } }
  if (!r.error || so.length < 6 || !/invalid|credentials/i.test(r.error.message || "")) return r;
  let q; try { q = await sb.rpc("email_dang_nhap", { p_ma: so, p_mk: mk }); } catch (x) { return r; }
  if (q.error) return /email_dang_nhap|schema cache|PGRST20|42883|Failed to fetch/i.test((q.error.message || "") + " " + (q.error.code || "")) ? r : { data: null, error: q.error };
  if (!q.data) return r;
  return sb.auth.signInWithPassword({ email: q.data, password: mk });
}
$("#fIn").addEventListener("submit", async (ev) => {
  ev.preventDefault(); const f = new FormData(ev.target);
  msg(authMsg, "Đang đăng nhập...", true);
  const { error } = await dangNhapMa(sb, f.get("email"), f.get("password"));
  if (error) return msg(authMsg, viErr(error));
  ev.target.reset(); msg(authMsg, ""); closeAuth();
});
$("#fUp").addEventListener("submit", async (ev) => {
  ev.preventDefault(); const f = new FormData(ev.target);
  msg(authMsg, "Đang tạo tài khoản...", true);
  const { data, error } = await sb.auth.signUp({
    email: f.get("email").trim(), password: f.get("password"),
    options: { data: { ho_ten: f.get("ho_ten").trim(), lop: (f.get("lop") || "").trim() }, emailRedirectTo: location.origin + location.pathname },
  });
  if (error) return msg(authMsg, viErr(error));
  ev.target.reset();
  if (data.session) { msg(authMsg, ""); closeAuth(); }
  else msg(authMsg, "Đã tạo tài khoản. Em mở email và bấm link xác nhận, rồi quay lại đăng nhập nhé.", true);
});
$("#btnOut").addEventListener("click", async () => { await sb.auth.signOut({ scope: "local" }); closeAuth(); });

async function refreshUser(session) {
  user = session?.user || null; profile = null;
  if (user) {
    const { data } = await sb.from("profiles").select("ho_ten, lop, vai_tro").eq("id", user.id).maybeSingle();
    profile = data;
  }
  window.HCTP = Object.assign(window.HCTP || {}, { sb, trang: "chu", nguoi: user ? { id: user.id, email: user.email || "", ho_ten: profile?.ho_ten || "", lop: profile?.lop || null, vai_tro: profile?.vai_tro || "hoc_sinh" } : null });
  try { dispatchEvent(new CustomEvent("hctp:nguoi", { detail: window.HCTP.nguoi })); } catch (e) {}
  if (user && window.hctpDoiMK) window.hctpDoiMK(sb, user);
  const name = profile?.ho_ten || user?.email || "";
  $("#authTx").textContent = user ? (name.split(" ").pop() || "Tài khoản") : "Đăng nhập";
  $("#authBtn").setAttribute("aria-label", user ? "Tài khoản của " + name : "Đăng nhập hoặc đăng ký");
  $("#authOut").hidden = !!user && !recovering; $("#authIn").hidden = !user || recovering;
  if (user) {
    $("#meName").textContent = name;
    $("#meInfo").textContent = (isTeacher() ? "Tài khoản giáo viên" : "Học sinh" + (profile?.lop ? " lớp " + profile.lop : "")) + " · " + (user.email || "");
  }
  $("#teachForm").hidden = !isTeacher();
  $("#btnAdmin").hidden = !isTeacher();
  await loadItems();
}
sb.auth.onAuthStateChange((ev, session) => {
  if (ev === "PASSWORD_RECOVERY") { recovering = true; setTimeout(() => { showView("moi"); $("#authOut").hidden = false; $("#authIn").hidden = true; openAuth(); }, 0); }
  setTimeout(() => refreshUser(session), 0);
});

/* ---- Bài giảng và trò chơi từ CSDL ---- */
function curFilter() {
  const c = $("#lsChips .chip[aria-pressed='true']");
  return { lop: c ? c.dataset.f : "all", q: norm($("#lsSearch").value.trim()) };
}
async function loadItems() {
  const { data, error } = await sb.from("bai_hoc")
    .select("id, tieu_de, mo_ta, loai, khoi, lien_ket, cong_khai, anh")
    .order("created_at", { ascending: false });
  if (error) { items = []; render(viErr(error)); return; }
  items = data || []; render();
}
function lopLabel(l) { return l === "chung" ? "Chung" : "Lớp " + l; }
function pill(cls, text) { const s = document.createElement("span"); s.className = cls; s.textContent = text; return s; }
function card(x) {
  const el = document.createElement("article"); el.className = "card lesson";
  const row = document.createElement("div"); row.className = "row";
  row.appendChild(pill("pill", lopLabel(x.khoi)));
  row.appendChild(pill("pill t", x.loai === "tro_choi" ? "Trò chơi" : "Bài mới"));
  if (!x.cong_khai) row.appendChild(pill("pill o", "Đang ẩn"));
  const h = document.createElement("h3"); h.textContent = x.tieu_de;
  const p = document.createElement("p"); p.textContent = x.mo_ta || "";
  const foot = document.createElement("div"); foot.className = "foot";
  const acts = document.createElement("div"); acts.className = "acts2";
  const url = safeUrl(x.lien_ket);
  if (url) {
    const a = document.createElement("a"); a.className = "btn sm"; a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = x.loai === "tro_choi" ? "Chơi ngay" : "Mở bài"; acts.appendChild(a);
  } else acts.appendChild(pill("pill o", "Đang cập nhật"));
  if (isTeacher()) {
    const d = document.createElement("button"); d.type = "button"; d.className = "btn alt sm"; d.textContent = "Xóa";
    d.addEventListener("click", async () => {
      if (!confirm("Xóa “" + x.tieu_de + "” khỏi trang?")) return;
      const { error } = await sb.from("bai_hoc").delete().eq("id", x.id);
      if (error) alert(viErr(error)); else loadItems();
    });
    acts.appendChild(d);
  }
  foot.appendChild(acts);
  el.append(row, h, p, foot);
  return el;
}
function emptyBox(text) { const d = document.createElement("div"); d.className = "empty"; d.style.gridColumn = "1/-1"; d.textContent = text; return d; }
function fill(grid, countEl, list, label, empty, err) {
  grid.innerHTML = "";
  if (err) { countEl.textContent = ""; grid.appendChild(emptyBox(err)); return; }
  countEl.textContent = list.length ? list.length + " " + label : "";
  if (!list.length) { grid.appendChild(emptyBox(empty)); return; }
  list.forEach((x) => grid.appendChild(card(x)));
}
const GM_MAU = ["x", "c", "l", "v"];
/* nút "Chơi ngay"/"Xóa" mỗi thẻ một màu ngẫu nhiên (Phong 23/12); chữ trắng hoặc đen tùy màu để đọc rõ */
const GM_NUT = ["#e8590c", "#1c7ed6", "#2b8a3e", "#ae3ec9", "#f08c00", "#0c8599", "#d6336c", "#5f3dc4", "#e03131", "#099268", "#f59f00", "#3b5bdb", "#c2255c", "#66a80f", "#1098ad", "#7048e8"];
const gmTron = GM_NUT.slice().sort(() => Math.random() - 0.5);
function gmChuNut(hex) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.05 ? "#ffffff" : "#111111";
}
function gmAnh(v) {
  v = String(v || "").trim();
  if (/^data:image\/(webp|png|jpe?g|gif);base64,[A-Za-z0-9+/=]+$/.test(v)) return v.length <= 300000 ? v : "";
  return /^https:\/\/[^\s"'<>()\\]+$/i.test(v) ? v : "";
}
function gameCard(x, i) {
  const el = document.createElement("article"); el.className = "card kcard " + GM_MAU[i % GM_MAU.length];
  { const m = gmTron[i % gmTron.length]; el.style.setProperty("--nut", m); el.style.setProperty("--nut-chu", gmChuNut(m)); }
  const lbl = document.createElement("span"); lbl.className = "klbl"; lbl.textContent = lopLabel(x.khoi) + " · Trò chơi";
  const h = document.createElement("h3"); h.textContent = x.tieu_de;
  const p = document.createElement("p"); p.textContent = x.mo_ta || "";
  const acts = document.createElement("div"); acts.className = "gm-acts";
  if (!x.cong_khai) acts.appendChild(pill("pill o", "Đang ẩn"));
  const url = safeUrl(x.lien_ket);
  if (url) {
    const a = document.createElement("a"); a.className = "btn sm"; a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = "Chơi ngay"; acts.appendChild(a);
  } else acts.appendChild(pill("pill o", "Đang cập nhật"));
  if (isTeacher()) {
    const d = document.createElement("button"); d.type = "button"; d.className = "btn alt sm"; d.textContent = "Xóa";
    d.addEventListener("click", async () => {
      if (!confirm("Xóa “" + x.tieu_de + "” khỏi trang?")) return;
      const { error } = await sb.from("bai_hoc").delete().eq("id", x.id);
      if (error) alert(viErr(error)); else loadItems();
    });
    acts.appendChild(d);
  }
  const src = gmAnh(x.anh);
  if (src) {
    const f = document.createElement("div"); f.className = "gm-anh";
    const im = document.createElement("img"); im.src = src; im.alt = ""; im.setAttribute("loading", i < 4 ? "eager" : "lazy"); im.setAttribute("decoding", "async"); im.width = 480; im.height = 270;
    im.addEventListener("error", () => f.remove());
    f.appendChild(im); el.append(f);
  } else el.classList.add("gm-khong-anh");
  el.append(lbl, h, p, acts);
  return el;
}
function fillGames(list, err) {
  const grid = $("#gmGrid"), countEl = $("#gmCount"), box = $("#homeGame");
  grid.innerHTML = "";
  if (err) { countEl.textContent = ""; box.hidden = !isTeacher(); grid.appendChild(emptyBox(err)); return; }
  countEl.textContent = list.length ? list.length + " trò chơi" : "";
  box.hidden = !list.length && !isTeacher();
  if (!list.length) { grid.appendChild(emptyBox("Thầy sẽ sớm đăng trò chơi học tập ở đây.")); return; }
  list.forEach((x, i) => grid.appendChild(gameCard(x, i)));
}
function render(err) {
  const f = curFilter();
  const lessons = items.filter((x) => x.loai === "bai_hoc"
    && (f.lop === "all" || x.khoi === f.lop || x.khoi === "chung")
    && (!f.q || norm(x.tieu_de + " " + (x.mo_ta || "")).includes(f.q)));
  fill($("#dbGrid"), $("#dbCount"), lessons, "bài mới",
    f.q || f.lop !== "all" ? "Chưa có bài mới khớp bộ lọc." : "Thầy sẽ sớm đăng bài giảng mới ở đây.", err);
  const games = items.filter((x) => x.loai === "tro_choi");
  fillGames(games, err);
}
$("#lsSearch").addEventListener("input", () => render());
new MutationObserver(() => render()).observe($("#lsChips"), { attributes: true, subtree: true, attributeFilter: ["aria-pressed"] });

/* ---- Khung thêm bài (chỉ giáo viên) ---- */
$("#teachForm").addEventListener("submit", async (ev) => {
  ev.preventDefault(); const tm = $("#teachMsg"); const f = new FormData(ev.target);
  const link = (f.get("lien_ket") || "").trim();
  if (link && !safeUrl(link)) return msg(tm, "Liên kết cần bắt đầu bằng http:// hoặc https://");
  msg(tm, "Đang lưu...", true);
  const { error } = await sb.from("bai_hoc").insert({
    tieu_de: f.get("tieu_de").trim(), mo_ta: (f.get("mo_ta") || "").trim() || null,
    loai: f.get("loai"), khoi: f.get("khoi"), lien_ket: link || null, cong_khai: f.get("cong_khai") === "on",
  });
  if (error) return msg(tm, viErr(error));
  ev.target.reset(); msg(tm, "Đã thêm vào trang.", true); loadItems();
});

const { data: { session } } = await sb.auth.getSession();
refreshUser(session);
document.addEventListener("click", (ev) => {
  const a = ev.target.closest && ev.target.closest("a[data-to]");
  if (!a) return;
  setTimeout(() => { const t = document.getElementById(a.dataset.to); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 120);
});

try { const H = window.HCTP; if (H && typeof H.dangKyModule === "function") H.dangKyModule({ id: "trang-chu", ten: "Trang chủ", faq: [{"h": "Trang web chia thành các phần riêng, một phần lỗi thì sao?", "vai": "gv", "tu": "module modun tach module phan loi trang loi o cam tat module phien json cap nhat tai len quan tri tab loi", "a": ["Từ 20–21/12, trang chủ, trang thi và trang quản trị chia thành các tệp riêng. Sửa phần nào chỉ cần tải lại tệp của phần đó.", "Một phần bị lỗi thì chỉ phần đó không chạy, các phần khác vẫn dùng được. Ở trang quản trị, góc dưới sẽ hiện ô cam \"Phần … đang tạm lỗi\".", "Sau mỗi lần cập nhật trang, chờ khoảng 10 phút rồi tải lại trang để thấy bản mới."]}] }); } catch (e) {}
