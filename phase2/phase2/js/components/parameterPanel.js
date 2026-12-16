/**
 * parameterPanel —— 中栏「02 面部参数分析与编辑」
 *
 * 两套状态（需求 6.3）：
 *   - detectedParameters：实时检测值（只展示，live 行显示）
 *   - searchParameters：真正参与检索的完整 52 维（滑块/数字框编辑的就是它）
 * 单项手动调整 → overrideMask 置位；锁定（isLocked）后实时值仍显示但不同步；
 * 未锁定且非手动模式时，未覆盖维度跟随实时值刷新。
 */

import { appState, setState, subscribe, makePreset, persistPresets } from '../state.js';
import {
  BLENDSHAPE_ORDER, BLENDSHAPE_SPECS, UI_GROUPS, SPEC_VERSION, NEUTRAL_DIM_NOTE,
} from '../constants/blendshapeSpec.js';
import { icon } from '../icons.js';
import { showToast } from './toast.js';
import { runSearch } from '../searchController.js';

const rowRefs = new Map(); // dim name -> {slider, num, live, badge}
const els = {};

function clamp01(v) { return Math.min(1, Math.max(0, v)); }

function setSliderFill(el, v, max = 1) {
  el.style.setProperty('--fill', `${Math.min(100, Math.max(0, (v / max) * 100))}%`);
}

/* ---------------- 行构建 ---------------- */

function buildParamRow(dim) {
  const spec = BLENDSHAPE_SPECS[BLENDSHAPE_ORDER.indexOf(dim)];
  const isNeutral = dim === '_neutral';
  const row = document.createElement('div');
  row.className = `param-row${isNeutral ? ' is-readonly' : ''}`;
  row.innerHTML = `
    <div class="param-head">
      <span class="param-name">
        <span class="cn">${spec.cn}</span><code>${dim}</code>
      </span>
      ${isNeutral ? `<span class="badge-neutral-note" title="${NEUTRAL_DIM_NOTE}">基准分量</span>` : ''}
      <span class="badge-override" hidden>手动</span>
      <input class="param-value num" type="number" min="0" max="1" step="0.01" inputmode="decimal"
             aria-label="${spec.cn} 数值（0 到 1）"${isNeutral ? ' readonly' : ''}>
      <button class="param-reset" type="button" title="恢复该项实时值 / 清除单项手动覆盖" aria-label="恢复 ${spec.cn}">${icon('reset', 13)}</button>
    </div>
    <input class="param-slider" type="range" min="0" max="1" step="0.01" value="0"
           aria-label="${spec.cn} 滑块"${isNeutral ? ' disabled' : ''}>
    <div class="param-live"><span>实时值</span><span class="live-value">—</span></div>
  `;
  if (isNeutral) row.querySelector('.param-live').firstElementChild.textContent = '基准（只读）';

  const slider = row.querySelector('.param-slider');
  const num = row.querySelector('.param-value');
  const live = row.querySelector('.live-value');
  const badge = row.querySelector('.badge-override');
  const resetBtn = row.querySelector('.param-reset');
  const refs = { slider, num, live, badge, spec };
  if (!rowRefs.has(dim)) rowRefs.set(dim, []);
  rowRefs.get(dim).push(refs); // 常用分组与「全部 52 项」会重复同一维度，需同步更新两份 DOM

  slider.addEventListener('input', () => {
    const v = parseFloat(slider.value);
    if (Number.isFinite(v)) setParameterValue(spec.index, v);
  });
  num.addEventListener('change', () => {
    const raw = parseFloat(num.value);
    const v = Number.isFinite(raw) ? clamp01(raw) : 0;
    setParameterValue(spec.index, v);
  });
  resetBtn.addEventListener('click', () => {
    const detected = appState.detectedParameters;
    const fallback = detected[spec.index] != null ? detected[spec.index] : 0;
    setParameterValue(spec.index, fallback, { fromSlider: false, clearOverride: true });
    showToast(`「${spec.cn}」已恢复（${detected[spec.index] != null ? '实时值' : '默认 0'}），单项覆盖已清除。`, 'info', 2200);
  });
  return row;
}

/* ---------------- 状态写入（不可变更新 + 覆盖标记） ---------------- */

function setParameterValue(index, value, { clearOverride = false } = {}) {
  const nextParams = [...appState.searchParameters];
  const nextMask = [...appState.overrideMask];
  nextParams[index] = value;
  if (clearOverride) nextMask[index] = false;   // 恢复单项：清除该维覆盖，恢复实时同步
  else nextMask[index] = true;                  // 手动调整 → 标记单项覆盖
  setState('searchParameters', nextParams);
  setState('overrideMask', nextMask);
  refreshRow(BLENDSHAPE_ORDER[index]);
}

/* ---------------- 行刷新 ---------------- */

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
    refs.num.value = sv == null ? '' : sv.toFixed(2);
    refs.num.title = sv == null ? '该维度未检测（手动输入 0–1 数值可覆盖）' : '';
    refs.live.textContent = dv == null ? '—' : dv.toFixed(2);
    refs.live.classList.toggle('is-live', dv != null && appState.faceDetected);
    refs.badge.hidden = !ov;
  }
}

function refreshAllRows() {
  for (let i = 0; i < BLENDSHAPE_ORDER.length; i++) refreshRow(i);
}

/* ---------------- 实时同步（未锁定 + 非手动 + 未覆盖维度） ---------------- */

function onDetectedUpdate() {
  const detected = appState.detectedParameters;
  for (const refsList of rowRefs.values()) {
    for (const refs of refsList) {
      const v = detected[refs.spec.index];
      refs.live.textContent = v == null ? '—' : v.toFixed(2);
      refs.live.classList.toggle('is-live', v != null && appState.faceDetected);
    }
  }
  if (!appState.isLocked && appState.inputSource !== 'manual') {
    const next = [...appState.searchParameters];
    const mask = appState.overrideMask;
    let changed = false;
    for (let i = 0; i < BLENDSHAPE_ORDER.length; i++) {
      if (!mask[i] && next[i] !== detected[i]) { next[i] = detected[i]; changed = true; } // 缺失维度保留 null
    }
    if (changed) {
      setState('searchParameters', next);
      refreshAllRows();
    }
  }
}

/* ---------------- 分组构建 ---------------- */

function buildGroup(key, title, dims, { collapsed = false, note = '' } = {}) {
  const section = document.createElement('section');
  section.className = `param-group${collapsed ? ' collapsed' : ''}${key === 'ADV' ? ' advanced' : ''}`;
  section.innerHTML = `
    <button class="param-group-head" type="button" aria-expanded="${!collapsed}">
      <h3>${title}</h3><span class="group-count num">${dims.length} 项</span>
      <span class="chevron">${icon('chevron', 14)}</span>
    </button>
    <div class="param-group-body">${note ? `<p class="group-note">${note}</p>` : ''}</div>
  `;
  const body = section.querySelector('.param-group-body');
  for (const dim of dims) body.appendChild(buildParamRow(dim));
  section.querySelector('.param-group-head').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    section.classList.toggle('collapsed');
    btn.setAttribute('aria-expanded', String(!section.classList.contains('collapsed')));
  });
  return section;
}

/* ---------------- 全局操作 ---------------- */

function resetAllParams() {
  setState('searchParameters', BLENDSHAPE_ORDER.map(() => 0));
  setState('overrideMask', BLENDSHAPE_ORDER.map(() => false));
  refreshAllRows();
  showToast('已重置：清空全部单项覆盖，52 维全部置 0。', 'info');
}

function enterManualMode() {
  setState('inputSource', 'manual');
  setState('recognitionSource', 'manual');
  resetAllParams();
  showToast('已进入手动输入模式：全部参数从 0 开始，可自由拖动滑块。', 'info');
}

function restoreLiveParams() {
  const detected = appState.detectedParameters;
  if (!detected.some((v) => v != null)) {
    showToast('暂无实时检测数据可恢复（识别引擎未接入或未检测到人脸）。', 'warning');
    return;
  }
  setState('searchParameters', [...detected]);
  setState('overrideMask', BLENDSHAPE_ORDER.map(() => false));
  refreshAllRows();
  showToast('已用实时检测参数覆盖检索参数，单项手动覆盖已清空。', 'success');
}

function toggleLock() {
  setState('isLocked', !appState.isLocked);
  showToast(
    appState.isLocked
      ? '已锁定：实时值继续显示，但不再同步进检索参数。'
      : '已解锁：未覆盖维度将恢复实时同步。',
    'info',
  );
}

/* ---------------- 参数组合（本地保存，仅数字） ---------------- */

function renderPresets() {
  els.presetCount.textContent = String(appState.presets.length);
  const list = els.presetList;
  list.innerHTML = '';
  if (!appState.presets.length) {
    list.innerHTML = '<p class="preset-empty">暂无保存的组合。点击「保存参数组合」可把当前 52 维数字存入浏览器本地（不保存任何画面）。</p>';
    return;
  }
  for (const p of appState.presets) {
    const item = document.createElement('div');
    item.className = 'preset-item';
    const versionWarn = p.version !== SPEC_VERSION ? ' ⚠' : '';
    item.innerHTML = `
      <span class="preset-item-name" title="${p.name}（版本 ${p.version}${versionWarn}）"></span>
      <span class="preset-item-time num"></span>
      <button class="btn btn-sm" type="button">载入</button>
      <button class="btn btn-sm btn-del" type="button">删除</button>
    `;
    item.querySelector('.preset-item-name').textContent = p.name;
    item.querySelector('.preset-item-time').textContent = new Date(p.createdAt).toLocaleString('zh-CN', { hour12: false });
    const [btnLoad, btnDel] = item.querySelectorAll('button');
    btnLoad.addEventListener('click', () => {
      setState('searchParameters', [...p.values]);
      setState('overrideMask', BLENDSHAPE_ORDER.map(() => true)); // 载入组合视为显式手动取值
      refreshAllRows();
      if (p.version !== SPEC_VERSION) {
        showToast(`组合「${p.name}」保存于参数版本 ${p.version}，与当前版本不一致，仍按固定名称顺序载入。`, 'warning', 4500);
      } else {
        showToast(`已载入组合「${p.name}」（52 维按名称版本对齐）。`, 'success');
      }
    });
    btnDel.addEventListener('click', () => {
      setState('presets', appState.presets.filter((x) => x.id !== p.id));
      persistPresets();
      renderPresets();
      showToast(`组合「${p.name}」已删除。`, 'info');
    });
    list.appendChild(item);
  }
}

function openPresetModal() {
  els.presetModal.hidden = false;
  els.presetNameInput.value = '';
  els.presetNameInput.focus();
}

function closePresetModal() {
  els.presetModal.hidden = true;
}

function confirmPreset() {
  const name = els.presetNameInput.value.trim() || `组合 ${appState.presets.length + 1}`;
  const preset = makePreset(name, appState.searchParameters);
  setState('presets', [preset, ...appState.presets]);
  persistPresets();
  renderPresets();
  closePresetModal();
  showToast(`参数组合「${name}」已保存到本地（仅 52 个数字与版本号，不含任何画面）。`, 'success');
}

/* ---------------- 来源 / 锁定 chip ---------------- */

function refreshSourceChip() {
  const map = {
    camera: { text: '实时检测', cls: 'chip-source is-camera' },
    image: { text: '图片识别', cls: 'chip-source is-image' },
    manual: { text: '手动输入', cls: 'chip-source is-manual' },
  };
  const def = map[appState.inputSource] ?? map.manual;
  els.sourceChip.querySelector('.chip-text').textContent = def.text;
  els.sourceChip.className = `chip ${def.cls}`;
  els.lockChip.hidden = !appState.isLocked;
}

/* ---------------- 初始化 ---------------- */

export function initParameterPanel() {
  els.container = document.getElementById('paramGroups');
  els.sourceChip = document.getElementById('paramsSourceChip');
  els.lockChip = document.getElementById('paramsLockChip');
  els.btnLock = document.getElementById('btnLockToggle');
  els.btnManual = document.getElementById('btnManualMode');
  els.btnRestore = document.getElementById('btnRestoreLive');
  els.btnResetAll = document.getElementById('btnResetAll');
  els.btnSavePreset = document.getElementById('btnSavePreset');
  els.btnSearchNow = document.getElementById('btnSearchNow');
  els.presetList = document.getElementById('presetList');
  els.presetCount = document.getElementById('presetCount');
  els.presetModal = document.getElementById('presetModal');
  els.presetNameInput = document.getElementById('presetNameInput');

  // A~E 常用条目（默认展开）+ 全部 52 项（高级，默认收起）
  for (const g of UI_GROUPS) {
    els.container.appendChild(buildGroup(g.key, `${g.key} · ${g.label}`, g.dims));
  }
  els.container.appendChild(buildGroup('ADV', '全部 52 项（高级）', BLENDSHAPE_ORDER, {
    collapsed: true,
    note: '完整 52 项按 B 组接口固定顺序排列（检索始终使用完整 52 维，A–E 只是常用编辑入口）。_neutral 为模型基准分量，只读。',
  }));

  els.btnLock.addEventListener('click', toggleLock);
  els.btnManual.addEventListener('click', enterManualMode);
  els.btnRestore.addEventListener('click', restoreLiveParams);
  els.btnResetAll.addEventListener('click', resetAllParams);
  els.btnSavePreset.addEventListener('click', openPresetModal);
  els.btnSearchNow.addEventListener('click', () => runSearch());
  document.getElementById('btnPresetConfirm').addEventListener('click', confirmPreset);
  document.getElementById('btnPresetCancel').addEventListener('click', closePresetModal);
  document.getElementById('btnPresetCancelX').addEventListener('click', closePresetModal);
  els.presetModal.addEventListener('click', (e) => { if (e.target === els.presetModal) closePresetModal(); });
  els.presetNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') confirmPreset();
    if (e.key === 'Escape') closePresetModal();
  });

  // 左栏「重置为全 0」联动（同一份状态，不重复实现）
  window.addEventListener('afrs:reset-params', resetAllParams);

  subscribe('detectedParameters', onDetectedUpdate);
  subscribe('inputSource', refreshSourceChip);
  subscribe('isLocked', refreshSourceChip);
  subscribe('presets', renderPresets);

  refreshAllRows();
  refreshSourceChip();
  renderPresets();
}
