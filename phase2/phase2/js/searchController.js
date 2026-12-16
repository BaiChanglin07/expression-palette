/**
 * searchController —— 检索流程编排：草稿校验 → 提交（filtersActive）→ 调 faceSearchService → 结果入 state
 * 检索算法本身在 faceSearchService（接口预留，D 组/算法组实现）。
 */

import { appState, setState } from './state.js';
import { faceSearchService } from './services/faceSearchService.js';
import { faceAssetRepository } from './services/faceAssetRepository.js';
import { REGIONS } from './constants/blendshapeSpec.js';
import { showToast } from './components/toast.js';

function clone(f) { return JSON.parse(JSON.stringify(f)); }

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
    : '整体检索（全部 52 维）';
  const angle = `姿态 Yaw ${a.angle.yaw[0]}°~${a.angle.yaw[1]}°、Pitch ${a.angle.pitch[0]}°~${a.angle.pitch[1]}°、Roll ${a.angle.roll[0]}°~${a.angle.roll[1]}°（容差 ${a.angle.tolerance}°，姿态未知${a.angle.unknownPolicy === 'exclude' ? '排除' : '保留'}）`;
  const sortText = a.sort === 'pose-diff-first' ? '姿态差异优先' : '相似度从高到低';
  return `${regionText}｜最低相似度 ${Math.round(a.minSimilarity * 100)}%｜${angle}｜${a.limit} 条｜${sortText}`;
}

/** 执行检索（校验 + 提交 + 调用服务 + 渲染状态） */
export async function runSearch() {
  if (!commitFilters()) return;
  const active = appState.filtersActive;
  const repository = faceAssetRepository;

  // 素材库为空：明确提示，不静默失败（需求 12.10）
  if (!repository.count) {
    setState('results', {
      status: 'error',
      items: [],
      message: '素材库为空：请先在 js/data/demoFaceAssets.js（或后端素材接口）添加素材。',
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
    angle: clone(active.angle),
    minSimilarity: active.minSimilarity,
    limit: active.limit,
    sort: active.sort,
  };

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
    const items = res.results
      .map((r) => {
        const asset = repository.getAssetById(r.assetId);
        return asset ? { asset, score: r.score, poseDiff: r.poseDiff ?? null } : null;
      })
      .filter(Boolean);
    setState('results', {
      status: items.length ? 'ok' : 'empty',
      items,
      message: '',
      meta: { ...res.meta, elapsedMs, summary: buildFilterSummary(active), source: res.source },
    });
    showToast(`检索完成：${items.length} 条结果（${elapsedMs}ms）。`, items.length ? 'success' : 'info');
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
  }
}
