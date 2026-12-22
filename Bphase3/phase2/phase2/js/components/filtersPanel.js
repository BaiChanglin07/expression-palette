/**
 * filtersPanel —— 底部「04 检索条件与筛选」
 * 草稿（filtersDraft）与已生效（filtersActive）分离：
 * 「应用筛选」= 校验并提交草稿；「开始检索」= 提交草稿并立即执行检索。
 */

import { appState, setState, subscribe } from '../state.js';
import { defaultFilters } from '../state.js';
import { REGIONS } from '../constants/blendshapeSpec.js';
import { QUICK_POSE_PRESETS, DEFAULT_ANGLE_FILTER } from '../constants/poseConfig.js';
import { icon } from '../icons.js';
import { showToast } from './toast.js';
import { commitFilters, runSearch } from '../searchController.js';

const els = {};

function cloneDraft() {
  return JSON.parse(JSON.stringify(appState.filtersDraft));
}

/* ---------------- 检索模式 ---------------- */

function applyModeToUI(mode) {
  els.modeOverall.classList.toggle('active', mode === 'overall');
  els.modePartial.classList.toggle('active', mode === 'partial');
  els.blockRegions.style.opacity = mode === 'partial' ? '1' : '.45';
  els.modeNote.textContent = mode === 'partial'
    ? '仅所选区域的维度参与相似度计算（视线不参与），区域权重（0~2）参与加权。'
    : '使用 43 项参数计算相似度（不含中性基准与视线）。';
}

/* ---------------- 区域选择与权重 ---------------- */

function buildRegionRows() {
  els.regionRows.innerHTML = '';
  for (const r of REGIONS) {
    const row = document.createElement('div');
    row.className = 'region-filter-row';
    row.dataset.region = r.key;
    row.innerHTML = `
      <input type="checkbox" class="region-check" aria-label="选择${r.label}区域">
      <span>${r.label}</span>
      <input type="range" class="region-weight" min="0" max="2" step="0.1" value="1" aria-label="${r.label}区域权重 0 到 2">
      <span class="region-weight-label num">1.0</span>
    `;
    els.regionRows.appendChild(row);

    const check = row.querySelector('.region-check');
    const weight = row.querySelector('.region-weight');
    const label = row.querySelector('.region-weight-label');

    check.addEventListener('change', () => {
      const d = cloneDraft();
      const set = new Set(d.regions);
      if (check.checked) set.add(r.key); else set.delete(r.key);
      d.regions = REGIONS.filter((x) => set.has(x.key)).map((x) => x.key);
      setState('filtersDraft', d);
      row.classList.toggle('is-off', !check.checked);
    });
    weight.addEventListener('input', () => {
      const v = parseFloat(weight.value);
      const d = cloneDraft();
      d.regionWeights[r.key] = Number.isFinite(v) ? v : 1;
      setState('filtersDraft', d);
      label.textContent = d.regionWeights[r.key].toFixed(1);
      weight.style.setProperty('--fill', `${(d.regionWeights[r.key] / 2) * 100}%`);
    });
  }
}

function refreshRegionRows() {
  const d = appState.filtersDraft;
  for (const row of els.regionRows.children) {
    const key = row.dataset.region;
    const check = row.querySelector('.region-check');
    const weight = row.querySelector('.region-weight');
    const label = row.querySelector('.region-weight-label');
    check.checked = d.regions.includes(key);
    const w = d.regionWeights[key] ?? 1;
    weight.value = String(w);
    label.textContent = w.toFixed(1);
    weight.style.setProperty('--fill', `${(w / 2) * 100}%`);
    row.classList.toggle('is-off', !check.checked);
  }
}

/* ---------------- 角度与相似度 ---------------- */

function refreshAngleInputs() {
  const a = appState.filtersDraft.angle;
  els.yawMin.value = a.yaw[0]; els.yawMax.value = a.yaw[1];
  els.pitchMin.value = a.pitch[0]; els.pitchMax.value = a.pitch[1];
  els.rollMin.value = a.roll[0]; els.rollMax.value = a.roll[1];
  els.tolerance.value = a.tolerance;
  document.querySelectorAll('input[name="unknownPolicy"]').forEach((r) => {
    r.checked = r.value === a.unknownPolicy;
  });
}

function refreshSimilarityInputs() {
  const d = appState.filtersDraft;
  const pct = Math.round(d.minSimilarity * 100);
  els.minSim.value = String(pct);
  els.minSimLabel.textContent = `${pct}%`;
  els.minSim.style.setProperty('--fill', `${pct}%`);
  els.limit.value = String(d.limit);
  els.sort.value = d.sort;
}

function bindAngleInput(key, inputEl, { isMin = true, axis = 'yaw' } = {}) {
  inputEl.addEventListener('change', () => {
    const d = cloneDraft();
    const v = parseFloat(inputEl.value);
    if (!Number.isFinite(v)) { refreshAngleInputs(); return; }
    d.angle[axis][isMin ? 0 : 1] = v;
    setState('filtersDraft', d);
  });
}

/* ---------------- 快捷姿态（阈值集中于 poseConfig） ---------------- */

function buildPosePresets() {
  els.presetRow.innerHTML = '';
  for (const key of Object.keys(QUICK_POSE_PRESETS)) {
    const p = QUICK_POSE_PRESETS[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pose-preset-btn';
    btn.dataset.preset = key;
    btn.textContent = p.label;
    btn.title = `应用起始阈值：Yaw ${p.yaw[0]}~${p.yaw[1]}°，Pitch ${p.pitch[0]}~${p.pitch[1]}°，Roll ${p.roll[0]}~${p.roll[1]}°`;
    btn.addEventListener('click', () => {
      const d = cloneDraft();
      d.angle.yaw = [...p.yaw];
      d.angle.pitch = [...p.pitch];
      d.angle.roll = [...p.roll];
      setState('filtersDraft', d);
      refreshAngleInputs();
      els.presetRow.querySelectorAll('.pose-preset-btn').forEach((b) => b.classList.toggle('active', b.dataset.preset === key));
      showToast(`已应用「${p.label}」角度范围（起始阈值，可继续在下方微调）。`, 'info', 2600);
    });
    els.presetRow.appendChild(btn);
  }
}

/* ---------------- 初始化 ---------------- */

export function initFiltersPanel() {
  Object.assign(els, {
    modeOverall: document.getElementById('modeOverall'),
    modePartial: document.getElementById('modePartial'),
    blockRegions: document.getElementById('blockRegions'),
    modeNote: document.getElementById('modeNote'),
    regionRows: document.getElementById('regionFilterRows'),
    btnResetWeights: document.getElementById('btnResetWeights'),
    btnClearRegions: document.getElementById('btnClearRegions'),
    btnRestoreOverall: document.getElementById('btnRestoreOverall'),
    yawMin: document.getElementById('yawMin'), yawMax: document.getElementById('yawMax'),
    pitchMin: document.getElementById('pitchMin'), pitchMax: document.getElementById('pitchMax'),
    rollMin: document.getElementById('rollMin'), rollMax: document.getElementById('rollMax'),
    tolerance: document.getElementById('angleTolerance'),
    presetRow: document.getElementById('posePresetRow'),
    btnClearAngle: document.getElementById('btnClearAngle'),
    minSim: document.getElementById('minSimilarity'),
    minSimLabel: document.getElementById('minSimilarityLabel'),
    limit: document.getElementById('resultLimit'),
    sort: document.getElementById('sortSelect'),
    btnClearFilters: document.getElementById('btnClearFilters'),
    btnApplyFilters: document.getElementById('btnApplyFilters'),
    btnStartSearch: document.getElementById('btnStartSearch'),
  });

  els.modeOverall.addEventListener('click', () => { setState('filtersDraft', { ...cloneDraft(), mode: 'overall' }); applyModeToUI('overall'); });
  els.modePartial.addEventListener('click', () => { setState('filtersDraft', { ...cloneDraft(), mode: 'partial' }); applyModeToUI('partial'); });

  buildRegionRows();
  buildPosePresets();

  els.btnResetWeights.addEventListener('click', () => {
    const d = cloneDraft();
    for (const r of REGIONS) d.regionWeights[r.key] = 1;
    setState('filtersDraft', d);
    refreshRegionRows();
    showToast('区域权重已重置为 1.0。', 'info', 2200);
  });
  els.btnClearRegions.addEventListener('click', () => {
    const d = cloneDraft();
    d.regions = [];
    setState('filtersDraft', d);
    refreshRegionRows();
    showToast('已清空区域选择（局部检索至少需选择一个区域）。', 'info', 2600);
  });
  els.btnRestoreOverall.addEventListener('click', () => {
    setState('filtersDraft', { ...cloneDraft(), mode: 'overall' });
    applyModeToUI('overall');
    showToast('已恢复整体检索。', 'info', 2200);
  });

  bindAngleInput('yawMin', els.yawMin, { isMin: true, axis: 'yaw' });
  bindAngleInput('yawMax', els.yawMax, { isMin: false, axis: 'yaw' });
  bindAngleInput('pitchMin', els.pitchMin, { isMin: true, axis: 'pitch' });
  bindAngleInput('pitchMax', els.pitchMax, { isMin: false, axis: 'pitch' });
  bindAngleInput('rollMin', els.rollMin, { isMin: true, axis: 'roll' });
  bindAngleInput('rollMax', els.rollMax, { isMin: false, axis: 'roll' });
  els.tolerance.addEventListener('change', () => {
    const v = parseFloat(els.tolerance.value);
    if (!Number.isFinite(v) || v < 0 || v > 45) { refreshAngleInputs(); showToast('角度容差需在 0–45° 之间。', 'error'); return; }
    const d = cloneDraft();
    d.angle.tolerance = v;
    setState('filtersDraft', d);
  });
  els.btnClearAngle.addEventListener('click', () => {
    const d = cloneDraft();
    d.angle = JSON.parse(JSON.stringify(DEFAULT_ANGLE_FILTER));
    setState('filtersDraft', d);
    refreshAngleInputs();
    els.presetRow.querySelectorAll('.pose-preset-btn').forEach((b) => b.classList.remove('active'));
    showToast('角度筛选已恢复默认（不做姿态限制）。', 'info', 2200);
  });

  els.minSim.addEventListener('input', () => {
    const v = parseInt(els.minSim.value, 10) / 100;
    const d = cloneDraft();
    d.minSimilarity = Number.isFinite(v) ? v : 0.0;
    setState('filtersDraft', d);
    els.minSimLabel.textContent = `${Math.round(d.minSimilarity * 100)}%`;
    els.minSim.style.setProperty('--fill', `${Math.round(d.minSimilarity * 100)}%`);
  });
  els.limit.addEventListener('change', () => {
    const d = cloneDraft();
    d.limit = parseInt(els.limit.value, 10) || 50;
    setState('filtersDraft', d);
  });
  els.sort.addEventListener('change', () => {
    const d = cloneDraft();
    d.sort = els.sort.value;
    setState('filtersDraft', d);
  });

  els.btnClearFilters.addEventListener('click', () => {
    setState('filtersDraft', defaultFilters());
    applyModeToUI('overall');
    refreshRegionRows();
    refreshAngleInputs();
    refreshSimilarityInputs();
    els.presetRow.querySelectorAll('.pose-preset-btn').forEach((b) => b.classList.remove('active'));
    showToast('筛选条件已全部恢复默认。', 'info');
  });
  els.btnApplyFilters.addEventListener('click', () => {
    if (commitFilters()) showToast('筛选已应用，将在下次检索生效。', 'success');
  });
  els.btnStartSearch.addEventListener('click', () => runSearch());

  applyModeToUI(appState.filtersDraft.mode);
  refreshRegionRows();
  refreshAngleInputs();
  refreshSimilarityInputs();
}
