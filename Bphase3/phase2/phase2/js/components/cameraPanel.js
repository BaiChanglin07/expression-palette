/**
 * cameraPanel —— 左栏「01 实时面部捕捉」
 * 职责：摄像头生命周期、视频预览与关键点叠加画布、图片上传（第二输入源）、
 *       检测循环（节流 ~10fps，调 faceDetector 统一接口）、捕捉信息与区域摘要、快照。
 * 识别算法本身在 faceDetector（接口预留），本组件不伪造任何检测数据。
 */

import { appState, setState, subscribe } from '../state.js';
import { faceDetector } from '../services/faceDetector.js';
import { APP_CONFIG } from '../constants/appConfig.js';
import { REGIONS, REGION_DIMS, formatValue, BLENDSHAPE_SPECS, BLENDSHAPE_ORDER } from '../constants/blendshapeSpec.js';
import { formatPose } from '../constants/poseConfig.js';
import { icon } from '../icons.js';
import { showToast } from './toast.js';

const els = {};
let stream = null;
let rafId = null;
let lastDetectTs = 0;
let detectInFlight = false;
let detectorInitPromise = null;
let objectUrl = null;
let overlayPoints = null; // 最近一次关键点（供画布重绘）
let noFaceNotified = false; // 摄像头一帧人脸丢失只提示一次，重新检测到人脸后复位

function q(id) { return document.getElementById(id); }

function ensureDetectorInited() {
  if (faceDetector.status === 'running') return Promise.resolve({ status: 'running' });
  if (detectorInitPromise) return detectorInitPromise;
  setState('mediapipe', 'loading');
  detectorInitPromise = faceDetector.init()
    .then((r) => {
      const status = r?.status === 'running' ? 'running'
        : (r?.status === 'error' ? 'error' : 'unavailable');
      setState('mediapipe', status);
      setState('mediapipeMessage', r?.message ?? faceDetector.lastError ?? '');
      refreshStatusTag();
      return r;
    })
    .catch(() => {
      setState('mediapipe', 'error');
      setState('mediapipeMessage', '识别引擎初始化失败（faceDetector）');
      refreshStatusTag();
      return { status: 'error' };
    })
    .finally(() => { detectorInitPromise = null; });
  return detectorInitPromise;
}

/* ---------------- 摄像头生命周期 ---------------- */

function cameraErrorText(err) {
  const name = err?.name ?? '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return '摄像头权限被拒绝。请在浏览器地址栏的权限设置中允许摄像头访问后重试。';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return '未找到可用的摄像头设备。';
  if (name === 'NotReadableError' || name === 'TrackStartError') return '摄像头被其他程序占用，请关闭占用程序后重试。';
  if (name === 'OverconstrainedError') return '摄像头不满足分辨率要求，请重试。';
  return `摄像头不可用：${err?.message ?? '未知错误'}`;
}

async function startCamera() {
  if (appState.camera.active) return;
  if (!navigator.mediaDevices?.getUserMedia) {
    showCameraError('当前浏览器不支持摄像头访问。请使用 localhost 或 HTTPS 环境打开本页面。');
    return;
  }
  hideCameraError();
  setStatusTag('请求摄像头权限…');
  let mediaStream;
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
  } catch (err) {
    if (err?.name === 'OverconstrainedError') {
      try { mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); }
      catch (err2) { showCameraError(cameraErrorText(err2)); return; }
    } else {
      showCameraError(cameraErrorText(err));
      return;
    }
  }
  stream = mediaStream;
  els.video.srcObject = mediaStream;
  els.video.hidden = false;
  try { await els.video.play(); } catch { /* 自动播放失败时等待用户交互 */ }

  setState('camera', { active: true, paused: false, error: null });
  setState('inputSource', 'camera');
  setState('queryImageId', null);
  noFaceNotified = false;
  ensureDetectorInited();
  drawOverlay();
  startLoop();
  showToast('摄像头已连接。摄像头帧仅在浏览器本地处理，不会上传或保存。', 'success');
}

function stopCamera({ silent = false } = {}) {
  if (stream) {
    stream.getTracks().forEach((t) => t.stop()); // 停止所有 MediaStream tracks
    stream = null;
  }
  els.video.srcObject = null;
  els.video.hidden = true;
  cancelAnimationFrame(rafId); rafId = null;
  clearOverlay();
  overlayPoints = null;
  setState('camera', { active: false, paused: false, error: null });
  if (appState.inputSource === 'camera') setState('inputSource', 'manual');
  setState('faceDetected', false);
  setState('landmarkCount', null);
  setState('pose', null);
  setState('recognitionSource', null);
  if (!silent) showToast('摄像头已关闭，相关资源已释放。', 'info');
}

function togglePause() {
  const cam = appState.camera;
  if (!cam.active) return;
  setState('camera', { ...cam, paused: !cam.paused });
}

/* ---------------- 检测循环（节流 ~10fps；检测器只创建一次） ---------------- */

function startLoop() {
  if (rafId != null) return;
  const loop = (ts) => {
    rafId = requestAnimationFrame(loop);
    const cam = appState.camera;
    if (!cam.active || cam.paused || appState.inputSource !== 'camera') return;
    if (faceDetector.status !== 'running') return; // 引擎未接入时不跑无效检测
    if (detectInFlight || ts - lastDetectTs < APP_CONFIG.DETECT_INTERVAL_MS) return;
    lastDetectTs = ts;
    detectInFlight = true;
    Promise.resolve(faceDetector.detectVideoFrame(els.video, performance.now()))
      .then(handleDetectionResult)
      .catch(() => { /* 检测异常：保持上一帧状态，不伪造数据 */ })
      .finally(() => { detectInFlight = false; });
  };
  rafId = requestAnimationFrame(loop);
}

function handleNoCameraFace() {
  const hasData = appState.faceDetected
    || appState.landmarkCount != null
    || appState.pose != null
    || overlayPoints != null
    || appState.detectedParameters.some((v) => v != null);
  if (hasData) {
    overlayPoints = null;
    clearOverlay();
    setState('faceDetected', false);
    setState('detectedParameters', BLENDSHAPE_ORDER.map(() => null));
    setState('landmarkCount', null);
    setState('pose', null);
  }
  if (appState.camera.active && appState.inputSource === 'camera' && !noFaceNotified) {
    noFaceNotified = true;
    showToast('未检测到人脸，请正对摄像头并保持面部在画面中央。', 'warning', 3200);
  }
}

function handleDetectionResult(res) {
  if (!res || typeof res !== 'object') {
    handleNoCameraFace();
    return;
  }
  if (res.faceCount === 0) { handleNoCameraFace(); return; }
  overlayPoints = res.landmarks ?? null;
  drawOverlay();
  noFaceNotified = false;
  setState('faceDetected', true);
  setState('landmarkCount', res.landmarkCount ?? (res.landmarks ? res.landmarks.length : null));
  setState('detectedParameters', Array.isArray(res.blendshapeVector)
    ? res.blendshapeVector
    : BLENDSHAPE_ORDER.map(() => null));
  setState('pose', res.pose ?? null);
  setState('recognitionSource', res.source ?? null);
  setState('lastDetectAt', Date.now());
}

/* ---------------- 关键点叠加画布（与视频同尺寸/缩放/镜像） ---------------- */

function syncCanvasSize() {
  const rect = els.stage.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (els.canvas.width !== w || els.canvas.height !== h) {
    els.canvas.width = w; els.canvas.height = h;
  }
}

function clearOverlay() {
  const ctx = els.canvas.getContext('2d');
  ctx.clearRect(0, 0, els.canvas.width, els.canvas.height);
}

/**
 * 关键点绘制：输入为归一化坐标（0~1）。
 * 覆盖 object-fit 的映射：cover(摄像头) / contain(图片) 均按统一公式换算，
 * 保证画布与画面尺寸、缩放、镜像关系一致（需求 5.1.8）。
 */
function imageIsShown() {
  return Boolean(els.image && !els.image.hidden && els.image.getAttribute('src'));
}

function drawOverlay() {
  syncCanvasSize();
  const ctx = els.canvas.getContext('2d');
  clearOverlay();
  if (!overlayPoints?.length) return;
  const useImage = appState.inputSource === 'image' || imageIsShown();
  const src = useImage ? els.image : els.video;
  const sw = src?.videoWidth || src?.naturalWidth || 0;
  const sh = src?.videoHeight || src?.naturalHeight || 0;
  if (!sw || !sh) return;
  const cw = els.canvas.width, ch = els.canvas.height;
  const fit = useImage ? Math.min(cw / sw, ch / sh) : Math.max(cw / sw, ch / sh);
  const dx = (cw - sw * fit) / 2;
  const dy = (ch - sh * fit) / 2;
  ctx.fillStyle = 'rgba(66, 183, 165, .85)';
  const r = Math.max(1.1, Math.min(cw, ch) / 340);
  for (const p of overlayPoints) {
    if (!p || typeof p.x !== 'number') continue;
    ctx.beginPath();
    ctx.arc(p.x * sw * fit + dx, p.y * sh * fit + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ---------------- 图片输入（需求 5.6） ---------------- */

function validateFile(file) {
  if (!file) return '未选择文件。';
  if (!APP_CONFIG.IMAGE_ACCEPT.includes(file.type)) {
    return `不支持的图片格式（${file.type || '未知'}）。请使用 ${APP_CONFIG.IMAGE_EXT_HINT}。`;
  }
  if (file.size > APP_CONFIG.IMAGE_MAX_BYTES) {
    return `图片超过 10MB 限制（当前 ${(file.size / 1024 / 1024).toFixed(1)}MB），请压缩后重试。`;
  }
  return null;
}

async function useImageFile(file) {
  const errText = validateFile(file);
  if (errText) { showToast(errText, 'error'); return; }
  // 若上传的文件名就是素材库编号（IMG000001.jpg），检索时据此排除查询图自身
  const m = /^(IMG\d+)/i.exec(file.name || '');
  setState('queryImageId', m ? m[1].toUpperCase() : null);
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  els.image.onload = async () => {
    setState('inputSource', 'image');
    overlayPoints = null;
    drawOverlay();
    const initResult = await ensureDetectorInited();
    // IMAGE 模式识别（只在本机浏览器解析，不发起外部网络请求）
    const res = await faceDetector.detectImage(els.image).catch(() => null);
    if (res && typeof res === 'object') {
      if (res.faceCount === 0) {
        showToast('未检测到人脸，请换一张正脸照片。本次不产生检测参数。', 'warning');
        // 清掉上一张图的检测值，避免旧参数被误当成本图的结果（不伪造、不保留旧值）
        overlayPoints = null;
        setState('faceDetected', false);
        setState('detectedParameters', BLENDSHAPE_ORDER.map(() => null));
        setState('landmarkCount', null);
        setState('pose', null);
        setState('recognitionSource', res.source ?? 'wasm');
        setState('lastDetectAt', Date.now());
      } else {
        if (res.multipleFaces) showToast('检测到多张脸，已使用最大人脸。', 'warning');
        overlayPoints = res.landmarks ?? null;
        setState('faceDetected', true);
        setState('landmarkCount', res.landmarkCount ?? null);
        setState('detectedParameters', res.blendshapeVector ?? null);
        setState('pose', res.pose ?? null);
        setState('recognitionSource', res.source ?? null);
        setState('lastDetectAt', Date.now());
      }
      drawOverlay();
    } else {
      // 引擎未就绪：不产生假参数，提示具体原因并引导手动调整
      const reason = faceDetector.lastError || initResult?.message || '识别引擎未就绪';
      showToast(`${reason}。本图未产生检测参数，可在中栏手动调参后检索。`, 'warning', 5200);
      setState('faceDetected', false);
      setState('detectedParameters', BLENDSHAPE_ORDER.map(() => null));
      setState('landmarkCount', null);
      setState('pose', null);
    }
    refreshStatusTag();
  };
  els.image.onerror = () => showToast('图片解码失败，请更换文件。', 'error');
  els.image.src = objectUrl;
  els.image.hidden = false;
  els.video.hidden = true;
  els.cameraEmpty.hidden = true;
  hideCameraError();
}

function closeImage() {
  if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
  els.image.removeAttribute('src');
  els.image.hidden = true;
  setState('queryImageId', null);
  overlayPoints = null;
  clearOverlay();
  if (appState.camera.active) {
    els.video.hidden = false;
    setState('inputSource', 'camera');
  } else {
    els.cameraEmpty.hidden = false;
    setState('inputSource', 'manual');
  }
  setState('faceDetected', false);
  setState('landmarkCount', null);
  setState('pose', null);
  showToast('已关闭图片，恢复摄像头/手动模式。', 'info');
}

/* ---------------- 快照（截取时刻的不可变副本，仅内存） ---------------- */

function makeThumb() {
  const src = appState.inputSource === 'image' ? els.image : els.video;
  const sw = src?.videoWidth || src?.naturalWidth || 0;
  const sh = src?.videoHeight || src?.naturalHeight || 0;
  if (!sw || !sh || src.hidden) return null;
  const cv = document.createElement('canvas');
  cv.width = 180; cv.height = 240; // 3:4 缩略图
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#14191F';
  ctx.fillRect(0, 0, 180, 240);
  if (appState.inputSource === 'image') {
    const fit = Math.min(180 / sw, 240 / sh); // contain，避免裁掉人脸
    const dw = sw * fit, dh = sh * fit;
    ctx.drawImage(src, (180 - dw) / 2, (240 - dh) / 2, dw, dh);
  } else {
    const cropW = Math.min(sw, sh * (180 / 240));
    const cropH = cropW * (240 / 180);
    ctx.save();
    ctx.translate(180, 0); ctx.scale(-1, 1); // 与预览镜像一致
    ctx.drawImage(src, (sw - cropW) / 2, (sh - cropH) / 2, cropW, cropH, 0, 0, 180, 240);
    ctx.restore();
  }
  try { return cv.toDataURL('image/jpeg', 0.82); } catch { return null; }
}

function captureSnapshot() {
  const snap = {
    parameters: [...appState.searchParameters],
    pose: appState.pose ? { ...appState.pose } : null,
    thumb: makeThumb(),
    takenAt: Date.now(),
    sourceLabel: inputSourceLabel(),
  };
  setState('currentSnapshot', snap);
  showToast('已截取当前表情快照（52 维 + 姿态 + 缩略图，仅保存在内存中，不落盘）。', 'success');
}

function clearSnapshot() {
  setState('currentSnapshot', null);
  showToast('快照已清除（内存副本已释放）。', 'info');
}

function inputSourceLabel() {
  return { camera: '实时检测', image: '图片识别', manual: '手动输入' }[appState.inputSource] ?? '—';
}

/* ---------------- 画布上方状态角标 / 错误提示 ---------------- */

function setStatusTag(text, cls = '') {
  els.statusTag.textContent = text;
  els.statusTag.className = `stage-status-tag ${cls}`.trim();
}

function refreshStatusTag() {
  const cam = appState.camera;
  if (appState.inputSource === 'image') {
    if (faceDetector.status === 'running') setStatusTag('图片识别中', 'is-live');
    else if (faceDetector.status === 'loading') setStatusTag('识别引擎加载中…', 'is-warn');
    else setStatusTag('图片模式 · 识别引擎未就绪', 'is-warn');
  } else if (cam.active) {
    if (cam.paused) setStatusTag('检测已暂停');
    else if (faceDetector.status === 'running') setStatusTag('识别中 · 本地处理', 'is-live');
    else if (faceDetector.status === 'loading') setStatusTag('识别引擎加载中…', 'is-warn');
    else if (faceDetector.status === 'error') setStatusTag('识别引擎加载失败', 'is-warn');
    else setStatusTag(faceDetector.modelFileReady ? '模型已就位 · 引擎未接入（演示模式）' : '模型未配置 · 演示模式', 'is-warn');
  } else {
    setStatusTag('未开启');
  }
}

function showCameraError(text) {
  els.errorBox.hidden = false;
  els.errorText.textContent = text;
  els.cameraEmpty.hidden = true;
  setStatusTag('摄像头不可用', 'is-warn');
  setState('camera', { active: false, paused: false, error: text });
}

function hideCameraError() {
  els.errorBox.hidden = true;
  if (!appState.camera.active && appState.inputSource !== 'image') els.cameraEmpty.hidden = false;
}

/* ---------------- 捕捉信息 / 区域摘要 ---------------- */

const SOURCE_TEXT = {
  wasm: '浏览器 WASM 识别（本地）',
  backend: '本地后端识别（127.0.0.1）',
  demo: '演示数据',
  manual: '手动输入',
};

function timeOf(ts) {
  return ts ? new Date(ts).toLocaleTimeString('zh-CN', { hour12: false }) : '—';
}

function refreshCaptureInfo() {
  const det = appState.faceDetected;
  const dd = els.infoFaceDetected;
  dd.textContent = det ? '检测到人脸' : '未检测到人脸';
  dd.className = det ? 'is-ok' : '';
  els.infoLandmarks.textContent = appState.landmarkCount != null ? String(appState.landmarkCount) : '—';

  const pose = appState.pose;
  const expecting = appState.camera.active || appState.inputSource === 'image';
  const poseText = pose ? formatPose(pose.yaw) : (expecting && faceDetector.status === 'running' ? '姿态估计未配置' : '—');
  els.infoPoseYaw.textContent = pose ? formatPose(pose.yaw) : '—';
  els.infoPosePitch.textContent = pose ? formatPose(pose.pitch) : '—';
  els.infoPoseRoll.textContent = pose ? formatPose(pose.roll) : '—';
  els.infoPosePitch.title = poseText === '姿态估计未配置' ? poseText : '';
  els.infoPoseYaw.title = els.infoPosePitch.title;
  els.infoPoseRoll.title = els.infoPosePitch.title;

  els.infoLastDetect.textContent = timeOf(appState.lastDetectAt);
  els.infoSource.textContent = appState.recognitionSource
    ? `${SOURCE_TEXT[appState.recognitionSource] ?? appState.recognitionSource}`
    : (appState.inputSource === 'manual' ? '手动输入' : '—（等待识别或手动输入）');

  const snap = appState.currentSnapshot;
  els.snapshotInfo.textContent = snap ? `已截取 ${timeOf(snap.takenAt)}（来源：${snap.sourceLabel}）` : '未截取';
  els.btnClearSnapshot.hidden = !snap;
}

function refreshRegionSummary() {
  const detected = appState.detectedParameters;
  const hasDetected = detected.some((v) => v != null);
  const search = appState.searchParameters;
  const specByName = new Map(BLENDSHAPE_SPECS.map((s) => [s.name, s]));
  const parts = REGIONS.map((r) => {
    let topName = null, topVal = null;
    for (const dim of REGION_DIMS[r.key]) {
      const idx = specByName.get(dim).index;
      const v = hasDetected ? detected[idx] : search[idx];
      if (typeof v === 'number' && v > (topVal ?? 0)) { topVal = v; topName = dim; }
    }
    let value, cls;
    if (typeof topVal === 'number' && topVal > 0.01) {
      const cn = specByName.get(topName).cn;
      value = `${cn} ${formatValue(topVal)}${hasDetected ? '' : '（手动）'}`;
      cls = 'is-active';
    } else {
      value = hasDetected ? '平静 / 低激活' : '待识别';
      cls = 'is-idle';
    }
    return `<div class="region-chip">
      <span class="region-chip-label"><span>${r.label}</span><span>${REGION_DIMS[r.key].length} 项</span></span>
      <span class="region-chip-value ${cls}">${value}</span>
    </div>`;
  });
  els.regionSummary.innerHTML = parts.join('');
}

/* ---------------- 按钮可用性 ---------------- */

function refreshActions() {
  const cam = appState.camera;
  const imgMode = appState.inputSource === 'image';
  els.btnStart.disabled = cam.active;
  els.btnStop.disabled = !cam.active;
  els.btnPause.disabled = !(cam.active && !imgMode);
  els.btnPause.innerHTML = cam.paused ? `${icon('play', 14)} 继续检测` : `${icon('pause', 14)} 暂停检测`;
  els.btnCloseImage.hidden = !imgMode;
  els.btnLockCamera.classList.toggle('btn-accent2', appState.isLocked);
  els.btnLockCamera.innerHTML = appState.isLocked ? `${icon('unlock', 14)} 解锁` : `${icon('lock', 14)} 锁定`;
  els.cameraEmpty.hidden = cam.active || imgMode || imageIsShown();
  els.stage.classList.toggle('mirrored', !imgMode && cam.active);
  refreshStatusTag();
}

/* ---------------- 初始化 ---------------- */

export function initCameraPanel() {
  Object.assign(els, {
    stage: q('cameraStage'), video: q('cameraVideo'), image: q('imagePreview'),
    canvas: q('overlayCanvas'), statusTag: q('cameraStatusTag'), cameraEmpty: q('cameraEmpty'),
    errorBox: q('cameraErrorBox'), errorText: q('cameraErrorText'), dropHint: q('dropHint'),
    btnStart: q('btnStartCamera'), btnPause: q('btnPauseDetect'), btnCapture: q('btnCapture'),
    btnStop: q('btnStopCamera'), btnLockCamera: q('btnLockCamera'), btnResetZero: q('btnResetZeroCamera'),
    btnUpload: q('btnUploadImage'), fileInput: q('fileImage'), btnCloseImage: q('btnCloseImage'),
    infoFaceDetected: q('infoFaceDetected'), infoLandmarks: q('infoLandmarks'),
    infoPoseYaw: q('infoPoseYaw'), infoPosePitch: q('infoPosePitch'), infoPoseRoll: q('infoPoseRoll'),
    infoLastDetect: q('infoLastDetect'), infoSource: q('infoSource'), snapshotInfo: q('snapshotInfo'),
    btnClearSnapshot: q('btnClearSnapshot'), regionSummary: q('regionSummary'),
  });

  els.btnStart.addEventListener('click', startCamera);
  els.btnPause.addEventListener('click', togglePause);
  els.btnStop.addEventListener('click', () => stopCamera());
  els.btnCapture.addEventListener('click', captureSnapshot);
  els.btnClearSnapshot.addEventListener('click', clearSnapshot);
  els.btnLockCamera.addEventListener('click', () => {
    setState('isLocked', !appState.isLocked);
    showToast(appState.isLocked ? '已锁定：实时值仍显示，但不再同步进检索参数。' : '已解锁：实时值恢复同步。', 'info');
  });
  els.btnResetZero.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('afrs:reset-params'));
  });
  els.btnUpload.addEventListener('click', () => els.fileInput.click());
  els.fileInput.addEventListener('change', () => {
    if (els.fileInput.files?.[0]) useImageFile(els.fileInput.files[0]);
    els.fileInput.value = '';
  });
  els.btnCloseImage.addEventListener('click', closeImage);
  q('btnRetryCamera').addEventListener('click', () => { hideCameraError(); startCamera(); });

  // 拖拽上传
  els.stage.addEventListener('dragover', (e) => { e.preventDefault(); els.dropHint.hidden = false; });
  els.stage.addEventListener('dragleave', () => { els.dropHint.hidden = true; });
  els.stage.addEventListener('drop', (e) => {
    e.preventDefault();
    els.dropHint.hidden = true;
    const file = e.dataTransfer?.files?.[0];
    if (file) useImageFile(file);
  });

  // 画布尺寸同步（drawOverlay 内部会先 syncCanvasSize）
  new ResizeObserver(() => drawOverlay()).observe(els.stage);
  els.video.addEventListener('loadedmetadata', drawOverlay);

  // 订阅状态
  subscribe('camera', refreshActions);
  subscribe('camera', refreshCaptureInfo);
  subscribe('inputSource', refreshActions);
  subscribe('inputSource', refreshCaptureInfo);
  subscribe('faceDetected', refreshCaptureInfo);
  subscribe('detectedParameters', refreshRegionSummary);
  subscribe('searchParameters', refreshRegionSummary);
  subscribe('pose', refreshCaptureInfo);
  subscribe('lastDetectAt', refreshCaptureInfo);
  subscribe('recognitionSource', refreshCaptureInfo);
  subscribe('currentSnapshot', refreshCaptureInfo);
  subscribe('isLocked', refreshActions);
  subscribe('mediapipe', refreshActions);

  refreshActions();
  refreshCaptureInfo();
  refreshRegionSummary();
}

/** 页面卸载时清理摄像头流、动画帧与识别资源（需求 5.1.6） */
export function shutdownCameraPanel() {
  stopCamera({ silent: true });
  if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
  faceDetector.dispose();
}
