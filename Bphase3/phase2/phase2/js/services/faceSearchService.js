/**
 * faceSearchService —— 检索接口层（第三阶段：调用 D 组的本地 Python 后端）
 *
 * 数据流：
 *   浏览器内识别（MediaPipe WASM）→ 52 维表情参数 + 姿态
 *   → POST {API_BASE}/api/search（只发特征，不发原图/视频帧）
 *   → 返回 [{assetId, score, poseDiff, path, imageUrl}] → 结果网格显示真实图片
 *
 * 接口契约（见 phase2/D_retrieval/给B的对接说明.md）：
 *   请求 body：{ query: { parameters: (number|null)[52], pose: {yaw,pitch,roll}|null },
 *                options: { mode, regions?, regionWeights?, angle?, minSimilarity, limit, sort } }
 *   返回：{ source:'backend', status:'ok'|'error', results:[...], meta:{...} }
 *
 * 口径：
 *   - 数据保留 52 项；相似度默认只用 43 项（排除 _neutral 与视线 eyeLook*），由后端统一计算；
 *   - 视线 eyeLook* 不参与检索（权重恒为 0），中性基准 _neutral 同样不参与；
 *   - 网页端只做参数采集/编辑与展示，不在前端重复实现相似度算法。
 *   - 图片地址由后端返回（imageUrl），网页不保存、不上传用户原始照片。
 */

import { APP_CONFIG } from '../constants/appConfig.js';

/** B 界面 5 个区域 → D 后端 REGIONS_C 的组名（eye=眼睑组，gaze 不参与；mouth 含下颌 jaw） */
const B_TO_BACKEND_REGIONS = {
  brow: ['brow'],
  eye: ['eyelid'],
  nose: ['nose'],
  mouth: ['mouth', 'jaw'],
  cheek: ['cheek'],
};

function buildBackendOptions(options = {}) {
  const mode = options.mode === 'partial' ? 'partial' : 'overall';
  const out = {
    mode,
    minSimilarity: typeof options.minSimilarity === 'number' ? options.minSimilarity : 0,
    limit: options.limit ?? 20,
    sort: options.sort ?? 'similarity-desc',
  };

  if (mode === 'partial') {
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

  // 角度筛选只在用户设置/选择时由上层传入；未传 = 不筛选
  if (options.angle) out.angle = options.angle;
  return out;
}

export const faceSearchService = {
  /**
   * @param {{parameters:(number|null)[], pose:{yaw:number,pitch:number,roll:number}|null}} query
   * @param {Object} options 见 searchController.runSearch
   * @returns {Promise<{source:'backend', status:'ok'|'error', results:Array, meta:Object}>}
   */
  async search(query, options) {
    const base = String(APP_CONFIG.API_BASE || '').replace(/\/+$/, '');
    const emptyMeta = { message: '', elapsedMs: 0 };

    if (!base) {
      return {
        source: 'backend', status: 'error', results: [],
        meta: { ...emptyMeta, message: '未配置检索后端地址（APP_CONFIG.API_BASE）。' },
      };
    }
    const parameters = query?.parameters;
    if (!Array.isArray(parameters) || parameters.length !== 52) {
      return {
        source: 'backend', status: 'error', results: [],
        meta: { ...emptyMeta, message: '检索参数必须是 52 项（当前 ' + (Array.isArray(parameters) ? parameters.length : 0) + ' 项）。' },
      };
    }

    const body = {
      query: {
        parameters: parameters.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : null)),
        pose: query?.pose ?? null,
      },
      options: buildBackendOptions(options),
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const t0 = performance.now();
    try {
      const res = await fetch(`${base}/api/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`检索后端返回 HTTP ${res.status}`);
      }
      const data = await res.json();
      const elapsedMs = Math.round(performance.now() - t0);

      if (!data || data.status !== 'ok') {
        return {
          source: 'backend', status: 'error', results: [],
          meta: { ...(data?.meta || {}), elapsedMs, message: data?.meta?.message || '检索服务返回异常。' },
        };
      }

      const results = (Array.isArray(data.results) ? data.results : []).map((r) => ({
        ...r,
        imageUrl: r.imageUrl || `${base}/api/image/${encodeURIComponent(r.assetId)}`,
      }));
      return {
        source: 'backend',
        status: 'ok',
        results,
        meta: { ...(data.meta || {}), elapsedMs },
      };
    } catch (err) {
      const aborted = err?.name === 'AbortError';
      return {
        source: 'backend', status: 'error', results: [],
        meta: {
          ...emptyMeta,
          elapsedMs: Math.round(performance.now() - t0),
          message: aborted
            ? `检索后端响应超时（${base}）。请确认已启动 D 组后端：python server.py`
            : `无法连接检索后端（${base}）。请先启动 D 组后端：cd phase2/D_retrieval && python server.py`,
        },
      };
    } finally {
      clearTimeout(timer);
    }
  },
};
