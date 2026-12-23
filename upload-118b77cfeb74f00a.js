/* Camera phòng thi (đợt L, 23/12/2026). Thầy Phong: "bật camera, em nào lắt qua lắt lại chờm tới chờm lui thì báo là đang vi phạm";
   "Không lưu came"; "Bắt buộc mở camera mới được vào phòng thi"; "Chức năng này dành cho thi thôi".
   Nhận diện chạy ngay trên máy học sinh (MediaPipe, miễn phí). Không lưu, không gửi hình hay video đi đâu: chỉ báo tên lỗi để ghi giờ vi phạm. */
const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0";
const MODEL = new URL("../../thu-vien/camera/blaze_face_short_range.tflite", import.meta.url).href;

let stream = null, video = null, khung = null, nhan = null, det = null, hen = 0, baoCb = null, dangChay = false;
const S = { khong: 0, nhieu: 0, quay: 0, chom: 0, rong0: 0, mau: [], xs: [], daBao: {} };

export const TEN = {
  khong_mat: "Không thấy mặt em trong camera",
  nhieu_nguoi: "Có nhiều người trong khung hình",
  quay_dau: "Em đang quay đầu sang bên",
  chom: "Em đang chồm tới hoặc ngả ra xa",
  lac: "Em đang lắc qua lắc lại",
  tat_camera: "Camera đã tắt",
};

export const coCamera = () => !!(stream && stream.getVideoTracks().some((t) => t.readyState === "live"));

/* Xin quyền camera. Trả { ok, ly }: ly = khong_ho_tro | tu_choi | khong_co | dang_dung | loi */
export async function xinCamera() {
  if (coCamera()) return { ok: true };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return { ok: false, ly: "khong_ho_tro" };
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } }, audio: false });
    return { ok: true };
  } catch (e) {
    const n = (e && e.name) || "";
    return { ok: false, ly: n === "NotAllowedError" || n === "SecurityError" ? "tu_choi" : n === "NotFoundError" || n === "OverconstrainedError" ? "khong_co" : n === "NotReadableError" ? "dang_dung" : "loi" };
  }
}

export function huongDan(ly) {
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ly === "khong_ho_tro") return "Trình duyệt này không mở được camera. Em dùng Chrome, Edge hoặc Safari bản mới rồi vào lại.";
  if (ly === "khong_co") return "Máy em không có camera hoặc camera chưa cắm. Em đổi sang máy có camera rồi vào lại.";
  if (ly === "dang_dung") return "Camera đang bị ứng dụng khác dùng (Zoom, Meet, Zalo…). Em tắt ứng dụng đó rồi bấm thử lại.";
  if (ly === "tu_choi") return ios
    ? "Em đã chặn camera. Trên iPhone, iPad: mở Cài đặt → Safari → Camera → chọn Hỏi hoặc Cho phép, rồi tải lại trang và bấm vào thi."
    : "Em đã chặn camera. Bấm vào hình ổ khóa cạnh địa chỉ trang → Camera → Cho phép, rồi bấm thử lại.";
  return "Chưa mở được camera. Em kiểm tra camera rồi bấm thử lại.";
}

function veKhung() {
  if (khung) return;
  khung = document.createElement("div"); khung.className = "cam-khung"; khung.setAttribute("aria-label", "Camera phòng thi");
  video = document.createElement("video"); video.muted = true; video.playsInline = true; video.setAttribute("playsinline", ""); video.autoplay = true;
  nhan = document.createElement("div"); nhan.className = "cam-nhan"; nhan.textContent = "📷 Camera đang bật";
  khung.append(video, nhan); document.body.appendChild(khung);
}

/* Bắt đầu theo dõi. cb(loai) được gọi mỗi khi phát hiện vi phạm (mỗi loại cách nhau ít nhất 10 giây). */
export async function batDau(cb) {
  baoCb = cb; if (!coCamera()) return false;
  veKhung(); video.srcObject = stream; try { await video.play(); } catch (e) {}
  stream.getVideoTracks().forEach((t) => { t.onended = () => { if (dangChay) bao("tat_camera"); }; });
  dangChay = true; Object.assign(S, { khong: 0, nhieu: 0, quay: 0, chom: 0, rong0: 0, mau: [], xs: [], daBao: {} });
  if (!det) {
    try {
      const vision = await import(MP + "/vision_bundle.mjs");
      const fs = await vision.FilesetResolver.forVisionTasks(MP + "/wasm");
      det = await vision.FaceDetector.createFromOptions(fs, { baseOptions: { modelAssetPath: MODEL, delegate: "CPU" }, runningMode: "VIDEO", minDetectionConfidence: 0.5 });
    } catch (e) { det = null; if (nhan) nhan.textContent = "📷 Camera đang bật (máy này chưa chạy được nhận diện)"; }
  }
  clearInterval(hen); hen = setInterval(xet, 250);
  return true;
}

function bao(loai) {
  const t = Date.now(); if (S.daBao[loai] && t - S.daBao[loai] < 10000) return; S.daBao[loai] = t;
  if (khung) { khung.classList.add("vp"); setTimeout(() => khung && khung.classList.remove("vp"), 3000); }
  try { baoCb && baoCb(loai); } catch (e) {}
}

function xet() {
  if (!dangChay || !det || !video || video.readyState < 2 || document.hidden) return;
  const t = performance.now(); let kq;
  try { kq = det.detectForVideo(video, t); } catch (e) { return; }
  const ds = (kq && kq.detections) || [], n = ds.length;
  if (n === 0) { S.nhieu = 0; S.quay = 0; S.chom = 0; if (!S.khong) S.khong = t; else if (t - S.khong > 4000) { bao("khong_mat"); S.khong = t; } return; }
  S.khong = 0;
  if (n >= 2) { if (!S.nhieu) S.nhieu = t; else if (t - S.nhieu > 2000) { bao("nhieu_nguoi"); S.nhieu = t; } return; }
  S.nhieu = 0;
  const d = ds[0], kp = d.keypoints || [], bb = d.boundingBox || {};
  // quay đầu: mũi lệch khỏi giữa hai mắt (keypoints: mắt phải, mắt trái, mũi, miệng, tai phải, tai trái)
  if (kp.length >= 3) {
    const kc = Math.abs(kp[1].x - kp[0].x);
    if (kc > 0.01) { const yaw = (kp[2].x - (kp[0].x + kp[1].x) / 2) / kc;
      if (Math.abs(yaw) > 0.6) { if (!S.quay) S.quay = t; else if (t - S.quay > 2500) { bao("quay_dau"); S.quay = t; } } else S.quay = 0; }
  }
  // chồm tới, ngả ra: bề rộng khuôn mặt so với lúc đầu
  const vw = video.videoWidth || 320, rong = (bb.width || 0) / vw;
  if (rong > 0) {
    if (S.mau.length < 12) { S.mau.push(rong); if (S.mau.length === 12) S.rong0 = S.mau.slice().sort((a, b) => a - b)[6]; }
    else if (S.rong0) { const r = rong / S.rong0;
      if (r > 1.45 || r < 0.65) { if (!S.chom) S.chom = t; else if (t - S.chom > 2000) { bao("chom"); S.chom = t; } } else S.chom = 0; }
  }
  // lắc qua lắc lại: tâm mặt đổi chiều nhiều lần trong 4 giây
  const cx = ((bb.originX || 0) + (bb.width || 0) / 2) / vw;
  S.xs.push([t, cx]); while (S.xs.length && t - S.xs[0][0] > 4000) S.xs.shift();
  if (S.xs.length > 8) { let doi = 0, huong = 0, moc = S.xs[0][1];
    for (const [, x] of S.xs) { const dx = x - moc; if (Math.abs(dx) > 0.06) { const h = dx > 0 ? 1 : -1; if (huong && h !== huong) doi++; huong = h; moc = x; } }
    if (doi >= 3) { bao("lac"); S.xs = []; } }
}

export function tat() {
  dangChay = false; clearInterval(hen); hen = 0; baoCb = null;
  if (stream) { stream.getTracks().forEach((t) => { t.onended = null; try { t.stop(); } catch (e) {} }); stream = null; }
  if (video) { try { video.srcObject = null; } catch (e) {} }
  if (khung && khung.parentNode) khung.parentNode.removeChild(khung);
  khung = null; video = null; nhan = null;
}
