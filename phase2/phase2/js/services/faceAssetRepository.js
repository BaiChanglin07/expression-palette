/**
 * faceAssetRepository —— 素材数据适配层
 *
 * 负责在本地演示数据与后续 C/D 组后端素材接口之间切换（需求 7.4）：
 *  - 本阶段：加载 js/data/demoFaceAssets.js（isDemo: true，界面显示「演示素材」徽标）；
 *  - TODO(C/D 组)：配置 APP_CONFIG.API_BASE 后改为 fetch('http://127.0.0.1:xxxx/assets')
 *    获取正式素材（真实真人照片 + 授权信息 + 52 维参数），source 置 'backend'。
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
  /** 'demo'（本地演示）| 'backend'（C/D 后端素材已加载） */
  source: 'demo',
  assets: [],

  /** 启动时加载素材元数据；TODO(C/D 组)：后端可用时改为请求后端接口 */
  async init() {
    if (APP_CONFIG.API_BASE) {
      // TODO(C/D 组)：const res = await fetch(`${APP_CONFIG.API_BASE}/assets`); this.source = 'backend';
    }
    this.assets = DEMO_FACE_ASSETS.map(normalizeAsset);
    this.source = 'demo';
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
