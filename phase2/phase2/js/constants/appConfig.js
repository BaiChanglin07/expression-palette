/**
 * appConfig —— 运行路径与全局参数集中配置（需求 5.2：模型/WASM 加载路径必须集中，不得散落在组件中）
 *
 * 隐私约束（需求十五）：运行时不请求任何外部网络。模型、WASM、素材全部从本目录加载；
 * 若接入本地 Python 后端，只允许访问 127.0.0.1。
 */

function readApiBase() {
  // 本地 Python 后端（FastAPI，B/D 组）地址；未配置时为空 → 浏览器原型模式。
  // 可通过 window.__AFRS_API_BASE__ 注入，或 localStorage['afrs.apiBase'] 配置，例如 http://127.0.0.1:8000
  try {
    const injected = typeof window !== 'undefined' ? window.__AFRS_API_BASE__ : '';
    if (injected) return String(injected).replace(/\/+$/, '');
    const saved = localStorage.getItem('afrs.apiBase');
    if (saved) return String(saved).replace(/\/+$/, '');
  } catch { /* localStorage 不可用时忽略 */ }
  return '';
}

/** 资源根目录（相对本模块解析，保证从任意页面路径/后端托管路径都能找到本地资源） */
const ASSET_ROOT = new URL('../../assets/', import.meta.url).href;

export const APP_CONFIG = {
  /** 本地后端地址；空 = 未接入，页面显示「浏览器原型模式」 */
  API_BASE: readApiBase(),

  /** MediaPipe 模型（B 组提供：face_landmarker.task float16 v1） */
  MODEL_URL: new URL('models/face_landmarker.task', ASSET_ROOT).href,
  MODEL_NAME: 'face_landmarker_float16_v1',
  MODEL_SHA256: '64184E229B263107BC2B804C6625DB1341FF2BB731874B0BCC2FE6544E0BC9FF',

  /** tasks-vision WASM 资源目录（本地 vendored，不使用 CDN） */
  WASM_DIR: new URL('wasm/', ASSET_ROOT).href,
  TASKS_VISION_VERSION: '1.4.0',

  /** @mediapipe/tasks-vision ESM 入口（本地 vendored，识别引擎接入时使用） */
  TASKS_VISION_MODULE: new URL('vendor/tasks-vision/vision_bundle.mjs', ASSET_ROOT).href,

  /** 实时检测节流：约 10 fps（每 100ms 一次），检测器只创建一次 */
  DETECT_INTERVAL_MS: 100,

  /** 图片输入限制（需求 5.6）：jpg / jpeg / png / webp，单文件 ≤ 10MB */
  IMAGE_MAX_BYTES: 10 * 1024 * 1024,
  IMAGE_ACCEPT: ['image/jpeg', 'image/png', 'image/webp'],
  IMAGE_EXT_HINT: 'jpg / jpeg / png / webp',

  /** 结果数量选项与默认最低相似度（需求 8.4） */
  PAGE_SIZE_OPTIONS: [20, 50, 100],
  DEFAULT_MIN_SIMILARITY: 0.7,

  /** 本地存储 key 前缀（只存数字参数 / 收藏 id / 偏好，不存任何画面） */
  STORAGE_PREFIX: 'afrs.',
};

/** 当前是否配置了本地后端 */
export function hasBackend() {
  return Boolean(APP_CONFIG.API_BASE);
}
