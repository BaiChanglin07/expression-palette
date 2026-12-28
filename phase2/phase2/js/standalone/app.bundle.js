(() => {
  // ../expression-palette-final/phase2/phase2/js/constants/appConfig.js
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

  // ../expression-palette-final/phase2/phase2/js/constants/blendshapeSpec.js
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
  function makeVector(fill = 0) {
    return BLENDSHAPE_ORDER.map(() => fill);
  }

  // ../expression-palette-final/phase2/phase2/js/constants/poseConfig.js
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

  // ../expression-palette-final/phase2/phase2/js/services/faceDetector.js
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

  // ../expression-palette-final/phase2/phase2/js/services/faceSearchService.js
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
            message: aborted ? `\u68C0\u7D22\u540E\u7AEF\u54CD\u5E94\u8D85\u65F6\uFF08${base}\uFF09\u3002\u8BF7\u786E\u8BA4 D \u7EC4\u540E\u7AEF\u5DF2\u542F\u52A8\u540E\u91CD\u8BD5\u3002` : `\u65E0\u6CD5\u8FDE\u63A5\u68C0\u7D22\u540E\u7AEF\uFF08${base}\uFF09\u3002\u8BF7\u786E\u8BA4 D \u7EC4\u540E\u7AEF\u5DF2\u542F\u52A8\u540E\u91CD\u8BD5\u3002`
          }
        };
      } finally {
        clearTimeout(timer);
      }
    }
  };

  // ../expression-palette-final/phase2/phase2/js/data/assetMeta.js
  var ASSET_META = { "IMG000001": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology.Expression%3B_Painful_weeping_Wellcome_L0040098.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -1.26, "pitch": -11.86, "roll": 1.07, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000001.jpg" }, "IMG000002": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3BAttention_Wellcome_L0040047.jpg", "license": "CC BY 4.0", "expression": "thinking", "pose": { "yaw": 3.36, "pitch": -6.5, "roll": 1.64, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000002.jpg" }, "IMG000005": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Inexpressive_Wellcome_L0040103.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 13.1, "pitch": -4.58, "roll": -1.16, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000005.jpg" }, "IMG000006": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Joy_Wellcome_L0040120.jpg", "license": "CC BY 4.0", "expression": "happy", "pose": { "yaw": -19.62, "pitch": -1.78, "roll": 5.85, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000006.jpg" }, "IMG000007": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Reflexion_Wellcome_L0040052.jpg", "license": "CC BY 4.0", "expression": "thinking", "pose": { "yaw": -4.76, "pitch": 2.48, "roll": 0.34, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000007.jpg" }, "IMG000008": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Repose_Wellcome_L0040043.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 9.45, "pitch": -11.67, "roll": -2.38, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000008.jpg" }, "IMG000009": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Scorn_Wellcome_L0040076.jpg", "license": "CC BY 4.0", "expression": "contempt", "pose": { "yaw": -19.42, "pitch": -0.3, "roll": -2.31, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000009.jpg" }, "IMG000013": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Natural_laughter_Wellcome_L0040072.jpg", "license": "CC BY 4.0", "expression": "happy", "pose": { "yaw": 5.03, "pitch": -3.97, "roll": 0.46, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000013.jpg" }, "IMG000015": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Severity_and_attention_Wellcome_L0040057.jpg", "license": "CC BY 4.0", "expression": "angry", "pose": { "yaw": -2.79, "pitch": -4.01, "roll": 4.79, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000015.jpg" }, "IMG000017": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Cruelty_Wellcome_L0040123.jpg", "license": "CC BY 4.0", "expression": "angry", "pose": { "yaw": -3.14, "pitch": -0.75, "roll": -5.15, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000017.jpg" }, "IMG000026": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_disgust_Wellcome_L0040092.jpg", "license": "CC BY 4.0", "expression": "disgust", "pose": { "yaw": 1.06, "pitch": -6.94, "roll": -2.04, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000026.jpg" }, "IMG000068": { "source": "https://commons.wikimedia.org/wiki/File%3AOld_Man_%28Imagicity_620%29.jpg", "license": "CC BY-SA 3.0", "expression": "smile", "pose": { "yaw": -2.37, "pitch": 0.44, "roll": -7.99, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000068.jpg" }, "IMG000012": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Memory_of_pain_Wellcome_L0040063.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": 12.69, "pitch": -5.87, "roll": -7.99, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000012.jpg" }, "IMG000014": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Painful_recollection_Wellcome_L0040061.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -4.68, "pitch": -2.94, "roll": 5.39, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000014.jpg" }, "IMG000016": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Expression%3B_profound_attention_Wellcome_L0040049.jpg", "license": "CC BY 4.0", "expression": "thinking", "pose": { "yaw": -4.94, "pitch": -3.29, "roll": -3.67, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000016.jpg" }, "IMG000018": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Crying_Wellcome_L0040097.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": 0.33, "pitch": -11.56, "roll": -0.34, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000018.jpg" }, "IMG000019": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Fear_Wellcome_L0040110.jpg", "license": "CC BY 4.0", "expression": "fear", "pose": { "yaw": 0.66, "pitch": 0.71, "roll": 2.65, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000019.jpg" }, "IMG000020": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Fearful_Wellcome_L0040113.jpg", "license": "CC BY 4.0", "expression": "fear", "pose": { "yaw": 2.15, "pitch": -2.11, "roll": 1.51, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000020.jpg" }, "IMG000022": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Meditation_Wellcome_L0040053.jpg", "license": "CC BY 4.0", "expression": "thinking", "pose": { "yaw": 1.61, "pitch": -3.94, "roll": 0.93, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000022.jpg" }, "IMG000023": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Meditation_Wellcome_L0040055.jpg", "license": "CC BY 4.0", "expression": "thinking", "pose": { "yaw": 9.07, "pitch": 4.05, "roll": -1.97, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000023.jpg" }, "IMG000024": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Suffering_Wellcome_L0040059.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -4.43, "pitch": -6.64, "roll": -0.14, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000024.jpg" }, "IMG000027": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_disgust_Wellcome_L0040093.jpg", "license": "CC BY 4.0", "expression": "disgust", "pose": { "yaw": 1.96, "pitch": -8.98, "roll": -2.06, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000027.jpg" }, "IMG000028": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Expression%3B_Affected_weeping_Wellcome_L0040099.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -3.3, "pitch": -1.42, "roll": -1.5, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000028.jpg" }, "IMG000029": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Expression%3B_Sorrowful_Prayer_Wellcome_L0040117.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -7.1, "pitch": -11.32, "roll": 3.7, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000029.jpg" }, "IMG000031": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Attentive_Wellcome_L0040066.jpg", "license": "CC BY 4.0", "expression": "thinking", "pose": { "yaw": 24.03, "pitch": 3.08, "roll": 3.82, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000031.jpg" }, "IMG000032": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Flirtatious_Wellcome_L0040119.jpg", "license": "CC BY 4.0", "expression": "happy", "pose": { "yaw": -17.02, "pitch": -9.52, "roll": -13.08, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000032.jpg" }, "IMG000033": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Fright_Wellcome_L0040109.jpg", "license": "CC BY 4.0", "expression": "fear", "pose": { "yaw": 20.88, "pitch": -1.08, "roll": -0.03, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000033.jpg" }, "IMG000035": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Pain_Wellcome_L0040068.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -6.52, "pitch": -1.3, "roll": 1.26, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000035.jpg" }, "IMG000036": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Pain_Wellcome_L0040094.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": 1.94, "pitch": -7.69, "roll": 1.64, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000036.jpg" }, "IMG000037": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Pain_Wellcome_L0040116.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -9.7, "pitch": -8.7, "roll": 7.04, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000037.jpg" }, "IMG000038": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Terror_Wellcome_L0037463.jpg", "license": "CC BY 4.0", "expression": "fear", "pose": { "yaw": 2.15, "pitch": -1.79, "roll": 1.13, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000038.jpg" }, "IMG000040": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Terror_Wellcome_L0040127.jpg", "license": "CC BY 4.0", "expression": "fear", "pose": { "yaw": -4.57, "pitch": 3.55, "roll": 6.04, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000040.jpg" }, "IMG000041": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Attention_Wellcome_L0040050.jpg", "license": "CC BY 4.0", "expression": "thinking", "pose": { "yaw": -11.72, "pitch": -0.97, "roll": 4.79, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000041.jpg" }, "IMG000042": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Attention_Wellcome_L0040051.jpg", "license": "CC BY 4.0", "expression": "thinking", "pose": { "yaw": 26.24, "pitch": -10.17, "roll": -6.03, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000042.jpg" }, "IMG000043": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Fear_Wellcome_L0040114.jpg", "license": "CC BY 4.0", "expression": "fear", "pose": { "yaw": -1.88, "pitch": -8.7, "roll": 0.69, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000043.jpg" }, "IMG000044": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Inexpressive_Wellcome_L0040115.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -2.63, "pitch": -7.52, "roll": -1.18, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000044.jpg" }, "IMG000045": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_Suffering_Wellcome_L0040060.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -4.04, "pitch": -14.51, "roll": 0.79, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000045.jpg" }, "IMG000046": { "source": "https://commons.wikimedia.org/wiki/File%3AExperiments_in_physiology._Facial_expressions%3B_surprise_Wellcome_L0040073.jpg", "license": "CC BY 4.0", "expression": "surprised", "pose": { "yaw": -9.36, "pitch": -7.52, "roll": 0.03, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000046.jpg" }, "IMG000047": { "source": "https://commons.wikimedia.org/wiki/File%3ALao_little_girl_smiling_on_the_island_of_Don_Som.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": 5.05, "pitch": 8.93, "roll": 6.19, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000047.jpg" }, "IMG000048": { "source": "https://commons.wikimedia.org/wiki/File%3ASmiling_woman_holding_a_cup_and_a_bottle_of_beer.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": -7.72, "pitch": 2.3, "roll": 5.9, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000048.jpg" }, "IMG000049": { "source": "https://commons.wikimedia.org/wiki/File%3ASmiling_woman_holding_a_cup_of_beer.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": -5.01, "pitch": 8.73, "roll": -4.96, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000049.jpg" }, "IMG000050": { "source": "https://commons.wikimedia.org/wiki/File%3ARobinhunicke_at_thatgamecompany_photoshoot%2C_August_2009.jpg", "license": "CC BY-SA 2.0", "expression": "happy", "pose": { "yaw": 2.4, "pitch": 11.38, "roll": -0.27, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000050.jpg" }, "IMG000051": { "source": "https://commons.wikimedia.org/wiki/File%3ASmiling_Girl_%28Imagicity_837%29.jpg", "license": "CC BY-SA 3.0", "expression": "happy", "pose": { "yaw": 23.43, "pitch": 8.18, "roll": 0.66, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000051.jpg" }, "IMG000052": { "source": "https://commons.wikimedia.org/wiki/File%3ASmiling_Old_Woman_%28Imagicity_1180%29.jpg", "license": "CC BY-SA 3.0", "expression": "happy", "pose": { "yaw": -2.86, "pitch": 9.97, "roll": -7.51, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000052.jpg" }, "IMG000053": { "source": "https://commons.wikimedia.org/wiki/File%3ASmiling_young_girl_with_yellow_shirt_giving_V-sign.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": -8.96, "pitch": 1.15, "roll": 0.33, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000053.jpg" }, "IMG000054": { "source": "https://commons.wikimedia.org/wiki/File%3AWoman_in_bikini_smiling.jpg", "license": "CC0 1.0", "expression": "happy", "pose": { "yaw": -2.75, "pitch": -2.81, "roll": -8.22, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000054.jpg" }, "IMG000055": { "source": "https://commons.wikimedia.org/wiki/File%3ALao_woman_chewing_paan.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": 4.79, "pitch": -12.69, "roll": -0.36, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000055.jpg" }, "IMG000057": { "source": "https://commons.wikimedia.org/wiki/File%3ALaughing_woman_making_both_hands_gesture.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": -7.18, "pitch": 6.85, "roll": -9.1, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000057.jpg" }, "IMG000058": { "source": "https://commons.wikimedia.org/wiki/File%3ALaughing_woman_with_teeth.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": -17.56, "pitch": -2.67, "roll": -4.26, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000058.jpg" }, "IMG000059": { "source": "https://commons.wikimedia.org/wiki/File%3AIvan_Turudi%C4%87_Portrait_2024.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -4.67, "pitch": 0.75, "roll": -0.96, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000059.jpg" }, "IMG000060": { "source": "https://commons.wikimedia.org/wiki/File%3ASad_face_of_a_Wayuu_Woman.jpg", "license": "CC0 1.0", "expression": "neutral", "pose": { "yaw": -26.32, "pitch": 1.4, "roll": 1.44, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000060.jpg" }, "IMG000061": { "source": "https://commons.wikimedia.org/wiki/File%3AWayuu_woman_with_sad_face_in_the_market_buying.jpg", "license": "CC0 1.0", "expression": "neutral", "pose": { "yaw": -20.47, "pitch": 0.39, "roll": 3.4, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000061.jpg" }, "IMG000062": { "source": "https://commons.wikimedia.org/wiki/File%3AA_local_woman%2C_Ladakh.jpg", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": 3.69, "pitch": 3.05, "roll": -3.07, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000062.jpg" }, "IMG000063": { "source": "https://commons.wikimedia.org/wiki/File%3AA_woman%27s_head_and_shoulders%2C_her_face_is_tilted_to_the_righ_Wellcome_V0029475.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -23.75, "pitch": 5.84, "roll": 3.64, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000063.jpg" }, "IMG000065": { "source": "https://commons.wikimedia.org/wiki/File%3AOld_Chinese_woman_with_glasses.jpg", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": -3.68, "pitch": 1.35, "roll": 13.74, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000065.jpg" }, "IMG000066": { "source": "https://commons.wikimedia.org/wiki/File%3APortrait_of_a_Woman_by_Giovanni_Battista_Moroni_%E2%80%93_Frick_Museum_%E2%80%93_NY_Times_2023.jpg", "license": "Public Domain Mark 1.0", "expression": "neutral", "pose": { "yaw": 26.34, "pitch": 8.34, "roll": 0.2, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000066.jpg" }, "IMG000067": { "source": "https://commons.wikimedia.org/wiki/File%3ALaotian_laughing_man_with_hat.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": 17.43, "pitch": -0.97, "roll": 4.17, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000067.jpg" }, "IMG000069": { "source": "https://commons.wikimedia.org/wiki/File%3APetrus_Staverenus_-_Laughing_Man_with_a_Pasglas_2012_CKS_05677_0150.jpg", "license": "Public Domain Mark 1.0", "expression": "happy", "pose": { "yaw": 25.56, "pitch": -5.87, "roll": -17.71, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000069.jpg" }, "IMG000070": { "source": "https://commons.wikimedia.org/wiki/File%3AAngry-2766265_960_720.jpg", "license": "CC0 1.0", "expression": "angry", "pose": { "yaw": -2.94, "pitch": 13.89, "roll": 3.52, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000070.jpg" }, "IMG000071": { "source": "https://commons.wikimedia.org/wiki/File%3A003_2014_10_24_Emotionen.jpg", "license": "CC BY-SA 4.0", "expression": "sad", "pose": { "yaw": -22.75, "pitch": -11.21, "roll": 8.28, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000071.jpg" }, "IMG000072": { "source": "https://commons.wikimedia.org/wiki/File%3AA_sad_flower_seller_%28295229741%29.jpg", "license": "CC BY-SA 2.0", "expression": "sad", "pose": { "yaw": 16.38, "pitch": 4, "roll": -1.87, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000072.jpg" }, "IMG000073": { "source": "https://commons.wikimedia.org/wiki/File%3AAlfredo_Espinosa_Cordero.jpg", "license": "CC BY-SA 4.0", "expression": "sad", "pose": { "yaw": 4.56, "pitch": 0.01, "roll": 2.02, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000073.jpg" }, "IMG000075": { "source": "https://commons.wikimedia.org/wiki/File%3AAdo_rieur.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": 5.63, "pitch": 7.22, "roll": 6.54, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000075.jpg" }, "IMG000076": { "source": "https://commons.wikimedia.org/wiki/File%3AThe_Surprise.jpg", "license": "CC BY-SA 4.0", "expression": "surprised", "pose": { "yaw": -0.18, "pitch": 9.35, "roll": 1.76, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000076.jpg" }, "IMG000079": { "source": "https://commons.wikimedia.org/wiki/File%3A%28170505%29_%EC%BD%94%EC%97%91%EC%8A%A4_%ED%8C%AC%EC%82%AC%EC%9D%B8%ED%9A%8C_%EC%98%A4%EB%A7%88%EC%9D%B4%EA%B1%B8_%EC%95%84%EB%A6%B0_by._NunBit_%282%29.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": 9.03, "pitch": 3.03, "roll": 11.64, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000079.jpg" }, "IMG000080": { "source": "https://commons.wikimedia.org/wiki/File%3A151018_%EC%9D%B8%EA%B8%B0%EA%B0%80%EC%9A%94_%EC%98%A4%EB%A7%88%EC%9D%B4%EA%B1%B8%28OH_MY_GIRL%29_%EB%AF%B8%EB%8B%88%ED%8C%AC%EB%AF%B8%ED%8C%85_%EB%B9%84%EB%8B%88_%EC%A7%81%EC%B0%8D_04.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": 3.55, "pitch": 0.45, "roll": -2.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000080.jpg" }, "IMG000082": { "source": "https://commons.wikimedia.org/wiki/File%3A170505_C%ED%8E%98%EC%8A%A4%ED%8B%B0%EB%B2%8C_%EC%95%84%EB%A6%B0_%EC%A7%81%EC%B0%8D_%EC%97%85%EB%A1%9C%EB%93%9C.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": -5.14, "pitch": -8.74, "roll": 13.07, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000082.jpg" }, "IMG000083": { "source": "https://commons.wikimedia.org/wiki/File%3A170505_%EC%98%A4%EB%A7%88%EC%9D%B4%EA%B1%B8_%EC%BD%94%EC%97%91%EC%8A%A4_%ED%8C%AC%EC%82%AC%EC%9D%B8%ED%9A%8C_%EB%AF%B8%EB%AF%B8_02.jpg", "license": "CC BY 4.0", "expression": "sad", "pose": { "yaw": 19.79, "pitch": -11.45, "roll": 0.31, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000083.jpg" }, "IMG000084": { "source": "https://commons.wikimedia.org/wiki/File%3AHappy_woman_in_Sierra_Leone.jpg", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -16.67, "pitch": 6.38, "roll": -34.68, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000084.jpg" }, "IMG000086": { "source": "https://commons.wikimedia.org/wiki/File%3AHindu_sadhu_with_painted_face-3311230.jpg", "license": "CC0 1.0", "expression": "neutral", "pose": { "yaw": -4.49, "pitch": 12.73, "roll": -3.17, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000086.jpg" }, "IMG000087": { "source": "https://commons.wikimedia.org/wiki/File%3ABust_of_Germanicus%2C_front_-_Getty_Museum_%282021.66%29.jpg", "license": "CC0 1.0", "expression": "neutral", "pose": { "yaw": -23.5, "pitch": 11.3, "roll": -1.42, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000087.jpg" }, "IMG000088": { "source": "https://commons.wikimedia.org/wiki/File%3AChristopher_Heath._Wellcome_V0028395_%28cropped%29.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 13.89, "pitch": 4.24, "roll": -6.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000088.jpg" }, "IMG000089": { "source": "https://commons.wikimedia.org/wiki/File%3ALJY%2C_smiling_woman%2C_12_February_2016.jpg", "license": "CC BY-SA 4.0", "expression": "happy", "pose": { "yaw": 12.36, "pitch": 17.32, "roll": -1.62, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000089.jpg" }, "IMG000090": { "source": "https://commons.wikimedia.org/wiki/File%3ARembrandt_Harmensz._van_Rijn_090.jpg", "license": "Public Domain Mark 1.0", "expression": "happy", "pose": { "yaw": -23.1, "pitch": 12.41, "roll": 15.61, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000090.jpg" }, "IMG000091": { "source": "https://commons.wikimedia.org/wiki/File%3ARussia%2C_Moscow_Oblast._Young_woman_with_umbrella%2C_studio_portrait.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.84, "pitch": 16.88, "roll": 3.61, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000091.jpg" }, "IMG000093": { "source": "https://commons.wikimedia.org/wiki/File%3AJoy%2C_Happiness%2C_Russian_girl_smiling%2C_Rostov-on-Don%2C_Russia.jpg", "license": "CC BY 4.0", "expression": "happy", "pose": { "yaw": 11.37, "pitch": 14.36, "roll": 10.66, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000093.jpg" }, "IMG000094": { "source": "https://commons.wikimedia.org/wiki/File%3A%22If_you_take_this_picture%2C_I%27ll_eat_you%21%22._Experience_at_the_2020_Carnival_of_Venice._%2849792822582%29.jpg", "license": "CC BY 2.0", "expression": "angry", "pose": { "yaw": 8.83, "pitch": 15.88, "roll": 4.26, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000094.jpg" }, "IMG000095": { "source": "https://commons.wikimedia.org/wiki/File%3AAmbilobe%2C_Madagascar_%284549064228%29.jpg", "license": "CC BY-SA 2.0", "expression": "angry", "pose": { "yaw": -5.69, "pitch": 10.92, "roll": -1.62, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000095.jpg" }, "IMG000096": { "source": "https://flic.kr/p/4E7y85", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": 22.69, "pitch": 2.59, "roll": 9.79, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000096.jpg" }, "IMG000097": { "source": "https://flic.kr/p/bjDr3r", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": 4.69, "pitch": -1.24, "roll": -27.96, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000097.jpg" }, "IMG000098": { "source": "https://flic.kr/p/4o8jpv", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": 9.48, "pitch": 5.67, "roll": -11.31, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000098.jpg" }, "IMG000099": { "source": "https://flic.kr/p/4XJ2aq", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": -4.96, "pitch": -3.72, "roll": 13.23, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000099.jpg" }, "IMG000100": { "source": "https://flic.kr/p/LrADU", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": 9.23, "pitch": 1.01, "roll": -12.25, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000100.jpg" }, "IMG000101": { "source": "https://flic.kr/p/7NKv6u", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": 1.05, "pitch": 9.05, "roll": 1.18, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000101.jpg" }, "IMG000102": { "source": "https://flic.kr/p/6uapbc", "license": "CC BY 2.0", "expression": "sad", "pose": { "yaw": 10.05, "pitch": -2.58, "roll": -3.1, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000102.jpg" }, "IMG000103": { "source": "https://flic.kr/p/646rQK", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -2.37, "pitch": 0.68, "roll": 0.16, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000103.jpg" }, "IMG000104": { "source": "https://flic.kr/p/8mKVwt", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": 1.5, "pitch": 0.73, "roll": 2.47, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000104.jpg" }, "IMG000105": { "source": "https://flic.kr/p/oyPkxN", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -18.65, "pitch": 18.45, "roll": -9.83, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000105.jpg" }, "IMG000106": { "source": "https://flic.kr/p/jtss3t", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -6.67, "pitch": 18.14, "roll": 8.15, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000106.jpg" }, "IMG000107": { "source": "https://flic.kr/p/dXffjT", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": 1.87, "pitch": 0.27, "roll": 0, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000107.jpg" }, "IMG000108": { "source": "https://flic.kr/p/ar2b1w", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -10.54, "pitch": 6.31, "roll": -4, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000108.jpg" }, "IMG000109": { "source": "https://flic.kr/p/aVyvHK", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": -8.64, "pitch": 6.92, "roll": 0.72, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000109.jpg" }, "IMG000110": { "source": "https://flic.kr/p/dxGewG", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": 4.52, "pitch": -7.2, "roll": 2.13, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000110.jpg" }, "IMG000111": { "source": "https://flic.kr/p/23FMfk", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": 6.68, "pitch": -1.76, "roll": 5.09, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000111.jpg" }, "IMG000112": { "source": "https://flic.kr/p/LysA9", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": -0.6, "pitch": -5.71, "roll": 6.74, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000112.jpg" }, "IMG000113": { "source": "https://flic.kr/p/psW2tg", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": 4.51, "pitch": 13.48, "roll": 1.52, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000113.jpg" }, "IMG000114": { "source": "https://flic.kr/p/7XtZwb", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": 1.4, "pitch": -6, "roll": -2.34, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000114.jpg" }, "IMG000115": { "source": "https://flic.kr/p/7h9o5a", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": 5.15, "pitch": 3.91, "roll": -11.07, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000115.jpg" }, "IMG000116": { "source": "https://flic.kr/p/md47Rx", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -9.96, "pitch": 2.09, "roll": 8.41, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000116.jpg" }, "IMG000117": { "source": "https://flic.kr/p/j6RFMY", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": 27.13, "pitch": 9.99, "roll": 4.83, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000117.jpg" }, "IMG000118": { "source": "https://flic.kr/p/91LfiA", "license": "CC BY 2.0", "expression": "thinking", "pose": { "yaw": -0.64, "pitch": 12.35, "roll": 1.79, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000118.jpg" }, "IMG000119": { "source": "https://www.flickr.com/photos/53551846@N02/6206622902", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": 18.71, "pitch": 2.52, "roll": -13.93, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000119.jpg" }, "IMG000120": { "source": "https://www.flickr.com/photos/76474448@N00/3435421041", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": 22.87, "pitch": 3.88, "roll": -8.48, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000120.jpg" }, "IMG000121": { "source": "https://www.flickr.com/photos/44612398@N04/6563509303", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": 11.75, "pitch": 8.04, "roll": 13.53, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000121.jpg" }, "IMG000122": { "source": "https://www.flickr.com/photos/23460063@N06/5372211976", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": -9.19, "pitch": 9.67, "roll": 6.65, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000122.jpg" }, "IMG000127": { "source": "https://www.flickr.com/photos/7487149@N03/1428618309", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": 15.96, "pitch": 3.56, "roll": -9.45, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000127.jpg" }, "IMG000130": { "source": "https://www.flickr.com/photos/86603835@N00/19481989", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": 5.65, "pitch": -0.24, "roll": -3.45, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000130.jpg" }, "IMG000131": { "source": "https://www.flickr.com/photos/39072595@N03/3996291850", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": -4.76, "pitch": -8.97, "roll": -2.72, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000131.jpg" }, "IMG000135": { "source": "https://www.flickr.com/photos/80835334@N07/12419463014", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": 9.7, "pitch": -9.39, "roll": -5.73, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000135.jpg" }, "IMG000137": { "source": "https://www.flickr.com/photos/80835334@N07/12679595113", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -8.05, "pitch": 6.41, "roll": -13.25, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000137.jpg" }, "IMG000138": { "source": "https://www.flickr.com/photos/80835334@N07/12105032634", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": 18.32, "pitch": 2.67, "roll": -8.57, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000138.jpg" }, "IMG000139": { "source": "https://www.flickr.com/photos/80835334@N07/12175243603", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": 13.59, "pitch": 8.32, "roll": 10.31, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000139.jpg" }, "IMG000146": { "source": "https://www.flickr.com/photos/13448934@N00/2178589777", "license": "CC BY-SA 2.0", "expression": "contempt", "pose": { "yaw": 4.73, "pitch": 9.63, "roll": -7.43, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000146.jpg" }, "IMG000150": { "source": "https://www.flickr.com/photos/51820557@N04/4887622204", "license": "CC BY 2.0", "expression": "disgust", "pose": { "yaw": -18.59, "pitch": -2.81, "roll": 4.01, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000150.jpg" }, "IMG000152": { "source": "https://www.flickr.com/photos/41216460@N00/149767514", "license": "CC BY 2.0", "expression": "disgust", "pose": { "yaw": 25.35, "pitch": -5.1, "roll": -6.81, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000152.jpg" }, "IMG000157": { "source": "https://www.flickr.com/photos/13447091@N00/467919136", "license": "CC BY 2.0", "expression": "contempt", "pose": { "yaw": -2.84, "pitch": -2, "roll": 1.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000157.jpg" }, "IMG000178": { "source": "https://www.flickr.com/photos/27532236@N00/3777870339", "license": "CC BY 2.0", "expression": "contempt", "pose": { "yaw": 4.37, "pitch": 7.94, "roll": 2.46, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000178.jpg" }, "IMG000181": { "source": "https://www.flickr.com/photos/80009874@N00/1897637856", "license": "CC BY-SA 2.0", "expression": "contempt", "pose": { "yaw": 14.59, "pitch": -11.27, "roll": -2.07, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000181.jpg" }, "IMG000190": { "source": "https://www.flickr.com/photos/23431242@N06/3937297768", "license": "CC BY-SA 2.0", "expression": "disgust", "pose": { "yaw": 5.36, "pitch": 10.92, "roll": 5.91, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000190.jpg" }, "IMG000193": { "source": "https://www.flickr.com/photos/82213220@N02/15006223296", "license": "CC BY 2.0", "expression": "disgust", "pose": { "yaw": 11.33, "pitch": -6.74, "roll": 0.78, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000193.jpg" }, "IMG000194": { "source": "https://www.flickr.com/photos/42042512@N00/979081302", "license": "CC BY 2.0", "expression": "disgust", "pose": { "yaw": 1.56, "pitch": 12.77, "roll": -0.89, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000194.jpg" }, "IMG000198": { "source": "https://www.flickr.com/photos/11677434@N04/4377126990", "license": "CC BY-SA 2.0", "expression": "angry", "pose": { "yaw": 2.82, "pitch": 12.48, "roll": -1.56, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000198.jpg" }, "IMG000216": { "source": "https://www.flickr.com/photos/39424835@N03/3624450832", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": 4.34, "pitch": -11.84, "roll": 0.61, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000216.jpg" }, "IMG000221": { "source": "https://www.flickr.com/photos/89548037@N05/23614308389", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": -1.69, "pitch": 1.13, "roll": 1.47, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000221.jpg" }, "IMG000223": { "source": "https://www.flickr.com/photos/62698615@N08/7524477832", "license": "CC BY-SA 2.0", "expression": "smile", "pose": { "yaw": 13.47, "pitch": 14.68, "roll": 8.37, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000223.jpg" }, "IMG000224": { "source": "https://www.flickr.com/photos/38775064@N05/5614050826", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": -12.22, "pitch": -8.58, "roll": 15.31, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000224.jpg" }, "IMG000226": { "source": "https://www.flickr.com/photos/23431242@N06/5805877426", "license": "CC BY-SA 2.0", "expression": "smile", "pose": { "yaw": -5.59, "pitch": 8.28, "roll": -6.04, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000226.jpg" }, "IMG000227": { "source": "https://www.flickr.com/photos/99058495@N00/32719964746", "license": "CC BY-SA 2.0", "expression": "smile", "pose": { "yaw": 15.34, "pitch": 15.15, "roll": 15.2, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000227.jpg" }, "IMG000231": { "source": "https://www.flickr.com/photos/40837632@N05/44073174905", "license": "CC BY 2.0", "expression": "smile", "pose": { "yaw": 1.95, "pitch": -6.14, "roll": 0.01, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000231.jpg" }, "IMG000247": { "source": "https://www.flickr.com/photos/95329455@N02/13445287803", "license": "CC BY 2.0", "expression": "contempt", "pose": { "yaw": 3.6, "pitch": 3.28, "roll": -0.55, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000247.jpg" }, "IMG000255": { "source": "https://www.flickr.com/photos/94158266@N07/11453248303", "license": "CC BY 2.0", "expression": "contempt", "pose": { "yaw": 1.79, "pitch": 5.68, "roll": -1.43, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000255.jpg" }, "IMG000276": { "source": "https://www.flickr.com/photos/34427466731@N01/2191401567", "license": "CC BY 2.0", "expression": "angry", "pose": { "yaw": -3.35, "pitch": -8.43, "roll": -0.97, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000276.jpg" }, "IMG000278": { "source": "https://www.flickr.com/photos/11946169@N00/16358607331", "license": "CC BY 2.0", "expression": "angry", "pose": { "yaw": 3.29, "pitch": -1.73, "roll": -2.73, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000278.jpg" }, "IMG000286": { "source": "https://www.flickr.com/photos/35763244@N00/434778868", "license": "CC BY-SA 2.0", "expression": "happy", "pose": { "yaw": -0.91, "pitch": 3.35, "roll": -3.04, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000286.jpg" }, "IMG000288": { "source": "https://www.flickr.com/photos/12735914@N04/2909940217", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -4.54, "pitch": -15.43, "roll": 0.06, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000288.jpg" }, "IMG000293": { "source": "https://www.flickr.com/photos/12842205@N08/6019067180", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -19.45, "pitch": -19.16, "roll": 0.35, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000293.jpg" }, "IMG000298": { "source": "https://www.flickr.com/photos/62337512@N00/2665226890", "license": "CC BY 2.0", "expression": "happy", "pose": { "yaw": -10.65, "pitch": -1.52, "roll": 0.9, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000298.jpg" }, "IMG000311": { "source": "https://www.flickr.com/photos/9146740@N03/3054712420", "license": "CC BY-SA 2.0", "expression": "surprised", "pose": { "yaw": 5.96, "pitch": -0.59, "roll": -2.97, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000311.jpg" }, "IMG000321": { "source": "https://www.flickr.com/photos/66885349@N03/32690093055", "license": "CC BY 2.0", "expression": "thinking", "pose": { "yaw": -28.78, "pitch": 14.74, "roll": 11.6, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000321.jpg" }, "IMG000326": { "source": "https://www.flickr.com/photos/96228372@N06/15117108448", "license": "CC BY 2.0", "expression": "angry", "pose": { "yaw": -12.59, "pitch": -9.3, "roll": 10.79, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000326.jpg" }, "IMG000327": { "source": "https://www.flickr.com/photos/39160147@N03/9625326958", "license": "CC BY 2.0", "expression": "angry", "pose": { "yaw": 17.3, "pitch": 3.05, "roll": 19.66, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000327.jpg" }, "IMG000328": { "source": "https://www.flickr.com/photos/80854685@N08/7459793046", "license": "CC BY-SA 2.0", "expression": "angry", "pose": { "yaw": -11.84, "pitch": 9.16, "roll": 5.66, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000328.jpg" }, "IMG000332": { "source": "https://www.flickr.com/photos/27462949@N00/150560829", "license": "CC BY 2.0", "expression": "angry", "pose": { "yaw": -2.26, "pitch": 15.89, "roll": -4.2, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000332.jpg" }, "IMG000333": { "source": "https://www.flickr.com/photos/39399777@N00/2839330735", "license": "CC BY 2.0", "expression": "angry", "pose": { "yaw": -1.35, "pitch": -6.26, "roll": 3.12, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000333.jpg" }, "IMG000334": { "source": "https://www.flickr.com/photos/51035626656@N01/2348580777", "license": "CC BY-SA 2.0", "expression": "angry", "pose": { "yaw": 22.09, "pitch": -3.91, "roll": -5.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000334.jpg" }, "IMG000372": { "source": "https://commons.wikimedia.org/wiki/File:Regret_facial_expression.jpg", "license": "Public Domain Mark 1.0", "expression": "sad", "pose": { "yaw": -22.94, "pitch": 7.07, "roll": 23.37, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000372.jpg" }, "IMG000375": { "source": "https://commons.wikimedia.org/wiki/File:Gentlemen_Prefer_Blondes_Movie_Trailer_Screenshot_(16).jpg", "license": "Public Domain Mark 1.0", "expression": "surprised", "pose": { "yaw": -19.89, "pitch": 2.94, "roll": 3.03, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000375.jpg" }, "IMG000378": { "source": "https://commons.wikimedia.org/wiki/File:Surprise_(42495212).jpeg", "license": "CC BY 3.0", "expression": "surprised", "pose": { "yaw": 3.82, "pitch": 0.88, "roll": -0.77, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000378.jpg" }, "IMG000400": { "source": "https://commons.wikimedia.org/wiki/File:Man_pulling_face_at_camera_(8455760157).jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -27.77, "pitch": 4.03, "roll": 6.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000400.jpg" }, "IMG000401": { "source": "https://commons.wikimedia.org/wiki/File:Man_with_beard_and_knit_red_cap_frowns_and_has_disgusted_facial_expression.jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -0.96, "pitch": 9.97, "roll": 11.83, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000401.jpg" }, "IMG000409": { "source": "https://commons.wikimedia.org/wiki/File:2019_UCI_Juniors_Track_World_Championships_342.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 14.68, "pitch": 13.34, "roll": -1.9, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000409.jpg" }, "IMG000410": { "source": "https://commons.wikimedia.org/wiki/File:2024_UEC_Track_Elite_European_Championships_226.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 3.97, "pitch": -0.52, "roll": -3.27, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000410.jpg" }, "IMG000414": { "source": "https://commons.wikimedia.org/wiki/File:Aishwarya_Lakshmi_Ratan_-_PopTech_2012_-_Camden_Maine_USA_(8105433158).jpg", "license": "CC BY-SA 2.0", "expression": "neutral", "pose": { "yaw": -2.07, "pitch": 4.79, "roll": 13.76, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000414.jpg" }, "IMG000425": { "source": "https://commons.wikimedia.org/wiki/File:Dia_a_dia_22.1.2015_(16155952520).jpg", "license": "CC BY-SA 2.0", "expression": "neutral", "pose": { "yaw": -0.03, "pitch": 3.5, "roll": 1.17, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000425.jpg" }, "IMG000440": { "source": "https://commons.wikimedia.org/wiki/File:Happiness_cropped.jpg", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": 2.07, "pitch": -9.22, "roll": -2.66, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000440.jpg" }, "IMG000443": { "source": "https://commons.wikimedia.org/wiki/File:Indra_Melodifestivalen_2026_Link%C3%B6ping_presskonferens.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -1.58, "pitch": 1.42, "roll": 11.74, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000443.jpg" }, "IMG000444": { "source": "https://commons.wikimedia.org/wiki/File:Innocent_Face.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -3.44, "pitch": 5.57, "roll": -5.89, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000444.jpg" }, "IMG000448": { "source": "https://commons.wikimedia.org/wiki/File:Melodifestivalen_2025_delt%C3%A4vling_4_Malm%C3%B6_AmenA_presskonferens.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 8.57, "pitch": 10.96, "roll": 5.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000448.jpg" }, "IMG000452": { "source": "https://commons.wikimedia.org/wiki/File:Rund_um_K%C3%B6ln_2024_025.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -2.97, "pitch": 5.02, "roll": -3.29, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000452.jpg" }, "IMG000453": { "source": "https://commons.wikimedia.org/wiki/File:Sad_girl_cropped.jpg", "license": "CC0 1.0", "expression": "sad", "pose": { "yaw": -1.88, "pitch": 12.82, "roll": 1.14, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000453.jpg" }, "IMG000454": { "source": "https://commons.wikimedia.org/wiki/File:Sean_Young_2016_(cropped).jpg", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": -24.28, "pitch": 11.21, "roll": 0.34, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000454.jpg" }, "IMG000455": { "source": "https://commons.wikimedia.org/wiki/File:Sean_Young_2016.jpg", "license": "CC BY 2.0", "expression": "neutral", "pose": { "yaw": -24, "pitch": 12.07, "roll": -0.05, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000455.jpg" }, "IMG000456": { "source": "https://commons.wikimedia.org/wiki/File:Silly_Picture_at_the_cabin.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 1.77, "pitch": 6.01, "roll": 13.59, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000456.jpg" }, "IMG000461": { "source": "https://commons.wikimedia.org/wiki/File:Theresa_May_reacts_to_Michael_Gove_in_response_to_her_question_during_the_EU_exit_update_on_negotiations_and_the_work_of_the_Joint_Committee_on_19_October_2020_(cropped).jpg", "license": "CC BY 3.0", "expression": "neutral", "pose": { "yaw": -1.79, "pitch": 2.57, "roll": 0.04, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000461.jpg" }, "IMG000466": { "source": "https://commons.wikimedia.org/wiki/File:Isabelle_Axelsson.jpg", "license": "CC BY-SA 4.0", "expression": "smile", "pose": { "yaw": -7.44, "pitch": 1.92, "roll": 11.14, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000466.jpg" }, "IMG000485": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04079.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 18.52, "pitch": 9.11, "roll": -6.1, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000485.jpg" }, "IMG000486": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04080.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 13.86, "pitch": 6.45, "roll": 0.58, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000486.jpg" }, "IMG000488": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04082.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 15.84, "pitch": 19.72, "roll": -1.73, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000488.jpg" }, "IMG000489": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04084.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 10.84, "pitch": 4.15, "roll": -0.73, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000489.jpg" }, "IMG000490": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04085.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 13.31, "pitch": -4.09, "roll": 7.65, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000490.jpg" }, "IMG000493": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04091.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 5.67, "pitch": 19, "roll": 1.09, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000493.jpg" }, "IMG000494": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04092.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -16.8, "pitch": -0.16, "roll": 10.5, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000494.jpg" }, "IMG000498": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04098.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 27.68, "pitch": 12.93, "roll": -6.13, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000498.jpg" }, "IMG000499": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04099.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 21.65, "pitch": 7, "roll": -7.08, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000499.jpg" }, "IMG000509": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04117.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 27.14, "pitch": -2.98, "roll": -3.45, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000509.jpg" }, "IMG000511": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04119.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 22.21, "pitch": -1.93, "roll": -6.58, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000511.jpg" }, "IMG000512": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04120.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 24.22, "pitch": -3.04, "roll": -2.95, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000512.jpg" }, "IMG000516": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04131.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -10.43, "pitch": 0.35, "roll": 3.12, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000516.jpg" }, "IMG000521": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04141.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 19.79, "pitch": -2.89, "roll": -10.03, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000521.jpg" }, "IMG000522": { "source": "https://commons.wikimedia.org/wiki/File:Wiki_Indaba_2023_by_Dyolf77,_File_ZVE04143.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 27.96, "pitch": 15.08, "roll": 3.82, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000522.jpg" }, "IMG000534": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_03.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 8.05, "pitch": 8.47, "roll": 0.42, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000534.jpg" }, "IMG000535": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_04.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -8.69, "pitch": -3.15, "roll": 8.96, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000535.jpg" }, "IMG000536": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_05.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 4.45, "pitch": 10.56, "roll": 3.6, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000536.jpg" }, "IMG000537": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_06.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -8.46, "pitch": 12.99, "roll": 5.73, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000537.jpg" }, "IMG000538": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_07.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 3.25, "pitch": 14.97, "roll": 7.02, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000538.jpg" }, "IMG000540": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_09.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -1.77, "pitch": 19.15, "roll": 3.68, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000540.jpg" }, "IMG000541": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_10.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -0.57, "pitch": 8.18, "roll": 7.81, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000541.jpg" }, "IMG000542": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_11.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 0.12, "pitch": 10.23, "roll": 6.24, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000542.jpg" }, "IMG000543": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_12.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 21.25, "pitch": 19.87, "roll": 15.34, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000543.jpg" }, "IMG000544": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_13.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.81, "pitch": 19.88, "roll": 10.06, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000544.jpg" }, "IMG000545": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_14.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -11.03, "pitch": 17.06, "roll": 13.24, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000545.jpg" }, "IMG000547": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_16.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -3.49, "pitch": 17.16, "roll": 13.7, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000547.jpg" }, "IMG000548": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_17.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 3.09, "pitch": 4.04, "roll": 9.97, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000548.jpg" }, "IMG000549": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_18_(cropped).jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.12, "pitch": 10.96, "roll": 2.5, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000549.jpg" }, "IMG000550": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_18.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 1.79, "pitch": 15.59, "roll": 6.89, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000550.jpg" }, "IMG000551": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_19.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 8.35, "pitch": 9.28, "roll": 4.28, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000551.jpg" }, "IMG000552": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_20.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -0.74, "pitch": 12.02, "roll": 6.55, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000552.jpg" }, "IMG000553": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_21.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 0.71, "pitch": 7.84, "roll": 5.97, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000553.jpg" }, "IMG000554": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_22.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -0.16, "pitch": 13.46, "roll": 8.53, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000554.jpg" }, "IMG000555": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_23.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 13.54, "pitch": 7.36, "roll": 7.34, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000555.jpg" }, "IMG000556": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_24.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 5.23, "pitch": 3.18, "roll": 9.86, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000556.jpg" }, "IMG000558": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_26.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 1.72, "pitch": 1.37, "roll": 20.06, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000558.jpg" }, "IMG000559": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_27.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 8.47, "pitch": 7.08, "roll": 7.51, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000559.jpg" }, "IMG000560": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_28.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -6.27, "pitch": 15.57, "roll": 8.19, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000560.jpg" }, "IMG000561": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_29.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -0.62, "pitch": 16.21, "roll": 25.98, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000561.jpg" }, "IMG000562": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_30.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.52, "pitch": 5.76, "roll": 5.19, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000562.jpg" }, "IMG000563": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_31.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.72, "pitch": 12.37, "roll": 4.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000563.jpg" }, "IMG000564": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_32.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -11.28, "pitch": 5.13, "roll": 5.22, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000564.jpg" }, "IMG000566": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_34.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.12, "pitch": 8.73, "roll": 4.43, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000566.jpg" }, "IMG000567": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_35.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 5.25, "pitch": 12.5, "roll": 9.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000567.jpg" }, "IMG000568": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_36.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 1.51, "pitch": 9.38, "roll": 9.13, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000568.jpg" }, "IMG000569": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_37.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 3.18, "pitch": 12.6, "roll": 9.22, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000569.jpg" }, "IMG000570": { "source": "https://commons.wikimedia.org/wiki/File:Faces_from_Wiki_Indaba_2019_38.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 10.46, "pitch": 17.04, "roll": 19.37, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000570.jpg" }, "IMG000572": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Anass_Sedrati_at_Wiki_Indaba_2019.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -1.35, "pitch": 4.93, "roll": -2.85, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000572.jpg" }, "IMG000573": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Angie_Muigai_at_Wiki_Indaba_2019_06_09_26_438000.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 4.32, "pitch": 5.23, "roll": -3.71, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000573.jpg" }, "IMG000574": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Angie_Muigai_at_Wiki_Indaba_2019_06_11_06_950000.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -5.64, "pitch": 4.78, "roll": -0.93, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000574.jpg" }, "IMG000576": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Candy_Khohliwe_at_Wiki_Indaba_2019.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 10.21, "pitch": 17.93, "roll": 24.64, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000576.jpg" }, "IMG000577": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Chabota_at_Wiki_Indaba_2019.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -1.31, "pitch": 4.16, "roll": 9.04, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000577.jpg" }, "IMG000580": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Edith_Violet_at_Wiki_Indaba_2019_06_52_12_386000.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -26.5, "pitch": -1.28, "roll": -21.08, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000580.jpg" }, "IMG000581": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Edith_Violet_at_Wiki_Indaba_2019.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -21.93, "pitch": -0.08, "roll": -21.82, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000581.jpg" }, "IMG000585": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Fay%C3%A7al_Rezkallah_at_Wiki_Indaba_2019.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -15.53, "pitch": -2.24, "roll": 9.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000585.jpg" }, "IMG000586": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Quim_Gil_at_Wiki_Indaba_2019_07_18_15_182000.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -9.86, "pitch": 5.8, "roll": -0.97, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000586.jpg" }, "IMG000587": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Quim_Gil_at_Wiki_Indaba_2019.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -1.75, "pitch": 11.77, "roll": -2.55, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000587.jpg" }, "IMG000589": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Ursula_Zage_at_Wikiindaba_2019.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -11.91, "pitch": 4.15, "roll": -0.98, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000589.jpg" }, "IMG000590": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Walaa_Abdel_Manaem_at_Wiki_Indaba_2019_06_45_12_971000.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -7.64, "pitch": 9.01, "roll": -0.09, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000590.jpg" }, "IMG000591": { "source": "https://commons.wikimedia.org/wiki/File:Portrait_of_Walaa_Abdel_Manaem_at_Wiki_Indaba_2019.jpeg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -8.62, "pitch": 5.64, "roll": -3.55, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000591.jpg" }, "IMG000592": { "source": "https://commons.wikimedia.org/wiki/File:Uzoma_-_Wiki_Indaba_2019.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -2.87, "pitch": 7.15, "roll": -0.33, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000592.jpg" }, "IMG000595": { "source": "https://commons.wikimedia.org/wiki/File:Users_Peoples_From_WikiIndaba_2018_01.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 5.52, "pitch": 19.39, "roll": -1.36, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000595.jpg" }, "IMG000596": { "source": "https://commons.wikimedia.org/wiki/File:Users_Peoples_From_WikiIndaba_2018_02.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.24, "pitch": -8.45, "roll": -4.91, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000596.jpg" }, "IMG000597": { "source": "https://commons.wikimedia.org/wiki/File:Users_Peoples_From_WikiIndaba_2018_03.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 6.12, "pitch": 9.19, "roll": -1.52, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000597.jpg" }, "IMG000598": { "source": "https://commons.wikimedia.org/wiki/File:Users_Peoples_From_WikiIndaba_2018_04.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 4.22, "pitch": 8.23, "roll": -9.07, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000598.jpg" }, "IMG000599": { "source": "https://commons.wikimedia.org/wiki/File:Users_Peoples_From_WikiIndaba_2018_05.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -1.66, "pitch": 10.33, "roll": -0.88, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000599.jpg" }, "IMG000600": { "source": "https://commons.wikimedia.org/wiki/File:Users_Peoples_From_WikiIndaba_2018_07.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 6.11, "pitch": 2.95, "roll": 16.5, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000600.jpg" }, "IMG000601": { "source": "https://commons.wikimedia.org/wiki/File:Users_Peoples_From_WikiIndaba_2018_08.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -1.88, "pitch": 6.68, "roll": 6.35, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000601.jpg" }, "IMG000602": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-09.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -11.03, "pitch": 6.78, "roll": 9.25, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000602.jpg" }, "IMG000605": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-12.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 6.98, "pitch": 10.18, "roll": -4.97, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000605.jpg" }, "IMG000606": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-13.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 5.91, "pitch": 6.55, "roll": -4.09, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000606.jpg" }, "IMG000607": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-14.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 3.17, "pitch": 8.58, "roll": -2.15, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000607.jpg" }, "IMG000608": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-15.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.44, "pitch": 4.02, "roll": 8.52, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000608.jpg" }, "IMG000610": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-17.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 5.31, "pitch": 10.42, "roll": -1.32, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000610.jpg" }, "IMG000612": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-19.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -12.76, "pitch": 9.23, "roll": 15.69, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000612.jpg" }, "IMG000615": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-22.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 2.65, "pitch": -4.32, "roll": 3.11, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000615.jpg" }, "IMG000617": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-24.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 8.75, "pitch": 1.88, "roll": 8.37, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000617.jpg" }, "IMG000619": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-26.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 16.28, "pitch": -0.02, "roll": -3.88, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000619.jpg" }, "IMG000620": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-27.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -9.03, "pitch": 10.04, "roll": 11.43, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000620.jpg" }, "IMG000621": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-28.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 13.17, "pitch": 10.99, "roll": 5.32, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000621.jpg" }, "IMG000622": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-29.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -0.6, "pitch": 10.83, "roll": 35.56, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000622.jpg" }, "IMG000623": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-30.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 6.04, "pitch": 8.95, "roll": 11.19, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000623.jpg" }, "IMG000624": { "source": "https://commons.wikimedia.org/wiki/File:WikiIndaba18-31.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": 5.84, "pitch": -5.92, "roll": -3.89, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000624.jpg" }, "IMG000640": { "source": "https://www.flickr.com/photos/35457262@N06/3674906958", "license": "CC BY 2.0", "expression": "fear", "pose": { "yaw": -20.62, "pitch": -3.98, "roll": -0.85, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000640.jpg" }, "IMG000653": { "source": "https://www.flickr.com/photos/8263509@N05/7364574596", "license": "CC BY 2.0", "expression": "fear", "pose": { "yaw": -1.06, "pitch": 5.66, "roll": -0.08, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000653.jpg" }, "IMG000667": { "source": "https://commons.wikimedia.org/wiki/File:Fear_(48746387141).jpg", "license": "CC BY 2.0", "expression": "fear", "pose": { "yaw": 1.53, "pitch": 14.75, "roll": -13.95, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000667.jpg" }, "IMG000670": { "source": "https://commons.wikimedia.org/wiki/File:Fear_facial_expression.jpg", "license": "Public Domain Mark 1.0", "expression": "fear", "pose": { "yaw": -0.46, "pitch": -2.66, "roll": -0.38, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000670.jpg" }, "IMG000671": { "source": "https://commons.wikimedia.org/wiki/File:Fear_has_big_eyes.jpg", "license": "CC BY-SA 2.0", "expression": "fear", "pose": { "yaw": 1, "pitch": -4.05, "roll": 7.73, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000671.jpg" }, "IMG000674": { "source": "https://commons.wikimedia.org/wiki/File:Girl_from_Margarita_Island.jpg", "license": "CC BY-SA 3.0", "expression": "fear", "pose": { "yaw": -4.3, "pitch": 5.59, "roll": 1.4, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000674.jpg" }, "IMG000679": { "source": "https://commons.wikimedia.org/wiki/File:Jack_Jacobs_West_Point_Center_for_Oral_History_Excerpt.theora.ogv", "license": "Public Domain Mark 1.0", "expression": "fear", "pose": { "yaw": 18.29, "pitch": -6.41, "roll": -10.02, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000679.jpg" }, "IMG000687": { "source": "https://commons.wikimedia.org/wiki/File:Disgust_by_the_pool.jpg", "license": "CC BY-SA 4.0", "expression": "disgust", "pose": { "yaw": 5.6, "pitch": 15.61, "roll": -1.77, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000687.jpg" }, "IMG000688": { "source": "https://commons.wikimedia.org/wiki/File:Disgust_expression_cropped.jpg", "license": "CC BY 2.0", "expression": "disgust", "pose": { "yaw": -24.44, "pitch": 8.13, "roll": -5.19, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000688.jpg" }, "IMG000702": { "source": "https://commons.wikimedia.org/wiki/File:Contempt_facial_expression.jpg", "license": "CC BY-SA 4.0", "expression": "contempt", "pose": { "yaw": -1.15, "pitch": -6.87, "roll": 2.96, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000702.jpg" }, "IMG000715": { "source": "https://commons.wikimedia.org/wiki/File:GalSneer.jpg", "license": "CC0 1.0", "expression": "contempt", "pose": { "yaw": 13.47, "pitch": 1.06, "roll": -2.03, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000715.jpg" }, "IMG000732": { "source": "https://commons.wikimedia.org/wiki/File:170505_%EC%98%A4%EB%A7%88%EC%9D%B4%EA%B1%B8_%ED%8C%AC%EC%8B%B8%EC%9D%B8%ED%9A%8C_%EC%95%84%EB%A6%B0_%EC%A7%81%EC%B0%8D_(3).jpg", "license": "CC BY 4.0", "expression": "contempt", "pose": { "yaw": 2.46, "pitch": -2.65, "roll": -0.92, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000732.jpg" }, "IMG000733": { "source": "https://commons.wikimedia.org/wiki/File:170505_%EC%BD%94%EC%97%91%EC%8A%A4_%ED%8C%AC%EC%82%AC%EC%9D%B8%ED%9A%8C_%EC%98%A4%EB%A7%88%EC%9D%B4%EA%B1%B8_%EB%AF%B8%EB%AF%B8_03.jpg", "license": "CC BY 4.0", "expression": "contempt", "pose": { "yaw": -0.8, "pitch": -7.55, "roll": -1.66, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000733.jpg" }, "IMG000734": { "source": "https://commons.wikimedia.org/wiki/File:170604_%EC%9D%BC%EC%82%B0_%ED%8C%AC%EC%82%AC%EC%9D%B8%ED%9A%8C_%EC%95%84%EB%A6%B0_(12).jpg", "license": "CC BY 4.0", "expression": "contempt", "pose": { "yaw": -1.05, "pitch": 4.71, "roll": 5.35, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000734.jpg" }, "IMG000736": { "source": "https://commons.wikimedia.org/wiki/File:180409_%EC%A0%95%EC%98%A4%EC%9D%98%ED%9D%AC%EB%A7%9D%EA%B3%A1_%EA%B3%B5%EA%B0%9C%EB%B0%A9%EC%86%A1_%EC%98%A4%EB%A7%88%EC%9D%B4%EA%B1%B8_(7).jpg", "license": "CC BY 4.0", "expression": "contempt", "pose": { "yaw": -4.29, "pitch": 6, "roll": 2.37, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000736.jpg" }, "IMG000752": { "source": "https://commons.wikimedia.org/wiki/File:Gwen_Diamond_at_Donny_Long_party_5.jpg", "license": "CC BY-SA 2.5", "expression": "contempt", "pose": { "yaw": -11.78, "pitch": 0.97, "roll": 4.78, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000752.jpg" }, "IMG000753": { "source": "https://commons.wikimedia.org/wiki/File:Heather-Toni_2010-10-01_(Pretty_pout).jpg", "license": "CC BY-SA 2.0", "expression": "contempt", "pose": { "yaw": -22.79, "pitch": 10.21, "roll": 3.61, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000753.jpg" }, "IMG000754": { "source": "https://commons.wikimedia.org/wiki/File:I_woke_up_looking_this_good.jpg", "license": "CC BY 2.0", "expression": "contempt", "pose": { "yaw": -6.87, "pitch": 1.72, "roll": 12.53, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000754.jpg" }, "IMG000756": { "source": "https://commons.wikimedia.org/wiki/File:Matsuoka_Mayu_at_Opening_Ceremony_of_the_Tokyo_International_Film_Festival_2018_(44893897294).jpg", "license": "CC BY 2.0", "expression": "contempt", "pose": { "yaw": -15.13, "pitch": 14.22, "roll": 1.9, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000756.jpg" }, "IMG000757": { "source": "https://commons.wikimedia.org/wiki/File:Miyano_Mamoru_from_%22GODZILLA_The_Planet_Eater%22_at_Opening_Ceremony_of_the_Tokyo_International_Film_Festival_2018_(30678339757).jpg", "license": "CC BY 2.0", "expression": "contempt", "pose": { "yaw": -4.74, "pitch": 1.32, "roll": -2.15, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000757.jpg" }, "IMG000764": { "source": "https://commons.wikimedia.org/wiki/File:Pouting_woman.jpg", "license": "CC BY 2.0", "expression": "contempt", "pose": { "yaw": 21.75, "pitch": 17.09, "roll": 10.02, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000764.jpg" }, "IMG000768": { "source": "https://commons.wikimedia.org/wiki/File:Sophie_Elise.jpg", "license": "CC BY-SA 4.0", "expression": "contempt", "pose": { "yaw": -27.8, "pitch": 6.47, "roll": 9.84, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000768.jpg" }, "IMG000781": { "source": "https://commons.wikimedia.org/wiki/File:Afghan_Girl_(4272097943).jpg", "license": "CC BY 2.0", "expression": "sad", "pose": { "yaw": -10.62, "pitch": 9.7, "roll": -1.15, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000781.jpg" }, "IMG000814": { "source": "https://commons.wikimedia.org/wiki/File:Aafi_in_discussion_at_WikiConference_India_2026.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -14.98, "pitch": 13.11, "roll": -12.96, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000814.jpg" }, "IMG000816": { "source": "https://commons.wikimedia.org/wiki/File:Abhinav_Srivastava_-_Community_Meetup_-_Bridging_Languages_-_Pan-India_Collaboration_-_WikiConference_India_2026_-_Kochi_2026-09-06_09606.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -14.14, "pitch": -2.82, "roll": 7.71, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000816.jpg" }, "IMG000820": { "source": "https://commons.wikimedia.org/wiki/File:Aniket_Alam_-_Royal_Enfield_Social_Mission_-_Living_Heritage_And_Collective_Memory_-_Using_Storytelling_To_Share_Knowledge_-_WikiConference_India_2026_-_Kochi_2026-09-06_09869.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -13.37, "pitch": -1.46, "roll": -7.51, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000820.jpg" }, "IMG000821": { "source": "https://commons.wikimedia.org/wiki/File:Ankit_V_-_WikiConference_India_2026_-_Kochi_2026-09-04_06554.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -3.98, "pitch": 11.92, "roll": -11.82, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000821.jpg" }, "IMG000823": { "source": "https://commons.wikimedia.org/wiki/File:Asaf_Bartov_-_Community_Meetup_-_Bridging_Languages_-_Building_Pan-India_Collaboration_-_WikiConference_India_2026_-_Kochi_2026-09-06_09635.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 3.54, "pitch": -6.81, "roll": 9.18, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000823.jpg" }, "IMG000825": { "source": "https://commons.wikimedia.org/wiki/File:Chinmayee_Mishra_-_WikiConference_India_2026_-_Kochi_2026-09-03_02832.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -11.74, "pitch": 2.86, "roll": 18.44, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000825.jpg" }, "IMG000826": { "source": "https://commons.wikimedia.org/wiki/File:Chinmayee_Mishra_-_WikiConference_India_2026_-_Kochi_2026-09-03_02839.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -14.5, "pitch": 6.79, "roll": 13.31, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000826.jpg" }, "IMG000829": { "source": "https://commons.wikimedia.org/wiki/File:Chinmayee_Mishra_Talks_With_A_Participant_-_WikiConference_India_2026_-_Kochi_2026-09-03_02696.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 18.41, "pitch": 10.24, "roll": 18.18, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000829.jpg" }, "IMG000830": { "source": "https://commons.wikimedia.org/wiki/File:Chitraparna_Sinha_-_WikiConference_India_2026_-_Kochi_2026-09-06_09810.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 7.96, "pitch": -0.79, "roll": -0.66, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000830.jpg" }, "IMG000834": { "source": "https://commons.wikimedia.org/wiki/File:Dhaval_Vyas_at_WikiConference_India_2026_%E2%80%93_Kochi.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -29.69, "pitch": 5.38, "roll": -12.07, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000834.jpg" }, "IMG000837": { "source": "https://commons.wikimedia.org/wiki/File:Jorge_Vargas_-_WikiConference_India_2026_-_Kochi_2026-09-05_08770.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 3.75, "pitch": -6.52, "roll": 1.12, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000837.jpg" }, "IMG000854": { "source": "https://commons.wikimedia.org/wiki/File:Rangan_Datta_Demonstrates_The_Wikivoyage_For_Indic_Language_Incubators_-_WikiConference_India_2026_-_Kochi_2026-09-04_06247.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 4.96, "pitch": 2.13, "roll": 1.63, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000854.jpg" }, "IMG000855": { "source": "https://commons.wikimedia.org/wiki/File:Raza_during_UN_Women_at_Wikiconference_India_2026_in_Kochi.jpg", "license": "CC BY-SA 4.0", "expression": "neutral", "pose": { "yaw": -4.81, "pitch": 2.28, "roll": 3.02, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000855.jpg" }, "IMG000856": { "source": "https://commons.wikimedia.org/wiki/File:Sai_Phaninda_-_WikiConference_India_2026_-_Kochi_2026-09-05_08360.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 12.18, "pitch": -5.23, "roll": 7.22, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000856.jpg" }, "IMG000858": { "source": "https://commons.wikimedia.org/wiki/File:Sai_Phaninda_-_WikiConference_India_2026_-_Kochi_2026-09-05_08385.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -12.21, "pitch": -5.17, "roll": 1.81, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000858.jpg" }, "IMG000860": { "source": "https://commons.wikimedia.org/wiki/File:Shabab_Mustafa_-_WikiConference_India_2026_-_Kochi_2026-09-04_06796.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": -5.35, "pitch": 0.84, "roll": -0.15, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000860.jpg" }, "IMG000862": { "source": "https://commons.wikimedia.org/wiki/File:Shreya_Dwivedi_Talks_At_The_Interactive_Session_-_WikiConference_India_2026_-_Kochi_2026-09-03_04557.jpg", "license": "CC BY 4.0", "expression": "neutral", "pose": { "yaw": 18.12, "pitch": -15.33, "roll": 10.34, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000862.jpg" }, "IMG000868": { "source": "https://commons.wikimedia.org/wiki/File:Earl_of_Carrboro_at_work.JPG", "license": "CC BY-SA 3.0", "expression": "surprised", "pose": { "yaw": -28.11, "pitch": 2.52, "roll": 4.24, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000868.jpg" }, "IMG000869": { "source": "https://commons.wikimedia.org/wiki/File:GaryBuseyOct07.jpg", "license": "CC BY-SA 2.0", "expression": "surprised", "pose": { "yaw": 19.5, "pitch": -2.6, "roll": 7.93, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000869.jpg" }, "IMG000870": { "source": "https://commons.wikimedia.org/wiki/File:Hajime_Hana_Studio_Still_from_Ashi_ni_sawatta_onna_1960_Scan10002.jpg", "license": "Public Domain Mark 1.0", "expression": "surprised", "pose": { "yaw": -20.33, "pitch": -9.39, "roll": -1.04, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000870.jpg" }, "IMG000874": { "source": "https://commons.wikimedia.org/wiki/File:Staunender_Mann.jpg", "license": "CC BY-SA 3.0", "expression": "surprised", "pose": { "yaw": 18.18, "pitch": -13.41, "roll": 1.97, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000874.jpg" }, "IMG000877": { "source": "https://commons.wikimedia.org/wiki/File:Wow_(2984852075).jpg", "license": "CC BY-SA 2.0", "expression": "surprised", "pose": { "yaw": -3.21, "pitch": -6.5, "roll": -5.96, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000877.jpg" }, "IMG000880": { "source": "https://commons.wikimedia.org/wiki/File:55th_Plumbing_Machine_Equipment_%26_General_Equipment_Exhibition_Mukaichi_Mion_(53152327614)_(cropped).jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -27.06, "pitch": 3.2, "roll": -9.8, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000880.jpg" }, "IMG000882": { "source": "https://commons.wikimedia.org/wiki/File:Amamiya_Sora_2022_1.png", "license": "CC BY 3.0", "expression": "surprised", "pose": { "yaw": 3.64, "pitch": 10.85, "roll": -0.6, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000882.jpg" }, "IMG000884": { "source": "https://commons.wikimedia.org/wiki/File:Bam!_(15425555599).jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -3.32, "pitch": 5.86, "roll": -8.84, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000884.jpg" }, "IMG000886": { "source": "https://commons.wikimedia.org/wiki/File:BoA_at_a_fansigning_event_on_May_24,_2015_(7).jpg", "license": "CC BY 4.0", "expression": "surprised", "pose": { "yaw": -21.36, "pitch": -7.45, "roll": -2.35, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000886.jpg" }, "IMG000887": { "source": "https://commons.wikimedia.org/wiki/File:Carol_Burnett_1958.JPG", "license": "Public Domain Mark 1.0", "expression": "surprised", "pose": { "yaw": -24.5, "pitch": -0.62, "roll": -1.38, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000887.jpg" }, "IMG000891": { "source": "https://commons.wikimedia.org/wiki/File:Hirosue_Ryoko_from_%222_Women%22_at_Red_Carpet_of_the_Tokyo_International_Film_Festival_2022_(52461495205).jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -3.81, "pitch": 8.78, "roll": 1.93, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000891.jpg" }, "IMG000898": { "source": "https://commons.wikimedia.org/wiki/File:Shimizu_Kurumi_from_%2221st_Century_Girl%22_at_Opening_Ceremony_of_the_Tokyo_International_Film_Festival_2018_(45568048222).jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -11.92, "pitch": 4.58, "roll": -8.6, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000898.jpg" }, "IMG000899": { "source": "https://commons.wikimedia.org/wiki/File:Super!_C_CHANNEL_2019_Uchida_Rio_(48804470202).jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -18.43, "pitch": 14.36, "roll": -3, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000899.jpg" }, "IMG000900": { "source": "https://commons.wikimedia.org/wiki/File:Surprised_Kristen.jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -5.49, "pitch": -0.4, "roll": 2.91, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000900.jpg" }, "IMG000902": { "source": "https://commons.wikimedia.org/wiki/File:Beauty_Girl_Surprise.jpg", "license": "CC BY-SA 2.0", "expression": "surprised", "pose": { "yaw": 0.77, "pitch": 2.28, "roll": -1.17, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000902.jpg" }, "IMG000905": { "source": "https://commons.wikimedia.org/wiki/File:%E6%98%8E%E6%98%9F%E8%B3%BD%E7%9A%84%E8%B6%99%E5%A8%9F%E9%80%B1.jpg", "license": "CC BY 3.0", "expression": "surprised", "pose": { "yaw": -9.42, "pitch": 11.34, "roll": -2.29, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000905.jpg" }, "IMG000911": { "source": "https://commons.wikimedia.org/wiki/File:Steve_Argyle_-_Lucca_Comics_%26_Games_2015.JPG", "license": "CC BY-SA 4.0", "expression": "surprised", "pose": { "yaw": 17.84, "pitch": 2, "roll": 0.38, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000911.jpg" }, "IMG000912": { "source": "https://commons.wikimedia.org/wiki/File:Tradd_Moore_(2013).jpg", "license": "CC BY 2.0", "expression": "surprised", "pose": { "yaw": -3.37, "pitch": -2.19, "roll": 0.61, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000912.jpg" }, "IMG000921": { "source": "https://www.flickr.com/photos/32426344@N00/2190903226", "license": "CC BY 2.0", "expression": "angry", "pose": { "yaw": -5.03, "pitch": 9.78, "roll": -0.36, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000921.jpg" }, "IMG000939": { "source": "https://www.flickr.com/photos/35045382@N00/3250445915", "license": "CC BY 2.0", "expression": "thinking", "pose": { "yaw": 23.32, "pitch": 5.13, "roll": -4.45, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000939.jpg" }, "IMG000944": { "source": "https://www.flickr.com/photos/14136719@N04/7291498032", "license": "CC BY 2.0", "expression": "thinking", "pose": { "yaw": 7.92, "pitch": -2.04, "roll": -6.39, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000944.jpg" }, "IMG000962": { "source": "https://www.flickr.com/photos/92623705@N00/331446658", "license": "CC BY 2.0", "expression": "fear", "pose": { "yaw": -1.36, "pitch": -6.2, "roll": -5.26, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000962.jpg" }, "IMG000967": { "source": "https://www.flickr.com/photos/34756977@N00/6326642011", "license": "CC BY 2.0", "expression": "disgust", "pose": { "yaw": -12.27, "pitch": -14.99, "roll": -1.61, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000967.jpg" }, "IMG000974": { "source": "https://www.flickr.com/photos/23566085@N00/5765928318", "license": "CC BY-SA 2.0", "expression": "happy", "pose": { "yaw": -1.78, "pitch": -3.18, "roll": 16.08, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000974.jpg" }, "IMG000975": { "source": "https://www.flickr.com/photos/56885978@N07/13160921383", "license": "CC BY-SA 2.0", "expression": "smile", "pose": { "yaw": 2.13, "pitch": -7.92, "roll": -6.32, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000975.jpg" }, "IMG000976": { "source": "https://www.flickr.com/photos/39707801@N00/14097672309", "license": "CC BY-SA 2.0", "expression": "smile", "pose": { "yaw": -1.6, "pitch": 4.14, "roll": 0.56, "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree" }, "path": "images/IMG000976.jpg" } };

  // ../expression-palette-final/phase2/phase2/js/app4.js
  var $ = (id) => document.getElementById(id);
  var SEARCH_REGION_ORDER = ["brow", "eye", "nose", "cheek", "mouth"];
  var SEARCH_REGION_LABELS = { brow: "\u7709\u90E8", eye: "\u773C\u90E8", nose: "\u9F3B\u90E8", cheek: "\u9762\u988A", mouth: "\u5634\u90E8" };
  var ANGLE_OPTIONS = [
    ["any", "\u4E0D\u9650"],
    ["front", "\u6B63\u9762"],
    ["left", "\u753B\u9762\u5DE6\u8F6C"],
    ["right", "\u753B\u9762\u53F3\u8F6C"],
    ["up", "\u62AC\u5934"],
    ["down", "\u4F4E\u5934"]
  ];
  var POSE_AXES = {
    yaw: { title: "\u5DE6\u53F3\u8F6C\u5934", left: "\u5411\u5DE6\u8F6C", center: "\u6B63\u9762", right: "\u5411\u53F3\u8F6C", sign: 1 },
    pitch: { title: "\u62AC\u5934\u4F4E\u5934", left: "\u4F4E\u5934", center: "\u5E73\u89C6", right: "\u62AC\u5934", sign: -1 },
    roll: { title: "\u5DE6\u53F3\u6B6A\u5934", left: "\u5411\u5DE6\u6B6A", center: "\u6B63\u7ACB", right: "\u5411\u53F3\u6B6A", sign: -1 }
  };
  var ANGLE_TOLERANCE = 15;
  var SPEC_BY_NAME = Object.fromEntries(BLENDSHAPE_SPECS.map((spec) => [spec.name, spec]));
  var FALLBACK_IMAGE = new URL("assets/faces/placeholder.svg", document.baseURI).href;
  var state = {
    inputMode: "upload",
    inputState: "empty",
    queryImg: null,
    queryId: null,
    imageObjectUrl: null,
    vector: makeVector(0),
    baseVector: makeVector(0),
    pose: null,
    initialPose: null,
    locked: false,
    multipleFaces: false,
    errorMessage: null,
    cameraStream: null,
    cameraActive: false,
    cameraStartingPromise: null,
    cameraHasFace: false,
    cameraRaf: null,
    cameraDetectBusy: false,
    cameraLastDetectAt: 0,
    mode: "all",
    selected: /* @__PURE__ */ new Set(["mouth"]),
    weights: Object.fromEntries(SEARCH_REGION_ORDER.map((key) => [key, 1])),
    angle: "any",
    threshold: 0,
    results: [],
    resultIndex: 0,
    dense: false,
    busy: false,
    searchSeq: 0,
    lastSearch: null,
    paramRows: []
  };
  var toastTimer = null;
  var imageLoadSeq = 0;
  var cameraSession = 0;
  var initialized = false;
  function toast(message, ms = 3200) {
    const el = $("toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, ms);
  }
  function setStatus(text, warn = false) {
    const el = $("inputStatus");
    const key = `${warn ? "warn" : "ok"}|${text}`;
    if (el.dataset.statusKey === key) return;
    el.dataset.statusKey = key;
    el.className = `status${warn ? " warn" : ""}`;
    el.innerHTML = "<i></i><span></span>";
    el.querySelector("span").textContent = text;
  }
  function activate(parent, selector, match) {
    parent.querySelectorAll(selector).forEach((button) => {
      button.classList.toggle("active", Boolean(match(button)));
    });
  }
  function setSearchBusy(isBusy) {
    const button = $("search");
    button.disabled = isBusy;
    button.textContent = isBusy ? "\u68C0\u7D22\u4E2D\u2026" : "\u67E5\u627E\u53C2\u8003\u56FE";
    button.setAttribute("aria-busy", String(isBusy));
  }
  function copyVector(vector) {
    return Array.from({ length: 52 }, (_, i) => {
      const v = vector?.[i];
      return typeof v === "number" && Number.isFinite(v) ? v : null;
    });
  }
  function normalizePose(pose) {
    if (!pose) return null;
    const values = {};
    for (const key of ["yaw", "pitch", "roll"]) {
      const value = Number(pose[key]);
      if (!Number.isFinite(value)) return null;
      values[key] = value;
    }
    return values;
  }
  function revokeObjectUrl() {
    if (state.imageObjectUrl) {
      URL.revokeObjectURL(state.imageObjectUrl);
      state.imageObjectUrl = null;
    }
  }
  function clearPreviewImage() {
    revokeObjectUrl();
    state.queryImg = null;
    state.queryId = null;
    state.multipleFaces = false;
  }
  function clearAppliedTags() {
    $("applied").replaceChildren();
  }
  function updateSourceTabs() {
    activate($("sourceTabs"), "button", (button) => button.dataset.mode === state.inputMode);
  }
  function updatePreview() {
    const video = $("cameraVideo");
    const image = $("inputImage");
    const placeholder = $("inputPlaceholder");
    const badge = $("inputBadge");
    const showVideo = state.inputMode === "camera" && state.cameraActive && (state.inputState === "camera-starting" || state.inputState === "camera-live");
    const showImage = !showVideo && Boolean(state.queryImg);
    video.hidden = !showVideo;
    image.hidden = !showImage;
    placeholder.hidden = showVideo || showImage;
    if (showImage) {
      if (image.getAttribute("src") !== state.queryImg) image.src = state.queryImg;
      image.alt = state.inputMode === "camera" ? "\u6444\u50CF\u5934\u622A\u53D6\u753B\u9762" : "\u5F53\u524D\u8868\u60C5";
    }
    let badgeText = "";
    if (showVideo) badgeText = state.inputState === "camera-starting" ? "\u6444\u50CF\u5934\u542F\u52A8\u4E2D" : "\u6444\u50CF\u5934\u5B9E\u65F6";
    else if (showImage) badgeText = state.inputMode === "camera" ? state.cameraActive ? "\u5DF2\u622A\u53D6" : "\u5DF2\u622A\u53D6\u5FEB\u7167" : "\u56FE\u7247\u8F93\u5165";
    badge.hidden = !badgeText;
    badge.textContent = badgeText;
    if (showVideo) {
      placeholder.textContent = "\u6B63\u5728\u5F00\u542F\u6444\u50CF\u5934\u2026";
    } else if (state.inputMode === "manual") {
      placeholder.textContent = "\u5C55\u5F00\u4E0B\u65B9\u53C2\u6570\uFF0C\u624B\u52A8\u6784\u5EFA\u8868\u60C5";
    } else if (state.inputMode === "camera") {
      placeholder.textContent = state.cameraActive ? "\u6B63\u5728\u8BC6\u522B\u6444\u50CF\u5934\u753B\u9762\u2026" : "\u70B9\u51FB\u4E0B\u65B9\u5F00\u542F\u6444\u50CF\u5934";
    } else {
      placeholder.textContent = state.inputState === "loading-image" ? "\u6B63\u5728\u8BC6\u522B\u56FE\u7247\u2026" : "\u62D6\u5165\u56FE\u7247\uFF0C\u6216\u70B9\u51FB\u4E0B\u65B9\u4E0A\u4F20";
    }
  }
  function updateLockButton() {
    const button = $("lockToggle");
    let canToggle = false;
    if (state.inputMode === "upload") {
      canToggle = state.inputState === "ready-image";
    } else if (state.inputMode === "manual") {
      canToggle = state.inputState === "manual";
    } else if (state.inputMode === "camera") {
      if (state.inputState === "camera-live") {
        canToggle = state.locked || state.cameraHasFace;
      } else if (state.inputState === "camera-frozen") {
        canToggle = false;
      }
    }
    button.disabled = !canToggle;
    button.classList.toggle("active", state.locked);
    button.setAttribute("aria-pressed", String(state.locked));
    if (state.inputState === "camera-frozen") {
      button.textContent = "\u5DF2\u9501\u5B9A";
      button.title = "\u5F53\u524D\u662F\u5DF2\u622A\u53D6\u5FEB\u7167\uFF1B\u70B9\u51FB\u300C\u91CD\u65B0\u622A\u53D6\u300D\u53EF\u6062\u590D\u5B9E\u65F6\u8BC6\u522B";
    } else {
      button.textContent = state.locked ? "\u5DF2\u9501\u5B9A \xB7 \u89E3\u9501" : "\u9501\u5B9A\u53C2\u6570";
      button.title = state.locked ? "\u53C2\u6570\u5DF2\u9501\u5B9A\uFF0C\u70B9\u51FB\u89E3\u9501\u5B9E\u65F6\u8986\u76D6" : "\u9501\u5B9A\u5F53\u524D\u53C2\u6570\uFF0C\u907F\u514D\u5B9E\u65F6\u8BC6\u522B\u8986\u76D6";
    }
  }
  function addAction(actions, label, onClick, options = {}) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.disabled = Boolean(options.disabled);
    if (options.title) button.title = options.title;
    button.addEventListener("click", onClick);
    actions.push(button);
  }
  function renderActions() {
    const actions = [];
    if (state.inputMode === "upload") {
      addAction(actions, state.inputState === "empty" ? "\u4E0A\u4F20\u56FE\u7247" : "\u66F4\u6362\u56FE\u7247", () => $("file").click());
    } else if (state.inputMode === "camera") {
      if (state.inputState === "camera-starting") {
        if (state.cameraActive) addAction(actions, "\u5173\u95ED\u6444\u50CF\u5934", closeCamera);
        else addAction(actions, "\u6B63\u5728\u5F00\u542F\u2026", () => {
        }, { disabled: true });
      } else if (state.inputState === "camera-live") {
        addAction(actions, "\u622A\u53D6\u5F53\u524D\u8868\u60C5", captureCamera);
        if (state.cameraActive) addAction(actions, "\u5173\u95ED\u6444\u50CF\u5934", closeCamera);
      } else if (state.inputState === "camera-frozen") {
        addAction(actions, "\u91CD\u65B0\u622A\u53D6", recaptureCamera);
        if (state.cameraActive) addAction(actions, "\u5173\u95ED\u6444\u50CF\u5934", closeCamera);
      } else {
        addAction(actions, "\u5F00\u542F\u6444\u50CF\u5934", openCamera);
        if (state.cameraActive) addAction(actions, "\u5173\u95ED\u6444\u50CF\u5934", closeCamera);
      }
    } else {
      addAction(actions, "\u5C55\u5F00\u624B\u52A8\u53C2\u6570", () => {
        $("parameters").open = true;
        $("parameters").scrollIntoView({ block: "nearest" });
      });
    }
    $("sourceActions").replaceChildren(...actions);
  }
  function hintForState() {
    if (state.inputMode === "upload") {
      if (state.inputState === "loading-image") return "\u56FE\u7247\u53EA\u5728\u672C\u673A\u6D4F\u89C8\u5668\u5185\u89E3\u6790\u8BC6\u522B\uFF0C\u4E0D\u4F1A\u4E0A\u4F20\u3002";
      if (state.inputState === "ready-image") return "\u70B9\u51FB\u300C\u67E5\u627E\u53C2\u8003\u56FE\u300D\u5F00\u59CB\u68C0\u7D22\uFF1B\u9700\u8981\u65F6\u5C55\u5F00\u4E0B\u65B9\u53C2\u6570\u8C03\u6574\u3002";
      if (state.inputState === "noface") return "\u672A\u68C0\u6D4B\u5230\u4EBA\u8138\uFF0C\u4E0D\u4F1A\u6CBF\u7528\u4E0A\u4E00\u5F20\u7167\u7247\u7684\u53C2\u6570\uFF1B\u8BF7\u66F4\u6362\u7167\u7247\u3002";
      if (state.inputState === "error") return state.errorMessage || "\u56FE\u7247\u8BC6\u522B\u5931\u8D25\uFF0C\u8BF7\u66F4\u6362\u56FE\u7247\u3002";
      return "\u4E0A\u4F20\u6216\u62D6\u5165\u4E00\u5F20\u771F\u4EBA\u8868\u60C5\u7167\u7247\uFF08JPG / PNG / WebP\uFF0C\u2264 10MB\uFF09\u3002";
    }
    if (state.inputMode === "camera") {
      if (state.inputState === "camera-starting") return "\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u8BBF\u95EE\u6444\u50CF\u5934\uFF1B\u753B\u9762\u53EA\u5728\u672C\u673A\u5904\u7406\u3002";
      if (state.inputState === "camera-live") return "\u70B9\u51FB\u300C\u622A\u53D6\u5F53\u524D\u8868\u60C5\u300D\u56FA\u5B9A\u753B\u9762\u548C\u53C2\u6570\uFF1B\u4E5F\u53EF\u5148\u9501\u5B9A\u53C2\u6570\u518D\u68C0\u7D22\u3002";
      if (state.inputState === "camera-frozen") return "\u5F53\u524D\u4F7F\u7528\u5DF2\u622A\u53D6\u5FEB\u7167\uFF1B\u70B9\u51FB\u300C\u91CD\u65B0\u622A\u53D6\u300D\u53EF\u6062\u590D\u5B9E\u65F6\u9884\u89C8\u3002";
      if (state.inputState === "error") return state.errorMessage || "\u65E0\u6CD5\u5F00\u542F\u6444\u50CF\u5934\u3002";
      return "\u70B9\u51FB\u300C\u5F00\u542F\u6444\u50CF\u5934\u300D\u540E\u6B63\u5BF9\u955C\u5934\uFF1B\u753B\u9762\u4EC5\u5728\u672C\u673A\u6D4F\u89C8\u5668\u5185\u5904\u7406\u3002";
    }
    return "\u5C55\u5F00\u53C2\u6570\u8C03\u6574\uFF0C\u6309\u7709\u90E8\u3001\u773C\u90E8\u3001\u9F3B\u90E8\u3001\u9762\u988A\u3001\u5634\u90E8\u4FEE\u6539\uFF1B\u624B\u52A8\u8F93\u5165\u521D\u59CB\u4E3A\u5168 0\u3002";
  }
  function updateStatusForCurrentState() {
    let text = "";
    let warn = false;
    if (state.inputMode === "upload") {
      if (state.inputState === "empty") {
        text = "\u7B49\u5F85\u8F93\u5165";
        warn = true;
      } else if (state.inputState === "loading-image") {
        text = "\u6B63\u5728\u8BC6\u522B\u56FE\u7247\u2026";
        warn = true;
      } else if (state.inputState === "ready-image") {
        text = state.multipleFaces ? "\u8BC6\u522B\u6210\u529F\uFF08\u591A\u5F20\u4EBA\u8138\uFF0C\u5DF2\u9009\u6700\u5927\uFF09" : "\u8BC6\u522B\u6210\u529F \xB7 52 \u9879\u7279\u5F81";
      } else if (state.inputState === "noface") {
        text = "\u672A\u8BC6\u522B\u5230\u4EBA\u8138\uFF0C\u8BF7\u66F4\u6362\u7167\u7247";
        warn = true;
      } else if (state.inputState === "error") {
        text = "\u56FE\u7247\u8BC6\u522B\u5931\u8D25";
        warn = true;
      } else {
        text = "\u7B49\u5F85\u8F93\u5165";
        warn = true;
      }
    } else if (state.inputMode === "camera") {
      if (state.inputState === "camera-starting") {
        text = "\u6B63\u5728\u5F00\u542F\u6444\u50CF\u5934\u5E76\u52A0\u8F7D\u8BC6\u522B\u5F15\u64CE\u2026";
        warn = true;
      } else if (state.inputState === "camera-live") {
        if (state.locked) {
          text = state.cameraHasFace ? "\u5DF2\u9501\u5B9A\u5F53\u524D\u53C2\u6570\uFF0C\u753B\u9762\u4ECD\u53EF\u9884\u89C8" : "\u53C2\u6570\u5DF2\u9501\u5B9A\uFF1B\u753B\u9762\u4E2D\u672A\u68C0\u6D4B\u5230\u4EBA\u8138";
          warn = !state.cameraHasFace;
        } else {
          text = state.cameraHasFace ? "\u5DF2\u68C0\u6D4B\u5230\u4EBA\u8138 \xB7 \u5B9E\u65F6\u53C2\u6570\u540C\u6B65\u4E2D" : "\u672A\u68C0\u6D4B\u5230\u4EBA\u8138\uFF0C\u8BF7\u6B63\u5BF9\u6444\u50CF\u5934";
          warn = !state.cameraHasFace;
        }
      } else if (state.inputState === "camera-frozen") {
        text = state.cameraActive ? "\u5DF2\u622A\u53D6\u5F53\u524D\u8868\u60C5 \xB7 \u53C2\u6570\u5DF2\u9501\u5B9A" : "\u5DF2\u622A\u53D6\u5FEB\u7167 \xB7 \u6444\u50CF\u5934\u5DF2\u5173\u95ED";
      } else if (state.inputState === "error") {
        text = "\u65E0\u6CD5\u5F00\u542F\u6444\u50CF\u5934";
        warn = true;
      } else {
        text = "\u6444\u50CF\u5934\u672A\u5F00\u542F";
        warn = true;
      }
    } else if (state.inputState === "manual") {
      text = "\u624B\u52A8\u53C2\u6570\u5DF2\u5C31\u7EEA";
    } else {
      text = "\u624B\u52A8\u53C2\u6570\u672A\u5C31\u7EEA";
      warn = true;
    }
    setStatus(text, warn);
  }
  function renderSourcePanel() {
    updateSourceTabs();
    updatePreview();
    updateLockButton();
    renderActions();
    updateStatusForCurrentState();
    $("resetVector").textContent = state.inputMode === "manual" ? "\u6062\u590D\u521D\u59CB\u503C" : "\u6062\u590D\u8BC6\u522B\u503C";
    $("inputHint").textContent = hintForState();
  }
  function showNotice(title, description, options = {}) {
    state.results = [];
    state.resultIndex = 0;
    const grid = $("grid");
    grid.replaceChildren();
    const box = document.createElement("div");
    box.className = "empty";
    box.style.gridColumn = "1/-1";
    const heading = document.createElement("h3");
    heading.textContent = title;
    const text = document.createElement("p");
    text.textContent = description;
    box.append(heading, text);
    if (options.actionLabel && typeof options.action === "function") {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = options.actionLabel;
      button.addEventListener("click", options.action);
      box.append(button);
    }
    grid.append(box);
    $("resultCount").textContent = options.countText || "0 \u5F20\u7ED3\u679C";
  }
  function clearResultsForNewInput(title, description, options = {}) {
    state.searchSeq += 1;
    state.busy = false;
    setSearchBusy(false);
    clearAppliedTags();
    showNotice(title, description, options);
  }
  function renderResults() {
    const grid = $("grid");
    grid.classList.toggle("dense", state.dense);
    grid.replaceChildren();
    state.results.forEach((result, i) => {
      const meta = result.meta || ASSET_META[result.assetId] || {};
      const card = document.createElement("article");
      card.className = "card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `\u67E5\u770B\u53C2\u8003\u56FE ${result.assetId}`);
      const photo = document.createElement("div");
      photo.className = "photo";
      const img = document.createElement("img");
      img.alt = `\u771F\u4EBA\u8868\u60C5\u53C2\u8003\u56FE ${result.assetId}`;
      img.decoding = "async";
      img.loading = "eager";
      img.src = result.imageUrl;
      img.addEventListener("error", () => {
        if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
      }, { once: true });
      photo.append(img);
      const expand = document.createElement("span");
      expand.className = "expand";
      expand.textContent = "\u67E5\u770B\u5927\u56FE";
      const foot = document.createElement("div");
      foot.className = "card-foot";
      const label = document.createElement("span");
      label.textContent = "\u76F8\u4F3C\u5EA6";
      const score = document.createElement("span");
      score.className = "score";
      score.textContent = `${Math.round(Number(result.score) * 100)}%`;
      foot.append(label, score);
      if (meta.license) foot.title = `\u6388\u6743\u8BB0\u5F55\uFF1A${meta.license}`;
      card.append(photo, expand, foot);
      card.addEventListener("click", () => openPhoto(i));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openPhoto(i);
        }
      });
      grid.append(card);
    });
  }
  function openPhoto(index) {
    if (index < 0 || index >= state.results.length) return;
    state.resultIndex = index;
    const result = state.results[index];
    const meta = result.meta || ASSET_META[result.assetId] || {};
    $("detailImg").src = result.imageUrl;
    $("detailImg").alt = `\u53C2\u8003\u56FE ${result.assetId} \u5927\u56FE`;
    $("detailImg").onerror = () => {
      $("detailImg").src = FALLBACK_IMAGE;
    };
    const metaBox = $("detailMeta");
    metaBox.replaceChildren();
    const items = [
      `\u76F8\u4F3C\u5EA6 ${Math.round(Number(result.score) * 100)}%`,
      result.assetId,
      `\u6388\u6743\u8BB0\u5F55\uFF1A${meta.license || "\u89C1 C \u7D20\u6750\u6E05\u5355"}`
    ];
    for (const item of items) {
      const span = document.createElement("span");
      span.textContent = item;
      metaBox.append(span);
    }
    if (meta.source) {
      const link = document.createElement("a");
      link.href = meta.source;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "\u67E5\u770B\u7D20\u6750\u6765\u6E90";
      metaBox.append(link);
    } else {
      const span = document.createElement("span");
      span.textContent = "\u7D20\u6750\u6765\u6E90\uFF1A\u89C1 C \u7D20\u6750\u6E05\u5355";
      metaBox.append(span);
    }
    $("position").textContent = `${index + 1} / ${state.results.length}`;
    $("prev").disabled = index === 0;
    $("next").disabled = index === state.results.length - 1;
    $("modalImage").classList.remove("zoom");
    $("zoom").textContent = "\u653E\u5927\u56FE\u7247";
    if (!$("photoDialog").open) $("photoDialog").showModal();
  }
  function renderParams() {
    const root = $("paramGroups");
    const openGroups = new Set(
      Array.from(root.querySelectorAll("details[data-key]")).filter((details) => details.open).map((details) => details.dataset.key)
    );
    root.replaceChildren();
    state.paramRows = [];
    for (const key of ["brow", "eye", "nose", "cheek", "mouth"]) {
      const details = document.createElement("details");
      details.className = "subgroup";
      details.dataset.key = key;
      details.open = openGroups.has(key);
      const summary = document.createElement("summary");
      summary.textContent = SEARCH_REGION_LABELS[key];
      const inner = document.createElement("div");
      inner.className = "inner";
      for (const name of REGION_DIMS[key] || []) {
        const spec = SPEC_BY_NAME[name];
        const index = spec?.index ?? -1;
        if (!spec || index < 0) continue;
        const value = state.vector[index];
        const row = document.createElement("div");
        row.className = "param-row";
        const label = document.createElement("label");
        label.className = "edit-label";
        label.textContent = `${spec.cn}${spec.baseWeight === 0 ? "\uFF08\u4E0D\u53C2\u4E0E\u68C0\u7D22\uFF09" : ""}`;
        const output = document.createElement("span");
        output.textContent = Number.isFinite(value) ? Number(value).toFixed(2) : "\u2014";
        label.append(output);
        const input = document.createElement("input");
        input.type = "range";
        input.min = "0";
        input.max = "1";
        input.step = "0.01";
        input.value = Number.isFinite(value) ? String(value) : "0";
        input.setAttribute("aria-label", spec.cn);
        input.addEventListener("input", () => {
          if (state.inputMode === "camera" && state.inputState === "camera-live" && !state.locked) {
            setLocked(true, { toastText: "\u5DF2\u9501\u5B9A\u5F53\u524D\u53C2\u6570\uFF0C\u5B9E\u65F6\u8BC6\u522B\u4E0D\u4F1A\u8986\u76D6\u624B\u52A8\u8C03\u6574" });
          }
          state.vector[index] = Number(input.value);
          output.textContent = Number(input.value).toFixed(2);
        });
        row.append(label, input);
        inner.append(row);
        state.paramRows.push({ index, input, output });
      }
      details.append(summary, inner);
      root.append(details);
    }
  }
  function syncParamRows() {
    for (const row of state.paramRows) {
      const value = state.vector[row.index];
      row.input.value = Number.isFinite(value) ? String(value) : "0";
      row.output.textContent = Number.isFinite(value) ? Number(value).toFixed(2) : "\u2014";
    }
  }
  function renderRegionControls() {
    const chips = $("regionChips");
    chips.replaceChildren();
    for (const key of SEARCH_REGION_ORDER) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.region = key;
      button.textContent = SEARCH_REGION_LABELS[key];
      button.className = state.selected.has(key) ? "active" : "";
      button.addEventListener("click", () => {
        if (state.selected.has(key)) {
          if (state.selected.size === 1) {
            toast("\u5C40\u90E8\u68C0\u7D22\u81F3\u5C11\u4FDD\u7559\u4E00\u4E2A\u6709\u6548\u533A\u57DF");
            return;
          }
          state.selected.delete(key);
        } else {
          state.selected.add(key);
        }
        renderRegionControls();
      });
      chips.append(button);
    }
    const weights = $("weights");
    weights.replaceChildren();
    for (const key of SEARCH_REGION_ORDER) {
      if (!state.selected.has(key)) continue;
      const row = document.createElement("div");
      row.className = "range-row";
      const label = document.createElement("span");
      label.textContent = SEARCH_REGION_LABELS[key];
      const input = document.createElement("input");
      input.type = "range";
      input.min = "0";
      input.max = "2";
      input.step = "0.1";
      input.value = String(state.weights[key]);
      input.setAttribute("aria-label", `${SEARCH_REGION_LABELS[key]}\u6743\u91CD`);
      const output = document.createElement("output");
      output.textContent = Number(state.weights[key]).toFixed(1);
      input.addEventListener("input", () => {
        state.weights[key] = Number(input.value);
        output.textContent = Number(input.value).toFixed(1);
      });
      row.append(label, input, output);
      weights.append(row);
    }
  }
  function describeAngle(axisKey, value) {
    const axis = POSE_AXES[axisKey];
    if (Math.abs(value) < 0.5) return `${axis.center} 0\xB0`;
    return `${value < 0 ? axis.left : axis.right} ${Math.abs(value)}\xB0`;
  }
  function resetAngleSliders() {
    for (const [key, axis] of Object.entries(POSE_AXES)) {
      const target = Math.max(-90, Math.min(90, Math.round((state.initialPose?.[key] || 0) * axis.sign)));
      const input = $(`${key}Target`);
      const output = $(`${key}TargetVal`);
      if (input) input.value = String(target);
      if (output) output.textContent = describeAngle(key, target);
    }
  }
  function syncAngleUI() {
    $("preciseEnabled").checked = state.angle === "custom";
    activate($("angles"), "button", (button) => button.dataset.angle === state.angle);
  }
  function buildAngleControls() {
    const quick = $("angles");
    quick.replaceChildren();
    for (const [key, label] of ANGLE_OPTIONS) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.angle = key;
      button.textContent = label;
      if (key === "front") button.title = "\u6B63\u9762\uFF1A\u5DE6\u53F3\u8F6C\u5934\u3001\u62AC\u5934\u4F4E\u5934\u3001\u5DE6\u53F3\u6B6A\u5934\u4E09\u8F74\u5747\u5728 \xB115\xB0 \u5185";
      button.addEventListener("click", () => {
        state.angle = key;
        resetAngleSliders();
        syncAngleUI();
      });
      quick.append(button);
    }
    const precise = $("precise");
    precise.replaceChildren();
    for (const [key, axis] of Object.entries(POSE_AXES)) {
      const row = document.createElement("div");
      row.className = "angle-range";
      const head = document.createElement("div");
      head.className = "angle-head";
      const title = document.createElement("span");
      title.className = "angle-title";
      title.textContent = axis.title;
      const output = document.createElement("output");
      output.id = `${key}TargetVal`;
      head.append(title, output);
      const input = document.createElement("input");
      input.type = "range";
      input.min = "-90";
      input.max = "90";
      input.step = "1";
      input.value = "0";
      input.id = `${key}Target`;
      input.setAttribute("aria-label", `${axis.title}\u76EE\u6807\u89D2\u5EA6`);
      input.addEventListener("input", () => {
        output.textContent = describeAngle(key, Number(input.value));
        state.angle = "custom";
        syncAngleUI();
      });
      const ticks = document.createElement("div");
      ticks.className = "angle-ticks";
      for (const text of [axis.left, axis.center, axis.right]) {
        const span = document.createElement("span");
        span.textContent = text;
        ticks.append(span);
      }
      row.append(head, input, ticks);
      precise.append(row);
    }
    resetAngleSliders();
    syncAngleUI();
  }
  function applyInputPose(pose) {
    state.pose = normalizePose(pose);
    state.initialPose = state.pose;
    state.angle = "any";
    resetAngleSliders();
    syncAngleUI();
  }
  function setLocked(next, options = {}) {
    const value = Boolean(next);
    if (value === state.locked) {
      updateLockButton();
      return;
    }
    if (value && state.inputMode === "camera" && state.inputState === "camera-frozen") {
      toast("\u5F53\u524D\u5DF2\u662F\u9501\u5B9A\u5FEB\u7167\uFF1B\u70B9\u51FB\u300C\u91CD\u65B0\u622A\u53D6\u300D\u53EF\u6062\u590D\u5B9E\u65F6\u8BC6\u522B");
      return;
    }
    if (value && state.inputMode === "camera" && state.inputState === "camera-live" && !state.cameraHasFace) {
      toast("\u5C1A\u672A\u8BC6\u522B\u5230\u4EBA\u8138\uFF0C\u65E0\u6CD5\u9501\u5B9A");
      return;
    }
    state.locked = value;
    if (state.inputMode === "camera" && state.inputState === "camera-live") {
      if (value) {
        stopCameraLoop();
        if (state.pose) {
          state.initialPose = state.pose;
          if (state.angle !== "custom") resetAngleSliders();
        }
        updateStatusForCurrentState();
      } else {
        startCameraLoop();
        updateStatusForCurrentState();
      }
    }
    updateLockButton();
    if (!options.toastText) {
      toast(value ? "\u5DF2\u9501\u5B9A\u5F53\u524D\u53C2\u6570" : "\u5DF2\u89E3\u9501\uFF0C\u5B9E\u65F6\u68C0\u6D4B\u5DF2\u6062\u590D");
    } else if (!options.silent) {
      toast(options.toastText);
    }
  }
  function angleFilterForBackend() {
    if (state.angle === "any") return null;
    if (state.angle === "front") return {
      yaw: [-15, 15],
      pitch: [-15, 15],
      roll: [-15, 15],
      tolerance: 0,
      unknownPolicy: "exclude"
    };
    if (state.angle === "left") return { yaw: [-180, -15], tolerance: 0, unknownPolicy: "exclude" };
    if (state.angle === "right") return { yaw: [15, 180], tolerance: 0, unknownPolicy: "exclude" };
    if (state.angle === "up") return { pitch: [-180, -15], tolerance: 0, unknownPolicy: "exclude" };
    if (state.angle === "down") return { pitch: [15, 180], tolerance: 0, unknownPolicy: "exclude" };
    const yaw = Number($("yawTarget").value);
    const pitch = Number($("pitchTarget").value) * POSE_AXES.pitch.sign;
    const roll = Number($("rollTarget").value) * POSE_AXES.roll.sign;
    return {
      yaw: [yaw - ANGLE_TOLERANCE, yaw + ANGLE_TOLERANCE],
      pitch: [pitch - ANGLE_TOLERANCE, pitch + ANGLE_TOLERANCE],
      roll: [roll - ANGLE_TOLERANCE, roll + ANGLE_TOLERANCE],
      tolerance: 0,
      unknownPolicy: "exclude"
    };
  }
  function appliedAngleLabel() {
    if (state.angle === "any") return "";
    if (state.angle === "custom") return `\u7CBE\u786E\u89D2\u5EA6 \xB1${ANGLE_TOLERANCE}\xB0`;
    return ANGLE_OPTIONS.find(([key]) => key === state.angle)?.[1] || "";
  }
  function parseQueryId(filename) {
    const match = /(IMG\d+)/i.exec(String(filename || ""));
    return match ? match[1].toUpperCase() : null;
  }
  function imageFileIsValid(file) {
    if (!file) return false;
    const typeOk = APP_CONFIG.IMAGE_ACCEPT.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name || "");
    if (!typeOk) {
      toast("\u8BF7\u9009\u62E9 JPG / PNG / WebP \u56FE\u7247");
      return false;
    }
    if (file.size > APP_CONFIG.IMAGE_MAX_BYTES) {
      toast("\u56FE\u7247\u4E0D\u80FD\u8D85\u8FC7 10 MB");
      return false;
    }
    return true;
  }
  async function ensureDetector() {
    if (faceDetector.status === "running") return true;
    setStatus("\u6B63\u5728\u52A0\u8F7D\u4EBA\u8138\u8BC6\u522B\u5F15\u64CE\u2026", true);
    const result = await faceDetector.init();
    if (faceDetector.status !== "running") {
      state.errorMessage = result?.message || faceDetector.lastError || "\u4EBA\u8138\u8BC6\u522B\u5F15\u64CE\u4E0D\u53EF\u7528";
      return false;
    }
    return true;
  }
  function showImageNoface() {
    state.inputState = "noface";
    state.queryId = null;
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    applyInputPose(null);
    state.locked = false;
    renderParams();
    renderSourcePanel();
    showNotice("\u672A\u8BC6\u522B\u5230\u4EBA\u8138", "\u8BF7\u66F4\u6362\u4E00\u5F20\u6E05\u6670\u3001\u6B63\u9762\u7684\u771F\u4EBA\u8868\u60C5\u7167\u7247\uFF1B\u4E0D\u4F1A\u6CBF\u7528\u4E0A\u4E00\u5F20\u7167\u7247\u7684\u53C2\u6570\u3002", {
      actionLabel: "\u66F4\u6362\u56FE\u7247",
      action: () => $("file").click()
    });
    toast("\u672A\u8BC6\u522B\u5230\u4EBA\u8138\uFF0C\u8BF7\u66F4\u6362\u7167\u7247");
  }
  function showImageError(message) {
    state.inputState = "error";
    state.errorMessage = message || "\u56FE\u7247\u8BC6\u522B\u5931\u8D25";
    state.queryId = null;
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    applyInputPose(null);
    state.locked = false;
    renderParams();
    renderSourcePanel();
    showNotice("\u56FE\u7247\u8BC6\u522B\u5931\u8D25", state.errorMessage, {
      actionLabel: "\u66F4\u6362\u56FE\u7247",
      action: () => $("file").click(),
      countText: "\u8BC6\u522B\u5931\u8D25"
    });
    toast("\u56FE\u7247\u8BC6\u522B\u5931\u8D25");
  }
  function receiveFile(file) {
    if (!imageFileIsValid(file)) return;
    if (state.inputMode !== "upload") switchInputMode("upload");
    if (state.inputMode !== "upload") return;
    const selection = ++imageLoadSeq;
    revokeObjectUrl();
    const objectUrl = URL.createObjectURL(file);
    state.imageObjectUrl = objectUrl;
    state.queryImg = objectUrl;
    state.queryId = parseQueryId(file.name);
    state.inputMode = "upload";
    state.inputState = "loading-image";
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    state.multipleFaces = false;
    state.locked = false;
    state.errorMessage = null;
    applyInputPose(null);
    renderParams();
    renderSourcePanel();
    clearResultsForNewInput("\u6B63\u5728\u8BC6\u522B\u7167\u7247\u2026", "\u56FE\u7247\u53EA\u5728\u6D4F\u89C8\u5668\u672C\u5730\u5904\u7406\uFF0C\u8BF7\u7A0D\u5019\u3002", { countText: "\u8BC6\u522B\u4E2D\u2026" });
    const img = new Image();
    img.decoding = "async";
    img.onload = async () => {
      if (selection !== imageLoadSeq || state.inputMode !== "upload") return;
      const ready = await ensureDetector();
      if (selection !== imageLoadSeq || state.inputMode !== "upload") return;
      if (!ready) {
        showImageError(state.errorMessage || "\u4EBA\u8138\u8BC6\u522B\u5F15\u64CE\u4E0D\u53EF\u7528");
        return;
      }
      setStatus("\u6B63\u5728\u8BC6\u522B\u56FE\u7247\u2026", true);
      const result = await faceDetector.detectImage(img);
      if (selection !== imageLoadSeq || state.inputMode !== "upload") return;
      if (!result) {
        showImageError(faceDetector.lastError || "\u56FE\u7247\u8BC6\u522B\u5931\u8D25");
        return;
      }
      if (!result.faceCount) {
        showImageNoface();
        return;
      }
      state.queryId = parseQueryId(file.name);
      state.vector = copyVector(result.blendshapeVector);
      state.baseVector = state.vector.slice();
      state.multipleFaces = Boolean(result.multipleFaces);
      state.inputState = "ready-image";
      state.locked = false;
      state.errorMessage = null;
      applyInputPose(result.pose);
      renderParams();
      renderSourcePanel();
      clearResultsForNewInput("\u5DF2\u8BC6\u522B\u5F53\u524D\u8868\u60C5", "\u70B9\u51FB\u300C\u67E5\u627E\u53C2\u8003\u56FE\u300D\u5F00\u59CB\u68C0\u7D22\uFF0C\u6216\u5C55\u5F00\u4E0B\u65B9\u53C2\u6570\u7EE7\u7EED\u8C03\u6574\u3002", {
        countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
      });
      if (state.multipleFaces) toast("\u68C0\u6D4B\u5230\u591A\u5F20\u4EBA\u8138\uFF0C\u5DF2\u9009\u53D6\u9762\u79EF\u6700\u5927\u7684\u4E00\u5F20");
    };
    img.onerror = () => {
      if (selection !== imageLoadSeq || state.inputMode !== "upload") return;
      showImageError("\u56FE\u7247\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u66F4\u6362\u56FE\u7247");
    };
    img.src = objectUrl;
  }
  function stopCameraLoop() {
    if (state.cameraRaf !== null) {
      cancelAnimationFrame(state.cameraRaf);
      state.cameraRaf = null;
    }
  }
  function stopCameraStream() {
    const stream = state.cameraStream;
    state.cameraStream = null;
    if (stream) {
      try {
        stream.getTracks().forEach((track) => track.stop());
      } catch {
      }
    }
    const video = $("cameraVideo");
    try {
      video.pause();
    } catch {
    }
    video.srcObject = null;
    state.cameraDetectBusy = false;
    state.cameraLastDetectAt = 0;
  }
  function cameraErrorMessage(error) {
    if (!error) return "\u6444\u50CF\u5934\u4E0D\u53EF\u7528\u3002";
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      return "\u6444\u50CF\u5934\u6743\u9650\u88AB\u62D2\u7EDD\u3002\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u8BBF\u95EE\u6444\u50CF\u5934\u540E\u91CD\u8BD5\u3002";
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") return "\u672A\u627E\u5230\u53EF\u7528\u6444\u50CF\u5934\u3002";
    if (error.name === "NotReadableError") return "\u6444\u50CF\u5934\u88AB\u5176\u4ED6\u7A0B\u5E8F\u5360\u7528\uFF0C\u6216\u65E0\u6CD5\u542F\u52A8\u3002";
    return `\u65E0\u6CD5\u5F00\u542F\u6444\u50CF\u5934\uFF1A${error.message || error.name || error}`;
  }
  function showCameraError(message) {
    cameraSession += 1;
    stopCameraLoop();
    stopCameraStream();
    state.cameraActive = false;
    state.inputState = "error";
    state.errorMessage = message;
    state.cameraHasFace = false;
    state.locked = false;
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    state.queryImg = null;
    clearPreviewImage();
    applyInputPose(null);
    renderParams();
    renderSourcePanel();
    showNotice("\u65E0\u6CD5\u5F00\u542F\u6444\u50CF\u5934", message, {
      actionLabel: "\u91CD\u8BD5",
      action: openCamera,
      countText: "\u6444\u50CF\u5934\u4E0D\u53EF\u7528"
    });
    toast("\u65E0\u6CD5\u5F00\u542F\u6444\u50CF\u5934");
  }
  async function openCamera() {
    if (state.cameraActive || state.cameraStartingPromise) return;
    cameraSession += 1;
    const session = cameraSession;
    state.inputMode = "camera";
    state.inputState = "camera-starting";
    state.errorMessage = null;
    state.locked = false;
    state.cameraHasFace = false;
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    clearPreviewImage();
    applyInputPose(null);
    renderParams();
    renderSourcePanel();
    clearResultsForNewInput("\u6B63\u5728\u5F00\u542F\u6444\u50CF\u5934\u2026", "\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u8BBF\u95EE\u6444\u50CF\u5934\uFF0C\u753B\u9762\u53EA\u5728\u672C\u673A\u5904\u7406\u3002", {
      countText: "\u6444\u50CF\u5934\u5F00\u542F\u4E2D"
    });
    if (!navigator.mediaDevices?.getUserMedia) {
      showCameraError("\u5F53\u524D\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u6444\u50CF\u5934\u8BBF\u95EE\u3002");
      return;
    }
    const request = (async () => {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
      } catch (error) {
        if (session !== cameraSession || state.inputMode !== "camera") return;
        showCameraError(cameraErrorMessage(error));
        return;
      }
      if (session !== cameraSession || state.inputMode !== "camera") {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      state.cameraStream = stream;
      state.cameraActive = true;
      const video = $("cameraVideo");
      video.srcObject = stream;
      video.muted = true;
      try {
        await video.play();
      } catch {
      }
      if (session !== cameraSession || state.inputMode !== "camera") {
        stopCameraStream();
        state.cameraActive = false;
        return;
      }
      renderSourcePanel();
      const ready = await ensureDetector();
      if (session !== cameraSession || state.inputMode !== "camera") return;
      if (!ready) {
        showCameraError(state.errorMessage || "\u4EBA\u8138\u8BC6\u522B\u5F15\u64CE\u4E0D\u53EF\u7528");
        return;
      }
      state.inputState = "camera-live";
      state.cameraHasFace = false;
      state.cameraLastDetectAt = 0;
      state.locked = false;
      renderSourcePanel();
      showNotice("\u7B49\u5F85\u622A\u53D6\u5F53\u524D\u8868\u60C5", "\u5148\u6B63\u5BF9\u6444\u50CF\u5934\uFF0C\u70B9\u51FB\u300C\u622A\u53D6\u5F53\u524D\u8868\u60C5\u300D\u56FA\u5B9A\u753B\u9762\u548C\u53C2\u6570\uFF0C\u6216\u5148\u9501\u5B9A\u53C2\u6570\u518D\u68C0\u7D22\u3002", {
        countText: "\u5B9E\u65F6\u8BC6\u522B\u4E2D"
      });
      startCameraLoop();
    })();
    state.cameraStartingPromise = request;
    try {
      await request;
    } finally {
      if (state.cameraStartingPromise === request) state.cameraStartingPromise = null;
    }
  }
  function stopCameraForInputChange() {
    cameraSession += 1;
    stopCameraLoop();
    stopCameraStream();
    state.cameraActive = false;
    state.cameraHasFace = false;
    state.cameraStartingPromise = null;
  }
  function closeCamera() {
    const preserveSnapshot = state.inputState === "camera-frozen";
    stopCameraLoop();
    stopCameraStream();
    state.cameraActive = false;
    state.cameraHasFace = false;
    state.cameraStartingPromise = null;
    if (preserveSnapshot) {
      state.inputState = "camera-frozen";
      state.locked = true;
      renderSourcePanel();
      return;
    }
    clearPreviewImage();
    state.inputState = "empty";
    state.locked = false;
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    applyInputPose(null);
    renderParams();
    renderSourcePanel();
    clearResultsForNewInput("\u6444\u50CF\u5934\u5DF2\u5173\u95ED", "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u8868\u60C5\uFF1B\u70B9\u51FB\u300C\u5F00\u542F\u6444\u50CF\u5934\u300D\u91CD\u65B0\u5F00\u59CB\u3002", {
      countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
    });
  }
  function handleCameraDetection(result) {
    if (!result) {
      setStatus("\u5B9E\u65F6\u8BC6\u522B\u6682\u65F6\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5", true);
      return;
    }
    state.cameraHasFace = result.faceCount > 0;
    if (result.faceCount > 0) {
      if (!state.locked) {
        state.vector = copyVector(result.blendshapeVector);
        state.baseVector = state.vector.slice();
        state.pose = normalizePose(result.pose);
        state.initialPose = state.pose;
        if (state.angle !== "custom") resetAngleSliders();
        if ($("parameters").open) syncParamRows();
      }
    } else if (!state.locked) {
      state.vector = makeVector(0);
      state.baseVector = makeVector(0);
      state.pose = null;
      state.initialPose = null;
      if (state.angle !== "custom") resetAngleSliders();
      if ($("parameters").open) syncParamRows();
    }
    updateStatusForCurrentState();
    updateLockButton();
  }
  function startCameraLoop() {
    stopCameraLoop();
    if (!state.cameraActive || state.inputMode !== "camera" || state.inputState !== "camera-live" || state.locked) return;
    const tick = async () => {
      if (!state.cameraActive || state.inputMode !== "camera" || state.inputState !== "camera-live" || state.locked) {
        state.cameraRaf = null;
        return;
      }
      const now = Date.now();
      if (now - state.cameraLastDetectAt >= APP_CONFIG.DETECT_INTERVAL_MS && !state.cameraDetectBusy) {
        state.cameraLastDetectAt = now;
        state.cameraDetectBusy = true;
        let result = null;
        try {
          result = await faceDetector.detectVideoFrame($("cameraVideo"), performance.now());
        } finally {
          state.cameraDetectBusy = false;
        }
        if (!state.cameraActive || state.inputMode !== "camera" || state.inputState !== "camera-live" || state.locked) {
          state.cameraRaf = null;
          return;
        }
        handleCameraDetection(result);
      }
      state.cameraRaf = requestAnimationFrame(tick);
    };
    state.cameraRaf = requestAnimationFrame(tick);
  }
  function captureCamera() {
    if (!state.cameraActive) {
      toast("\u8BF7\u5148\u5F00\u542F\u6444\u50CF\u5934");
      return;
    }
    if (state.inputState !== "camera-live") return;
    if (!state.cameraHasFace) {
      toast("\u672A\u68C0\u6D4B\u5230\u4EBA\u8138\uFF0C\u8BF7\u6B63\u5BF9\u6444\u50CF\u5934\u540E\u91CD\u8BD5");
      return;
    }
    const video = $("cameraVideo");
    if (video.readyState < 2 || !video.videoWidth) {
      toast("\u6444\u50CF\u5934\u753B\u9762\u5C1A\u672A\u5C31\u7EEA");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      toast("\u5F53\u524D\u6D4F\u89C8\u5668\u65E0\u6CD5\u622A\u53D6\u6444\u50CF\u5934\u753B\u9762");
      return;
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const snapshot = canvas.toDataURL("image/jpeg", 0.92);
    const wasLocked = state.locked;
    stopCameraLoop();
    revokeObjectUrl();
    state.queryImg = snapshot;
    state.queryId = null;
    state.cameraHasFace = true;
    if (!wasLocked) {
      state.baseVector = state.vector.slice();
    }
    state.inputState = "camera-frozen";
    state.locked = true;
    state.multipleFaces = false;
    state.initialPose = state.pose;
    state.angle = "any";
    resetAngleSliders();
    syncAngleUI();
    renderParams();
    renderSourcePanel();
    clearResultsForNewInput("\u5DF2\u622A\u53D6\u5F53\u524D\u8868\u60C5", "\u5F53\u524D\u4F7F\u7528\u5DF2\u622A\u53D6\u753B\u9762\u4E0E\u9501\u5B9A\u53C2\u6570\uFF1B\u70B9\u51FB\u300C\u67E5\u627E\u53C2\u8003\u56FE\u300D\u68C0\u7D22\uFF0C\u70B9\u51FB\u300C\u91CD\u65B0\u622A\u53D6\u300D\u53EF\u7EE7\u7EED\u5B9E\u65F6\u8BC6\u522B\u3002", {
      countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
    });
    toast("\u5DF2\u622A\u53D6\u5F53\u524D\u8868\u60C5\uFF0C\u53C2\u6570\u5DF2\u9501\u5B9A");
  }
  function recaptureCamera() {
    if (state.inputState !== "camera-frozen") return;
    stopCameraLoop();
    state.queryImg = null;
    revokeObjectUrl();
    state.queryId = null;
    state.inputState = "camera-live";
    state.locked = false;
    state.cameraHasFace = false;
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    state.pose = null;
    state.initialPose = null;
    state.angle = "any";
    resetAngleSliders();
    syncAngleUI();
    renderParams();
    renderSourcePanel();
    clearResultsForNewInput("\u5B9E\u65F6\u9884\u89C8\u4E2D", "\u8BF7\u6B63\u5BF9\u6444\u50CF\u5934\uFF0C\u8C03\u6574\u597D\u59FF\u52BF\u540E\u70B9\u51FB\u300C\u622A\u53D6\u5F53\u524D\u8868\u60C5\u300D\u3002", {
      countText: "\u5B9E\u65F6\u8BC6\u522B\u4E2D"
    });
    if (state.cameraActive) {
      startCameraLoop();
    } else {
      openCamera();
    }
  }
  function resetInputState({ keepManual = false } = {}) {
    stopCameraForInputChange();
    clearPreviewImage();
    state.locked = false;
    state.errorMessage = null;
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    state.inputState = keepManual ? "manual" : "empty";
    applyInputPose(null);
  }
  function switchInputMode(nextMode) {
    if (!["upload", "camera", "manual"].includes(nextMode) || nextMode === state.inputMode) return;
    if (state.cameraActive || state.inputState === "camera-frozen") stopCameraForInputChange();
    state.inputMode = nextMode;
    resetInputState({ keepManual: nextMode === "manual" });
    $("parameters").open = false;
    $("preciseAngles").open = false;
    renderParams();
    renderSourcePanel();
    if (nextMode === "manual") {
      clearResultsForNewInput("\u624B\u52A8\u8F93\u5165", "\u5C55\u5F00\u53C2\u6570\u8C03\u6574\uFF0C\u6309\u7709\u90E8\u3001\u773C\u90E8\u3001\u9F3B\u90E8\u3001\u9762\u988A\u3001\u5634\u90E8\u6784\u5EFA\u8868\u60C5\uFF1B\u521D\u59CB\u53C2\u6570\u4E3A\u5168 0\u3002", {
        countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
      });
    } else if (nextMode === "camera") {
      clearResultsForNewInput("\u6444\u50CF\u5934\u672A\u5F00\u542F", "\u70B9\u51FB\u300C\u5F00\u542F\u6444\u50CF\u5934\u300D\uFF0C\u7531\u4F60\u4E3B\u52A8\u5F00\u542F\u6444\u50CF\u5934\u540E\u622A\u53D6\u5F53\u524D\u8868\u60C5\u3002", {
        countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
      });
    } else {
      clearResultsForNewInput("\u7B49\u5F85\u8F93\u5165", "\u4E0A\u4F20\u6216\u62D6\u5165\u4E00\u5F20\u771F\u4EBA\u8868\u60C5\u7167\u7247\uFF0C\u8BC6\u522B\u540E\u7531\u4F60\u70B9\u51FB\u300C\u67E5\u627E\u53C2\u8003\u56FE\u300D\u3002", {
        countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
      });
    }
  }
  function clearCurrentInput() {
    const wasManual = state.inputMode === "manual";
    resetInputState({ keepManual: wasManual });
    renderParams();
    renderSourcePanel();
    if (wasManual) {
      clearResultsForNewInput("\u624B\u52A8\u53C2\u6570\u5DF2\u6E05\u96F6", "\u5C55\u5F00\u53C2\u6570\u8C03\u6574\u91CD\u65B0\u6784\u5EFA\u8868\u60C5\uFF0C\u6216\u4E0A\u4F20\u56FE\u7247 / \u5F00\u542F\u6444\u50CF\u5934\u3002", {
        countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
      });
    } else {
      clearResultsForNewInput("\u8FD8\u6CA1\u6709\u5F53\u524D\u8868\u60C5", "\u8BF7\u5148\u9009\u62E9\u56FE\u7247\u3001\u6444\u50CF\u5934\u6216\u624B\u52A8\u8F93\u5165\uFF0C\u518D\u70B9\u51FB\u300C\u67E5\u627E\u53C2\u8003\u56FE\u300D\u3002", {
        countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
      });
    }
  }
  function resetFilters(options = {}) {
    state.mode = "all";
    state.selected = /* @__PURE__ */ new Set(["mouth"]);
    state.weights = Object.fromEntries(SEARCH_REGION_ORDER.map((key) => [key, 1]));
    state.angle = "any";
    state.threshold = 0;
    $("threshold").value = "0";
    $("thresholdVal").textContent = "0%";
    $("regional").hidden = true;
    activate($("searchMode"), "button", (button) => button.dataset.search === "all");
    resetAngleSliders();
    syncAngleUI();
    renderRegionControls();
    if (options.toast !== false) toast("\u5DF2\u91CD\u7F6E\u5168\u90E8\u7B5B\u9009\u6761\u4EF6");
  }
  function resetVectorToBase() {
    if (state.inputMode === "camera" && state.inputState === "camera-live" && !state.locked) {
      setLocked(true, { silent: true });
    }
    state.vector = state.baseVector.slice();
    syncParamRows();
    toast(state.inputMode === "manual" ? "\u5DF2\u6062\u590D\u521D\u59CB\u53C2\u6570\uFF08\u5168 0\uFF09" : "\u5DF2\u6062\u590D\u8BC6\u522B\u503C");
  }
  function hasSearchableInput() {
    if (state.inputMode === "upload") return state.inputState === "ready-image";
    if (state.inputMode === "manual") return state.inputState === "manual";
    if (state.inputMode === "camera") {
      if (state.inputState === "camera-frozen") return true;
      if (state.inputState === "camera-live" && state.locked) return true;
    }
    return false;
  }
  function explainMissingInput() {
    const title = "\u8FD8\u6CA1\u6709\u53EF\u7528\u8868\u60C5";
    if (state.inputMode === "upload") {
      if (state.inputState === "loading-image") {
        toast("\u56FE\u7247\u6B63\u5728\u8BC6\u522B\uFF0C\u8BF7\u7A0D\u5019");
        return;
      }
      if (state.inputState === "noface" || state.inputState === "error") {
        showNotice("\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u8868\u60C5", "\u8BF7\u66F4\u6362\u4E00\u5F20\u6E05\u6670\u3001\u6B63\u9762\u7684\u771F\u4EBA\u8868\u60C5\u7167\u7247\u540E\u518D\u68C0\u7D22\u3002", {
          actionLabel: "\u66F4\u6362\u56FE\u7247",
          action: () => $("file").click()
        });
        return;
      }
      showNotice(title, "\u8BF7\u5148\u4E0A\u4F20\u6216\u62D6\u5165\u4E00\u5F20\u771F\u4EBA\u8868\u60C5\u7167\u7247\u3002", {
        actionLabel: "\u4E0A\u4F20\u56FE\u7247",
        action: () => $("file").click()
      });
      return;
    }
    if (state.inputMode === "camera") {
      if (state.inputState === "camera-starting") {
        toast("\u6444\u50CF\u5934\u6B63\u5728\u5F00\u542F\uFF0C\u8BF7\u7A0D\u5019");
        return;
      }
      if (state.inputState === "camera-live") {
        if (!state.cameraHasFace) {
          toast("\u5C1A\u672A\u68C0\u6D4B\u5230\u4EBA\u8138\uFF0C\u8BF7\u6B63\u5BF9\u6444\u50CF\u5934");
        } else {
          toast("\u8BF7\u5148\u70B9\u51FB\u300C\u622A\u53D6\u5F53\u524D\u8868\u60C5\u300D\u6216\u300C\u9501\u5B9A\u53C2\u6570\u300D\uFF0C\u56FA\u5B9A\u672C\u6B21\u8868\u60C5\u540E\u518D\u68C0\u7D22");
        }
        return;
      }
      if (state.inputState === "camera-frozen") return;
      if (state.inputState === "error") {
        showNotice("\u6444\u50CF\u5934\u4E0D\u53EF\u7528", state.errorMessage || "\u8BF7\u68C0\u67E5\u6444\u50CF\u5934\u6743\u9650\u540E\u91CD\u8BD5\u3002", {
          actionLabel: "\u91CD\u8BD5",
          action: openCamera
        });
        return;
      }
      showNotice(title, "\u8BF7\u5148\u5F00\u542F\u6444\u50CF\u5934\u5E76\u622A\u53D6\u5F53\u524D\u8868\u60C5\uFF0C\u6216\u6539\u7528\u56FE\u7247 / \u624B\u52A8\u8F93\u5165\u3002", {
        actionLabel: "\u5F00\u542F\u6444\u50CF\u5934",
        action: openCamera
      });
      return;
    }
    showNotice(title, "\u8BF7\u4F7F\u7528\u624B\u52A8\u53C2\u6570\u6784\u5EFA\u8868\u60C5\uFF0C\u6216\u5207\u6362\u5230\u56FE\u7247 / \u6444\u50CF\u5934\u8F93\u5165\u3002");
  }
  function validateLocalSearch() {
    if (state.mode !== "local") return true;
    if (!state.selected.size || [...state.selected].every((key) => Number(state.weights[key]) === 0)) {
      toast("\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u4E2A\u6743\u91CD\u5927\u4E8E 0 \u7684\u90E8\u4F4D");
      return false;
    }
    return true;
  }
  function buildSearchPayload() {
    const mode = state.mode === "local" ? "partial" : "overall";
    const angle = angleFilterForBackend();
    const options = {
      mode,
      minSimilarity: Number($("threshold").value) / 100,
      limit: Number($("countLimit").value),
      sort: "similarity-desc"
    };
    if (mode === "partial") {
      options.regions = [...state.selected];
      options.regionWeights = Object.fromEntries([...state.selected].map((key) => [key, Number(state.weights[key])]));
    }
    if (angle) options.angle = angle;
    const query = {
      parameters: state.vector.map((value) => typeof value === "number" && Number.isFinite(value) ? value : null),
      pose: state.pose ? { yaw: state.pose.yaw, pitch: state.pose.pitch, roll: state.pose.roll } : null
    };
    return { query, options };
  }
  function renderAppliedTags() {
    const tags = $("applied");
    tags.replaceChildren();
    const labels = [];
    if (state.mode === "all") labels.push("\u6574\u4F53\u76F8\u4F3C");
    else {
      labels.push(`\u5C40\u90E8\uFF1A${[...state.selected].map((key) => `${SEARCH_REGION_LABELS[key]} ${Number(state.weights[key]).toFixed(1)}`).join("\u3001")}`);
    }
    const angleLabel = appliedAngleLabel();
    if (angleLabel) labels.push(angleLabel);
    if (Number($("threshold").value) > 0) labels.push(`\u6700\u4F4E ${$("threshold").value}%`);
    for (const label of labels) {
      const tag = document.createElement("b");
      tag.textContent = label;
      tags.append(tag);
    }
  }
  async function runSearch() {
    if (state.busy) return;
    if (!hasSearchableInput()) {
      explainMissingInput();
      return;
    }
    if (!validateLocalSearch()) return;
    const seq = ++state.searchSeq;
    const payload = buildSearchPayload();
    state.lastSearch = payload;
    renderAppliedTags();
    state.busy = true;
    setSearchBusy(true);
    state.results = [];
    state.resultIndex = 0;
    showNotice("\u6B63\u5728\u68C0\u7D22\u2026", "\u6B63\u5728\u5411\u672C\u673A\u68C0\u7D22\u670D\u52A1\u8BF7\u6C42\u53C2\u8003\u56FE\uFF0C\u8BF7\u7A0D\u5019\u3002", { countText: "\u68C0\u7D22\u4E2D\u2026" });
    const response = await faceSearchService.search(payload.query, payload.options);
    if (seq !== state.searchSeq) return;
    state.busy = false;
    setSearchBusy(false);
    if (!response || response.status !== "ok") {
      const message = response?.meta?.message || "\u68C0\u7D22\u670D\u52A1\u8FD4\u56DE\u5F02\u5E38\u3002";
      const connectionIssue = /无法连接|超时|Failed to fetch|NetworkError/i.test(message);
      if (connectionIssue) $("libraryInfo").textContent = "\u672C\u5730\u68C0\u7D22\u670D\u52A1\u672A\u8FDE\u63A5";
      showNotice(connectionIssue ? "\u65E0\u6CD5\u8FDE\u63A5\u672C\u5730\u68C0\u7D22\u670D\u52A1" : "\u68C0\u7D22\u5931\u8D25", message, {
        actionLabel: "\u91CD\u8BD5\u68C0\u7D22",
        action: runSearch,
        countText: "\u68C0\u7D22\u5931\u8D25"
      });
      return;
    }
    let results = Array.isArray(response.results) ? response.results.slice() : [];
    results = results.filter((item) => {
      if (state.queryId && item.assetId === state.queryId) return false;
      if (!state.queryId && Number(item.score) >= 0.9999) return false;
      return true;
    });
    results.sort((a, b) => Number(b.score) - Number(a.score));
    results = results.map((item) => ({
      ...item,
      meta: ASSET_META[item.assetId] || null
    }));
    if (!results.length) {
      showNotice("\u672A\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u53C2\u8003\u56FE", "\u5C1D\u8BD5\u8C03\u6574\u6240\u9009\u90E8\u4F4D\u3001\u89D2\u5EA6\u6216\u6700\u4F4E\u76F8\u4F3C\u5EA6\u540E\uFF0C\u518D\u70B9\u51FB\u300C\u67E5\u627E\u53C2\u8003\u56FE\u300D\u3002\u7B5B\u9009\u6761\u4EF6\u4E0D\u4F1A\u88AB\u81EA\u52A8\u653E\u5BBD\u3002", {
        actionLabel: "\u91CD\u7F6E\u7B5B\u9009\u6761\u4EF6",
        action: () => {
          resetFilters({ toast: false });
          showNotice("\u7B5B\u9009\u6761\u4EF6\u5DF2\u91CD\u7F6E", "\u5F53\u524D\u8868\u60C5\u4ECD\u5728\u3002\u70B9\u51FB\u300C\u67E5\u627E\u53C2\u8003\u56FE\u300D\u6309\u65B0\u6761\u4EF6\u91CD\u65B0\u68C0\u7D22\u3002", {
            countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
          });
        },
        countText: "0 \u5F20\u7ED3\u679C"
      });
      return;
    }
    state.results = results;
    state.resultIndex = 0;
    renderResults();
    $("resultCount").textContent = `${results.length} \u5F20\u7ED3\u679C \xB7 \u76F8\u4F3C\u5EA6\u964D\u5E8F`;
    if ($("libraryInfo").textContent === "\u672C\u5730\u68C0\u7D22\u670D\u52A1\u672A\u8FDE\u63A5") refreshHealth();
  }
  async function refreshHealth() {
    const base = String(APP_CONFIG.API_BASE || "").replace(/\/+$/, "");
    if (!base) {
      $("libraryInfo").textContent = "\u672A\u914D\u7F6E\u68C0\u7D22\u540E\u7AEF";
      return;
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4e3);
      const response = await fetch(`${base}/api/health`, { signal: controller.signal, cache: "no-store" });
      clearTimeout(timer);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data?.status === "ok") {
        $("libraryInfo").textContent = `\u7D20\u6750\u5E93 ${data.librarySize ?? 0} \u5F20`;
      } else {
        $("libraryInfo").textContent = "\u672C\u5730\u68C0\u7D22\u670D\u52A1\u672A\u8FDE\u63A5";
      }
    } catch {
      $("libraryInfo").textContent = "\u672C\u5730\u68C0\u7D22\u670D\u52A1\u672A\u8FDE\u63A5";
    }
  }
  function bindEvents() {
    $("sourceTabs").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-mode]");
      if (!button) return;
      switchInputMode(button.dataset.mode);
    });
    $("file").addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) receiveFile(file);
    });
    const preview = $("preview");
    preview.addEventListener("dragover", (event) => event.preventDefault());
    preview.addEventListener("drop", (event) => {
      event.preventDefault();
      const file = event.dataTransfer?.files?.[0];
      if (file) receiveFile(file);
    });
    $("clear").addEventListener("click", clearCurrentInput);
    $("search").addEventListener("click", () => {
      runSearch();
      if (window.innerWidth < 701) document.querySelector("main").scrollIntoView({ behavior: "smooth" });
    });
    $("lockToggle").addEventListener("click", () => setLocked(!state.locked));
    $("resetVector").addEventListener("click", resetVectorToBase);
    $("parameters").addEventListener("toggle", () => {
      if ($("parameters").open) syncParamRows();
    });
    $("preciseEnabled").addEventListener("change", (event) => {
      state.angle = event.target.checked ? "custom" : "any";
      syncAngleUI();
    });
    $("restorePose").addEventListener("click", () => {
      resetAngleSliders();
      toast("\u5DF2\u6062\u590D\u8F93\u5165\u8868\u60C5\u7684\u89D2\u5EA6");
    });
    $("searchMode").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-search]");
      if (!button) return;
      state.mode = button.dataset.search === "local" ? "local" : "all";
      $("regional").hidden = state.mode !== "local";
      activate($("searchMode"), "button", (item) => item.dataset.search === state.mode);
    });
    $("threshold").addEventListener("input", (event) => {
      state.threshold = Number(event.target.value);
      $("thresholdVal").textContent = `${event.target.value}%`;
    });
    $("resetFilters").addEventListener("click", () => resetFilters());
    $("countLimit").addEventListener("change", (event) => {
      state.threshold = Number($("threshold").value);
      toast(`\u7ED3\u679C\u6570\u91CF\u5C06\u5728\u4E0B\u6B21\u68C0\u7D22\u65F6\u4F7F\u7528\uFF08${event.target.value} \u5F20\uFF09`, 2200);
    });
    for (const id of ["large", "dense"]) {
      $(id).addEventListener("click", () => {
        state.dense = id === "dense";
        $("grid").classList.toggle("dense", state.dense);
        activate($("large").parentElement, "button", (button) => button.id === id);
      });
    }
    $("photoDialog").addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" && state.resultIndex > 0) openPhoto(state.resultIndex - 1);
      if (event.key === "ArrowRight" && state.resultIndex < state.results.length - 1) openPhoto(state.resultIndex + 1);
    });
    $("prev").addEventListener("click", () => openPhoto(state.resultIndex - 1));
    $("next").addEventListener("click", () => openPhoto(state.resultIndex + 1));
    $("zoom").addEventListener("click", () => {
      $("modalImage").classList.toggle("zoom");
      $("zoom").textContent = $("modalImage").classList.contains("zoom") ? "\u9002\u5E94\u7A97\u53E3" : "\u653E\u5927\u56FE\u7247";
    });
    $("closeModal").addEventListener("click", () => $("photoDialog").close());
    $("aboutBtn").addEventListener("click", () => $("aboutDialog").showModal());
    window.addEventListener("beforeunload", () => {
      stopCameraForInputChange();
      revokeObjectUrl();
    });
  }
  function initApp() {
    if (initialized) return;
    initialized = true;
    buildAngleControls();
    renderRegionControls();
    renderParams();
    renderSourcePanel();
    bindEvents();
    refreshHealth();
    clearResultsForNewInput("\u8FD8\u6CA1\u6709\u68C0\u7D22\u7ED3\u679C", "\u9009\u62E9\u56FE\u7247\u3001\u5F00\u542F\u6444\u50CF\u5934\u6216\u624B\u52A8\u8C03\u6574\u8868\u60C5\u53C2\u6570\u540E\uFF0C\u70B9\u51FB\u300C\u67E5\u627E\u53C2\u8003\u56FE\u300D\u3002", {
      countText: "\u6309\u76F8\u4F3C\u5EA6\u6392\u5E8F"
    });
    if (typeof window !== "undefined") {
      window.__AFRS_APP4__ = { state, runSearch, switchInputMode, clearCurrentInput };
      window.__AFRS_APP4_READY__ = true;
    }
  }

  // ../expression-palette-final/phase2/phase2/js/main.js
  function boot() {
    try {
      initApp();
    } catch (err) {
      console.error("[\u8868\u60C5\u8C03\u8272\u677F] \u521D\u59CB\u5316\u5931\u8D25", err);
      const toast2 = document.getElementById("toast");
      if (toast2) {
        toast2.hidden = false;
        toast2.textContent = `\u9875\u9762\u521D\u59CB\u5316\u5931\u8D25\uFF1A${err?.message ?? err}`;
      }
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
