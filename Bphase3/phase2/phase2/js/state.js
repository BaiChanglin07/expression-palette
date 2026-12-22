/**
 * state —— 集中式状态管理（需求十一：所有依赖状态的界面必须动态更新，禁止写死）
 *
 * 用法：
 *   subscribe('camera', (val) => {...})     订阅某个状态键
 *   setState('camera', { ...appState.camera, active: true })  更新并广播
 * 不可变更新：嵌套对象/数组请整体替换，避免界面与数据脱节。
 */

import { APP_CONFIG } from './constants/appConfig.js';
import { DEFAULT_ANGLE_FILTER } from './constants/poseConfig.js';
import { makeVector, SPEC_VERSION } from './constants/blendshapeSpec.js';

const PREFIX = APP_CONFIG.STORAGE_PREFIX;
const listeners = new Map();

/** 筛选条件的默认结构（草稿与已生效各一份；应用筛选 = 草稿 → 已生效） */
export function defaultFilters() {
  return {
    mode: 'overall',                                    // 整体 / 局部
    regions: ['brow', 'eye', 'nose', 'mouth', 'cheek'],  // 局部检索选中的区域
    regionWeights: { brow: 1, eye: 1, nose: 1, mouth: 1, cheek: 1 }, // 0~2，步长 0.1
    angle: {
      yaw: [...DEFAULT_ANGLE_FILTER.yaw],
      pitch: [...DEFAULT_ANGLE_FILTER.pitch],
      roll: [...DEFAULT_ANGLE_FILTER.roll],
      tolerance: DEFAULT_ANGLE_FILTER.tolerance,
      unknownPolicy: DEFAULT_ANGLE_FILTER.unknownPolicy,
    },
    minSimilarity: APP_CONFIG.DEFAULT_MIN_SIMILARITY,    // 最低相似度（0~1）
    limit: 50,                                           // 20 / 50 / 100
    sort: 'similarity-desc',                             // similarity-desc | pose-diff-first
  };
}

export const appState = {
  /* 摄像头与输入 */
  camera: { active: false, paused: false, error: null },
  inputSource: 'manual',            // camera | image | manual
  queryImageId: null,                // 上传文件名若为素材库编号（IMG000001.jpg）则记录，检索时排除查询图自身
  recognitionSource: null,          // 'wasm' | 'backend' | 'demo' | 'manual' | null

  /* MediaPipe 识别引擎：idle 未加载 | loading 加载中 | running 运行中 | error 出错 | unavailable 未配置 */
  mediapipe: 'idle',
  mediapipeMessage: '',

  /* 检测结果 */
  faceDetected: false,
  landmarkCount: null,
  pose: null,                        // {yaw,pitch,roll} | null
  detectedParameters: makeVector(null), // MediaPipe 当前识别的 52 维（null = 未检测）
  lastDetectAt: null,

  /* 检索参数（与 detected 分离的两套状态，需求 6.3） */
  searchParameters: makeVector(0),   // 真正参与检索的完整 52 维（手动模式默认全 0）
  overrideMask: makeVector(false),  // 单项手动覆盖标记
  isLocked: false,                   // 锁定后实时值仍显示，但不同步进检索参数
  currentSnapshot: null,             // 截取时刻的不可变快照（52 维 + 姿态 + 缩略图，仅内存）

  /* 检索条件与结果 */
  filtersDraft: defaultFilters(),
  filtersActive: defaultFilters(),
  results: { status: 'idle', items: [], message: '', meta: null },
  // results.status: idle | loading | ok | empty | unimplemented | error

  /* 素材库 */
  assets: { list: [], source: 'demo', loaded: false },

  /* 本地数据（隐私约束：只有用户显式保存时才写 localStorage，只存数字与 id） */
  favorites: [],                     // 素材 id 列表
  presets: [],                       // 保存的参数组合（52 个数字 + 名称版本）
  privacyAllowLocal: true,           // 可关闭的持久化开关（设置里可改）
};

export function subscribe(key, fn) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(fn);
  return () => listeners.get(key)?.delete(fn);
}

export function setState(key, value) {
  appState[key] = value;
  listeners.get(key)?.forEach((fn) => {
    try { fn(value); } catch (e) { console.error(`[state] 订阅处理器异常（${key}）`, e); }
  });
}

/* ---------------- localStorage（严格受隐私开关约束） ---------------- */

function storageGet(key) {
  try { return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null'); } catch { return null; }
}
function storageSet(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* 忽略 */ }
}
function storageRemove(key) {
  try { localStorage.removeItem(PREFIX + key); } catch { /* 忽略 */ }
}

/** 启动时载入本地偏好（偏好开关本身始终持久化；收藏/参数组合只在开关开启时持久化） */
export function loadPersistedPrefs() {
  const allow = storageGet('privacyAllowLocal');
  if (typeof allow === 'boolean') appState.privacyAllowLocal = allow;
  if (appState.privacyAllowLocal) {
    const favs = storageGet('favorites');
    if (Array.isArray(favs)) appState.favorites = favs.filter((x) => typeof x === 'string');
    const presets = storageGet('presets');
    if (Array.isArray(presets)) appState.presets = presets.filter(isValidPreset);
  }
}

function isValidPreset(p) {
  return p && typeof p.name === 'string' && Array.isArray(p.values) && p.values.length === 52
    && p.values.every((v) => v === null || typeof v === 'number');
}

/** 收藏变化时按隐私开关持久化（只存素材 id） */
export function persistFavorites() {
  if (appState.privacyAllowLocal) storageSet('favorites', appState.favorites);
}

/** 参数组合变化时按隐私开关持久化（只存 52 个数字与名称版本，不存任何画面） */
export function persistPresets() {
  if (appState.privacyAllowLocal) {
    storageSet('presets', appState.presets.map((p) => ({
      id: p.id, name: p.name, createdAt: p.createdAt, version: p.version, values: p.values,
    })));
  }
}

export function persistPrivacyFlag() {
  storageSet('privacyAllowLocal', appState.privacyAllowLocal);
}

/** 一键清除本地数据：收藏、参数组合、检索相关存储一起清（需求 15.3） */
export function clearAllLocalData() {
  appState.favorites = [];
  appState.presets = [];
  ['favorites', 'presets', 'history'].forEach(storageRemove);
  setState('favorites', []);
  setState('presets', []);
}

/** 新建参数组合对象 */
export function makePreset(name, values) {
  return {
    id: `preset-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    createdAt: new Date().toISOString(),
    version: SPEC_VERSION,
    values: [...values],
  };
}
