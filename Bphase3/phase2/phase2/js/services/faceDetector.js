/**
 * faceDetector —— 人脸识别统一适配层（浏览器 WASM 实现）
 *
 * 职责：把摄像头 VIDEO 模式 / 图片 IMAGE 模式的 MediaPipe 检测，输出统一成
 * 「52 维 blendshape + 478 关键点 + 姿态」结构，并携带数据来源标记
 * source: 'wasm' | 'backend' | 'demo' | 'manual'。
 *
 * 硬性约定（需求 5.2 / 5.6，README 同步说明）：
 *  - 模型固定为 B 组提供的 assets/models/face_landmarker.task（float16 v1，见 appConfig），
 *    不从网上另下模型；@mediapipe/tasks-vision 版本写死，WASM 从本地 assets/wasm/ 加载，不用 CDN；
 *  - MediaPipe 返回的 categories 必须按 categoryName 映射到 BLENDSHAPE_ORDER（见 mapCategoriesToVector），
 *    不按返回数组下标取值；缺失维度记 null，不补 0；
 *  - 原始输出 0~1，不做二次归一化；内部保留 float；
 *  - VIDEO 模式节流约 10fps（APP_CONFIG.DETECT_INTERVAL_MS），检测器只创建一次；
 *  - IMAGE 模式：0 张脸 → 返回 faceCount=0；>1 张脸 → 使用面积最大的一张并置 multipleFaces=true；
 *  - 姿态：facialTransformationMatrixes → matrixToPoseDeg()（集中一处，符号可调）；
 *  - 第三阶段起识别固定在浏览器内完成（本文件），D 组的 Python 后端只负责检索：
 *    网页只把 52 维参数 + 姿态发给本机检索接口，**不发送原始图片/视频帧**。
 *
 * 版本记录：
 *  - MediaPipe 模型：face_landmarker_float16_v1（SHA256 见 APP_CONFIG.MODEL_SHA256）
 *  - @mediapipe/tasks-vision：1.4.0（本地 assets/vendor/tasks-vision/，WASM 在 assets/wasm/）
 *
 * 注意：tasks-vision 的 Matrix.data 是列主序（与 MediaPipe MatrixData proto 的
 * COLUMN_MAJOR 默认一致），由 poseConfig.matrixToPoseDeg 按此约定读取。
 */

import { APP_CONFIG } from '../constants/appConfig.js';
import { BLENDSHAPE_ORDER } from '../constants/blendshapeSpec.js';
import { matrixToPoseDeg } from '../constants/poseConfig.js';

/**
 * 统一检测结果结构：
 * {
 *   source: 'wasm' | 'backend' | 'demo',
 *   faceCount: number,
 *   multipleFaces: boolean,        // 图片模式：是否检测到多张脸（已取面积最大）
 *   blendshapeVector: (number|null)[52],  // 按 BLENDSHAPE_ORDER；缺失记 null
 *   landmarkCount: number|null,           // 通常 478
 *   landmarks: [{x,y,z}]|null,            // 归一化坐标，供关键点叠加绘制
 *   pose: {yaw,pitch,roll}|null,          // 单位度，定义同 B 组 pose_deg
 *   faceRect: {x,y,w,h}|null,             // 归一化人脸框（多脸时为所选最大脸）
 * }
 */

/**
 * MediaPipe categories → 固定顺序 52 维向量（按 categoryName 映射，缺失记 null）。
 * 这是 B 组接口约定的核心映射，必须复用，禁止按返回数组下标取值。
 * @param {Array<{categoryName:string, score:number}>} categories
 */
export function mapCategoriesToVector(categories) {
  const byName = new Map();
  if (Array.isArray(categories)) {
    for (const c of categories) {
      if (c && typeof c.categoryName === 'string' && typeof c.score === 'number') {
        byName.set(c.categoryName, c.score);
      }
    }
  }
  return BLENDSHAPE_ORDER.map((name) => (byName.has(name) ? byName.get(name) : null));
}

/** 探测模型文件是否存在（本地 HTTP HEAD，不下载模型内容） */
async function checkModelFile() {
  try {
    const res = await fetch(APP_CONFIG.MODEL_URL, { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

/** 关键点 → 归一化外接框 */
function bboxOf(points) {
  if (!points?.length) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') continue;
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  if (!Number.isFinite(minX)) return null;
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

function normalizeLandmarks(rawLandmarks) {
  if (!Array.isArray(rawLandmarks)) return null;
  return rawLandmarks.map((p) => ({ x: p.x, y: p.y, z: p.z ?? 0 }));
}

/** file:// 直接打开的单文件版：模型/WASM 以 base64 嵌入，绕过浏览器禁止读取本地文件的限制 */
let standaloneModelBytes = null;
function standaloneAssets() {
  const s = globalThis.__AFRS_STANDALONE__;
  if (!s) return null;
  if (!standaloneModelBytes && s.modelBase64) {
    const bin = atob(s.modelBase64);
    standaloneModelBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) standaloneModelBytes[i] = bin.charCodeAt(i);
  }
  return {
    modelBytes: standaloneModelBytes,
    wasmLoaderDataUrl: s.wasmLoaderBase64 ? `data:text/javascript;base64,${s.wasmLoaderBase64}` : null,
    wasmBinaryDataUrl: s.wasmBinaryBase64 ? `data:application/wasm;base64,${s.wasmBinaryBase64}` : null,
  };
}

/** 构造 FaceLandmarker 选项（VIDEO / IMAGE 两个实例共用同一模型与输出开关） */
function optionsFor(runningMode, numFaces) {
  const standalone = standaloneAssets();
  const baseOptions = { delegate: 'CPU' };
  if (standalone?.modelBytes) baseOptions.modelAssetBuffer = standalone.modelBytes;
  else baseOptions.modelAssetPath = APP_CONFIG.MODEL_URL;
  return {
    baseOptions,
    runningMode,
    numFaces,
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: true,
    minFaceDetectionConfidence: 0.5,
    minFacePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  };
}

let initPromise = null;
let videoLM = null;
let imageLM = null;
let lastVideoTs = -1;
const IMAGE_MAX_FACES = 5; // 图片模式用于识别"多人图"；取面积最大的脸

export const faceDetector = {
  /** 'loading' | 'running' | 'error' | 'unavailable' */
  status: 'unavailable',
  lastError: null,
  modelFileReady: false,

  /**
   * 初始化识别引擎（幂等；检测器只创建一次）。
   * 成功：VIDEO 与 IMAGE 两个 FaceLandmarker 实例就绪，status='running'。
   * 缺模型 → status='unavailable'；加载失败 → status='error'，均带可读 message，不伪造数据。
   */
  async init() {
    if (this.status === 'running' && videoLM && imageLM) {
      return { status: 'running', modelFileReady: true, message: '' };
    }
    if (initPromise) return initPromise;

    initPromise = (async () => {
      this.status = 'loading';
      this.lastError = null;
      const standalone = standaloneAssets();
      this.modelFileReady = standalone?.modelBytes ? true : await checkModelFile();
      if (!this.modelFileReady) {
        this.status = 'unavailable';
        this.lastError = `模型未配置：请将 B 组提供的 face_landmarker.task 放到 ${APP_CONFIG.MODEL_URL}`;
        return { status: this.status, modelFileReady: false, message: this.lastError };
      }

      try {
        // file:// 单文件版用内嵌的 vision_bundle（全局 AFRSVision）；普通服务版动态 import 本地 ESM
        const vision = globalThis.AFRSVision || await import(APP_CONFIG.TASKS_VISION_MODULE);
        if (!vision?.FilesetResolver || !vision?.FaceLandmarker) {
          throw new Error('tasks-vision 模块缺少 FilesetResolver / FaceLandmarker');
        }
        let fileset;
        if (standalone?.wasmLoaderDataUrl && standalone?.wasmBinaryDataUrl) {
          fileset = {
            wasmLoaderPath: standalone.wasmLoaderDataUrl,
            wasmBinaryPath: standalone.wasmBinaryDataUrl,
          };
        } else {
          fileset = await vision.FilesetResolver.forVisionTasks(APP_CONFIG.WASM_DIR);
        }
        videoLM = await vision.FaceLandmarker.createFromOptions(
          fileset, optionsFor('VIDEO', 1),
        );
        imageLM = await vision.FaceLandmarker.createFromOptions(
          fileset, optionsFor('IMAGE', IMAGE_MAX_FACES),
        );
        this.status = 'running';
        this.lastError = null;
        return {
          status: 'running',
          modelFileReady: true,
          version: APP_CONFIG.TASKS_VISION_VERSION,
          message: '',
        };
      } catch (err) {
        faceDetector._closeEngines();
        this.status = 'error';
        this.lastError = `识别引擎加载失败：${err?.message ?? err}`;
        return { status: 'error', modelFileReady: this.modelFileReady, message: this.lastError };
      } finally {
        initPromise = null;
      }
    })();

    return initPromise;
  },

  _fromResult(result, isImage) {
    const landmarksList = result?.faceLandmarks ?? [];
    const blendshapesList = result?.faceBlendshapes ?? [];
    const matrices = result?.facialTransformationMatrixes ?? [];

    if (!landmarksList.length) {
      return {
        source: 'wasm',
        faceCount: 0,
        multipleFaces: false,
        blendshapeVector: null,
        landmarkCount: null,
        landmarks: null,
        pose: null,
        faceRect: null,
      };
    }

    let index = 0;
    let multipleFaces = false;
    if (isImage && landmarksList.length > 1) {
      // 多张脸：取面积最大的一张；只把被选中的脸向上层输出
      multipleFaces = true;
      let bestArea = -1;
      landmarksList.forEach((lms, i) => {
        const rect = bboxOf(lms);
        const area = rect ? rect.w * rect.h : 0;
        if (area > bestArea) { bestArea = area; index = i; }
      });
    }

    const landmarks = normalizeLandmarks(landmarksList[index]);
    return {
      source: 'wasm',
      faceCount: landmarksList.length,
      multipleFaces,
      blendshapeVector: mapCategoriesToVector(blendshapesList[index]?.categories),
      landmarkCount: landmarks ? landmarks.length : null,
      landmarks,
      pose: matrices[index] ? matrixToPoseDeg(matrices[index]) : null,
      faceRect: bboxOf(landmarks),
    };
  },

  /**
   * VIDEO 模式：对当前视频帧检测（调用方负责按 DETECT_INTERVAL_MS 节流）。
   * @returns {Promise<Object|null>} 统一检测结果；引擎不可用 / 出错返回 null
   */
  async detectVideoFrame(video, timestampMs) {
    if (this.status !== 'running' || !videoLM) return null;
    if (!video || video.readyState < 2 || !video.videoWidth) return null;
    try {
      let ts = Number.isFinite(timestampMs) ? Math.round(timestampMs) : Math.round(performance.now());
      if (ts <= lastVideoTs) ts = lastVideoTs + 1; // tasks-vision 要求时间戳递增
      const result = videoLM.detectForVideo(video, ts);
      lastVideoTs = ts;
      return this._fromResult(result, false);
    } catch (err) {
      this.lastError = `视频帧识别失败：${err?.message ?? err}`;
      return null;
    }
  },

  /**
   * IMAGE 模式：对上传图片检测（图片只在本机浏览器解析，不发起外部网络请求）。
   * 多于一张脸时取面积最大的一张并置 multipleFaces=true。
   * @returns {Promise<Object|null>} 统一检测结果；引擎不可用 / 出错返回 null
   */
  async detectImage(imageOrBitmap) {
    if (this.status !== 'running' || !imageLM) {
      await this.init();
      if (this.status !== 'running' || !imageLM) return null;
    }
    try {
      const result = imageLM.detect(imageOrBitmap);
      return this._fromResult(result, true);
    } catch (err) {
      this.lastError = `图片识别失败：${err?.message ?? err}`;
      return null;
    }
  },

  _closeEngines() {
    try { videoLM?.close?.(); } catch { /* 忽略释放异常 */ }
    try { imageLM?.close?.(); } catch { /* 忽略释放异常 */ }
    videoLM = null;
    imageLM = null;
  },

  /** 释放资源（页面关闭/组件卸载时调用，需求 5.1.6） */
  dispose() {
    this._closeEngines();
    this.status = 'unavailable';
    this.lastError = null;
    lastVideoTs = -1;
    initPromise = null;
  },
};
