/**
 * faceSearchService —— 检索算法接口层（接口预留，算法由 D 组/算法组实现）
 *
 * 原型阶段算法约定（需求 8.1，加权余弦相似度）：
 *   score = dot(normalize(X * w), normalize(q * w))    # 对非负 52 维，score ∈ [0,1]
 *   w[i]  = 参数基础权重 × 所在区域权重
 *   参数基础权重：eyeLook* 8 项 = 0.3，_neutral = 0，其余 = 1.0（见 blendshapeSpec.baseWeightOf）
 *   区域权重：局部检索时仅所选区域维度参与，未选区域权重为 0，并与区域权重滑块（0~2）相乘
 *
 * 数据完整性规则（需求 8.1）：
 *   - 缺失参数不补 0：该维权重按 0 处理，用有效权重和归一化；
 *   - 52 项全缺的素材判为不可检索（不可当成 0 分混进结果）；
 *   - 相似度百分比 = Math.round(score * 100)，文案为「相似度」（系统排序分，
 *     不是统计概率，也不是人脸身份相似度）。
 *
 * 流程（需求 8.5）：
 *   头部角度硬过滤（与相似度独立，先过滤） → 加权余弦打分 → 最低相似度阈值 → 排序 → limit
 *   排序：默认 score 降序；'pose-diff-first'（姿态差异优先）只作为附加排序键，不改变角度筛选取舍。
 *
 * ─────────────────────────── 接入指引（TODO，D 组/算法组） ───────────────────────────
 * 在 search() 内实现上述原型算法（本仓库 demoFaceAssets 即为同结构数据），
 * 或改为调用 D 组后端检索接口（原型算法与后端算法二选一，不混算）。
 */

/**
 * search(query, options) 契约
 *
 * @param {Object} query
 * @param {(number|null)[]} query.parameters  完整 52 维检索参数（searchParameters，按 BLENDSHAPE_ORDER）
 * @param {{yaw,pitch,roll}|null} query.pose  目标姿态（优先用快照姿态；单位度）
 *
 * @param {Object} options
 * @param {'overall'|'partial'} options.mode
 * @param {string[]} options.regions                  局部模式选中的区域 key（brow/eye/nose/mouth/cheek）
 * @param {Object} options.regionWeights              { brow: 0~2, eye: ..., nose: ..., mouth: ..., cheek: ... }
 * @param {Object} options.angle                      { yaw:[min,max], pitch:[min,max], roll:[min,max],
 *                                                     tolerance: 度, unknownPolicy: 'exclude'|'include' }
 * @param {number} options.minSimilarity              最低相似度阈值（0~1，默认 0.70）
 * @param {number} options.limit                      结果数量（20/50/100）
 * @param {'similarity-desc'|'pose-diff-first'} options.sort
 *
 * @returns {Promise<{
 *   source: 'local-prototype'|'backend',
 *   status: 'ok'|'unimplemented'|'error',
 *   results: Array<{ assetId: string, score: number, poseDiff: number|null }>,
 *   meta: { message?: string, elapsedMs?: number, filteredByAngle?: number, excludedIncomplete?: number }
 * }>}
 */

import { faceAssetRepository } from './faceAssetRepository.js';

export const faceSearchService = {
  /**
   * TODO(D 组/算法组)：实现加权余弦原型算法，或对接后端检索接口。
   * 当前为接口占位实现：返回 status='unimplemented'，界面会如实显示
   * 「检索算法未接入」，不会用假数据冒充检索结果（需求十四/验收标准）。
   */
  async search(query, options) {
    void query; void options;
    const elapsedMs = 0;
    return {
      source: 'local-prototype',
      status: 'unimplemented',
      results: [],
      meta: {
        message: '检索算法尚未接入：请在 faceSearchService.search() 中实现加权余弦原型算法（需求 8.1），或对接 D 组后端检索接口。',
        elapsedMs,
        assetCount: faceAssetRepository.count,
      },
    };
  },
};
