/**
 * resultsPanel —— 右栏「03 真人表情素材检索」
 * 结果卡片完全由检索结果数据动态生成（需求 7.2.1），不写死示意卡片；
 * 相似度、姿态、编号均来自数据；素材图片懒加载 + 统一占位图。
 */

import { appState, setState, subscribe, persistFavorites } from '../state.js';
import { icon, iconHeartFilled } from '../icons.js';
import { formatPose } from '../constants/poseConfig.js';
import { buildFilterSummary, runSearch } from '../searchController.js';
import { openCompareDialog } from './compareDialog.js';

const els = {};
let cols = 3;

function poseTagOf(asset, poseDiff) {
  if (asset.pose) {
    const p = asset.pose;
    return `Yaw ${formatPose(p.yaw)} · Pitch ${formatPose(p.pitch)} · Roll ${formatPose(p.roll)}`;
  }
  // D 后端当前不返回素材姿态，只返回与查询图的姿态差（三轴绝对差之和）
  if (typeof poseDiff === 'number' && Number.isFinite(poseDiff)) return `姿态差 ${poseDiff.toFixed(1)}°`;
  return '姿态未知';
}

function refreshToolbar() {
  const active = appState.filtersActive;
  els.modeChip.textContent = active.mode === 'partial' ? '局部检索' : '整体检索';
  els.sortLabel.textContent = `排序：${active.sort === 'pose-diff-first' ? '姿态差异优先' : '相似度从高到低'}`;
  els.count.textContent = `共 ${appState.results.items.length} 条`;
}

function refreshSummary() {
  const r = appState.results;
  const show = r.status === 'ok' || r.status === 'empty' || r.status === 'unimplemented';
  els.summary.hidden = !show;
  if (show) els.summary.textContent = `当前条件：${r.meta?.summary ?? buildFilterSummary(appState.filtersActive)}`;
}

/* ---------------- 状态区块 ---------------- */

function stateBlock({ type = '', title, text, showConditions = false, showAdjust = false }) {
  const el = document.createElement('div');
  el.className = `result-state ${type}`;
  const iconSize = 30;
  const iconName = type.includes('error') ? 'error' : type.includes('warn') ? 'warning' : 'search';
  el.innerHTML = `
    ${icon(iconName, iconSize)}
    <p class="result-state-title"></p>
    <p class="result-state-text"></p>
    ${showConditions ? '<p class="result-state-conditions"></p>' : ''}
    ${showAdjust ? '<button class="btn" type="button">调整筛选条件</button>' : ''}
  `;
  el.querySelector('.result-state-title').textContent = title;
  el.querySelector('.result-state-text').innerHTML = text;
  if (showConditions) {
    el.querySelector('.result-state-conditions').textContent = `当前条件：${appState.results.meta?.summary ?? buildFilterSummary(appState.filtersActive)}`;
  }
  if (showAdjust) {
    el.querySelector('button').addEventListener('click', () => {
      document.getElementById('filtersPanel').scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('filtersPanel').classList.add('flash');
      setTimeout(() => document.getElementById('filtersPanel').classList.remove('flash'), 1200);
    });
  }
  return el;
}

function skeletonGrid() {
  const wrap = document.createElement('div');
  wrap.className = `skeleton-grid${cols === 4 ? ' cols-4' : ''}`;
  for (let i = 0; i < (cols === 4 ? 8 : 6); i++) {
    const card = document.createElement('div');
    card.className = 'skeleton-card';
    card.innerHTML = '<div class="skeleton-img"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div>';
    wrap.appendChild(card);
  }
  return wrap;
}

/* ---------------- 结果卡片 ---------------- */

function buildCard(item) {
  const asset = item.asset;
  const isFav = appState.favorites.includes(asset.id);
  const card = document.createElement('figure');
  card.className = 'face-card';
  card.innerHTML = `
    <div class="face-card-img">
      <img loading="lazy" alt="素材 ${asset.id}">
      ${asset.isDemo ? '<span class="demo-badge">演示素材</span>' : ''}
      <button class="face-card-fav ${isFav ? 'is-fav' : ''}" type="button" aria-label="收藏 ${asset.id}"></button>
    </div>
    <figcaption class="face-card-info">
      <div class="face-card-row1">
        <span class="asset-id"></span>
        <span class="similarity num"></span>
      </div>
      <div class="face-card-pose"></div>
      <div class="face-card-row3">
        <span class="face-card-tags"></span>
        <button class="face-card-detail" type="button">详情</button>
      </div>
    </figcaption>
  `;
  card.querySelector('.asset-id').textContent = asset.id;
  card.querySelector('.similarity').textContent = item.score != null ? `${Math.round(item.score * 100)}%` : '—';
  card.querySelector('.face-card-pose').textContent = poseTagOf(asset, item.poseDiff);
  card.querySelector('.face-card-tags').textContent = asset.tags.join(' / ') || (asset.isDemo ? '演示素材' : '');
  const img = card.querySelector('img');
  img.src = asset.imageUrl;
  img.alt = `真人表情参考素材 ${asset.id}${asset.isDemo ? '（演示占位图）' : ''}`;
  img.addEventListener('error', () => { img.src = 'assets/faces/placeholder.svg'; }, { once: true });

  const favBtn = card.querySelector('.face-card-fav');
  favBtn.innerHTML = isFav ? iconHeartFilled(15) : icon('heart', 15);
  favBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const next = appState.favorites.includes(asset.id)
      ? appState.favorites.filter((x) => x !== asset.id)
      : [...appState.favorites, asset.id];
    setState('favorites', next);
    persistFavorites();
    const nowFav = next.includes(asset.id);
    favBtn.classList.toggle('is-fav', nowFav);
    favBtn.innerHTML = nowFav ? iconHeartFilled(15) : icon('heart', 15);
    showToast(nowFav ? `已收藏 ${asset.id}（仅保存素材编号）。` : `已取消收藏 ${asset.id}。`, 'info', 2000);
  });

  card.addEventListener('click', () => openCompareDialog(item));
  card.querySelector('.face-card-detail').addEventListener('click', (e) => { e.stopPropagation(); openCompareDialog(item); });
  return card;
}

/* ---------------- 渲染 ---------------- */

function render() {
  const r = appState.results;
  els.body.innerHTML = '';
  if (r.status === 'loading') {
    els.body.appendChild(skeletonGrid());
  } else if (r.status === 'ok') {
    const grid = document.createElement('div');
    grid.className = `result-grid${cols === 4 ? ' cols-4' : ''}`;
    for (const item of r.items) grid.appendChild(buildCard(item));
    els.body.appendChild(grid);
  } else if (r.status === 'empty') {
    els.body.appendChild(stateBlock({
      title: '没有匹配的参考图',
      text: '素材库中没有满足当前条件的真人表情参考图（相似度阈值、角度范围或区域选择可能过严），可以调整条件后重新检索。',
      showConditions: true,
      showAdjust: true,
    }));
  } else if (r.status === 'unimplemented') {
    els.body.appendChild(stateBlock({
      type: 'is-warn',
      title: '检索算法未接入',
      text: `界面与筛选流程已就绪，但加权余弦相似度算法尚未实现。<br>接入方式：在 <code>js/services/faceSearchService.js</code> 的 <code>search()</code> 中实现原型算法（需求 8.1），或对接 D 组后端检索接口。接入后本区域将直接展示真实结果。<br>${r.message ?? ''}`,
      showConditions: true,
    }));
  } else if (r.status === 'error') {
    els.body.appendChild(stateBlock({
      type: 'is-error',
      title: '检索失败',
      text: r.message || '检索服务不可用，请稍后重试。',
      showConditions: true,
      showAdjust: true,
    }));
  } else {
    els.body.appendChild(stateBlock({
      title: '尚未开始检索',
      text: '先在中栏调整或识别面部参数，再在底部面板配置检索条件，点击「开始检索」。<br>也可以直接点击底部「开始检索」用当前参数尝试。',
      showAdjust: true,
    }));
  }
  refreshToolbar();
  refreshSummary();
}

export function initResultsPanel() {
  els.body = document.getElementById('resultsBody');
  els.modeChip = document.getElementById('resultModeChip');
  els.sortLabel = document.getElementById('resultSortLabel');
  els.count = document.getElementById('resultCount');
  els.summary = document.getElementById('resultSummary');

  document.getElementById('btnResearch').addEventListener('click', () => runSearch());
  const b3 = document.getElementById('btnCols3');
  const b4 = document.getElementById('btnCols4');
  b3.addEventListener('click', () => { cols = 3; b3.classList.add('active'); b4.classList.remove('active'); render(); });
  b4.addEventListener('click', () => { cols = 4; b4.classList.add('active'); b3.classList.remove('active'); render(); });

  subscribe('results', render);
  subscribe('filtersActive', () => { refreshToolbar(); refreshSummary(); });
  render();
}
