/**
 * searchController —— 检索流程编排：草稿校验 → 提交（filtersActive）→ 调 faceSearchService → 结果入 state
 * 第三阶段：faceSearchService 已接 D 组本地 Python 后端（默认 http://localhost:5000）；
 * 识别仍在浏览器内完成，这里只发送 52 维参数 + 姿态，不发送原图。
 */

import { appState, setState } from './state.js';
import { faceSearchService } from './services/faceSearchService.js';
import { faceAssetRepository } from './services/faceAssetRepository.js';
import { REGIONS } from './constants/blendshapeSpec.js';
import { APP_CONFIG } from './constants/appConfig.js';
import { DEFAULT_ANGLE_FILTER } from './constants/poseConfig.js';
import { showToast } from './components/toast.js';

function clone(f) { return JSON.parse(JSON.stringify(f)); }

/** 当前草稿是否仍是默认角度范围（默认 = 不做角度筛选；只有用户选过角度才传 angle） */
function isDefaultAngle(angle) {
  if (!angle) return true;
  return ['yaw', 'pitch', 'roll'].every((k) =>
    Array.isArray(angle[k]) && angle[k].length === 2
    && angle[k][0] === DEFAULT_ANGLE_FILTER[k][0] && angle[k][1] === DEFAULT_ANGLE_FILTER[k][1])
    && angle.tolerance === DEFAULT_ANGLE_FILTER.tolerance
    && angle.unknownPolicy === DEFAULT_ANGLE_FILTER.unknownPolicy;
}

/** 校验草稿；不通过时给出明确提示（需求 8.4，不静默失败） */
function validateDraft() {
  const d = appState.filtersDraft;
  if (d.mode === 'partial' && d.regions.length === 0) {
    return { ok: false, msg: '局部检索至少需要选择一个面部区域。' };
  }
  const axes = [['yaw', 'Yaw'], ['pitch', 'Pitch'], ['roll', 'Roll']];
  for (const [key, label] of axes) {
    const [min, max] = d.angle[key];
    if (min > max) return { ok: false, msg: `${label} 角度范围无效：最小值不能大于最大值。` };
  }
  return { ok: true };
}

/** 提交草稿 → 已生效；返回是否成功 */
export function commitFilters() {
  const v = validateDraft();
  if (!v.ok) {
    showToast(v.msg, 'error');
    return false;
  }
  setState('filtersActive', clone(appState.filtersDraft));
  return true;
}

/** 当前检索条件摘要（空态/结果区展示，需求 8.5） */
export function buildFilterSummary(active) {
  const a = active;
  const regionText = a.mode === 'partial'
    ? `局部检索（${a.regions.map((k) => REGIONS.find((r) => r.key === k)?.label ?? k).join('+') || '未选区域'}；权重 ${a.regions.map((k) => `${REGIONS.find((r) => r.key === k)?.label ?? k} ${a.regionWeights[k]?.toFixed(1) ?? '1.0'}`).join('、') || '—'}）`
    : '整体检索（43 项，排除中性基准与视线）';
  const angle = `姿态 Yaw ${a.angle.yaw[0]}°~${a.angle.yaw[1]}°、Pitch ${a.angle.pitch[0]}°~${a.angle.pitch[1]}°、Roll ${a.angle.roll[0]}°~${a.angle.roll[1]}°（容差 ${a.angle.tolerance}°，姿态未知${a.angle.unknownPolicy === 'exclude' ? '排除' : '保留'}）`;
  const sortText = a.sort === 'pose-diff-first' ? '姿态差异优先' : '相似度从高到低';
  return `${regionText}｜最低相似度 ${Math.round(a.minSimilarity * 100)}%｜${angle}｜${a.limit} 条｜${sortText}`;
}

/** D 组后端只返回 id/score/imageUrl 等检索字段；没有本地演示记录时按返回字段构造卡片所需资产 */
function assetFromBackend(r) {
  return {
    id: r.assetId,
    imageUrl: r.imageUrl || `${String(APP_CONFIG.API_BASE).replace(/\/+$/, '')}/api/image/${encodeURIComponent(r.assetId)}`,
    source: '本地素材库（D 组检索后端）',
    license: '见 C 组素材清单',
    parameters: r.parameters || {},
    pose: r.pose ?? null,
    tags: r.tags || [],
    isDemo: false,
  };
}

/** 执行检索（校验 + 提交 + 调用服务 + 渲染状态） */
export async function runSearch() {
  if (!commitFilters()) return;
  const active = appState.filtersActive;
  const repository = faceAssetRepository;

  // 完全未接入后端且没有本地素材：明确提示（接入 D 后端后不依赖演示素材条数）
  if (!APP_CONFIG.API_BASE && !repository.count) {
    setState('results', {
      status: 'error',
      items: [],
      message: '素材库为空：请先启动 D 组检索后端，或在 js/data/demoFaceAssets.js 添加素材。',
      meta: null,
    });
    showToast('素材库为空，无法检索。', 'error');
    return;
  }

  const query = {
    parameters: [...appState.searchParameters],
    pose: appState.currentSnapshot?.pose ?? appState.pose, // 有快照时以快照姿态为目标姿态
  };

  const options = {
    mode: active.mode,
    regions: [...active.regions],
    regionWeights: { ...active.regionWeights },
    minSimilarity: active.minSimilarity,
    limit: active.limit,
    sort: active.sort,
  };
  // 只有用户设置过角度条件才传 angle（默认 = 不筛选）
  if (!isDefaultAngle(active.angle)) options.angle = clone(active.angle);

  // 参数全为空/0 时给出提示，但仍执行（0 向量是合法的中性手动输入）
  if (!query.parameters.some((v) => typeof v === 'number' && v !== 0)) {
    showToast('当前 52 维参数全为 0（中性）：将按中性表情检索，可先在中栏调整参数。', 'warning', 4200);
  }

  setState('results', { status: 'loading', items: [], message: '', meta: null });
  const t0 = performance.now();
  let res;
  try {
    res = await faceSearchService.search(query, options);
  } catch (err) {
    setState('results', {
      status: 'error',
      items: [],
      message: `检索执行出错：${err?.message ?? err}`,
      meta: null,
    });
    showToast('检索出错，请查看结果区提示。', 'error');
    return;
  }
  const elapsedMs = Math.round(performance.now() - t0);

  if (res?.status === 'ok' && Array.isArray(res.results)) {
    // 若上传的是素材库原图（文件名 IMGxxxxxx.jpg），按编号排除查询图自身；其余情况下排除与查询完全同分（≈1）的项
    const queryImageId = appState.inputSource === 'image' ? appState.queryImageId : null;
    const firstPass = res.results.filter((r) => {
      if (queryImageId && r.assetId === queryImageId) return false;
      return !(typeof r.score === 'number' && r.score >= 0.9999);
    });
    const items = firstPass
      .map((r) => {
        const local = repository.getAssetById(r.assetId);
        const asset = local || assetFromBackend(r);
        return asset ? { asset, score: r.score, poseDiff: r.poseDiff ?? null } : null;
      })
      .filter(Boolean);
    setState('results', {
      status: items.length ? 'ok' : 'empty',
      items,
      message: '',
      meta: {
        ...res.meta,
        elapsedMs,
        summary: buildFilterSummary(active),
        source: res.source,
        excludedExactMatch: res.results.length - firstPass.length,
      },
    });
    if (items.length) {
      showToast(`检索完成：${items.length} 条结果（${elapsedMs}ms）。`, 'success');
    } else {
      showToast('没有匹配的参考图：可调高相似度阈值或调整角度/区域条件。', 'info', 4200);
    }
  } else if (res?.status === 'unimplemented') {
    setState('results', {
      status: 'unimplemented',
      items: [],
      message: res.meta?.message ?? '检索算法尚未接入。',
      meta: { ...res.meta, elapsedMs, summary: buildFilterSummary(active) },
    });
  } else {
    setState('results', {
      status: 'error',
      items: [],
      message: res?.meta?.message ?? '检索服务返回未知错误。',
      meta: { ...res.meta, elapsedMs, summary: buildFilterSummary(active) },
    });
    showToast('检索失败，请查看结果区提示。', 'error');
  }
}
