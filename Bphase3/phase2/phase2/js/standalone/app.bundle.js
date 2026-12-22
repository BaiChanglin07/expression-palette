(() => {
  // expression-palette-main/phase2/phase2/js/constants/appConfig.js
  function readApiBase() {
    try {
      const injected = typeof window !== "undefined" ? window.__AFRS_API_BASE__ : "";
      if (injected) return String(injected).replace(/\/+$/, "");
      const saved = localStorage.getItem("afrs.apiBase");
      if (saved) return String(saved).replace(/\/+$/, "");
    } catch {
    }
    return "http://localhost:5000";
  }
  var ASSET_ROOT = typeof document !== "undefined" ? new URL("assets/", document.baseURI).href : new URL("../../assets/", "http://localhost/").href;
  var APP_CONFIG = {
    /** 本地检索后端地址（可用 window/localStorage 覆盖） */
    API_BASE: readApiBase(),
    /** MediaPipe 模型（B 组提供：face_landmarker.task float16 v1） */
    MODEL_URL: new URL("models/face_landmarker.task", ASSET_ROOT).href,
    MODEL_NAME: "face_landmarker_float16_v1",
    MODEL_SHA256: "64184E229B263107BC2B804C6625DB1341FF2BB731874B0BCC2FE6544E0BC9FF",
    /** tasks-vision WASM 资源目录（本地 vendored，不使用 CDN） */
    WASM_DIR: new URL("wasm/", ASSET_ROOT).href,
    TASKS_VISION_VERSION: "1.4.0",
    /** @mediapipe/tasks-vision ESM 入口（本地 vendored，识别引擎接入时使用） */
    TASKS_VISION_MODULE: new URL("vendor/tasks-vision/vision_bundle.mjs", ASSET_ROOT).href,
    /** 实时检测节流：约 10 fps（每 100ms 一次），检测器只创建一次 */
    DETECT_INTERVAL_MS: 100,
    /** 图片输入限制（需求 5.6）：jpg / jpeg / png / webp，单文件 ≤ 10MB */
    IMAGE_MAX_BYTES: 10 * 1024 * 1024,
    IMAGE_ACCEPT: ["image/jpeg", "image/png", "image/webp"],
    IMAGE_EXT_HINT: "jpg / jpeg / png / webp",
    /** 结果数量选项与默认最低相似度（第三阶段联调先用 0，保证有真实参考图可出；可在筛选面板调高） */
    PAGE_SIZE_OPTIONS: [20, 50, 100],
    DEFAULT_MIN_SIMILARITY: 0,
    /** 本地存储 key 前缀（只存数字参数 / 收藏 id / 偏好，不存任何画面） */
    STORAGE_PREFIX: "afrs."
  };
  function hasBackend() {
    return Boolean(APP_CONFIG.API_BASE);
  }

  // expression-palette-main/phase2/phase2/js/constants/poseConfig.js
  var POSE_CONFIG = {
    unit: "\u5EA6",
    sign: { yaw: 1, pitch: 1, roll: 1 }
    // B 组角度验证后如需翻转，只改这里
  };
  var DEG = 180 / Math.PI;
  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }
  function matrixToPoseDeg(matrix) {
    const d = matrix?.data;
    if (!Array.isArray(d) || d.length < 16) return null;
    try {
      const r20 = d[0 * 4 + 2];
      const r21 = d[1 * 4 + 2];
      const r22 = d[2 * 4 + 2];
      const r10 = d[0 * 4 + 1];
      const r00 = d[0 * 4 + 0];
      const yaw = Math.asin(clamp(-r20, -1, 1)) * DEG * POSE_CONFIG.sign.yaw;
      const pitch = Math.atan2(r21, r22) * DEG * POSE_CONFIG.sign.pitch;
      const roll = Math.atan2(r10, r00) * DEG * POSE_CONFIG.sign.roll;
      return { yaw, pitch, roll };
    } catch {
      return null;
    }
  }
  var QUICK_POSE_PRESETS = {
    front: { key: "front", label: "\u6B63\u9762", yaw: [-15, 15], pitch: [-15, 15], roll: [-15, 15] },
    left: { key: "left", label: "\u504F\u5DE6", yaw: [-45, -15], pitch: [-15, 15], roll: [-15, 15] },
    right: { key: "right", label: "\u504F\u53F3", yaw: [15, 45], pitch: [-15, 15], roll: [-15, 15] },
    up: { key: "up", label: "\u4EF0\u89C6", yaw: [-15, 15], pitch: [-45, -15], roll: [-180, 180] },
    down: { key: "down", label: "\u4FEF\u89C6", yaw: [-15, 15], pitch: [15, 45], roll: [-180, 180] }
  };
  var DEFAULT_ANGLE_FILTER = {
    yaw: [-90, 90],
    pitch: [-90, 90],
    roll: [-180, 180],
    tolerance: 10,
    unknownPolicy: "exclude"
    // 姿态未知素材：exclude=排除 | include=保留
  };
  function formatPose(v) {
    return v == null ? "\u2014" : `${v.toFixed(1)}\xB0`;
  }

  // expression-palette-main/phase2/phase2/js/constants/blendshapeSpec.js
  var SPEC_VERSION = "blendshape-order-v1";
  var BLENDSHAPE_ORDER = [
    "_neutral",
    "browDownLeft",
    "browDownRight",
    "browInnerUp",
    "browOuterUpLeft",
    "browOuterUpRight",
    "cheekPuff",
    "cheekSquintLeft",
    "cheekSquintRight",
    "eyeBlinkLeft",
    "eyeBlinkRight",
    "eyeLookDownLeft",
    "eyeLookDownRight",
    "eyeLookInLeft",
    "eyeLookInRight",
    "eyeLookOutLeft",
    "eyeLookOutRight",
    "eyeLookUpLeft",
    "eyeLookUpRight",
    "eyeSquintLeft",
    "eyeSquintRight",
    "eyeWideLeft",
    "eyeWideRight",
    "jawForward",
    "jawLeft",
    "jawOpen",
    "jawRight",
    "mouthClose",
    "mouthDimpleLeft",
    "mouthDimpleRight",
    "mouthFrownLeft",
    "mouthFrownRight",
    "mouthFunnel",
    "mouthLeft",
    "mouthLowerDownLeft",
    "mouthLowerDownRight",
    "mouthPressLeft",
    "mouthPressRight",
    "mouthPucker",
    "mouthRight",
    "mouthRollLower",
    "mouthRollUpper",
    "mouthShrugLower",
    "mouthShrugUpper",
    "mouthSmileLeft",
    "mouthSmileRight",
    "mouthStretchLeft",
    "mouthStretchRight",
    "mouthUpperUpLeft",
    "mouthUpperUpRight",
    "noseSneerLeft",
    "noseSneerRight"
  ];
  var CN_LABELS = {
    _neutral: "\u4E2D\u6027\u57FA\u51C6",
    browDownLeft: "\u5DE6\u7709\u4E0B\u538B",
    browDownRight: "\u53F3\u7709\u4E0B\u538B",
    browInnerUp: "\u7709\u95F4\u4E0A\u62AC",
    browOuterUpLeft: "\u5DE6\u7709\u4E0A\u62AC",
    browOuterUpRight: "\u53F3\u7709\u4E0A\u62AC",
    cheekPuff: "\u9F13\u816E",
    cheekSquintLeft: "\u5DE6\u9762\u988A\u6536\u7D27",
    cheekSquintRight: "\u53F3\u9762\u988A\u6536\u7D27",
    eyeBlinkLeft: "\u5DE6\u773C\u95ED\u5408",
    eyeBlinkRight: "\u53F3\u773C\u95ED\u5408",
    eyeLookDownLeft: "\u5DE6\u773C\u5411\u4E0B\u770B",
    eyeLookDownRight: "\u53F3\u773C\u5411\u4E0B\u770B",
    eyeLookInLeft: "\u5DE6\u773C\u5411\u5185\u770B",
    eyeLookInRight: "\u53F3\u773C\u5411\u5185\u770B",
    eyeLookOutLeft: "\u5DE6\u773C\u5411\u5916\u770B",
    eyeLookOutRight: "\u53F3\u773C\u5411\u5916\u770B",
    eyeLookUpLeft: "\u5DE6\u773C\u5411\u4E0A\u770B",
    eyeLookUpRight: "\u53F3\u773C\u5411\u4E0A\u770B",
    eyeSquintLeft: "\u5DE6\u773C\u772F\u8D77",
    eyeSquintRight: "\u53F3\u773C\u772F\u8D77",
    eyeWideLeft: "\u5DE6\u773C\u7741\u5927",
    eyeWideRight: "\u53F3\u773C\u7741\u5927",
    jawForward: "\u4E0B\u988C\u524D\u4F38",
    jawLeft: "\u4E0B\u988C\u5DE6\u79FB",
    jawOpen: "\u5F20\u53E3",
    jawRight: "\u4E0B\u988C\u53F3\u79FB",
    mouthClose: "\u95ED\u5507",
    mouthDimpleLeft: "\u5DE6\u5634\u89D2\u5185\u6536",
    mouthDimpleRight: "\u53F3\u5634\u89D2\u5185\u6536",
    mouthFrownLeft: "\u5DE6\u5634\u89D2\u4E0B\u538B",
    mouthFrownRight: "\u53F3\u5634\u89D2\u4E0B\u538B",
    mouthFunnel: "\u64AE\u5507",
    mouthLeft: "\u5634\u89D2\u5DE6\u79FB",
    mouthLowerDownLeft: "\u5DE6\u4E0B\u5507\u4E0B\u6C89",
    mouthLowerDownRight: "\u53F3\u4E0B\u5507\u4E0B\u6C89",
    mouthPressLeft: "\u5DE6\u5507\u6536\u7D27",
    mouthPressRight: "\u53F3\u5507\u6536\u7D27",
    mouthPucker: "\u561F\u5634",
    mouthRight: "\u5634\u89D2\u53F3\u79FB",
    mouthRollLower: "\u4E0B\u5507\u5185\u5377",
    mouthRollUpper: "\u4E0A\u5507\u5185\u5377",
    mouthShrugLower: "\u4E0B\u5507\u4E0A\u8038",
    mouthShrugUpper: "\u4E0A\u5507\u4E0A\u8038",
    mouthSmileLeft: "\u5DE6\u5634\u89D2\u4E0A\u626C",
    mouthSmileRight: "\u53F3\u5634\u89D2\u4E0A\u626C",
    mouthStretchLeft: "\u5DE6\u5634\u89D2\u62C9\u4F38",
    mouthStretchRight: "\u53F3\u5634\u89D2\u62C9\u4F38",
    mouthUpperUpLeft: "\u5DE6\u4E0A\u5507\u4E0A\u62AC",
    mouthUpperUpRight: "\u53F3\u4E0A\u5507\u4E0A\u62AC",
    noseSneerLeft: "\u5DE6\u76B1\u9F3B",
    noseSneerRight: "\u53F3\u76B1\u9F3B"
  };
  var REGION_PREFIX_TABLE = [
    { region: "brow", prefixes: ["brow"] },
    // 5 项
    { region: "eye", prefixes: ["eye"] },
    // 14 项（含 eyeLook* 8 项）
    { region: "nose", prefixes: ["nose"] },
    // 2 项
    { region: "mouth", prefixes: ["mouth", "jaw"] },
    // mouth* 23 项 + jaw* 4 项
    { region: "cheek", prefixes: ["cheek"] }
    // 3 项
  ];
  var REGIONS = [
    { key: "brow", label: "\u7709\u90E8" },
    { key: "eye", label: "\u773C\u90E8" },
    { key: "nose", label: "\u9F3B\u90E8" },
    { key: "mouth", label: "\u5634\u90E8" },
    { key: "cheek", label: "\u9762\u988A" }
  ];
  function regionOf(name) {
    if (name === "_neutral") return null;
    for (const rule of REGION_PREFIX_TABLE) {
      if (rule.prefixes.some((p) => name.startsWith(p))) return rule.region;
    }
    return null;
  }
  var REGION_DIMS = {};
  for (const r of REGIONS) {
    REGION_DIMS[r.key] = BLENDSHAPE_ORDER.filter((n) => regionOf(n) === r.key);
  }
  function baseWeightOf(name) {
    if (name === "_neutral") return 0;
    if (name.startsWith("eyeLook")) return 0;
    return 1;
  }
  var BLENDSHAPE_SPECS = BLENDSHAPE_ORDER.map((name, index) => ({
    index,
    name,
    cn: CN_LABELS[name] ?? name,
    region: regionOf(name),
    baseWeight: baseWeightOf(name)
  }));
  var UI_GROUPS = [
    { key: "A", label: "\u7709\u90E8\u52A8\u4F5C", dims: ["browOuterUpLeft", "browOuterUpRight", "browInnerUp", "browDownLeft", "browDownRight"] },
    { key: "B", label: "\u773C\u90E8\u52A8\u4F5C", dims: ["eyeWideLeft", "eyeWideRight", "eyeBlinkLeft", "eyeBlinkRight", "eyeSquintLeft", "eyeSquintRight"] },
    { key: "C", label: "\u9F3B\u90E8\u52A8\u4F5C", dims: ["noseSneerLeft", "noseSneerRight"] },
    { key: "D", label: "\u5634\u90E8\u52A8\u4F5C", dims: ["jawOpen", "mouthSmileLeft", "mouthSmileRight", "mouthFrownLeft", "mouthFrownRight", "mouthPressLeft", "mouthPressRight", "mouthPucker"] },
    { key: "E", label: "\u9762\u988A\u52A8\u4F5C", dims: ["cheekPuff", "cheekSquintLeft", "cheekSquintRight"] }
  ];
  var COMMON_DIMS = UI_GROUPS.flatMap((g) => g.dims);
  var NEUTRAL_DIM_NOTE = "\u6A21\u578B\u57FA\u51C6\u5206\u91CF\uFF0C\u4E0D\u662F\u60C5\u7EEA\u6216\u6982\u7387";
  function makeVector(fill = 0) {
    return BLENDSHAPE_ORDER.map(() => fill);
  }
  function formatValue(v) {
    return v == null ? "\u2014" : v.toFixed(2);
  }

  // expression-palette-main/phase2/phase2/js/state.js
  var PREFIX = APP_CONFIG.STORAGE_PREFIX;
  var listeners = /* @__PURE__ */ new Map();
  function defaultFilters() {
    return {
      mode: "overall",
      // 整体 / 局部
      regions: ["brow", "eye", "nose", "mouth", "cheek"],
      // 局部检索选中的区域
      regionWeights: { brow: 1, eye: 1, nose: 1, mouth: 1, cheek: 1 },
      // 0~2，步长 0.1
      angle: {
        yaw: [...DEFAULT_ANGLE_FILTER.yaw],
        pitch: [...DEFAULT_ANGLE_FILTER.pitch],
        roll: [...DEFAULT_ANGLE_FILTER.roll],
        tolerance: DEFAULT_ANGLE_FILTER.tolerance,
        unknownPolicy: DEFAULT_ANGLE_FILTER.unknownPolicy
      },
      minSimilarity: APP_CONFIG.DEFAULT_MIN_SIMILARITY,
      // 最低相似度（0~1）
      limit: 50,
      // 20 / 50 / 100
      sort: "similarity-desc"
      // similarity-desc | pose-diff-first
    };
  }
  var appState = {
    /* 摄像头与输入 */
    camera: { active: false, paused: false, error: null },
    inputSource: "manual",
    // camera | image | manual
    queryImageId: null,
    // 上传文件名若为素材库编号（IMG000001.jpg）则记录，检索时排除查询图自身
    recognitionSource: null,
    // 'wasm' | 'backend' | 'demo' | 'manual' | null
    /* MediaPipe 识别引擎：idle 未加载 | loading 加载中 | running 运行中 | error 出错 | unavailable 未配置 */
    mediapipe: "idle",
    mediapipeMessage: "",
    /* 检测结果 */
    faceDetected: false,
    landmarkCount: null,
    pose: null,
    // {yaw,pitch,roll} | null
    detectedParameters: makeVector(null),
    // MediaPipe 当前识别的 52 维（null = 未检测）
    lastDetectAt: null,
    /* 检索参数（与 detected 分离的两套状态，需求 6.3） */
    searchParameters: makeVector(0),
    // 真正参与检索的完整 52 维（手动模式默认全 0）
    overrideMask: makeVector(false),
    // 单项手动覆盖标记
    isLocked: false,
    // 锁定后实时值仍显示，但不同步进检索参数
    currentSnapshot: null,
    // 截取时刻的不可变快照（52 维 + 姿态 + 缩略图，仅内存）
    /* 检索条件与结果 */
    filtersDraft: defaultFilters(),
    filtersActive: defaultFilters(),
    results: { status: "idle", items: [], message: "", meta: null },
    // results.status: idle | loading | ok | empty | unimplemented | error
    /* 素材库 */
    assets: { list: [], source: "demo", loaded: false },
    /* 本地数据（隐私约束：只有用户显式保存时才写 localStorage，只存数字与 id） */
    favorites: [],
    // 素材 id 列表
    presets: [],
    // 保存的参数组合（52 个数字 + 名称版本）
    privacyAllowLocal: true
    // 可关闭的持久化开关（设置里可改）
  };
  function subscribe(key, fn) {
    if (!listeners.has(key)) listeners.set(key, /* @__PURE__ */ new Set());
    listeners.get(key).add(fn);
    return () => listeners.get(key)?.delete(fn);
  }
  function setState(key, value) {
    appState[key] = value;
    listeners.get(key)?.forEach((fn) => {
      try {
        fn(value);
      } catch (e) {
        console.error(`[state] \u8BA2\u9605\u5904\u7406\u5668\u5F02\u5E38\uFF08${key}\uFF09`, e);
      }
    });
  }
  function storageGet(key) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + key) ?? "null");
    } catch {
      return null;
    }
  }
  function storageSet(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
    }
  }
  function storageRemove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
    }
  }
  function loadPersistedPrefs() {
    const allow = storageGet("privacyAllowLocal");
    if (typeof allow === "boolean") appState.privacyAllowLocal = allow;
    if (appState.privacyAllowLocal) {
      const favs = storageGet("favorites");
      if (Array.isArray(favs)) appState.favorites = favs.filter((x) => typeof x === "string");
      const presets = storageGet("presets");
      if (Array.isArray(presets)) appState.presets = presets.filter(isValidPreset);
    }
  }
  function isValidPreset(p) {
    return p && typeof p.name === "string" && Array.isArray(p.values) && p.values.length === 52 && p.values.every((v) => v === null || typeof v === "number");
  }
  function persistFavorites() {
    if (appState.privacyAllowLocal) storageSet("favorites", appState.favorites);
  }
  function persistPresets() {
    if (appState.privacyAllowLocal) {
      storageSet("presets", appState.presets.map((p) => ({
        id: p.id,
        name: p.name,
        createdAt: p.createdAt,
        version: p.version,
        values: p.values
      })));
    }
  }
  function persistPrivacyFlag() {
    storageSet("privacyAllowLocal", appState.privacyAllowLocal);
  }
  function clearAllLocalData() {
    appState.favorites = [];
    appState.presets = [];
    ["favorites", "presets", "history"].forEach(storageRemove);
    setState("favorites", []);
    setState("presets", []);
  }
  function makePreset(name, values) {
    return {
      id: `preset-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      version: SPEC_VERSION,
      values: [...values]
    };
  }

  // expression-palette-main/phase2/phase2/js/data/demoFaceAssets.js
  function V(overrides = {}) {
    const p = {};
    for (const n of BLENDSHAPE_ORDER) p[n] = 0;
    return Object.assign(p, overrides);
  }
  var DEMO_SOURCE = "\u6F14\u793A\u7D20\u6750\uFF08\u672C\u5730\u5360\u4F4D\u56FE\uFF0C\u53C2\u6570\u91CF\u7EA7\u53C2\u8003 B \u7EC4\u6837\u4F8B JSON\uFF09";
  var DEMO_FACE_ASSETS = [
    {
      id: "demo-01",
      imageUrl: "assets/faces/demo-01.svg",
      source: DEMO_SOURCE,
      license: "\u6F14\u793A",
      parameters: V({ _neutral: 0.02, jawOpen: 0.04, mouthClose: 0.06, eyeBlinkLeft: 0.1, eyeBlinkRight: 0.12 }),
      pose: { yaw: 0, pitch: 0, roll: 0 },
      tags: ["\u4E2D\u6027", "\u6B63\u89C6"],
      isDemo: true
    },
    {
      id: "demo-02",
      imageUrl: "assets/faces/demo-02.svg",
      source: DEMO_SOURCE,
      license: "\u6F14\u793A",
      parameters: V({
        mouthSmileLeft: 0.55,
        mouthSmileRight: 0.52,
        cheekSquintLeft: 0.24,
        cheekSquintRight: 0.21,
        eyeSquintLeft: 0.18,
        eyeSquintRight: 0.16,
        browOuterUpLeft: 0.08,
        browOuterUpRight: 0.07,
        jawOpen: 0.06,
        mouthDimpleLeft: 0.15,
        mouthDimpleRight: 0.13
      }),
      pose: { yaw: 2, pitch: -3, roll: 0 },
      tags: ["\u5FAE\u7B11"],
      isDemo: true
    },
    {
      id: "demo-03",
      imageUrl: "assets/faces/demo-03.svg",
      source: DEMO_SOURCE,
      license: "\u6F14\u793A",
      parameters: V({
        jawOpen: 0.52,
        mouthSmileLeft: 0.86,
        mouthSmileRight: 0.9,
        cheekSquintLeft: 0.5,
        cheekSquintRight: 0.52,
        eyeSquintLeft: 0.55,
        eyeSquintRight: 0.5,
        browOuterUpLeft: 0.24,
        browOuterUpRight: 0.26,
        mouthStretchLeft: 0.38,
        mouthStretchRight: 0.4,
        mouthLowerDownLeft: 0.34,
        mouthLowerDownRight: 0.36,
        jawForward: 0.1,
        mouthFunnel: 0.08
      }),
      pose: { yaw: 0, pitch: -6, roll: 2 },
      tags: ["\u5927\u7B11"],
      isDemo: true
    },
    {
      id: "demo-04",
      imageUrl: "assets/faces/demo-04.svg",
      source: DEMO_SOURCE,
      license: "\u6F14\u793A",
      parameters: V({
        browOuterUpLeft: 0.72,
        browOuterUpRight: 0.75,
        browInnerUp: 0.35,
        eyeWideLeft: 0.8,
        eyeWideRight: 0.82,
        jawOpen: 0.58,
        mouthLowerDownLeft: 0.5,
        mouthLowerDownRight: 0.52,
        eyeLookDownLeft: 0.2,
        eyeLookDownRight: 0.22
      }),
      pose: { yaw: 0, pitch: -4, roll: 0 },
      tags: ["\u60CA\u8BB6"],
      isDemo: true
    },
    {
      id: "demo-05",
      imageUrl: "assets/faces/demo-05.svg",
      source: DEMO_SOURCE,
      license: "\u6F14\u793A",
      parameters: V({
        browDownLeft: 0.68,
        browDownRight: 0.72,
        eyeSquintLeft: 0.4,
        eyeSquintRight: 0.38,
        mouthPressLeft: 0.42,
        mouthPressRight: 0.4,
        noseSneerLeft: 0.2,
        noseSneerRight: 0.18,
        jawForward: 0.12,
        mouthFrownLeft: 0.12,
        mouthFrownRight: 0.14
      }),
      pose: { yaw: -5, pitch: 4, roll: 0 },
      tags: ["\u76B1\u7709"],
      isDemo: true
    },
    {
      id: "demo-06",
      imageUrl: "assets/faces/demo-06.svg",
      source: DEMO_SOURCE,
      license: "\u6F14\u793A",
      parameters: V({
        browInnerUp: 0.48,
        browOuterUpLeft: 0.14,
        browOuterUpRight: 0.12,
        mouthFrownLeft: 0.45,
        mouthFrownRight: 0.42,
        mouthShrugUpper: 0.2,
        eyeSquintLeft: 0.12,
        eyeSquintRight: 0.1,
        jawOpen: 0.04
      }),
      pose: { yaw: 6, pitch: 5, roll: -4 },
      tags: ["\u5FE7\u4F24"],
      isDemo: true
    },
    {
      id: "demo-07",
      imageUrl: "assets/faces/demo-07.svg",
      source: DEMO_SOURCE,
      license: "\u6F14\u793A",
      parameters: V({
        noseSneerLeft: 0.62,
        noseSneerRight: 0.58,
        mouthFrownLeft: 0.35,
        mouthPressRight: 0.2,
        eyeSquintLeft: 0.3,
        eyeSquintRight: 0.25,
        browDownLeft: 0.26,
        browDownRight: 0.22,
        mouthUpperUpLeft: 0.3,
        mouthUpperUpRight: 0.28
      }),
      pose: null,
      // 姿态未知素材：角度筛选默认排除（可在筛选面板改为保留）
      tags: ["\u76B1\u9F3B", "\u6487\u5634"],
      isDemo: true
    },
    {
      id: "demo-08",
      imageUrl: "assets/faces/demo-08.svg",
      source: DEMO_SOURCE,
      license: "\u6F14\u793A",
      parameters: V({
        eyeBlinkLeft: 0.92,
        eyeBlinkRight: 0.94,
        mouthSmileLeft: 0.7,
        mouthSmileRight: 0.72,
        cheekSquintLeft: 0.42,
        cheekSquintRight: 0.4,
        mouthDimpleLeft: 0.2,
        mouthDimpleRight: 0.18,
        // 数据缺失演示：以下维度记 null，检索/对比时不得当作 0（需求 8.1）
        noseSneerLeft: null,
        noseSneerRight: null,
        browOuterUpLeft: null,
        browOuterUpRight: null
      }),
      pose: { yaw: 0, pitch: 0, roll: 0 },
      tags: ["\u95ED\u773C", "\u5FAE\u7B11"],
      isDemo: true
    }
  ];

  // expression-palette-main/phase2/phase2/js/services/faceAssetRepository.js
  function normalizeAsset(raw, index) {
    return {
      id: raw.id ?? `asset-${index}`,
      imageUrl: raw.imageUrl ?? "",
      source: raw.source ?? "\u672A\u77E5\u6765\u6E90",
      license: raw.license ?? "\u672A\u77E5\u6388\u6743",
      parameters: raw.parameters ?? {},
      pose: raw.pose ?? null,
      tags: Array.isArray(raw.tags) ? raw.tags : [],
      isDemo: raw.isDemo !== false
    };
  }
  var faceAssetRepository = {
    /** 'demo'（本地演示）| 'backend'（D 组检索后端可用，素材库以检索结果为准） */
    source: "demo",
    assets: [],
    librarySize: null,
    /**
     * 启动时加载素材元数据。
     * 第三阶段：先探测 D 组检索后端 /api/health；可用则标记 source='backend' 并记录素材库条数
     * （素材列表/详情由检索结果提供，演示素材仅作为后端不可用时的界面占位）。
     */
    async init() {
      this.source = "demo";
      this.librarySize = null;
      if (APP_CONFIG.API_BASE) {
        try {
          const res = await fetch(`${String(APP_CONFIG.API_BASE).replace(/\/+$/, "")}/api/health`, { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            if (data?.status === "ok") {
              this.source = "backend";
              this.librarySize = data.librarySize ?? null;
            }
          }
        } catch {
        }
      }
      this.assets = DEMO_FACE_ASSETS.map(normalizeAsset);
      return this.assets;
    },
    get count() {
      return this.assets.length;
    },
    getAssets() {
      return this.assets;
    },
    getAssetById(id) {
      return this.assets.find((a) => a.id === id) ?? null;
    }
  };

  // expression-palette-main/phase2/phase2/js/icons.js
  var PATHS = {
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    capture: '<circle cx="12" cy="12" r="3"/><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/>',
    power: '<path d="M18.4 6.6a9 9 0 1 1-12.8 0"/><line x1="12" y1="2" x2="12" y2="12"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.9-.9"/>',
    reset: '<polyline points="1 4 1 10 7 10"/><path d="M3.5 15a9 9 0 1 0 2-9.4L1 10"/>',
    save: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    warning: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    error: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.5 15a9 9 0 1 1-2-9.4L23 10"/>',
    chevron: '<polyline points="6 9 12 15 18 9"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    face: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    detail: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'
  };
  function icon(name, size = 16, extraClass = "") {
    const p = PATHS[name] ?? PATHS.info;
    return `<svg class="icon ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }
  function iconHeartFilled(size = 16) {
    return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">${PATHS.heart}</svg>`;
  }
  function logoMark(size = 30) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <ellipse cx="16" cy="17" rx="10.5" ry="12.5" stroke="#399BCA" stroke-width="1.6"/>
    <path d="M8 12.5 Q16 7.5 24 12.5 M7.5 21 Q16 26.5 24.5 21" stroke="#303A45" stroke-width="1.2"/>
    <path d="M11 17.5 L21 17.5" stroke="#303A45" stroke-width="1.2"/>
    <circle cx="12.5" cy="15" r="1.6" fill="#42B7A5"/>
    <circle cx="19.5" cy="15" r="1.6" fill="#42B7A5"/>
    <circle cx="16" cy="21.5" r="1.6" fill="#399BCA"/>
    <circle cx="16" cy="7" r="1.7" fill="#399BCA"/>
    <circle cx="8" cy="12.5" r="1.3" fill="#6F7B87"/>
    <circle cx="24" cy="12.5" r="1.3" fill="#6F7B87"/>
    <circle cx="7.5" cy="21" r="1.3" fill="#6F7B87"/>
    <circle cx="24.5" cy="21" r="1.3" fill="#6F7B87"/>
  </svg>`;
  }

  // expression-palette-main/phase2/phase2/js/components/toast.js
  var TYPE = {
    info: { cls: "is-info", icon: "info" },
    success: { cls: "is-success", icon: "check" },
    warning: { cls: "is-warning", icon: "warning" },
    error: { cls: "is-error", icon: "error" }
  };
  var root = null;
  var timers = /* @__PURE__ */ new WeakMap();
  function initToast() {
    root = document.getElementById("toastRoot");
  }
  function showToast2(message, type = "info", duration = 3400) {
    if (!root) return;
    const t = TYPE[type] ?? TYPE.info;
    const el = document.createElement("div");
    el.className = `toast ${t.cls}`;
    el.innerHTML = `${icon(t.icon, 15)}<span></span>`;
    el.querySelector("span").textContent = message;
    root.appendChild(el);
    while (root.children.length > 4) root.firstElementChild.remove();
    const timer = setTimeout(() => el.remove(), duration);
    timers.set(el, timer);
    el.addEventListener("click", () => {
      clearTimeout(timers.get(el));
      el.remove();
    });
  }

  // expression-palette-main/phase2/phase2/js/services/faceDetector.js
  function mapCategoriesToVector(categories) {
    const byName = /* @__PURE__ */ new Map();
    if (Array.isArray(categories)) {
      for (const c of categories) {
        if (c && typeof c.categoryName === "string" && typeof c.score === "number") {
          byName.set(c.categoryName, c.score);
        }
      }
    }
    return BLENDSHAPE_ORDER.map((name) => byName.has(name) ? byName.get(name) : null);
  }
  async function checkModelFile() {
    try {
      const res = await fetch(APP_CONFIG.MODEL_URL, { method: "HEAD" });
      return res.ok;
    } catch {
      return false;
    }
  }
  function bboxOf(points) {
    if (!points?.length) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of points) {
      if (!p || typeof p.x !== "number" || typeof p.y !== "number") continue;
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
  var standaloneModelBytes = null;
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
      wasmBinaryDataUrl: s.wasmBinaryBase64 ? `data:application/wasm;base64,${s.wasmBinaryBase64}` : null
    };
  }
  function optionsFor(runningMode, numFaces) {
    const standalone = standaloneAssets();
    const baseOptions = { delegate: "CPU" };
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
      minTrackingConfidence: 0.5
    };
  }
  var initPromise = null;
  var videoLM = null;
  var imageLM = null;
  var lastVideoTs = -1;
  var IMAGE_MAX_FACES = 5;
  var faceDetector = {
    /** 'loading' | 'running' | 'error' | 'unavailable' */
    status: "unavailable",
    lastError: null,
    modelFileReady: false,
    /**
     * 初始化识别引擎（幂等；检测器只创建一次）。
     * 成功：VIDEO 与 IMAGE 两个 FaceLandmarker 实例就绪，status='running'。
     * 缺模型 → status='unavailable'；加载失败 → status='error'，均带可读 message，不伪造数据。
     */
    async init() {
      if (this.status === "running" && videoLM && imageLM) {
        return { status: "running", modelFileReady: true, message: "" };
      }
      if (initPromise) return initPromise;
      initPromise = (async () => {
        this.status = "loading";
        this.lastError = null;
        const standalone = standaloneAssets();
        this.modelFileReady = standalone?.modelBytes ? true : await checkModelFile();
        if (!this.modelFileReady) {
          this.status = "unavailable";
          this.lastError = `\u6A21\u578B\u672A\u914D\u7F6E\uFF1A\u8BF7\u5C06 B \u7EC4\u63D0\u4F9B\u7684 face_landmarker.task \u653E\u5230 ${APP_CONFIG.MODEL_URL}`;
          return { status: this.status, modelFileReady: false, message: this.lastError };
        }
        try {
          const vision = globalThis.AFRSVision || await import(APP_CONFIG.TASKS_VISION_MODULE);
          if (!vision?.FilesetResolver || !vision?.FaceLandmarker) {
            throw new Error("tasks-vision \u6A21\u5757\u7F3A\u5C11 FilesetResolver / FaceLandmarker");
          }
          let fileset;
          if (standalone?.wasmLoaderDataUrl && standalone?.wasmBinaryDataUrl) {
            fileset = {
              wasmLoaderPath: standalone.wasmLoaderDataUrl,
              wasmBinaryPath: standalone.wasmBinaryDataUrl
            };
          } else {
            fileset = await vision.FilesetResolver.forVisionTasks(APP_CONFIG.WASM_DIR);
          }
          videoLM = await vision.FaceLandmarker.createFromOptions(
            fileset,
            optionsFor("VIDEO", 1)
          );
          imageLM = await vision.FaceLandmarker.createFromOptions(
            fileset,
            optionsFor("IMAGE", IMAGE_MAX_FACES)
          );
          this.status = "running";
          this.lastError = null;
          return {
            status: "running",
            modelFileReady: true,
            version: APP_CONFIG.TASKS_VISION_VERSION,
            message: ""
          };
        } catch (err) {
          faceDetector._closeEngines();
          this.status = "error";
          this.lastError = `\u8BC6\u522B\u5F15\u64CE\u52A0\u8F7D\u5931\u8D25\uFF1A${err?.message ?? err}`;
          return { status: "error", modelFileReady: this.modelFileReady, message: this.lastError };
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
          source: "wasm",
          faceCount: 0,
          multipleFaces: false,
          blendshapeVector: null,
          landmarkCount: null,
          landmarks: null,
          pose: null,
          faceRect: null
        };
      }
      let index = 0;
      let multipleFaces = false;
      if (isImage && landmarksList.length > 1) {
        multipleFaces = true;
        let bestArea = -1;
        landmarksList.forEach((lms, i) => {
          const rect = bboxOf(lms);
          const area = rect ? rect.w * rect.h : 0;
          if (area > bestArea) {
            bestArea = area;
            index = i;
          }
        });
      }
      const landmarks = normalizeLandmarks(landmarksList[index]);
      return {
        source: "wasm",
        faceCount: landmarksList.length,
        multipleFaces,
        blendshapeVector: mapCategoriesToVector(blendshapesList[index]?.categories),
        landmarkCount: landmarks ? landmarks.length : null,
        landmarks,
        pose: matrices[index] ? matrixToPoseDeg(matrices[index]) : null,
        faceRect: bboxOf(landmarks)
      };
    },
    /**
     * VIDEO 模式：对当前视频帧检测（调用方负责按 DETECT_INTERVAL_MS 节流）。
     * @returns {Promise<Object|null>} 统一检测结果；引擎不可用 / 出错返回 null
     */
    async detectVideoFrame(video, timestampMs) {
      if (this.status !== "running" || !videoLM) return null;
      if (!video || video.readyState < 2 || !video.videoWidth) return null;
      try {
        let ts = Number.isFinite(timestampMs) ? Math.round(timestampMs) : Math.round(performance.now());
        if (ts <= lastVideoTs) ts = lastVideoTs + 1;
        const result = videoLM.detectForVideo(video, ts);
        lastVideoTs = ts;
        return this._fromResult(result, false);
      } catch (err) {
        this.lastError = `\u89C6\u9891\u5E27\u8BC6\u522B\u5931\u8D25\uFF1A${err?.message ?? err}`;
        return null;
      }
    },
    /**
     * IMAGE 模式：对上传图片检测（图片只在本机浏览器解析，不发起外部网络请求）。
     * 多于一张脸时取面积最大的一张并置 multipleFaces=true。
     * @returns {Promise<Object|null>} 统一检测结果；引擎不可用 / 出错返回 null
     */
    async detectImage(imageOrBitmap) {
      if (this.status !== "running" || !imageLM) {
        await this.init();
        if (this.status !== "running" || !imageLM) return null;
      }
      try {
        const result = imageLM.detect(imageOrBitmap);
        return this._fromResult(result, true);
      } catch (err) {
        this.lastError = `\u56FE\u7247\u8BC6\u522B\u5931\u8D25\uFF1A${err?.message ?? err}`;
        return null;
      }
    },
    _closeEngines() {
      try {
        videoLM?.close?.();
      } catch {
      }
      try {
        imageLM?.close?.();
      } catch {
      }
      videoLM = null;
      imageLM = null;
    },
    /** 释放资源（页面关闭/组件卸载时调用，需求 5.1.6） */
    dispose() {
      this._closeEngines();
      this.status = "unavailable";
      this.lastError = null;
      lastVideoTs = -1;
      initPromise = null;
    }
  };

  // expression-palette-main/phase2/phase2/js/components/drawers.js
  var DRAWERS = ["assets", "history", "settings"];
  var clearDataArmed = false;
  var clearDataTimer = null;
  function renderAssetsDrawer() {
    const body = document.getElementById("drawerAssetsBody");
    const assets = appState.assets;
    if (assets.source === "backend") {
      body.innerHTML = `
      <p class="drawer-note">
        \u672C\u5730\u7D20\u6750\u5E93\u5DF2\u8FDE\u63A5\uFF1A<b>${assets.librarySize ?? "?"} \u6761\u771F\u5B9E\u7D20\u6750</b>\uFF0C\u7531 D \u7EC4\u68C0\u7D22\u540E\u7AEF\u63D0\u4F9B\uFF08\u56FE\u7247\u6765\u81EA C \u7EC4 dev_sample\uFF09\u3002
        \u4E0A\u4F20\u7167\u7247\u8BC6\u522B\u540E\uFF0C\u53F3\u4FA7\u6309\u8868\u60C5\u76F8\u4F3C\u5EA6\u663E\u793A\u53C2\u8003\u56FE\u4E0E\u5B9E\u9645\u7F16\u53F7\uFF1B\u7D20\u6750\u8BE6\u60C5/\u6388\u6743\u4EE5\u68C0\u7D22\u7ED3\u679C\u4E3A\u51C6\u3002
      </p>
    `;
      return;
    }
    const demoCount = assets.list.filter((a) => a.isDemo).length;
    body.innerHTML = `
    <p class="drawer-note">
      \u5F53\u524D\u4E3A<b>\u6F14\u793A\u7D20\u6750 ${assets.list.length} \u6761</b>\uFF08\u5360\u4F4D\u56FE\uFF0C\u975E\u771F\u4EBA\u7167\u7247\uFF1B${demoCount === assets.list.length ? "\u5168\u90E8\u6807\u8BB0\u4E3A\u6F14\u793A" : "\u542B\u6B63\u5F0F\u7D20\u6750"}\uFF09\u3002
      \u6B63\u5F0F\u7D20\u6750\u5E93\u7BA1\u7406\u529F\u80FD\u51C6\u5907\u4E2D\uFF1A\u6B63\u5F0F\u63A5\u5165\u7531 C/D \u7EC4\u540E\u7AEF\u7D20\u6750\u63A5\u53E3\u63D0\u4F9B\uFF0C\u6216\u6309 README\u300C\u6DFB\u52A0\u7D20\u6750\u300D\u4E00\u8282\u66FF\u6362\u672C\u5730\u6570\u636E\u3002
      \u754C\u9762\u4F1A\u6301\u7EED\u663E\u793A\u300C\u6F14\u793A\u7D20\u6750\u300D\u5FBD\u6807\uFF0C\u4E0D\u4F1A\u628A\u6F14\u793A\u6570\u636E\u5F53\u6210\u6B63\u5F0F\u7D20\u6750\u3002
    </p>
  `;
    const list = document.createElement("div");
    list.style.display = "flex";
    list.style.flexDirection = "column";
    list.style.gap = "10px";
    for (const a of assets.list) {
      const item = document.createElement("div");
      item.className = "asset-list-item";
      const poseText = a.pose ? `Yaw ${formatPose(a.pose.yaw)} \xB7 Pitch ${formatPose(a.pose.pitch)} \xB7 Roll ${formatPose(a.pose.roll)}` : "\u59FF\u6001\u672A\u77E5";
      item.innerHTML = `
      <img alt="\u7D20\u6750 ${a.id}">
      <div class="asset-list-info">
        <span class="asset-id">${a.id}${a.isDemo ? '<span class="demo-badge" style="position:static;margin-left:6px">\u6F14\u793A\u7D20\u6750</span>' : ""}</span>
        <span class="asset-list-meta">${poseText}</span>
        <span class="asset-list-meta">${a.tags.join(" / ") || "\u2014"}\uFF5C\u6388\u6743\uFF1A${a.license}</span>
      </div>
    `;
      const img = item.querySelector("img");
      img.src = a.imageUrl;
      img.addEventListener("error", () => {
        img.src = "assets/faces/placeholder.svg";
      }, { once: true });
      list.appendChild(item);
    }
    body.appendChild(list);
  }
  function renderHistoryDrawer() {
    document.getElementById("drawerHistoryBody").innerHTML = `
    <p class="drawer-note">${icon("info", 14)} <b>\u68C0\u7D22\u8BB0\u5F55\u529F\u80FD\u51C6\u5907\u4E2D</b>\u3002</p>
    <p class="drawer-note">
      \u9690\u79C1\u7EA6\u5B9A\uFF08\u9700\u6C42\u5341\u4E94\uFF09\uFF1A\u68C0\u7D22\u8FC7\u7A0B\u5168\u7A0B\u5728\u672C\u673A\u5B8C\u6210\uFF0C\u4E0D\u8054\u7F51\u3001\u4E0D\u4E0A\u4F20\uFF1B\u9ED8\u8BA4\u4E0D\u8BB0\u5F55\u4EFB\u4F55\u68C0\u7D22\u5386\u53F2\u3002
      \u540E\u7EED\u5982\u63D0\u4F9B\u8BB0\u5F55\u529F\u80FD\uFF0C\u5C06\u53EA\u4FDD\u5B58\u68C0\u7D22\u6761\u4EF6\u4E0E\u7ED3\u679C\u7F16\u53F7\uFF0C\u5E76\u652F\u6301\u4E00\u952E\u6E05\u9664\u3002
    </p>
  `;
  }
  function renderSettingsDrawer() {
    const body = document.getElementById("drawerSettingsBody");
    const srcText = {
      wasm: "\u6D4F\u89C8\u5668 WASM \u8BC6\u522B\uFF08\u672C\u5730\uFF09",
      backend: "\u672C\u673A\u68C0\u7D22\u540E\u7AEF\uFF08\u8BC6\u522B\u4ECD\u5728\u6D4F\u89C8\u5668\uFF09",
      demo: "\u6F14\u793A\u6570\u636E",
      manual: "\u624B\u52A8\u8F93\u5165"
    }[appState.recognitionSource] ?? "\u2014\uFF08\u7B49\u5F85\u8BC6\u522B\u6216\u624B\u52A8\u8F93\u5165\uFF09";
    body.innerHTML = `
    <div class="setting-group">
      <h4>\u6570\u636E\u6765\u6E90</h4>
      <div class="setting-row"><span>\u5F53\u524D\u8BC6\u522B\u6765\u6E90</span><span>${srcText}</span></div>
      <div class="setting-row"><span>\u8FD0\u884C\u6A21\u5F0F</span><span>${hasBackend() ? `\u8BC6\u522B\u5728\u6D4F\u89C8\u5668 + \u672C\u5730\u68C0\u7D22\u540E\u7AEF\uFF08${APP_CONFIG.API_BASE}\uFF09` : "\u4EC5\u6D4F\u89C8\u5668\uFF08\u672A\u914D\u7F6E\u68C0\u7D22\u540E\u7AEF\uFF09"}</span></div>
      <div class="setting-row"><span>\u7D20\u6750\u5E93</span><span>${appState.assets.source === "backend" ? `\u672C\u5730\u7D20\u6750\uFF08${appState.assets.librarySize ?? "?"} \u6761\uFF09` : "\u6F14\u793A\u7D20\u6750\uFF08\u672C\u5730\uFF09"}</span></div>
    </div>
    <div class="setting-group">
      <h4>\u8BC6\u522B\u5F15\u64CE</h4>
      <div class="setting-row"><span>MediaPipe \u72B6\u6001</span><span>${{ idle: "\u672A\u52A0\u8F7D", loading: "\u52A0\u8F7D\u4E2D", running: "\u8FD0\u884C\u4E2D", error: "\u51FA\u9519", unavailable: "\u672A\u914D\u7F6E\uFF08\u5F15\u64CE\u672A\u5C31\u7EEA\uFF09" }[appState.mediapipe] ?? "\u672A\u52A0\u8F7D"}</span></div>
      <div class="setting-row"><span>\u6A21\u578B\u6587\u4EF6</span><span>${faceDetector.modelFileReady ? "\u5DF2\u5C31\u4F4D" : "\u672A\u914D\u7F6E"}</span></div>
      <div class="setting-path">${APP_CONFIG.MODEL_URL}</div>
      <div class="setting-desc">\u6A21\u578B\u4E3A B \u7EC4\u63D0\u4F9B\u7684 ${APP_CONFIG.MODEL_NAME}\uFF08SHA256 ${APP_CONFIG.MODEL_SHA256.slice(0, 16)}\u2026\uFF09\uFF0CWASM \u8D44\u6E90\u4F4D\u4E8E ${APP_CONFIG.WASM_DIR}\uFF0C\u5168\u90E8\u672C\u5730\u52A0\u8F7D\uFF0C\u4E0D\u8BBF\u95EE\u5916\u90E8\u7F51\u7EDC\u3002</div>
    </div>
    <div class="setting-group">
      <h4>\u6570\u636E\u4E0E\u9690\u79C1</h4>
      <div class="setting-row">
        <span>\u5141\u8BB8\u672C\u5730\u4FDD\u5B58\u53C2\u6570\u7EC4\u5408\u4E0E\u6536\u85CF<span class="sub">\u53EA\u4FDD\u5B58 52 \u4E2A\u6570\u5B57\u4E0E\u7D20\u6750\u7F16\u53F7\uFF0C\u4E0D\u542B\u4EFB\u4F55\u753B\u9762</span></span>
        <label class="switch"><input type="checkbox" id="privacyToggle" ${appState.privacyAllowLocal ? "checked" : ""}><span class="track"></span></label>
      </div>
      <div class="setting-desc">\u6444\u50CF\u5934\u5E27\u3001\u4E0A\u4F20\u56FE\u7247\u3001\u5FEB\u7167\u5747\u4E0D\u843D\u76D8\u3001\u4E0D\u4E0A\u4F20\uFF1B\u68C0\u7D22\u53EA\u5411\u672C\u673A\u540E\u7AEF\u53D1\u9001 52 \u7EF4\u7279\u5F81\u4E0E\u59FF\u6001\uFF0C\u4E0D\u53D1\u9001\u539F\u56FE\u3002\u5173\u95ED\u672C\u5F00\u5173\u4F1A\u7ACB\u5373\u6E05\u9664\u5DF2\u4FDD\u5B58\u7684\u672C\u5730\u6570\u636E\u3002</div>
      <button class="btn btn-danger-ghost" id="btnClearData" type="button">\u6E05\u9664\u672C\u5730\u6570\u636E</button>
    </div>
    <div class="setting-group">
      <h4>\u5173\u4E8E</h4>
      <div class="setting-row"><span>\u53C2\u6570\u987A\u5E8F\u7248\u672C</span><span>${SPEC_VERSION}</span></div>
      <div class="setting-desc">52 \u9879\u987A\u5E8F\u4E0E B \u7EC4\u63A5\u53E3\uFF08phase1/B_mediapipe\uFF09\u4E00\u81F4\uFF1B\u59FF\u6001\u5B9A\u4E49\uFF1Ayaw \u6B63 = \u5934\u5411\u753B\u9762\u53F3\u8F6C\u3001pitch \u6B63 = \u4F4E\u5934\u3001roll \u6B63 = \u753B\u9762\u5185\u9006\u65F6\u9488\uFF08\u5DF2\u5B9E\u6D4B\u786E\u8BA4\uFF09\u3002</div>
    </div>
  `;
    document.getElementById("privacyToggle").addEventListener("change", (e) => {
      const allow = e.target.checked;
      appState.privacyAllowLocal = allow;
      persistPrivacyFlag();
      if (!allow) {
        clearAllLocalData();
        showToast2("\u5DF2\u5173\u95ED\u672C\u5730\u4FDD\u5B58\uFF1A\u53C2\u6570\u7EC4\u5408\u4E0E\u6536\u85CF\u5DF2\u4ECE\u6D4F\u89C8\u5668\u6E05\u9664\uFF0C\u4E4B\u540E\u4E0D\u518D\u5199\u5165\u3002", "warning", 4500);
      } else {
        showToast2("\u5DF2\u5F00\u542F\u672C\u5730\u4FDD\u5B58\uFF1A\u4EC5\u5728\u4F60\u663E\u5F0F\u64CD\u4F5C\u65F6\u4FDD\u5B58\u6570\u5B57\u53C2\u6570\u4E0E\u6536\u85CF\u7F16\u53F7\u3002", "info");
      }
    });
    const btnClear = document.getElementById("btnClearData");
    btnClear.addEventListener("click", () => {
      if (!clearDataArmed) {
        clearDataArmed = true;
        btnClear.textContent = "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u6E05\u9664";
        clearDataTimer = setTimeout(() => {
          clearDataArmed = false;
          btnClear.textContent = "\u6E05\u9664\u672C\u5730\u6570\u636E";
        }, 3e3);
        return;
      }
      clearTimeout(clearDataTimer);
      clearDataArmed = false;
      btnClear.textContent = "\u6E05\u9664\u672C\u5730\u6570\u636E";
      clearAllLocalData();
      showToast2("\u672C\u5730\u6570\u636E\u5DF2\u6E05\u9664\uFF08\u6536\u85CF\u3001\u53C2\u6570\u7EC4\u5408\u3001\u68C0\u7D22\u76F8\u5173\u5B58\u50A8\uFF09\u3002", "success");
      renderSettingsDrawer();
    });
  }
  function openDrawer(kind) {
    closeDrawer();
    const el = document.getElementById(kind === "assets" ? "drawerAssets" : kind === "history" ? "drawerHistory" : "drawerSettings");
    if (kind === "assets") renderAssetsDrawer();
    if (kind === "history") renderHistoryDrawer();
    if (kind === "settings") renderSettingsDrawer();
    el.hidden = false;
    document.getElementById("drawerBackdrop").hidden = false;
  }
  function closeDrawer() {
    document.getElementById("drawerBackdrop").hidden = true;
    for (const id of DRAWERS) document.getElementById(`drawer${id[0].toUpperCase()}${id.slice(1)}`).hidden = true;
  }
  function initDrawers() {
    document.getElementById("drawerBackdrop").addEventListener("click", closeDrawer);
    document.querySelectorAll(".drawer-close").forEach((b) => b.addEventListener("click", closeDrawer));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  // expression-palette-main/phase2/phase2/js/components/navBar.js
  var MP_LABEL = {
    idle: { text: "MediaPipe \u672A\u52A0\u8F7D", cls: "" },
    loading: { text: "MediaPipe \u52A0\u8F7D\u4E2D\u2026", cls: "is-warn" },
    running: { text: "MediaPipe \u8FD0\u884C\u4E2D", cls: "is-run" },
    error: { text: "MediaPipe \u51FA\u9519", cls: "is-error" },
    unavailable: { text: "MediaPipe \u672A\u914D\u7F6E", cls: "is-warn" }
  };
  function setChip(el, text, cls) {
    el.querySelector(".chip-text").textContent = text;
    el.className = `chip ${cls ?? ""}`.trim();
  }
  function onCamera(cam) {
    const el = document.getElementById("chipCamera");
    if (cam.error) setChip(el, "\u6444\u50CF\u5934\u4E0D\u53EF\u7528", "is-error");
    else if (cam.active) setChip(el, "\u6444\u50CF\u5934\u5DF2\u8FDE\u63A5", "is-on");
    else setChip(el, "\u6444\u50CF\u5934\u672A\u8FDE\u63A5", "");
  }
  function onMediapipe(status) {
    const el = document.getElementById("chipMediapipe");
    const def = MP_LABEL[status] ?? MP_LABEL.idle;
    setChip(el, def.text, def.cls);
  }
  function onAssets(assets) {
    const el = document.getElementById("chipAssets");
    if (!assets.loaded) {
      setChip(el, "\u7D20\u6750\u5E93\u52A0\u8F7D\u4E2D\u2026", "is-warn");
      return;
    }
    const n = assets.librarySize ?? assets.list.length;
    if (assets.source === "backend") setChip(el, `\u672C\u5730\u7D20\u6750\u5DF2\u52A0\u8F7D\uFF08${n}\uFF09`, "is-on");
    else setChip(el, `\u6F14\u793A\u7D20\u6750\uFF08${assets.list.length}\uFF09`, "is-warn");
  }
  function initNavBar() {
    document.getElementById("logoMark").innerHTML = logoMark(30);
    document.getElementById("navTabLive").addEventListener("click", () => {
      window.scrollTo?.({ top: 0, behavior: "smooth" });
      document.querySelector(".workspace").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    document.getElementById("navTabAssets").addEventListener("click", () => openDrawer("assets"));
    document.getElementById("navTabHistory").addEventListener("click", () => openDrawer("history"));
    document.getElementById("btnSettings").addEventListener("click", () => openDrawer("settings"));
    const chipMp = document.getElementById("chipMediapipe");
    chipMp.title = hasBackend() ? `\u8BC6\u522B\u5728\u6D4F\u89C8\u5668\u672C\u5730\u5B8C\u6210\uFF08tasks-vision WASM\uFF09\uFF1B\u68C0\u7D22\u7531\u672C\u673A Python \u540E\u7AEF\u5904\u7406\uFF08${APP_CONFIG.API_BASE}\uFF09\uFF0C\u53EA\u4F20\u7279\u5F81\u4E0D\u4F20\u539F\u56FE` : "\u672A\u914D\u7F6E\u68C0\u7D22\u540E\u7AEF\uFF1A\u8BC6\u522B\u5728\u6D4F\u89C8\u5668\u672C\u5730\u5B8C\u6210\uFF08tasks-vision WASM\uFF0C\u6A21\u578B face_landmarker_float16_v1\uFF09";
    subscribe("camera", onCamera);
    subscribe("mediapipe", onMediapipe);
    subscribe("assets", onAssets);
    onCamera(appState.camera);
    onMediapipe(appState.mediapipe);
    onAssets(appState.assets);
  }

  // expression-palette-main/phase2/phase2/js/components/cameraPanel.js
  var els = {};
  var stream = null;
  var rafId = null;
  var lastDetectTs = 0;
  var detectInFlight = false;
  var detectorInitPromise = null;
  var objectUrl = null;
  var overlayPoints = null;
  var noFaceNotified = false;
  function q(id) {
    return document.getElementById(id);
  }
  function ensureDetectorInited() {
    if (faceDetector.status === "running") return Promise.resolve({ status: "running" });
    if (detectorInitPromise) return detectorInitPromise;
    setState("mediapipe", "loading");
    detectorInitPromise = faceDetector.init().then((r) => {
      const status = r?.status === "running" ? "running" : r?.status === "error" ? "error" : "unavailable";
      setState("mediapipe", status);
      setState("mediapipeMessage", r?.message ?? faceDetector.lastError ?? "");
      refreshStatusTag();
      return r;
    }).catch(() => {
      setState("mediapipe", "error");
      setState("mediapipeMessage", "\u8BC6\u522B\u5F15\u64CE\u521D\u59CB\u5316\u5931\u8D25\uFF08faceDetector\uFF09");
      refreshStatusTag();
      return { status: "error" };
    }).finally(() => {
      detectorInitPromise = null;
    });
    return detectorInitPromise;
  }
  function cameraErrorText(err) {
    const name = err?.name ?? "";
    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      return "\u6444\u50CF\u5934\u6743\u9650\u88AB\u62D2\u7EDD\u3002\u8BF7\u5728\u6D4F\u89C8\u5668\u5730\u5740\u680F\u7684\u6743\u9650\u8BBE\u7F6E\u4E2D\u5141\u8BB8\u6444\u50CF\u5934\u8BBF\u95EE\u540E\u91CD\u8BD5\u3002";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") return "\u672A\u627E\u5230\u53EF\u7528\u7684\u6444\u50CF\u5934\u8BBE\u5907\u3002";
    if (name === "NotReadableError" || name === "TrackStartError") return "\u6444\u50CF\u5934\u88AB\u5176\u4ED6\u7A0B\u5E8F\u5360\u7528\uFF0C\u8BF7\u5173\u95ED\u5360\u7528\u7A0B\u5E8F\u540E\u91CD\u8BD5\u3002";
    if (name === "OverconstrainedError") return "\u6444\u50CF\u5934\u4E0D\u6EE1\u8DB3\u5206\u8FA8\u7387\u8981\u6C42\uFF0C\u8BF7\u91CD\u8BD5\u3002";
    return `\u6444\u50CF\u5934\u4E0D\u53EF\u7528\uFF1A${err?.message ?? "\u672A\u77E5\u9519\u8BEF"}`;
  }
  async function startCamera() {
    if (appState.camera.active) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      showCameraError("\u5F53\u524D\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u6444\u50CF\u5934\u8BBF\u95EE\u3002\u8BF7\u4F7F\u7528 localhost \u6216 HTTPS \u73AF\u5883\u6253\u5F00\u672C\u9875\u9762\u3002");
      return;
    }
    hideCameraError();
    setStatusTag("\u8BF7\u6C42\u6444\u50CF\u5934\u6743\u9650\u2026");
    let mediaStream;
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
    } catch (err) {
      if (err?.name === "OverconstrainedError") {
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } catch (err2) {
          showCameraError(cameraErrorText(err2));
          return;
        }
      } else {
        showCameraError(cameraErrorText(err));
        return;
      }
    }
    stream = mediaStream;
    els.video.srcObject = mediaStream;
    els.video.hidden = false;
    try {
      await els.video.play();
    } catch {
    }
    setState("camera", { active: true, paused: false, error: null });
    setState("inputSource", "camera");
    setState("queryImageId", null);
    noFaceNotified = false;
    ensureDetectorInited();
    drawOverlay();
    startLoop();
    showToast2("\u6444\u50CF\u5934\u5DF2\u8FDE\u63A5\u3002\u6444\u50CF\u5934\u5E27\u4EC5\u5728\u6D4F\u89C8\u5668\u672C\u5730\u5904\u7406\uFF0C\u4E0D\u4F1A\u4E0A\u4F20\u6216\u4FDD\u5B58\u3002", "success");
  }
  function stopCamera({ silent = false } = {}) {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    els.video.srcObject = null;
    els.video.hidden = true;
    cancelAnimationFrame(rafId);
    rafId = null;
    clearOverlay();
    overlayPoints = null;
    setState("camera", { active: false, paused: false, error: null });
    if (appState.inputSource === "camera") setState("inputSource", "manual");
    setState("faceDetected", false);
    setState("landmarkCount", null);
    setState("pose", null);
    setState("recognitionSource", null);
    if (!silent) showToast2("\u6444\u50CF\u5934\u5DF2\u5173\u95ED\uFF0C\u76F8\u5173\u8D44\u6E90\u5DF2\u91CA\u653E\u3002", "info");
  }
  function togglePause() {
    const cam = appState.camera;
    if (!cam.active) return;
    setState("camera", { ...cam, paused: !cam.paused });
  }
  function startLoop() {
    if (rafId != null) return;
    const loop = (ts) => {
      rafId = requestAnimationFrame(loop);
      const cam = appState.camera;
      if (!cam.active || cam.paused || appState.inputSource !== "camera") return;
      if (faceDetector.status !== "running") return;
      if (detectInFlight || ts - lastDetectTs < APP_CONFIG.DETECT_INTERVAL_MS) return;
      lastDetectTs = ts;
      detectInFlight = true;
      Promise.resolve(faceDetector.detectVideoFrame(els.video, performance.now())).then(handleDetectionResult).catch(() => {
      }).finally(() => {
        detectInFlight = false;
      });
    };
    rafId = requestAnimationFrame(loop);
  }
  function handleNoCameraFace() {
    const hasData = appState.faceDetected || appState.landmarkCount != null || appState.pose != null || overlayPoints != null || appState.detectedParameters.some((v) => v != null);
    if (hasData) {
      overlayPoints = null;
      clearOverlay();
      setState("faceDetected", false);
      setState("detectedParameters", BLENDSHAPE_ORDER.map(() => null));
      setState("landmarkCount", null);
      setState("pose", null);
    }
    if (appState.camera.active && appState.inputSource === "camera" && !noFaceNotified) {
      noFaceNotified = true;
      showToast2("\u672A\u68C0\u6D4B\u5230\u4EBA\u8138\uFF0C\u8BF7\u6B63\u5BF9\u6444\u50CF\u5934\u5E76\u4FDD\u6301\u9762\u90E8\u5728\u753B\u9762\u4E2D\u592E\u3002", "warning", 3200);
    }
  }
  function handleDetectionResult(res) {
    if (!res || typeof res !== "object") {
      handleNoCameraFace();
      return;
    }
    if (res.faceCount === 0) {
      handleNoCameraFace();
      return;
    }
    overlayPoints = res.landmarks ?? null;
    drawOverlay();
    noFaceNotified = false;
    setState("faceDetected", true);
    setState("landmarkCount", res.landmarkCount ?? (res.landmarks ? res.landmarks.length : null));
    setState("detectedParameters", Array.isArray(res.blendshapeVector) ? res.blendshapeVector : BLENDSHAPE_ORDER.map(() => null));
    setState("pose", res.pose ?? null);
    setState("recognitionSource", res.source ?? null);
    setState("lastDetectAt", Date.now());
  }
  function syncCanvasSize() {
    const rect = els.stage.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (els.canvas.width !== w || els.canvas.height !== h) {
      els.canvas.width = w;
      els.canvas.height = h;
    }
  }
  function clearOverlay() {
    const ctx = els.canvas.getContext("2d");
    ctx.clearRect(0, 0, els.canvas.width, els.canvas.height);
  }
  function imageIsShown() {
    return Boolean(els.image && !els.image.hidden && els.image.getAttribute("src"));
  }
  function drawOverlay() {
    syncCanvasSize();
    const ctx = els.canvas.getContext("2d");
    clearOverlay();
    if (!overlayPoints?.length) return;
    const useImage = appState.inputSource === "image" || imageIsShown();
    const src = useImage ? els.image : els.video;
    const sw = src?.videoWidth || src?.naturalWidth || 0;
    const sh = src?.videoHeight || src?.naturalHeight || 0;
    if (!sw || !sh) return;
    const cw = els.canvas.width, ch = els.canvas.height;
    const fit = useImage ? Math.min(cw / sw, ch / sh) : Math.max(cw / sw, ch / sh);
    const dx = (cw - sw * fit) / 2;
    const dy = (ch - sh * fit) / 2;
    ctx.fillStyle = "rgba(66, 183, 165, .85)";
    const r = Math.max(1.1, Math.min(cw, ch) / 340);
    for (const p of overlayPoints) {
      if (!p || typeof p.x !== "number") continue;
      ctx.beginPath();
      ctx.arc(p.x * sw * fit + dx, p.y * sh * fit + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function validateFile(file) {
    if (!file) return "\u672A\u9009\u62E9\u6587\u4EF6\u3002";
    if (!APP_CONFIG.IMAGE_ACCEPT.includes(file.type)) {
      return `\u4E0D\u652F\u6301\u7684\u56FE\u7247\u683C\u5F0F\uFF08${file.type || "\u672A\u77E5"}\uFF09\u3002\u8BF7\u4F7F\u7528 ${APP_CONFIG.IMAGE_EXT_HINT}\u3002`;
    }
    if (file.size > APP_CONFIG.IMAGE_MAX_BYTES) {
      return `\u56FE\u7247\u8D85\u8FC7 10MB \u9650\u5236\uFF08\u5F53\u524D ${(file.size / 1024 / 1024).toFixed(1)}MB\uFF09\uFF0C\u8BF7\u538B\u7F29\u540E\u91CD\u8BD5\u3002`;
    }
    return null;
  }
  async function useImageFile(file) {
    const errText = validateFile(file);
    if (errText) {
      showToast2(errText, "error");
      return;
    }
    const m = /^(IMG\d+)/i.exec(file.name || "");
    setState("queryImageId", m ? m[1].toUpperCase() : null);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    els.image.onload = async () => {
      setState("inputSource", "image");
      overlayPoints = null;
      drawOverlay();
      const initResult = await ensureDetectorInited();
      const res = await faceDetector.detectImage(els.image).catch(() => null);
      if (res && typeof res === "object") {
        if (res.faceCount === 0) {
          showToast2("\u672A\u68C0\u6D4B\u5230\u4EBA\u8138\uFF0C\u8BF7\u6362\u4E00\u5F20\u6B63\u8138\u7167\u7247\u3002\u672C\u6B21\u4E0D\u4EA7\u751F\u68C0\u6D4B\u53C2\u6570\u3002", "warning");
          overlayPoints = null;
          setState("faceDetected", false);
          setState("detectedParameters", BLENDSHAPE_ORDER.map(() => null));
          setState("landmarkCount", null);
          setState("pose", null);
          setState("recognitionSource", res.source ?? "wasm");
          setState("lastDetectAt", Date.now());
        } else {
          if (res.multipleFaces) showToast2("\u68C0\u6D4B\u5230\u591A\u5F20\u8138\uFF0C\u5DF2\u4F7F\u7528\u6700\u5927\u4EBA\u8138\u3002", "warning");
          overlayPoints = res.landmarks ?? null;
          setState("faceDetected", true);
          setState("landmarkCount", res.landmarkCount ?? null);
          setState("detectedParameters", res.blendshapeVector ?? null);
          setState("pose", res.pose ?? null);
          setState("recognitionSource", res.source ?? null);
          setState("lastDetectAt", Date.now());
        }
        drawOverlay();
      } else {
        const reason = faceDetector.lastError || initResult?.message || "\u8BC6\u522B\u5F15\u64CE\u672A\u5C31\u7EEA";
        showToast2(`${reason}\u3002\u672C\u56FE\u672A\u4EA7\u751F\u68C0\u6D4B\u53C2\u6570\uFF0C\u53EF\u5728\u4E2D\u680F\u624B\u52A8\u8C03\u53C2\u540E\u68C0\u7D22\u3002`, "warning", 5200);
        setState("faceDetected", false);
        setState("detectedParameters", BLENDSHAPE_ORDER.map(() => null));
        setState("landmarkCount", null);
        setState("pose", null);
      }
      refreshStatusTag();
    };
    els.image.onerror = () => showToast2("\u56FE\u7247\u89E3\u7801\u5931\u8D25\uFF0C\u8BF7\u66F4\u6362\u6587\u4EF6\u3002", "error");
    els.image.src = objectUrl;
    els.image.hidden = false;
    els.video.hidden = true;
    els.cameraEmpty.hidden = true;
    hideCameraError();
  }
  function closeImage() {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    }
    els.image.removeAttribute("src");
    els.image.hidden = true;
    setState("queryImageId", null);
    overlayPoints = null;
    clearOverlay();
    if (appState.camera.active) {
      els.video.hidden = false;
      setState("inputSource", "camera");
    } else {
      els.cameraEmpty.hidden = false;
      setState("inputSource", "manual");
    }
    setState("faceDetected", false);
    setState("landmarkCount", null);
    setState("pose", null);
    showToast2("\u5DF2\u5173\u95ED\u56FE\u7247\uFF0C\u6062\u590D\u6444\u50CF\u5934/\u624B\u52A8\u6A21\u5F0F\u3002", "info");
  }
  function makeThumb() {
    const src = appState.inputSource === "image" ? els.image : els.video;
    const sw = src?.videoWidth || src?.naturalWidth || 0;
    const sh = src?.videoHeight || src?.naturalHeight || 0;
    if (!sw || !sh || src.hidden) return null;
    const cv = document.createElement("canvas");
    cv.width = 180;
    cv.height = 240;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#14191F";
    ctx.fillRect(0, 0, 180, 240);
    if (appState.inputSource === "image") {
      const fit = Math.min(180 / sw, 240 / sh);
      const dw = sw * fit, dh = sh * fit;
      ctx.drawImage(src, (180 - dw) / 2, (240 - dh) / 2, dw, dh);
    } else {
      const cropW = Math.min(sw, sh * (180 / 240));
      const cropH = cropW * (240 / 180);
      ctx.save();
      ctx.translate(180, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(src, (sw - cropW) / 2, (sh - cropH) / 2, cropW, cropH, 0, 0, 180, 240);
      ctx.restore();
    }
    try {
      return cv.toDataURL("image/jpeg", 0.82);
    } catch {
      return null;
    }
  }
  function captureSnapshot() {
    const snap = {
      parameters: [...appState.searchParameters],
      pose: appState.pose ? { ...appState.pose } : null,
      thumb: makeThumb(),
      takenAt: Date.now(),
      sourceLabel: inputSourceLabel()
    };
    setState("currentSnapshot", snap);
    showToast2("\u5DF2\u622A\u53D6\u5F53\u524D\u8868\u60C5\u5FEB\u7167\uFF0852 \u7EF4 + \u59FF\u6001 + \u7F29\u7565\u56FE\uFF0C\u4EC5\u4FDD\u5B58\u5728\u5185\u5B58\u4E2D\uFF0C\u4E0D\u843D\u76D8\uFF09\u3002", "success");
  }
  function clearSnapshot() {
    setState("currentSnapshot", null);
    showToast2("\u5FEB\u7167\u5DF2\u6E05\u9664\uFF08\u5185\u5B58\u526F\u672C\u5DF2\u91CA\u653E\uFF09\u3002", "info");
  }
  function inputSourceLabel() {
    return { camera: "\u5B9E\u65F6\u68C0\u6D4B", image: "\u56FE\u7247\u8BC6\u522B", manual: "\u624B\u52A8\u8F93\u5165" }[appState.inputSource] ?? "\u2014";
  }
  function setStatusTag(text, cls = "") {
    els.statusTag.textContent = text;
    els.statusTag.className = `stage-status-tag ${cls}`.trim();
  }
  function refreshStatusTag() {
    const cam = appState.camera;
    if (appState.inputSource === "image") {
      if (faceDetector.status === "running") setStatusTag("\u56FE\u7247\u8BC6\u522B\u4E2D", "is-live");
      else if (faceDetector.status === "loading") setStatusTag("\u8BC6\u522B\u5F15\u64CE\u52A0\u8F7D\u4E2D\u2026", "is-warn");
      else setStatusTag("\u56FE\u7247\u6A21\u5F0F \xB7 \u8BC6\u522B\u5F15\u64CE\u672A\u5C31\u7EEA", "is-warn");
    } else if (cam.active) {
      if (cam.paused) setStatusTag("\u68C0\u6D4B\u5DF2\u6682\u505C");
      else if (faceDetector.status === "running") setStatusTag("\u8BC6\u522B\u4E2D \xB7 \u672C\u5730\u5904\u7406", "is-live");
      else if (faceDetector.status === "loading") setStatusTag("\u8BC6\u522B\u5F15\u64CE\u52A0\u8F7D\u4E2D\u2026", "is-warn");
      else if (faceDetector.status === "error") setStatusTag("\u8BC6\u522B\u5F15\u64CE\u52A0\u8F7D\u5931\u8D25", "is-warn");
      else setStatusTag(faceDetector.modelFileReady ? "\u6A21\u578B\u5DF2\u5C31\u4F4D \xB7 \u5F15\u64CE\u672A\u63A5\u5165\uFF08\u6F14\u793A\u6A21\u5F0F\uFF09" : "\u6A21\u578B\u672A\u914D\u7F6E \xB7 \u6F14\u793A\u6A21\u5F0F", "is-warn");
    } else {
      setStatusTag("\u672A\u5F00\u542F");
    }
  }
  function showCameraError(text) {
    els.errorBox.hidden = false;
    els.errorText.textContent = text;
    els.cameraEmpty.hidden = true;
    setStatusTag("\u6444\u50CF\u5934\u4E0D\u53EF\u7528", "is-warn");
    setState("camera", { active: false, paused: false, error: text });
  }
  function hideCameraError() {
    els.errorBox.hidden = true;
    if (!appState.camera.active && appState.inputSource !== "image") els.cameraEmpty.hidden = false;
  }
  var SOURCE_TEXT = {
    wasm: "\u6D4F\u89C8\u5668 WASM \u8BC6\u522B\uFF08\u672C\u5730\uFF09",
    backend: "\u672C\u5730\u540E\u7AEF\u8BC6\u522B\uFF08127.0.0.1\uFF09",
    demo: "\u6F14\u793A\u6570\u636E",
    manual: "\u624B\u52A8\u8F93\u5165"
  };
  function timeOf(ts) {
    return ts ? new Date(ts).toLocaleTimeString("zh-CN", { hour12: false }) : "\u2014";
  }
  function refreshCaptureInfo() {
    const det = appState.faceDetected;
    const dd = els.infoFaceDetected;
    dd.textContent = det ? "\u68C0\u6D4B\u5230\u4EBA\u8138" : "\u672A\u68C0\u6D4B\u5230\u4EBA\u8138";
    dd.className = det ? "is-ok" : "";
    els.infoLandmarks.textContent = appState.landmarkCount != null ? String(appState.landmarkCount) : "\u2014";
    const pose = appState.pose;
    const expecting = appState.camera.active || appState.inputSource === "image";
    const poseText = pose ? formatPose(pose.yaw) : expecting && faceDetector.status === "running" ? "\u59FF\u6001\u4F30\u8BA1\u672A\u914D\u7F6E" : "\u2014";
    els.infoPoseYaw.textContent = pose ? formatPose(pose.yaw) : "\u2014";
    els.infoPosePitch.textContent = pose ? formatPose(pose.pitch) : "\u2014";
    els.infoPoseRoll.textContent = pose ? formatPose(pose.roll) : "\u2014";
    els.infoPosePitch.title = poseText === "\u59FF\u6001\u4F30\u8BA1\u672A\u914D\u7F6E" ? poseText : "";
    els.infoPoseYaw.title = els.infoPosePitch.title;
    els.infoPoseRoll.title = els.infoPosePitch.title;
    els.infoLastDetect.textContent = timeOf(appState.lastDetectAt);
    els.infoSource.textContent = appState.recognitionSource ? `${SOURCE_TEXT[appState.recognitionSource] ?? appState.recognitionSource}` : appState.inputSource === "manual" ? "\u624B\u52A8\u8F93\u5165" : "\u2014\uFF08\u7B49\u5F85\u8BC6\u522B\u6216\u624B\u52A8\u8F93\u5165\uFF09";
    const snap = appState.currentSnapshot;
    els.snapshotInfo.textContent = snap ? `\u5DF2\u622A\u53D6 ${timeOf(snap.takenAt)}\uFF08\u6765\u6E90\uFF1A${snap.sourceLabel}\uFF09` : "\u672A\u622A\u53D6";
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
        if (typeof v === "number" && v > (topVal ?? 0)) {
          topVal = v;
          topName = dim;
        }
      }
      let value, cls;
      if (typeof topVal === "number" && topVal > 0.01) {
        const cn = specByName.get(topName).cn;
        value = `${cn} ${formatValue(topVal)}${hasDetected ? "" : "\uFF08\u624B\u52A8\uFF09"}`;
        cls = "is-active";
      } else {
        value = hasDetected ? "\u5E73\u9759 / \u4F4E\u6FC0\u6D3B" : "\u5F85\u8BC6\u522B";
        cls = "is-idle";
      }
      return `<div class="region-chip">
      <span class="region-chip-label"><span>${r.label}</span><span>${REGION_DIMS[r.key].length} \u9879</span></span>
      <span class="region-chip-value ${cls}">${value}</span>
    </div>`;
    });
    els.regionSummary.innerHTML = parts.join("");
  }
  function refreshActions() {
    const cam = appState.camera;
    const imgMode = appState.inputSource === "image";
    els.btnStart.disabled = cam.active;
    els.btnStop.disabled = !cam.active;
    els.btnPause.disabled = !(cam.active && !imgMode);
    els.btnPause.innerHTML = cam.paused ? `${icon("play", 14)} \u7EE7\u7EED\u68C0\u6D4B` : `${icon("pause", 14)} \u6682\u505C\u68C0\u6D4B`;
    els.btnCloseImage.hidden = !imgMode;
    els.btnLockCamera.classList.toggle("btn-accent2", appState.isLocked);
    els.btnLockCamera.innerHTML = appState.isLocked ? `${icon("unlock", 14)} \u89E3\u9501` : `${icon("lock", 14)} \u9501\u5B9A`;
    els.cameraEmpty.hidden = cam.active || imgMode || imageIsShown();
    els.stage.classList.toggle("mirrored", !imgMode && cam.active);
    refreshStatusTag();
  }
  function initCameraPanel() {
    Object.assign(els, {
      stage: q("cameraStage"),
      video: q("cameraVideo"),
      image: q("imagePreview"),
      canvas: q("overlayCanvas"),
      statusTag: q("cameraStatusTag"),
      cameraEmpty: q("cameraEmpty"),
      errorBox: q("cameraErrorBox"),
      errorText: q("cameraErrorText"),
      dropHint: q("dropHint"),
      btnStart: q("btnStartCamera"),
      btnPause: q("btnPauseDetect"),
      btnCapture: q("btnCapture"),
      btnStop: q("btnStopCamera"),
      btnLockCamera: q("btnLockCamera"),
      btnResetZero: q("btnResetZeroCamera"),
      btnUpload: q("btnUploadImage"),
      fileInput: q("fileImage"),
      btnCloseImage: q("btnCloseImage"),
      infoFaceDetected: q("infoFaceDetected"),
      infoLandmarks: q("infoLandmarks"),
      infoPoseYaw: q("infoPoseYaw"),
      infoPosePitch: q("infoPosePitch"),
      infoPoseRoll: q("infoPoseRoll"),
      infoLastDetect: q("infoLastDetect"),
      infoSource: q("infoSource"),
      snapshotInfo: q("snapshotInfo"),
      btnClearSnapshot: q("btnClearSnapshot"),
      regionSummary: q("regionSummary")
    });
    els.btnStart.addEventListener("click", startCamera);
    els.btnPause.addEventListener("click", togglePause);
    els.btnStop.addEventListener("click", () => stopCamera());
    els.btnCapture.addEventListener("click", captureSnapshot);
    els.btnClearSnapshot.addEventListener("click", clearSnapshot);
    els.btnLockCamera.addEventListener("click", () => {
      setState("isLocked", !appState.isLocked);
      showToast2(appState.isLocked ? "\u5DF2\u9501\u5B9A\uFF1A\u5B9E\u65F6\u503C\u4ECD\u663E\u793A\uFF0C\u4F46\u4E0D\u518D\u540C\u6B65\u8FDB\u68C0\u7D22\u53C2\u6570\u3002" : "\u5DF2\u89E3\u9501\uFF1A\u5B9E\u65F6\u503C\u6062\u590D\u540C\u6B65\u3002", "info");
    });
    els.btnResetZero.addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("afrs:reset-params"));
    });
    els.btnUpload.addEventListener("click", () => els.fileInput.click());
    els.fileInput.addEventListener("change", () => {
      if (els.fileInput.files?.[0]) useImageFile(els.fileInput.files[0]);
      els.fileInput.value = "";
    });
    els.btnCloseImage.addEventListener("click", closeImage);
    q("btnRetryCamera").addEventListener("click", () => {
      hideCameraError();
      startCamera();
    });
    els.stage.addEventListener("dragover", (e) => {
      e.preventDefault();
      els.dropHint.hidden = false;
    });
    els.stage.addEventListener("dragleave", () => {
      els.dropHint.hidden = true;
    });
    els.stage.addEventListener("drop", (e) => {
      e.preventDefault();
      els.dropHint.hidden = true;
      const file = e.dataTransfer?.files?.[0];
      if (file) useImageFile(file);
    });
    new ResizeObserver(() => drawOverlay()).observe(els.stage);
    els.video.addEventListener("loadedmetadata", drawOverlay);
    subscribe("camera", refreshActions);
    subscribe("camera", refreshCaptureInfo);
    subscribe("inputSource", refreshActions);
    subscribe("inputSource", refreshCaptureInfo);
    subscribe("faceDetected", refreshCaptureInfo);
    subscribe("detectedParameters", refreshRegionSummary);
    subscribe("searchParameters", refreshRegionSummary);
    subscribe("pose", refreshCaptureInfo);
    subscribe("lastDetectAt", refreshCaptureInfo);
    subscribe("recognitionSource", refreshCaptureInfo);
    subscribe("currentSnapshot", refreshCaptureInfo);
    subscribe("isLocked", refreshActions);
    subscribe("mediapipe", refreshActions);
    refreshActions();
    refreshCaptureInfo();
    refreshRegionSummary();
  }
  function shutdownCameraPanel() {
    stopCamera({ silent: true });
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    }
    faceDetector.dispose();
  }

  // expression-palette-main/phase2/phase2/js/services/faceSearchService.js
  var B_TO_BACKEND_REGIONS = {
    brow: ["brow"],
    eye: ["eyelid"],
    nose: ["nose"],
    mouth: ["mouth", "jaw"],
    cheek: ["cheek"]
  };
  function buildBackendOptions(options = {}) {
    const mode = options.mode === "partial" ? "partial" : "overall";
    const out = {
      mode,
      minSimilarity: typeof options.minSimilarity === "number" ? options.minSimilarity : 0,
      limit: options.limit ?? 20,
      sort: options.sort ?? "similarity-desc"
    };
    if (mode === "partial") {
      const regions = Array.isArray(options.regions) ? options.regions : [];
      const backendRegions = [];
      const weights = {};
      for (const key of regions) {
        const mapped = B_TO_BACKEND_REGIONS[key] || [];
        const w = options.regionWeights?.[key] ?? 1;
        for (const name of mapped) {
          backendRegions.push(name);
          weights[name] = w;
        }
      }
      out.regions = [...new Set(backendRegions)];
      out.regionWeights = weights;
    }
    if (options.angle) out.angle = options.angle;
    return out;
  }
  var faceSearchService = {
    /**
     * @param {{parameters:(number|null)[], pose:{yaw:number,pitch:number,roll:number}|null}} query
     * @param {Object} options 见 searchController.runSearch
     * @returns {Promise<{source:'backend', status:'ok'|'error', results:Array, meta:Object}>}
     */
    async search(query, options) {
      const base = String(APP_CONFIG.API_BASE || "").replace(/\/+$/, "");
      const emptyMeta = { message: "", elapsedMs: 0 };
      if (!base) {
        return {
          source: "backend",
          status: "error",
          results: [],
          meta: { ...emptyMeta, message: "\u672A\u914D\u7F6E\u68C0\u7D22\u540E\u7AEF\u5730\u5740\uFF08APP_CONFIG.API_BASE\uFF09\u3002" }
        };
      }
      const parameters = query?.parameters;
      if (!Array.isArray(parameters) || parameters.length !== 52) {
        return {
          source: "backend",
          status: "error",
          results: [],
          meta: { ...emptyMeta, message: "\u68C0\u7D22\u53C2\u6570\u5FC5\u987B\u662F 52 \u9879\uFF08\u5F53\u524D " + (Array.isArray(parameters) ? parameters.length : 0) + " \u9879\uFF09\u3002" }
        };
      }
      const body = {
        query: {
          parameters: parameters.map((v) => typeof v === "number" && Number.isFinite(v) ? v : null),
          pose: query?.pose ?? null
        },
        options: buildBackendOptions(options)
      };
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1e4);
      const t0 = performance.now();
      try {
        const res = await fetch(`${base}/api/search`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal
        });
        if (!res.ok) {
          throw new Error(`\u68C0\u7D22\u540E\u7AEF\u8FD4\u56DE HTTP ${res.status}`);
        }
        const data = await res.json();
        const elapsedMs = Math.round(performance.now() - t0);
        if (!data || data.status !== "ok") {
          return {
            source: "backend",
            status: "error",
            results: [],
            meta: { ...data?.meta || {}, elapsedMs, message: data?.meta?.message || "\u68C0\u7D22\u670D\u52A1\u8FD4\u56DE\u5F02\u5E38\u3002" }
          };
        }
        const results = (Array.isArray(data.results) ? data.results : []).map((r) => ({
          ...r,
          imageUrl: r.imageUrl || `${base}/api/image/${encodeURIComponent(r.assetId)}`
        }));
        return {
          source: "backend",
          status: "ok",
          results,
          meta: { ...data.meta || {}, elapsedMs }
        };
      } catch (err) {
        const aborted = err?.name === "AbortError";
        return {
          source: "backend",
          status: "error",
          results: [],
          meta: {
            ...emptyMeta,
            elapsedMs: Math.round(performance.now() - t0),
            message: aborted ? `\u68C0\u7D22\u540E\u7AEF\u54CD\u5E94\u8D85\u65F6\uFF08${base}\uFF09\u3002\u8BF7\u786E\u8BA4\u5DF2\u542F\u52A8 D \u7EC4\u540E\u7AEF\uFF1Apython server.py` : `\u65E0\u6CD5\u8FDE\u63A5\u68C0\u7D22\u540E\u7AEF\uFF08${base}\uFF09\u3002\u8BF7\u5148\u542F\u52A8 D \u7EC4\u540E\u7AEF\uFF1Acd phase2/D_retrieval && python server.py`
          }
        };
      } finally {
        clearTimeout(timer);
      }
    }
  };

  // expression-palette-main/phase2/phase2/js/searchController.js
  function clone(f) {
    return JSON.parse(JSON.stringify(f));
  }
  function isDefaultAngle(angle) {
    if (!angle) return true;
    return ["yaw", "pitch", "roll"].every((k) => Array.isArray(angle[k]) && angle[k].length === 2 && angle[k][0] === DEFAULT_ANGLE_FILTER[k][0] && angle[k][1] === DEFAULT_ANGLE_FILTER[k][1]) && angle.tolerance === DEFAULT_ANGLE_FILTER.tolerance && angle.unknownPolicy === DEFAULT_ANGLE_FILTER.unknownPolicy;
  }
  function validateDraft() {
    const d = appState.filtersDraft;
    if (d.mode === "partial" && d.regions.length === 0) {
      return { ok: false, msg: "\u5C40\u90E8\u68C0\u7D22\u81F3\u5C11\u9700\u8981\u9009\u62E9\u4E00\u4E2A\u9762\u90E8\u533A\u57DF\u3002" };
    }
    const axes = [["yaw", "Yaw"], ["pitch", "Pitch"], ["roll", "Roll"]];
    for (const [key, label] of axes) {
      const [min, max] = d.angle[key];
      if (min > max) return { ok: false, msg: `${label} \u89D2\u5EA6\u8303\u56F4\u65E0\u6548\uFF1A\u6700\u5C0F\u503C\u4E0D\u80FD\u5927\u4E8E\u6700\u5927\u503C\u3002` };
    }
    return { ok: true };
  }
  function commitFilters() {
    const v = validateDraft();
    if (!v.ok) {
      showToast2(v.msg, "error");
      return false;
    }
    setState("filtersActive", clone(appState.filtersDraft));
    return true;
  }
  function buildFilterSummary(active) {
    const a = active;
    const regionText = a.mode === "partial" ? `\u5C40\u90E8\u68C0\u7D22\uFF08${a.regions.map((k) => REGIONS.find((r) => r.key === k)?.label ?? k).join("+") || "\u672A\u9009\u533A\u57DF"}\uFF1B\u6743\u91CD ${a.regions.map((k) => `${REGIONS.find((r) => r.key === k)?.label ?? k} ${a.regionWeights[k]?.toFixed(1) ?? "1.0"}`).join("\u3001") || "\u2014"}\uFF09` : "\u6574\u4F53\u68C0\u7D22\uFF0843 \u9879\uFF0C\u6392\u9664\u4E2D\u6027\u57FA\u51C6\u4E0E\u89C6\u7EBF\uFF09";
    const angle = `\u59FF\u6001 Yaw ${a.angle.yaw[0]}\xB0~${a.angle.yaw[1]}\xB0\u3001Pitch ${a.angle.pitch[0]}\xB0~${a.angle.pitch[1]}\xB0\u3001Roll ${a.angle.roll[0]}\xB0~${a.angle.roll[1]}\xB0\uFF08\u5BB9\u5DEE ${a.angle.tolerance}\xB0\uFF0C\u59FF\u6001\u672A\u77E5${a.angle.unknownPolicy === "exclude" ? "\u6392\u9664" : "\u4FDD\u7559"}\uFF09`;
    const sortText = a.sort === "pose-diff-first" ? "\u59FF\u6001\u5DEE\u5F02\u4F18\u5148" : "\u76F8\u4F3C\u5EA6\u4ECE\u9AD8\u5230\u4F4E";
    return `${regionText}\uFF5C\u6700\u4F4E\u76F8\u4F3C\u5EA6 ${Math.round(a.minSimilarity * 100)}%\uFF5C${angle}\uFF5C${a.limit} \u6761\uFF5C${sortText}`;
  }
  function assetFromBackend(r) {
    return {
      id: r.assetId,
      imageUrl: r.imageUrl || `${String(APP_CONFIG.API_BASE).replace(/\/+$/, "")}/api/image/${encodeURIComponent(r.assetId)}`,
      source: "\u672C\u5730\u7D20\u6750\u5E93\uFF08D \u7EC4\u68C0\u7D22\u540E\u7AEF\uFF09",
      license: "\u89C1 C \u7EC4\u7D20\u6750\u6E05\u5355",
      parameters: r.parameters || {},
      pose: r.pose ?? null,
      tags: r.tags || [],
      isDemo: false
    };
  }
  async function runSearch() {
    if (!commitFilters()) return;
    const active = appState.filtersActive;
    const repository = faceAssetRepository;
    if (!APP_CONFIG.API_BASE && !repository.count) {
      setState("results", {
        status: "error",
        items: [],
        message: "\u7D20\u6750\u5E93\u4E3A\u7A7A\uFF1A\u8BF7\u5148\u542F\u52A8 D \u7EC4\u68C0\u7D22\u540E\u7AEF\uFF0C\u6216\u5728 js/data/demoFaceAssets.js \u6DFB\u52A0\u7D20\u6750\u3002",
        meta: null
      });
      showToast2("\u7D20\u6750\u5E93\u4E3A\u7A7A\uFF0C\u65E0\u6CD5\u68C0\u7D22\u3002", "error");
      return;
    }
    const query = {
      parameters: [...appState.searchParameters],
      pose: appState.currentSnapshot?.pose ?? appState.pose
      // 有快照时以快照姿态为目标姿态
    };
    const options = {
      mode: active.mode,
      regions: [...active.regions],
      regionWeights: { ...active.regionWeights },
      minSimilarity: active.minSimilarity,
      limit: active.limit,
      sort: active.sort
    };
    if (!isDefaultAngle(active.angle)) options.angle = clone(active.angle);
    if (!query.parameters.some((v) => typeof v === "number" && v !== 0)) {
      showToast2("\u5F53\u524D 52 \u7EF4\u53C2\u6570\u5168\u4E3A 0\uFF08\u4E2D\u6027\uFF09\uFF1A\u5C06\u6309\u4E2D\u6027\u8868\u60C5\u68C0\u7D22\uFF0C\u53EF\u5148\u5728\u4E2D\u680F\u8C03\u6574\u53C2\u6570\u3002", "warning", 4200);
    }
    setState("results", { status: "loading", items: [], message: "", meta: null });
    const t0 = performance.now();
    let res;
    try {
      res = await faceSearchService.search(query, options);
    } catch (err) {
      setState("results", {
        status: "error",
        items: [],
        message: `\u68C0\u7D22\u6267\u884C\u51FA\u9519\uFF1A${err?.message ?? err}`,
        meta: null
      });
      showToast2("\u68C0\u7D22\u51FA\u9519\uFF0C\u8BF7\u67E5\u770B\u7ED3\u679C\u533A\u63D0\u793A\u3002", "error");
      return;
    }
    const elapsedMs = Math.round(performance.now() - t0);
    if (res?.status === "ok" && Array.isArray(res.results)) {
      const queryImageId = appState.inputSource === "image" ? appState.queryImageId : null;
      const firstPass = res.results.filter((r) => {
        if (queryImageId && r.assetId === queryImageId) return false;
        return !(typeof r.score === "number" && r.score >= 0.9999);
      });
      const items = firstPass.map((r) => {
        const local = repository.getAssetById(r.assetId);
        const asset = local || assetFromBackend(r);
        return asset ? { asset, score: r.score, poseDiff: r.poseDiff ?? null } : null;
      }).filter(Boolean);
      setState("results", {
        status: items.length ? "ok" : "empty",
        items,
        message: "",
        meta: {
          ...res.meta,
          elapsedMs,
          summary: buildFilterSummary(active),
          source: res.source,
          excludedExactMatch: res.results.length - firstPass.length
        }
      });
      if (items.length) {
        showToast2(`\u68C0\u7D22\u5B8C\u6210\uFF1A${items.length} \u6761\u7ED3\u679C\uFF08${elapsedMs}ms\uFF09\u3002`, "success");
      } else {
        showToast2("\u6CA1\u6709\u5339\u914D\u7684\u53C2\u8003\u56FE\uFF1A\u53EF\u8C03\u9AD8\u76F8\u4F3C\u5EA6\u9608\u503C\u6216\u8C03\u6574\u89D2\u5EA6/\u533A\u57DF\u6761\u4EF6\u3002", "info", 4200);
      }
    } else if (res?.status === "unimplemented") {
      setState("results", {
        status: "unimplemented",
        items: [],
        message: res.meta?.message ?? "\u68C0\u7D22\u7B97\u6CD5\u5C1A\u672A\u63A5\u5165\u3002",
        meta: { ...res.meta, elapsedMs, summary: buildFilterSummary(active) }
      });
    } else {
      setState("results", {
        status: "error",
        items: [],
        message: res?.meta?.message ?? "\u68C0\u7D22\u670D\u52A1\u8FD4\u56DE\u672A\u77E5\u9519\u8BEF\u3002",
        meta: { ...res.meta, elapsedMs, summary: buildFilterSummary(active) }
      });
      showToast2("\u68C0\u7D22\u5931\u8D25\uFF0C\u8BF7\u67E5\u770B\u7ED3\u679C\u533A\u63D0\u793A\u3002", "error");
    }
  }

  // expression-palette-main/phase2/phase2/js/components/parameterPanel.js
  var rowRefs = /* @__PURE__ */ new Map();
  var els2 = {};
  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }
  function setSliderFill(el, v, max = 1) {
    el.style.setProperty("--fill", `${Math.min(100, Math.max(0, v / max * 100))}%`);
  }
  function buildParamRow(dim) {
    const spec = BLENDSHAPE_SPECS[BLENDSHAPE_ORDER.indexOf(dim)];
    const isNeutral = dim === "_neutral";
    const row = document.createElement("div");
    row.className = `param-row${isNeutral ? " is-readonly" : ""}`;
    row.innerHTML = `
    <div class="param-head">
      <span class="param-name">
        <span class="cn">${spec.cn}</span><code>${dim}</code>
      </span>
      ${isNeutral ? `<span class="badge-neutral-note" title="${NEUTRAL_DIM_NOTE}">\u57FA\u51C6\u5206\u91CF</span>` : ""}
      <span class="badge-override" hidden>\u624B\u52A8</span>
      <input class="param-value num" type="number" min="0" max="1" step="0.01" inputmode="decimal"
             aria-label="${spec.cn} \u6570\u503C\uFF080 \u5230 1\uFF09"${isNeutral ? " readonly" : ""}>
      <button class="param-reset" type="button" title="\u6062\u590D\u8BE5\u9879\u5B9E\u65F6\u503C / \u6E05\u9664\u5355\u9879\u624B\u52A8\u8986\u76D6" aria-label="\u6062\u590D ${spec.cn}">${icon("reset", 13)}</button>
    </div>
    <input class="param-slider" type="range" min="0" max="1" step="0.01" value="0"
           aria-label="${spec.cn} \u6ED1\u5757"${isNeutral ? " disabled" : ""}>
    <div class="param-live"><span>\u5B9E\u65F6\u503C</span><span class="live-value">\u2014</span></div>
  `;
    if (isNeutral) row.querySelector(".param-live").firstElementChild.textContent = "\u57FA\u51C6\uFF08\u53EA\u8BFB\uFF09";
    const slider = row.querySelector(".param-slider");
    const num = row.querySelector(".param-value");
    const live = row.querySelector(".live-value");
    const badge = row.querySelector(".badge-override");
    const resetBtn = row.querySelector(".param-reset");
    const refs = { slider, num, live, badge, spec };
    if (!rowRefs.has(dim)) rowRefs.set(dim, []);
    rowRefs.get(dim).push(refs);
    slider.addEventListener("input", () => {
      const v = parseFloat(slider.value);
      if (Number.isFinite(v)) setParameterValue(spec.index, v);
    });
    num.addEventListener("change", () => {
      const raw = parseFloat(num.value);
      const v = Number.isFinite(raw) ? clamp01(raw) : 0;
      setParameterValue(spec.index, v);
    });
    resetBtn.addEventListener("click", () => {
      const detected = appState.detectedParameters;
      const fallback = detected[spec.index] != null ? detected[spec.index] : 0;
      setParameterValue(spec.index, fallback, { fromSlider: false, clearOverride: true });
      showToast2(`\u300C${spec.cn}\u300D\u5DF2\u6062\u590D\uFF08${detected[spec.index] != null ? "\u5B9E\u65F6\u503C" : "\u9ED8\u8BA4 0"}\uFF09\uFF0C\u5355\u9879\u8986\u76D6\u5DF2\u6E05\u9664\u3002`, "info", 2200);
    });
    return row;
  }
  function setParameterValue(index, value, { clearOverride = false } = {}) {
    const nextParams = [...appState.searchParameters];
    const nextMask = [...appState.overrideMask];
    nextParams[index] = value;
    if (clearOverride) nextMask[index] = false;
    else nextMask[index] = true;
    setState("searchParameters", nextParams);
    setState("overrideMask", nextMask);
    refreshRow(BLENDSHAPE_ORDER[index]);
  }
  function refreshRow(index) {
    const dim = BLENDSHAPE_ORDER[index];
    const refsList = rowRefs.get(dim);
    if (!refsList) return;
    const sv = appState.searchParameters[index];
    const dv = appState.detectedParameters[index];
    const ov = appState.overrideMask[index];
    for (const refs of refsList) {
      refs.slider.value = sv ?? 0;
      setSliderFill(refs.slider, sv ?? 0, 1);
      refs.num.value = sv == null ? "" : sv.toFixed(2);
      refs.num.title = sv == null ? "\u8BE5\u7EF4\u5EA6\u672A\u68C0\u6D4B\uFF08\u624B\u52A8\u8F93\u5165 0\u20131 \u6570\u503C\u53EF\u8986\u76D6\uFF09" : "";
      refs.live.textContent = dv == null ? "\u2014" : dv.toFixed(2);
      refs.live.classList.toggle("is-live", dv != null && appState.faceDetected);
      refs.badge.hidden = !ov;
    }
  }
  function refreshAllRows() {
    for (let i = 0; i < BLENDSHAPE_ORDER.length; i++) refreshRow(i);
  }
  function onDetectedUpdate() {
    const detected = appState.detectedParameters;
    for (const refsList of rowRefs.values()) {
      for (const refs of refsList) {
        const v = detected[refs.spec.index];
        refs.live.textContent = v == null ? "\u2014" : v.toFixed(2);
        refs.live.classList.toggle("is-live", v != null && appState.faceDetected);
      }
    }
    if (!appState.isLocked && appState.inputSource !== "manual") {
      const next = [...appState.searchParameters];
      const mask = appState.overrideMask;
      let changed = false;
      for (let i = 0; i < BLENDSHAPE_ORDER.length; i++) {
        if (!mask[i] && next[i] !== detected[i]) {
          next[i] = detected[i];
          changed = true;
        }
      }
      if (changed) {
        setState("searchParameters", next);
        refreshAllRows();
      }
    }
  }
  function buildGroup(key, title, dims, { collapsed = false, note = "" } = {}) {
    const section = document.createElement("section");
    section.className = `param-group${collapsed ? " collapsed" : ""}${key === "ADV" ? " advanced" : ""}`;
    section.innerHTML = `
    <button class="param-group-head" type="button" aria-expanded="${!collapsed}">
      <h3>${title}</h3><span class="group-count num">${dims.length} \u9879</span>
      <span class="chevron">${icon("chevron", 14)}</span>
    </button>
    <div class="param-group-body">${note ? `<p class="group-note">${note}</p>` : ""}</div>
  `;
    const body = section.querySelector(".param-group-body");
    for (const dim of dims) body.appendChild(buildParamRow(dim));
    section.querySelector(".param-group-head").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      section.classList.toggle("collapsed");
      btn.setAttribute("aria-expanded", String(!section.classList.contains("collapsed")));
    });
    return section;
  }
  function resetAllParams() {
    setState("searchParameters", BLENDSHAPE_ORDER.map(() => 0));
    setState("overrideMask", BLENDSHAPE_ORDER.map(() => false));
    refreshAllRows();
    showToast2("\u5DF2\u91CD\u7F6E\uFF1A\u6E05\u7A7A\u5168\u90E8\u5355\u9879\u8986\u76D6\uFF0C52 \u7EF4\u5168\u90E8\u7F6E 0\u3002", "info");
  }
  function enterManualMode() {
    setState("inputSource", "manual");
    setState("recognitionSource", "manual");
    resetAllParams();
    showToast2("\u5DF2\u8FDB\u5165\u624B\u52A8\u8F93\u5165\u6A21\u5F0F\uFF1A\u5168\u90E8\u53C2\u6570\u4ECE 0 \u5F00\u59CB\uFF0C\u53EF\u81EA\u7531\u62D6\u52A8\u6ED1\u5757\u3002", "info");
  }
  function restoreLiveParams() {
    const detected = appState.detectedParameters;
    if (!detected.some((v) => v != null)) {
      showToast2("\u6682\u65E0\u5B9E\u65F6\u68C0\u6D4B\u6570\u636E\u53EF\u6062\u590D\uFF08\u8BC6\u522B\u5F15\u64CE\u672A\u63A5\u5165\u6216\u672A\u68C0\u6D4B\u5230\u4EBA\u8138\uFF09\u3002", "warning");
      return;
    }
    setState("searchParameters", [...detected]);
    setState("overrideMask", BLENDSHAPE_ORDER.map(() => false));
    refreshAllRows();
    showToast2("\u5DF2\u7528\u5B9E\u65F6\u68C0\u6D4B\u53C2\u6570\u8986\u76D6\u68C0\u7D22\u53C2\u6570\uFF0C\u5355\u9879\u624B\u52A8\u8986\u76D6\u5DF2\u6E05\u7A7A\u3002", "success");
  }
  function toggleLock() {
    setState("isLocked", !appState.isLocked);
    showToast2(
      appState.isLocked ? "\u5DF2\u9501\u5B9A\uFF1A\u5B9E\u65F6\u503C\u7EE7\u7EED\u663E\u793A\uFF0C\u4F46\u4E0D\u518D\u540C\u6B65\u8FDB\u68C0\u7D22\u53C2\u6570\u3002" : "\u5DF2\u89E3\u9501\uFF1A\u672A\u8986\u76D6\u7EF4\u5EA6\u5C06\u6062\u590D\u5B9E\u65F6\u540C\u6B65\u3002",
      "info"
    );
  }
  function renderPresets() {
    els2.presetCount.textContent = String(appState.presets.length);
    const list = els2.presetList;
    list.innerHTML = "";
    if (!appState.presets.length) {
      list.innerHTML = '<p class="preset-empty">\u6682\u65E0\u4FDD\u5B58\u7684\u7EC4\u5408\u3002\u70B9\u51FB\u300C\u4FDD\u5B58\u53C2\u6570\u7EC4\u5408\u300D\u53EF\u628A\u5F53\u524D 52 \u7EF4\u6570\u5B57\u5B58\u5165\u6D4F\u89C8\u5668\u672C\u5730\uFF08\u4E0D\u4FDD\u5B58\u4EFB\u4F55\u753B\u9762\uFF09\u3002</p>';
      return;
    }
    for (const p of appState.presets) {
      const item = document.createElement("div");
      item.className = "preset-item";
      const versionWarn = p.version !== SPEC_VERSION ? " \u26A0" : "";
      item.innerHTML = `
      <span class="preset-item-name" title="${p.name}\uFF08\u7248\u672C ${p.version}${versionWarn}\uFF09"></span>
      <span class="preset-item-time num"></span>
      <button class="btn btn-sm" type="button">\u8F7D\u5165</button>
      <button class="btn btn-sm btn-del" type="button">\u5220\u9664</button>
    `;
      item.querySelector(".preset-item-name").textContent = p.name;
      item.querySelector(".preset-item-time").textContent = new Date(p.createdAt).toLocaleString("zh-CN", { hour12: false });
      const [btnLoad, btnDel] = item.querySelectorAll("button");
      btnLoad.addEventListener("click", () => {
        setState("searchParameters", [...p.values]);
        setState("overrideMask", BLENDSHAPE_ORDER.map(() => true));
        refreshAllRows();
        if (p.version !== SPEC_VERSION) {
          showToast2(`\u7EC4\u5408\u300C${p.name}\u300D\u4FDD\u5B58\u4E8E\u53C2\u6570\u7248\u672C ${p.version}\uFF0C\u4E0E\u5F53\u524D\u7248\u672C\u4E0D\u4E00\u81F4\uFF0C\u4ECD\u6309\u56FA\u5B9A\u540D\u79F0\u987A\u5E8F\u8F7D\u5165\u3002`, "warning", 4500);
        } else {
          showToast2(`\u5DF2\u8F7D\u5165\u7EC4\u5408\u300C${p.name}\u300D\uFF0852 \u7EF4\u6309\u540D\u79F0\u7248\u672C\u5BF9\u9F50\uFF09\u3002`, "success");
        }
      });
      btnDel.addEventListener("click", () => {
        setState("presets", appState.presets.filter((x) => x.id !== p.id));
        persistPresets();
        renderPresets();
        showToast2(`\u7EC4\u5408\u300C${p.name}\u300D\u5DF2\u5220\u9664\u3002`, "info");
      });
      list.appendChild(item);
    }
  }
  function openPresetModal() {
    els2.presetModal.hidden = false;
    els2.presetNameInput.value = "";
    els2.presetNameInput.focus();
  }
  function closePresetModal() {
    els2.presetModal.hidden = true;
  }
  function confirmPreset() {
    const name = els2.presetNameInput.value.trim() || `\u7EC4\u5408 ${appState.presets.length + 1}`;
    const preset = makePreset(name, appState.searchParameters);
    setState("presets", [preset, ...appState.presets]);
    persistPresets();
    renderPresets();
    closePresetModal();
    showToast2(`\u53C2\u6570\u7EC4\u5408\u300C${name}\u300D\u5DF2\u4FDD\u5B58\u5230\u672C\u5730\uFF08\u4EC5 52 \u4E2A\u6570\u5B57\u4E0E\u7248\u672C\u53F7\uFF0C\u4E0D\u542B\u4EFB\u4F55\u753B\u9762\uFF09\u3002`, "success");
  }
  function refreshSourceChip() {
    const map = {
      camera: { text: "\u5B9E\u65F6\u68C0\u6D4B", cls: "chip-source is-camera" },
      image: { text: "\u56FE\u7247\u8BC6\u522B", cls: "chip-source is-image" },
      manual: { text: "\u624B\u52A8\u8F93\u5165", cls: "chip-source is-manual" }
    };
    const def = map[appState.inputSource] ?? map.manual;
    els2.sourceChip.querySelector(".chip-text").textContent = def.text;
    els2.sourceChip.className = `chip ${def.cls}`;
    els2.lockChip.hidden = !appState.isLocked;
  }
  function initParameterPanel() {
    els2.container = document.getElementById("paramGroups");
    els2.sourceChip = document.getElementById("paramsSourceChip");
    els2.lockChip = document.getElementById("paramsLockChip");
    els2.btnLock = document.getElementById("btnLockToggle");
    els2.btnManual = document.getElementById("btnManualMode");
    els2.btnRestore = document.getElementById("btnRestoreLive");
    els2.btnResetAll = document.getElementById("btnResetAll");
    els2.btnSavePreset = document.getElementById("btnSavePreset");
    els2.btnSearchNow = document.getElementById("btnSearchNow");
    els2.presetList = document.getElementById("presetList");
    els2.presetCount = document.getElementById("presetCount");
    els2.presetModal = document.getElementById("presetModal");
    els2.presetNameInput = document.getElementById("presetNameInput");
    for (const g of UI_GROUPS) {
      els2.container.appendChild(buildGroup(g.key, `${g.key} \xB7 ${g.label}`, g.dims));
    }
    els2.container.appendChild(buildGroup("ADV", "\u5168\u90E8 52 \u9879\uFF08\u9AD8\u7EA7\uFF09", BLENDSHAPE_ORDER, {
      collapsed: true,
      note: "\u5B8C\u6574 52 \u9879\u6309 B \u7EC4\u63A5\u53E3\u56FA\u5B9A\u987A\u5E8F\u6392\u5217\uFF08\u68C0\u7D22\u59CB\u7EC8\u4F7F\u7528\u5B8C\u6574 52 \u7EF4\uFF0CA\u2013E \u53EA\u662F\u5E38\u7528\u7F16\u8F91\u5165\u53E3\uFF09\u3002_neutral \u4E3A\u6A21\u578B\u57FA\u51C6\u5206\u91CF\uFF0C\u53EA\u8BFB\u3002"
    }));
    els2.btnLock.addEventListener("click", toggleLock);
    els2.btnManual.addEventListener("click", enterManualMode);
    els2.btnRestore.addEventListener("click", restoreLiveParams);
    els2.btnResetAll.addEventListener("click", resetAllParams);
    els2.btnSavePreset.addEventListener("click", openPresetModal);
    els2.btnSearchNow.addEventListener("click", () => runSearch());
    document.getElementById("btnPresetConfirm").addEventListener("click", confirmPreset);
    document.getElementById("btnPresetCancel").addEventListener("click", closePresetModal);
    document.getElementById("btnPresetCancelX").addEventListener("click", closePresetModal);
    els2.presetModal.addEventListener("click", (e) => {
      if (e.target === els2.presetModal) closePresetModal();
    });
    els2.presetNameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") confirmPreset();
      if (e.key === "Escape") closePresetModal();
    });
    window.addEventListener("afrs:reset-params", resetAllParams);
    subscribe("detectedParameters", onDetectedUpdate);
    subscribe("inputSource", refreshSourceChip);
    subscribe("isLocked", refreshSourceChip);
    subscribe("presets", renderPresets);
    refreshAllRows();
    refreshSourceChip();
    renderPresets();
  }

  // expression-palette-main/phase2/phase2/js/components/filtersPanel.js
  var els3 = {};
  function cloneDraft() {
    return JSON.parse(JSON.stringify(appState.filtersDraft));
  }
  function applyModeToUI(mode) {
    els3.modeOverall.classList.toggle("active", mode === "overall");
    els3.modePartial.classList.toggle("active", mode === "partial");
    els3.blockRegions.style.opacity = mode === "partial" ? "1" : ".45";
    els3.modeNote.textContent = mode === "partial" ? "\u4EC5\u6240\u9009\u533A\u57DF\u7684\u7EF4\u5EA6\u53C2\u4E0E\u76F8\u4F3C\u5EA6\u8BA1\u7B97\uFF08\u89C6\u7EBF\u4E0D\u53C2\u4E0E\uFF09\uFF0C\u533A\u57DF\u6743\u91CD\uFF080~2\uFF09\u53C2\u4E0E\u52A0\u6743\u3002" : "\u4F7F\u7528 43 \u9879\u53C2\u6570\u8BA1\u7B97\u76F8\u4F3C\u5EA6\uFF08\u4E0D\u542B\u4E2D\u6027\u57FA\u51C6\u4E0E\u89C6\u7EBF\uFF09\u3002";
  }
  function buildRegionRows() {
    els3.regionRows.innerHTML = "";
    for (const r of REGIONS) {
      const row = document.createElement("div");
      row.className = "region-filter-row";
      row.dataset.region = r.key;
      row.innerHTML = `
      <input type="checkbox" class="region-check" aria-label="\u9009\u62E9${r.label}\u533A\u57DF">
      <span>${r.label}</span>
      <input type="range" class="region-weight" min="0" max="2" step="0.1" value="1" aria-label="${r.label}\u533A\u57DF\u6743\u91CD 0 \u5230 2">
      <span class="region-weight-label num">1.0</span>
    `;
      els3.regionRows.appendChild(row);
      const check = row.querySelector(".region-check");
      const weight = row.querySelector(".region-weight");
      const label = row.querySelector(".region-weight-label");
      check.addEventListener("change", () => {
        const d = cloneDraft();
        const set = new Set(d.regions);
        if (check.checked) set.add(r.key);
        else set.delete(r.key);
        d.regions = REGIONS.filter((x) => set.has(x.key)).map((x) => x.key);
        setState("filtersDraft", d);
        row.classList.toggle("is-off", !check.checked);
      });
      weight.addEventListener("input", () => {
        const v = parseFloat(weight.value);
        const d = cloneDraft();
        d.regionWeights[r.key] = Number.isFinite(v) ? v : 1;
        setState("filtersDraft", d);
        label.textContent = d.regionWeights[r.key].toFixed(1);
        weight.style.setProperty("--fill", `${d.regionWeights[r.key] / 2 * 100}%`);
      });
    }
  }
  function refreshRegionRows() {
    const d = appState.filtersDraft;
    for (const row of els3.regionRows.children) {
      const key = row.dataset.region;
      const check = row.querySelector(".region-check");
      const weight = row.querySelector(".region-weight");
      const label = row.querySelector(".region-weight-label");
      check.checked = d.regions.includes(key);
      const w = d.regionWeights[key] ?? 1;
      weight.value = String(w);
      label.textContent = w.toFixed(1);
      weight.style.setProperty("--fill", `${w / 2 * 100}%`);
      row.classList.toggle("is-off", !check.checked);
    }
  }
  function refreshAngleInputs() {
    const a = appState.filtersDraft.angle;
    els3.yawMin.value = a.yaw[0];
    els3.yawMax.value = a.yaw[1];
    els3.pitchMin.value = a.pitch[0];
    els3.pitchMax.value = a.pitch[1];
    els3.rollMin.value = a.roll[0];
    els3.rollMax.value = a.roll[1];
    els3.tolerance.value = a.tolerance;
    document.querySelectorAll('input[name="unknownPolicy"]').forEach((r) => {
      r.checked = r.value === a.unknownPolicy;
    });
  }
  function refreshSimilarityInputs() {
    const d = appState.filtersDraft;
    const pct = Math.round(d.minSimilarity * 100);
    els3.minSim.value = String(pct);
    els3.minSimLabel.textContent = `${pct}%`;
    els3.minSim.style.setProperty("--fill", `${pct}%`);
    els3.limit.value = String(d.limit);
    els3.sort.value = d.sort;
  }
  function bindAngleInput(key, inputEl, { isMin = true, axis = "yaw" } = {}) {
    inputEl.addEventListener("change", () => {
      const d = cloneDraft();
      const v = parseFloat(inputEl.value);
      if (!Number.isFinite(v)) {
        refreshAngleInputs();
        return;
      }
      d.angle[axis][isMin ? 0 : 1] = v;
      setState("filtersDraft", d);
    });
  }
  function buildPosePresets() {
    els3.presetRow.innerHTML = "";
    for (const key of Object.keys(QUICK_POSE_PRESETS)) {
      const p = QUICK_POSE_PRESETS[key];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pose-preset-btn";
      btn.dataset.preset = key;
      btn.textContent = p.label;
      btn.title = `\u5E94\u7528\u8D77\u59CB\u9608\u503C\uFF1AYaw ${p.yaw[0]}~${p.yaw[1]}\xB0\uFF0CPitch ${p.pitch[0]}~${p.pitch[1]}\xB0\uFF0CRoll ${p.roll[0]}~${p.roll[1]}\xB0`;
      btn.addEventListener("click", () => {
        const d = cloneDraft();
        d.angle.yaw = [...p.yaw];
        d.angle.pitch = [...p.pitch];
        d.angle.roll = [...p.roll];
        setState("filtersDraft", d);
        refreshAngleInputs();
        els3.presetRow.querySelectorAll(".pose-preset-btn").forEach((b) => b.classList.toggle("active", b.dataset.preset === key));
        showToast2(`\u5DF2\u5E94\u7528\u300C${p.label}\u300D\u89D2\u5EA6\u8303\u56F4\uFF08\u8D77\u59CB\u9608\u503C\uFF0C\u53EF\u7EE7\u7EED\u5728\u4E0B\u65B9\u5FAE\u8C03\uFF09\u3002`, "info", 2600);
      });
      els3.presetRow.appendChild(btn);
    }
  }
  function initFiltersPanel() {
    Object.assign(els3, {
      modeOverall: document.getElementById("modeOverall"),
      modePartial: document.getElementById("modePartial"),
      blockRegions: document.getElementById("blockRegions"),
      modeNote: document.getElementById("modeNote"),
      regionRows: document.getElementById("regionFilterRows"),
      btnResetWeights: document.getElementById("btnResetWeights"),
      btnClearRegions: document.getElementById("btnClearRegions"),
      btnRestoreOverall: document.getElementById("btnRestoreOverall"),
      yawMin: document.getElementById("yawMin"),
      yawMax: document.getElementById("yawMax"),
      pitchMin: document.getElementById("pitchMin"),
      pitchMax: document.getElementById("pitchMax"),
      rollMin: document.getElementById("rollMin"),
      rollMax: document.getElementById("rollMax"),
      tolerance: document.getElementById("angleTolerance"),
      presetRow: document.getElementById("posePresetRow"),
      btnClearAngle: document.getElementById("btnClearAngle"),
      minSim: document.getElementById("minSimilarity"),
      minSimLabel: document.getElementById("minSimilarityLabel"),
      limit: document.getElementById("resultLimit"),
      sort: document.getElementById("sortSelect"),
      btnClearFilters: document.getElementById("btnClearFilters"),
      btnApplyFilters: document.getElementById("btnApplyFilters"),
      btnStartSearch: document.getElementById("btnStartSearch")
    });
    els3.modeOverall.addEventListener("click", () => {
      setState("filtersDraft", { ...cloneDraft(), mode: "overall" });
      applyModeToUI("overall");
    });
    els3.modePartial.addEventListener("click", () => {
      setState("filtersDraft", { ...cloneDraft(), mode: "partial" });
      applyModeToUI("partial");
    });
    buildRegionRows();
    buildPosePresets();
    els3.btnResetWeights.addEventListener("click", () => {
      const d = cloneDraft();
      for (const r of REGIONS) d.regionWeights[r.key] = 1;
      setState("filtersDraft", d);
      refreshRegionRows();
      showToast2("\u533A\u57DF\u6743\u91CD\u5DF2\u91CD\u7F6E\u4E3A 1.0\u3002", "info", 2200);
    });
    els3.btnClearRegions.addEventListener("click", () => {
      const d = cloneDraft();
      d.regions = [];
      setState("filtersDraft", d);
      refreshRegionRows();
      showToast2("\u5DF2\u6E05\u7A7A\u533A\u57DF\u9009\u62E9\uFF08\u5C40\u90E8\u68C0\u7D22\u81F3\u5C11\u9700\u9009\u62E9\u4E00\u4E2A\u533A\u57DF\uFF09\u3002", "info", 2600);
    });
    els3.btnRestoreOverall.addEventListener("click", () => {
      setState("filtersDraft", { ...cloneDraft(), mode: "overall" });
      applyModeToUI("overall");
      showToast2("\u5DF2\u6062\u590D\u6574\u4F53\u68C0\u7D22\u3002", "info", 2200);
    });
    bindAngleInput("yawMin", els3.yawMin, { isMin: true, axis: "yaw" });
    bindAngleInput("yawMax", els3.yawMax, { isMin: false, axis: "yaw" });
    bindAngleInput("pitchMin", els3.pitchMin, { isMin: true, axis: "pitch" });
    bindAngleInput("pitchMax", els3.pitchMax, { isMin: false, axis: "pitch" });
    bindAngleInput("rollMin", els3.rollMin, { isMin: true, axis: "roll" });
    bindAngleInput("rollMax", els3.rollMax, { isMin: false, axis: "roll" });
    els3.tolerance.addEventListener("change", () => {
      const v = parseFloat(els3.tolerance.value);
      if (!Number.isFinite(v) || v < 0 || v > 45) {
        refreshAngleInputs();
        showToast2("\u89D2\u5EA6\u5BB9\u5DEE\u9700\u5728 0\u201345\xB0 \u4E4B\u95F4\u3002", "error");
        return;
      }
      const d = cloneDraft();
      d.angle.tolerance = v;
      setState("filtersDraft", d);
    });
    els3.btnClearAngle.addEventListener("click", () => {
      const d = cloneDraft();
      d.angle = JSON.parse(JSON.stringify(DEFAULT_ANGLE_FILTER));
      setState("filtersDraft", d);
      refreshAngleInputs();
      els3.presetRow.querySelectorAll(".pose-preset-btn").forEach((b) => b.classList.remove("active"));
      showToast2("\u89D2\u5EA6\u7B5B\u9009\u5DF2\u6062\u590D\u9ED8\u8BA4\uFF08\u4E0D\u505A\u59FF\u6001\u9650\u5236\uFF09\u3002", "info", 2200);
    });
    els3.minSim.addEventListener("input", () => {
      const v = parseInt(els3.minSim.value, 10) / 100;
      const d = cloneDraft();
      d.minSimilarity = Number.isFinite(v) ? v : 0;
      setState("filtersDraft", d);
      els3.minSimLabel.textContent = `${Math.round(d.minSimilarity * 100)}%`;
      els3.minSim.style.setProperty("--fill", `${Math.round(d.minSimilarity * 100)}%`);
    });
    els3.limit.addEventListener("change", () => {
      const d = cloneDraft();
      d.limit = parseInt(els3.limit.value, 10) || 50;
      setState("filtersDraft", d);
    });
    els3.sort.addEventListener("change", () => {
      const d = cloneDraft();
      d.sort = els3.sort.value;
      setState("filtersDraft", d);
    });
    els3.btnClearFilters.addEventListener("click", () => {
      setState("filtersDraft", defaultFilters());
      applyModeToUI("overall");
      refreshRegionRows();
      refreshAngleInputs();
      refreshSimilarityInputs();
      els3.presetRow.querySelectorAll(".pose-preset-btn").forEach((b) => b.classList.remove("active"));
      showToast2("\u7B5B\u9009\u6761\u4EF6\u5DF2\u5168\u90E8\u6062\u590D\u9ED8\u8BA4\u3002", "info");
    });
    els3.btnApplyFilters.addEventListener("click", () => {
      if (commitFilters()) showToast2("\u7B5B\u9009\u5DF2\u5E94\u7528\uFF0C\u5C06\u5728\u4E0B\u6B21\u68C0\u7D22\u751F\u6548\u3002", "success");
    });
    els3.btnStartSearch.addEventListener("click", () => runSearch());
    applyModeToUI(appState.filtersDraft.mode);
    refreshRegionRows();
    refreshAngleInputs();
    refreshSimilarityInputs();
  }

  // expression-palette-main/phase2/phase2/js/components/compareDialog.js
  var els4 = {};
  var currentItem = null;
  var DIFF_BIG = 0.2;
  var ONLY_DIFF = 0.1;
  function fmt(v) {
    return v == null ? "\u2014" : v.toFixed(2);
  }
  function renderParams() {
    const snap = appState.currentSnapshot;
    const asset = currentItem?.asset;
    const tbody = els4.tbody;
    tbody.innerHTML = "";
    if (!asset) return;
    const showAll = els4.showAll.checked;
    const onlyDiff = els4.onlyDiff.checked;
    const dims = showAll ? BLENDSHAPE_ORDER : COMMON_DIMS;
    const rows = [];
    for (const dim of dims) {
      const spec = BLENDSHAPE_SPECS[BLENDSHAPE_ORDER.indexOf(dim)];
      const sv = snap ? snap.parameters[spec.index] : null;
      const avRaw = asset.parameters?.[dim];
      const av = typeof avRaw === "number" ? avRaw : null;
      const both = sv != null && av != null;
      const diff = both ? Math.abs(av - sv) : null;
      if (onlyDiff && !(diff != null && diff >= ONLY_DIFF)) continue;
      rows.push({ spec, sv, av, diff });
    }
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">\u6CA1\u6709\u6EE1\u8DB3\u5F53\u524D\u663E\u793A\u6761\u4EF6\u7684\u53C2\u6570\u9879\uFF0C\u53EF\u5207\u6362\u300C\u663E\u793A\u5168\u90E8 52 \u9879\u300D\u6216\u53D6\u6D88\u5DEE\u5F02\u8FC7\u6EE4\u3002</td></tr>';
      return;
    }
    for (const r of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
      <td class="param-name-cell">${r.spec.cn}<code>${r.spec.name}</code></td>
      <td>${fmt(r.sv)}</td>
      <td>${fmt(r.av)}</td>
      <td class="diff ${r.diff != null && r.diff >= DIFF_BIG ? "is-big" : ""}">${r.diff != null ? r.diff.toFixed(2) : "\u2014"}</td>
    `;
      tbody.appendChild(tr);
    }
  }
  function render() {
    const item = currentItem;
    const asset = item?.asset;
    const snap = appState.currentSnapshot;
    if (snap?.thumb) {
      els4.leftImg.src = snap.thumb;
      els4.leftImg.hidden = false;
      els4.leftPlaceholder.hidden = true;
    } else {
      els4.leftImg.hidden = true;
      els4.leftPlaceholder.hidden = false;
      els4.leftPlaceholder.querySelector("p").textContent = snap ? "\u5FEB\u7167\u65E0\u753B\u9762\uFF08\u624B\u52A8\u6A21\u5F0F\u4E0B\u622A\u53D6\uFF09" : "\u8BF7\u5148\u622A\u53D6\u5F53\u524D\u8868\u60C5";
    }
    els4.leftMeta.textContent = snap ? `\u622A\u53D6\u4E8E ${new Date(snap.takenAt).toLocaleString("zh-CN", { hour12: false })}\uFF5C\u6765\u6E90\uFF1A${snap.sourceLabel}\uFF5C\u59FF\u6001\uFF1A${snap.pose ? `Yaw ${formatPose(snap.pose.yaw)} / Pitch ${formatPose(snap.pose.pitch)} / Roll ${formatPose(snap.pose.roll)}` : "\u672A\u8BB0\u5F55"}` : "\u5C1A\u672A\u622A\u53D6\u5FEB\u7167\uFF1A\u53EF\u5728\u5DE6\u680F\u70B9\u51FB\u300C\u622A\u53D6\u5F53\u524D\u8868\u60C5\u300D\u3002";
    if (asset) {
      els4.rightImg.src = asset.imageUrl;
      els4.rightImg.alt = `\u53C2\u8003\u7D20\u6750 ${asset.id}`;
      els4.demoBadge.hidden = !asset.isDemo;
      const poseText = asset.pose ? `Yaw ${formatPose(asset.pose.yaw)} \xB7 Pitch ${formatPose(asset.pose.pitch)} \xB7 Roll ${formatPose(asset.pose.roll)}` : "\u59FF\u6001\u672A\u77E5";
      els4.rightMeta.textContent = `${asset.id}\uFF5C${poseText}\uFF5C\u6765\u6E90\uFF1A${asset.source}\uFF5C\u6388\u6743\uFF1A${asset.license}${item?.score != null ? `\uFF5C\u76F8\u4F3C\u5EA6 ${Math.round(item.score * 100)}%` : ""}`;
    }
    renderParams();
  }
  function openCompareDialog(item) {
    currentItem = item;
    els4.modal.hidden = false;
    render();
  }
  function close() {
    els4.modal.hidden = true;
    els4.leftImg.removeAttribute("src");
    els4.rightImg.removeAttribute("src");
    currentItem = null;
  }
  function initCompareDialog() {
    els4.modal = document.getElementById("compareModal");
    els4.leftImg = document.getElementById("cmpLeftImg");
    els4.leftPlaceholder = document.getElementById("cmpLeftPlaceholder");
    els4.leftMeta = document.getElementById("cmpLeftMeta");
    els4.rightImg = document.getElementById("cmpRightImg");
    els4.rightMeta = document.getElementById("cmpRightMeta");
    els4.demoBadge = document.getElementById("cmpDemoBadge");
    els4.tbody = document.getElementById("cmpTbody");
    els4.showAll = document.getElementById("cmpShowAll");
    els4.onlyDiff = document.getElementById("cmpOnlyDiff");
    document.getElementById("btnCloseCompare").addEventListener("click", close);
    els4.modal.addEventListener("click", (e) => {
      if (e.target === els4.modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els4.modal.hidden) close();
    });
    els4.showAll.addEventListener("change", renderParams);
    els4.onlyDiff.addEventListener("change", renderParams);
  }

  // expression-palette-main/phase2/phase2/js/components/resultsPanel.js
  var els5 = {};
  var cols = 3;
  function poseTagOf(asset, poseDiff) {
    if (asset.pose) {
      const p = asset.pose;
      return `Yaw ${formatPose(p.yaw)} \xB7 Pitch ${formatPose(p.pitch)} \xB7 Roll ${formatPose(p.roll)}`;
    }
    if (typeof poseDiff === "number" && Number.isFinite(poseDiff)) return `\u59FF\u6001\u5DEE ${poseDiff.toFixed(1)}\xB0`;
    return "\u59FF\u6001\u672A\u77E5";
  }
  function refreshToolbar() {
    const active = appState.filtersActive;
    els5.modeChip.textContent = active.mode === "partial" ? "\u5C40\u90E8\u68C0\u7D22" : "\u6574\u4F53\u68C0\u7D22";
    els5.sortLabel.textContent = `\u6392\u5E8F\uFF1A${active.sort === "pose-diff-first" ? "\u59FF\u6001\u5DEE\u5F02\u4F18\u5148" : "\u76F8\u4F3C\u5EA6\u4ECE\u9AD8\u5230\u4F4E"}`;
    els5.count.textContent = `\u5171 ${appState.results.items.length} \u6761`;
  }
  function refreshSummary() {
    const r = appState.results;
    const show = r.status === "ok" || r.status === "empty" || r.status === "unimplemented";
    els5.summary.hidden = !show;
    if (show) els5.summary.textContent = `\u5F53\u524D\u6761\u4EF6\uFF1A${r.meta?.summary ?? buildFilterSummary(appState.filtersActive)}`;
  }
  function stateBlock({ type = "", title, text, showConditions = false, showAdjust = false }) {
    const el = document.createElement("div");
    el.className = `result-state ${type}`;
    const iconSize = 30;
    const iconName = type.includes("error") ? "error" : type.includes("warn") ? "warning" : "search";
    el.innerHTML = `
    ${icon(iconName, iconSize)}
    <p class="result-state-title"></p>
    <p class="result-state-text"></p>
    ${showConditions ? '<p class="result-state-conditions"></p>' : ""}
    ${showAdjust ? '<button class="btn" type="button">\u8C03\u6574\u7B5B\u9009\u6761\u4EF6</button>' : ""}
  `;
    el.querySelector(".result-state-title").textContent = title;
    el.querySelector(".result-state-text").innerHTML = text;
    if (showConditions) {
      el.querySelector(".result-state-conditions").textContent = `\u5F53\u524D\u6761\u4EF6\uFF1A${appState.results.meta?.summary ?? buildFilterSummary(appState.filtersActive)}`;
    }
    if (showAdjust) {
      el.querySelector("button").addEventListener("click", () => {
        document.getElementById("filtersPanel").scrollIntoView({ behavior: "smooth", block: "center" });
        document.getElementById("filtersPanel").classList.add("flash");
        setTimeout(() => document.getElementById("filtersPanel").classList.remove("flash"), 1200);
      });
    }
    return el;
  }
  function skeletonGrid() {
    const wrap = document.createElement("div");
    wrap.className = `skeleton-grid${cols === 4 ? " cols-4" : ""}`;
    for (let i = 0; i < (cols === 4 ? 8 : 6); i++) {
      const card = document.createElement("div");
      card.className = "skeleton-card";
      card.innerHTML = '<div class="skeleton-img"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div>';
      wrap.appendChild(card);
    }
    return wrap;
  }
  function buildCard(item) {
    const asset = item.asset;
    const isFav = appState.favorites.includes(asset.id);
    const card = document.createElement("figure");
    card.className = "face-card";
    card.innerHTML = `
    <div class="face-card-img">
      <img loading="lazy" alt="\u7D20\u6750 ${asset.id}">
      ${asset.isDemo ? '<span class="demo-badge">\u6F14\u793A\u7D20\u6750</span>' : ""}
      <button class="face-card-fav ${isFav ? "is-fav" : ""}" type="button" aria-label="\u6536\u85CF ${asset.id}"></button>
    </div>
    <figcaption class="face-card-info">
      <div class="face-card-row1">
        <span class="asset-id"></span>
        <span class="similarity num"></span>
      </div>
      <div class="face-card-pose"></div>
      <div class="face-card-row3">
        <span class="face-card-tags"></span>
        <button class="face-card-detail" type="button">\u8BE6\u60C5</button>
      </div>
    </figcaption>
  `;
    card.querySelector(".asset-id").textContent = asset.id;
    card.querySelector(".similarity").textContent = item.score != null ? `${Math.round(item.score * 100)}%` : "\u2014";
    card.querySelector(".face-card-pose").textContent = poseTagOf(asset, item.poseDiff);
    card.querySelector(".face-card-tags").textContent = asset.tags.join(" / ") || (asset.isDemo ? "\u6F14\u793A\u7D20\u6750" : "");
    const img = card.querySelector("img");
    img.src = asset.imageUrl;
    img.alt = `\u771F\u4EBA\u8868\u60C5\u53C2\u8003\u7D20\u6750 ${asset.id}${asset.isDemo ? "\uFF08\u6F14\u793A\u5360\u4F4D\u56FE\uFF09" : ""}`;
    img.addEventListener("error", () => {
      img.src = "assets/faces/placeholder.svg";
    }, { once: true });
    const favBtn = card.querySelector(".face-card-fav");
    favBtn.innerHTML = isFav ? iconHeartFilled(15) : icon("heart", 15);
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = appState.favorites.includes(asset.id) ? appState.favorites.filter((x) => x !== asset.id) : [...appState.favorites, asset.id];
      setState("favorites", next);
      persistFavorites();
      const nowFav = next.includes(asset.id);
      favBtn.classList.toggle("is-fav", nowFav);
      favBtn.innerHTML = nowFav ? iconHeartFilled(15) : icon("heart", 15);
      showToast(nowFav ? `\u5DF2\u6536\u85CF ${asset.id}\uFF08\u4EC5\u4FDD\u5B58\u7D20\u6750\u7F16\u53F7\uFF09\u3002` : `\u5DF2\u53D6\u6D88\u6536\u85CF ${asset.id}\u3002`, "info", 2e3);
    });
    card.addEventListener("click", () => openCompareDialog(item));
    card.querySelector(".face-card-detail").addEventListener("click", (e) => {
      e.stopPropagation();
      openCompareDialog(item);
    });
    return card;
  }
  function render2() {
    const r = appState.results;
    els5.body.innerHTML = "";
    if (r.status === "loading") {
      els5.body.appendChild(skeletonGrid());
    } else if (r.status === "ok") {
      const grid = document.createElement("div");
      grid.className = `result-grid${cols === 4 ? " cols-4" : ""}`;
      for (const item of r.items) grid.appendChild(buildCard(item));
      els5.body.appendChild(grid);
    } else if (r.status === "empty") {
      els5.body.appendChild(stateBlock({
        title: "\u6CA1\u6709\u5339\u914D\u7684\u53C2\u8003\u56FE",
        text: "\u7D20\u6750\u5E93\u4E2D\u6CA1\u6709\u6EE1\u8DB3\u5F53\u524D\u6761\u4EF6\u7684\u771F\u4EBA\u8868\u60C5\u53C2\u8003\u56FE\uFF08\u76F8\u4F3C\u5EA6\u9608\u503C\u3001\u89D2\u5EA6\u8303\u56F4\u6216\u533A\u57DF\u9009\u62E9\u53EF\u80FD\u8FC7\u4E25\uFF09\uFF0C\u53EF\u4EE5\u8C03\u6574\u6761\u4EF6\u540E\u91CD\u65B0\u68C0\u7D22\u3002",
        showConditions: true,
        showAdjust: true
      }));
    } else if (r.status === "unimplemented") {
      els5.body.appendChild(stateBlock({
        type: "is-warn",
        title: "\u68C0\u7D22\u7B97\u6CD5\u672A\u63A5\u5165",
        text: `\u754C\u9762\u4E0E\u7B5B\u9009\u6D41\u7A0B\u5DF2\u5C31\u7EEA\uFF0C\u4F46\u52A0\u6743\u4F59\u5F26\u76F8\u4F3C\u5EA6\u7B97\u6CD5\u5C1A\u672A\u5B9E\u73B0\u3002<br>\u63A5\u5165\u65B9\u5F0F\uFF1A\u5728 <code>js/services/faceSearchService.js</code> \u7684 <code>search()</code> \u4E2D\u5B9E\u73B0\u539F\u578B\u7B97\u6CD5\uFF08\u9700\u6C42 8.1\uFF09\uFF0C\u6216\u5BF9\u63A5 D \u7EC4\u540E\u7AEF\u68C0\u7D22\u63A5\u53E3\u3002\u63A5\u5165\u540E\u672C\u533A\u57DF\u5C06\u76F4\u63A5\u5C55\u793A\u771F\u5B9E\u7ED3\u679C\u3002<br>${r.message ?? ""}`,
        showConditions: true
      }));
    } else if (r.status === "error") {
      els5.body.appendChild(stateBlock({
        type: "is-error",
        title: "\u68C0\u7D22\u5931\u8D25",
        text: r.message || "\u68C0\u7D22\u670D\u52A1\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
        showConditions: true,
        showAdjust: true
      }));
    } else {
      els5.body.appendChild(stateBlock({
        title: "\u5C1A\u672A\u5F00\u59CB\u68C0\u7D22",
        text: "\u5148\u5728\u4E2D\u680F\u8C03\u6574\u6216\u8BC6\u522B\u9762\u90E8\u53C2\u6570\uFF0C\u518D\u5728\u5E95\u90E8\u9762\u677F\u914D\u7F6E\u68C0\u7D22\u6761\u4EF6\uFF0C\u70B9\u51FB\u300C\u5F00\u59CB\u68C0\u7D22\u300D\u3002<br>\u4E5F\u53EF\u4EE5\u76F4\u63A5\u70B9\u51FB\u5E95\u90E8\u300C\u5F00\u59CB\u68C0\u7D22\u300D\u7528\u5F53\u524D\u53C2\u6570\u5C1D\u8BD5\u3002",
        showAdjust: true
      }));
    }
    refreshToolbar();
    refreshSummary();
  }
  function initResultsPanel() {
    els5.body = document.getElementById("resultsBody");
    els5.modeChip = document.getElementById("resultModeChip");
    els5.sortLabel = document.getElementById("resultSortLabel");
    els5.count = document.getElementById("resultCount");
    els5.summary = document.getElementById("resultSummary");
    document.getElementById("btnResearch").addEventListener("click", () => runSearch());
    const b3 = document.getElementById("btnCols3");
    const b4 = document.getElementById("btnCols4");
    b3.addEventListener("click", () => {
      cols = 3;
      b3.classList.add("active");
      b4.classList.remove("active");
      render2();
    });
    b4.addEventListener("click", () => {
      cols = 4;
      b4.classList.add("active");
      b3.classList.remove("active");
      render2();
    });
    subscribe("results", render2);
    subscribe("filtersActive", () => {
      refreshToolbar();
      refreshSummary();
    });
    render2();
  }

  // expression-palette-main/phase2/phase2/js/main.js
  function hydrateIcons(root2 = document) {
    root2.querySelectorAll("[data-icon]").forEach((el) => {
      const size = parseInt(el.dataset.size ?? "16", 10) || 16;
      el.outerHTML = icon(el.dataset.icon, size);
    });
  }
  async function boot() {
    hydrateIcons();
    initToast();
    loadPersistedPrefs();
    await faceAssetRepository.init();
    setState("assets", {
      list: faceAssetRepository.getAssets(),
      source: faceAssetRepository.source,
      librarySize: faceAssetRepository.librarySize,
      loaded: true
    });
    initDrawers();
    initNavBar();
    initCameraPanel();
    initParameterPanel();
    initFiltersPanel();
    initResultsPanel();
    initCompareDialog();
    window.addEventListener("pagehide", shutdownCameraPanel);
    window.addEventListener("beforeunload", shutdownCameraPanel);
    console.info(
      `[AI Facial Reference Search] \u5C31\u7EEA\u3002\u7D20\u6750\u5E93\uFF1A${faceAssetRepository.source === "backend" ? `\u672C\u5730\u68C0\u7D22\u540E\u7AEF\uFF08${faceAssetRepository.librarySize ?? "?"} \u6761\uFF09` : `\u6F14\u793A\u5360\u4F4D\uFF08${faceAssetRepository.count} \u6761\uFF09`}\uFF1B\u8BC6\u522B\uFF1A\u6D4F\u89C8\u5668 WASM\uFF08\u672C\u5730 tasks-vision\uFF09\uFF1B\u68C0\u7D22\uFF1AD \u7EC4\u672C\u5730\u68C0\u7D22\u540E\u7AEF`
    );
  }
  boot().catch((err) => {
    console.error("[boot] \u521D\u59CB\u5316\u5931\u8D25", err);
    const root2 = document.getElementById("toastRoot");
    if (root2) {
      const el = document.createElement("div");
      el.className = "toast is-error";
      el.textContent = `\u9875\u9762\u521D\u59CB\u5316\u5931\u8D25\uFF1A${err?.message ?? err}`;
      root2.appendChild(el);
    }
  });
})();
