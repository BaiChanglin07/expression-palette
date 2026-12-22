/**
 * faceAssetRepository —— 素材数据适配层
 *
 * 负责在本地演示数据与 D 组检索后端之间切换（需求 7.4）：
 *  - 第三阶段：启动时探测 D 组 `/api/health`；可用则 source='backend'、记录素材库条数，
 *    真实素材/结果由检索接口返回（imageUrl + 相似度），演示数据仅作占位；
 *  - 后端不可用时回退为 js/data/demoFaceAssets.js（isDemo: true，界面显示「演示素材」徽标）。
 *  - 后端暂无独立素材列表接口，因此列表/详情抽屉在 backend 模式下只显示真实库条数与说明。
 *
 * 素材结构（键名使用 B 组 blendshape 名称，禁止混入自定义中文键名）：
 * {
 *   id: string,                 唯一编号
 *   imageUrl: string,           本地图片路径
 *   source: string,             素材来源说明
 *   license: string,            授权说明（演示素材填「演示」）
 *   parameters: { [blendshape名]: number|null },   完整 52 项（对象形式）
 *   pose: { yaw, pitch, roll } | null,             单位度，定义同 B 组 pose_deg
 *   tags: string[],             可选标签（不用于筛选结论）
 *   isDemo: boolean,            是否演示素材
 * }
 */

import { DEMO_FACE_ASSETS } from '../data/demoFaceAssets.js';
import { APP_CONFIG } from '../constants/appConfig.js';

function normalizeAsset(raw, index) {
  return {
    id: raw.id ?? `asset-${index}`,
    imageUrl: raw.imageUrl ?? '',
    source: raw.source ?? '未知来源',
    license: raw.license ?? '未知授权',
    parameters: raw.parameters ?? {},
    pose: raw.pose ?? null,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    isDemo: raw.isDemo !== false,
  };
}

export const faceAssetRepository = {
  /** 'demo'（本地演示）| 'backend'（D 组检索后端可用，素材库以检索结果为准） */
  source: 'demo',
  assets: [],
  librarySize: null,

  /**
   * 启动时加载素材元数据。
   * 第三阶段：先探测 D 组检索后端 /api/health；可用则标记 source='backend' 并记录素材库条数
   * （素材列表/详情由检索结果提供，演示素材仅作为后端不可用时的界面占位）。
   */
  async init() {
    this.source = 'demo';
    this.librarySize = null;
    if (APP_CONFIG.API_BASE) {
      try {
        const res = await fetch(`${String(APP_CONFIG.API_BASE).replace(/\/+$/, '')}/api/health`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data?.status === 'ok') {
            this.source = 'backend';
            this.librarySize = data.librarySize ?? null;
          }
        }
      } catch { /* 后端未启动：保持演示模式，检索时会给出明确错误提示 */ }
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
  },
};
