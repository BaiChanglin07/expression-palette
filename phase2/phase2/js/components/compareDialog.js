/**
 * compareDialog —— 表情对比弹窗（需求 7.3）
 * 左：当前捕捉快照（未截取时显示占位提示「请先截取当前表情」）
 * 右：选中的参考素材；下方为双方可比较的面部动作参数与差值 Δ。
 * 缺失维度显示 —，不补 0 冒充数值。
 */

import { appState } from '../state.js';
import { BLENDSHAPE_ORDER, BLENDSHAPE_SPECS, COMMON_DIMS } from '../constants/blendshapeSpec.js';
import { formatPose } from '../constants/poseConfig.js';

const els = {};
let currentItem = null;

const DIFF_BIG = 0.2;   // 显著差异高亮阈值
const ONLY_DIFF = 0.1;  // 「仅显示差异项」阈值

function fmt(v) { return v == null ? '—' : v.toFixed(2); }

function renderParams() {
  const snap = appState.currentSnapshot;
  const asset = currentItem?.asset;
  const tbody = els.tbody;
  tbody.innerHTML = '';
  if (!asset) return;

  const showAll = els.showAll.checked;
  const onlyDiff = els.onlyDiff.checked;
  const dims = showAll ? BLENDSHAPE_ORDER : COMMON_DIMS;

  const rows = [];
  for (const dim of dims) {
    const spec = BLENDSHAPE_SPECS[BLENDSHAPE_ORDER.indexOf(dim)];
    const sv = snap ? snap.parameters[spec.index] : null;
    const avRaw = asset.parameters?.[dim];
    const av = typeof avRaw === 'number' ? avRaw : null;
    const both = sv != null && av != null;
    const diff = both ? Math.abs(av - sv) : null;
    if (onlyDiff && !(diff != null && diff >= ONLY_DIFF)) continue;
    rows.push({ spec, sv, av, diff });
  }

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">没有满足当前显示条件的参数项，可切换「显示全部 52 项」或取消差异过滤。</td></tr>';
    return;
  }
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="param-name-cell">${r.spec.cn}<code>${r.spec.name}</code></td>
      <td>${fmt(r.sv)}</td>
      <td>${fmt(r.av)}</td>
      <td class="diff ${r.diff != null && r.diff >= DIFF_BIG ? 'is-big' : ''}">${r.diff != null ? r.diff.toFixed(2) : '—'}</td>
    `;
    tbody.appendChild(tr);
  }
}

function render() {
  const item = currentItem;
  const asset = item?.asset;
  const snap = appState.currentSnapshot;

  // 左：快照
  if (snap?.thumb) {
    els.leftImg.src = snap.thumb;
    els.leftImg.hidden = false;
    els.leftPlaceholder.hidden = true;
  } else {
    els.leftImg.hidden = true;
    els.leftPlaceholder.hidden = false;
    els.leftPlaceholder.querySelector('p').textContent = snap
      ? '快照无画面（手动模式下截取）'
      : '请先截取当前表情';
  }
  els.leftMeta.textContent = snap
    ? `截取于 ${new Date(snap.takenAt).toLocaleString('zh-CN', { hour12: false })}｜来源：${snap.sourceLabel}｜姿态：${snap.pose ? `Yaw ${formatPose(snap.pose.yaw)} / Pitch ${formatPose(snap.pose.pitch)} / Roll ${formatPose(snap.pose.roll)}` : '未记录'}`
    : '尚未截取快照：可在左栏点击「截取当前表情」。';

  // 右：素材
  if (asset) {
    els.rightImg.src = asset.imageUrl;
    els.rightImg.alt = `参考素材 ${asset.id}`;
    els.demoBadge.hidden = !asset.isDemo;
    const poseText = asset.pose
      ? `Yaw ${formatPose(asset.pose.yaw)} · Pitch ${formatPose(asset.pose.pitch)} · Roll ${formatPose(asset.pose.roll)}`
      : '姿态未知';
    els.rightMeta.textContent = `${asset.id}｜${poseText}｜来源：${asset.source}｜授权：${asset.license}${item?.score != null ? `｜相似度 ${Math.round(item.score * 100)}%` : ''}`;
  }
  renderParams();
}

export function openCompareDialog(item) {
  currentItem = item;
  els.modal.hidden = false;
  render();
}

function close() {
  els.modal.hidden = true;
  els.leftImg.removeAttribute('src');
  els.rightImg.removeAttribute('src');
  currentItem = null;
}

export function initCompareDialog() {
  els.modal = document.getElementById('compareModal');
  els.leftImg = document.getElementById('cmpLeftImg');
  els.leftPlaceholder = document.getElementById('cmpLeftPlaceholder');
  els.leftMeta = document.getElementById('cmpLeftMeta');
  els.rightImg = document.getElementById('cmpRightImg');
  els.rightMeta = document.getElementById('cmpRightMeta');
  els.demoBadge = document.getElementById('cmpDemoBadge');
  els.tbody = document.getElementById('cmpTbody');
  els.showAll = document.getElementById('cmpShowAll');
  els.onlyDiff = document.getElementById('cmpOnlyDiff');

  document.getElementById('btnCloseCompare').addEventListener('click', close);
  els.modal.addEventListener('click', (e) => { if (e.target === els.modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !els.modal.hidden) close(); });
  els.showAll.addEventListener('change', renderParams);
  els.onlyDiff.addEventListener('change', renderParams);
}
