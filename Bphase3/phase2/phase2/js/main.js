/**
 * main —— 应用装配入口
 * 启动顺序：本地偏好 → 素材元数据 → 各组件初始化 → 卸载清理
 */

import { appState, setState, loadPersistedPrefs } from './state.js';
import { faceAssetRepository } from './services/faceAssetRepository.js';
import { initToast } from './components/toast.js';
import { initNavBar } from './components/navBar.js';
import { initCameraPanel, shutdownCameraPanel } from './components/cameraPanel.js';
import { initParameterPanel } from './components/parameterPanel.js';
import { initFiltersPanel } from './components/filtersPanel.js';
import { initResultsPanel } from './components/resultsPanel.js';
import { initCompareDialog } from './components/compareDialog.js';
import { initDrawers } from './components/drawers.js';
import { icon } from './icons.js';

/** 把 <span data-icon="name" data-size="16"> 占位替换为内联 SVG */
function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    const size = parseInt(el.dataset.size ?? '16', 10) || 16;
    el.outerHTML = icon(el.dataset.icon, size);
  });
}

async function boot() {
  hydrateIcons();
  initToast();

  loadPersistedPrefs(); // 偏好开关；收藏/参数组合只在开关开启时载入

  await faceAssetRepository.init();
  setState('assets', {
    list: faceAssetRepository.getAssets(),
    source: faceAssetRepository.source,
    librarySize: faceAssetRepository.librarySize,
    loaded: true,
  });

  initDrawers();
  initNavBar();
  initCameraPanel();
  initParameterPanel();
  initFiltersPanel();
  initResultsPanel();
  initCompareDialog();

  window.addEventListener('pagehide', shutdownCameraPanel);
  window.addEventListener('beforeunload', shutdownCameraPanel);

  console.info(
    '[AI Facial Reference Search] 就绪。'
    + `素材库：${faceAssetRepository.source === 'backend' ? `本地检索后端（${faceAssetRepository.librarySize ?? '?'} 条）` : `演示占位（${faceAssetRepository.count} 条）`}；`
    + '识别：浏览器 WASM（本地 tasks-vision）；检索：D 组本地检索后端',
  );
}

boot().catch((err) => {
  console.error('[boot] 初始化失败', err);
  const root = document.getElementById('toastRoot');
  if (root) {
    const el = document.createElement('div');
    el.className = 'toast is-error';
    el.textContent = `页面初始化失败：${err?.message ?? err}`;
    root.appendChild(el);
  }
});
