/**
 * drawers —— 右侧轻量抽屉：素材库 / 检索记录 / 设置
 * 「素材库」「检索记录」是导航里的轻量入口（需求四）；设置承载数据来源与隐私开关（需求 15）。
 */

import { appState, clearAllLocalData, persistPrivacyFlag } from '../state.js';
import { faceDetector } from '../services/faceDetector.js';
import { APP_CONFIG, hasBackend } from '../constants/appConfig.js';
import { SPEC_VERSION } from '../constants/blendshapeSpec.js';
import { formatPose } from '../constants/poseConfig.js';
import { icon } from '../icons.js';
import { showToast } from './toast.js';

const DRAWERS = ['assets', 'history', 'settings'];
let clearDataArmed = false;
let clearDataTimer = null;

/* ---------------- 内容渲染 ---------------- */

function renderAssetsDrawer() {
  const body = document.getElementById('drawerAssetsBody');
  const assets = appState.assets;
  if (assets.source === 'backend') {
    body.innerHTML = `
      <p class="drawer-note">
        本地素材库已连接：<b>${assets.librarySize ?? '?'} 条真实素材</b>，由 D 组检索后端提供（图片来自 C 组 dev_sample）。
        上传照片识别后，右侧按表情相似度显示参考图与实际编号；素材详情/授权以检索结果为准。
      </p>
    `;
    return;
  }
  const demoCount = assets.list.filter((a) => a.isDemo).length;
  body.innerHTML = `
    <p class="drawer-note">
      当前为<b>演示素材 ${assets.list.length} 条</b>（占位图，非真人照片；${demoCount === assets.list.length ? '全部标记为演示' : '含正式素材'}）。
      正式素材库管理功能准备中：正式接入由 C/D 组后端素材接口提供，或按 README「添加素材」一节替换本地数据。
      界面会持续显示「演示素材」徽标，不会把演示数据当成正式素材。
    </p>
  `;
  const list = document.createElement('div');
  list.style.display = 'flex';
  list.style.flexDirection = 'column';
  list.style.gap = '10px';
  for (const a of assets.list) {
    const item = document.createElement('div');
    item.className = 'asset-list-item';
    const poseText = a.pose
      ? `Yaw ${formatPose(a.pose.yaw)} · Pitch ${formatPose(a.pose.pitch)} · Roll ${formatPose(a.pose.roll)}`
      : '姿态未知';
    item.innerHTML = `
      <img alt="素材 ${a.id}">
      <div class="asset-list-info">
        <span class="asset-id">${a.id}${a.isDemo ? '<span class="demo-badge" style="position:static;margin-left:6px">演示素材</span>' : ''}</span>
        <span class="asset-list-meta">${poseText}</span>
        <span class="asset-list-meta">${a.tags.join(' / ') || '—'}｜授权：${a.license}</span>
      </div>
    `;
    const img = item.querySelector('img');
    img.src = a.imageUrl;
    img.addEventListener('error', () => { img.src = 'assets/faces/placeholder.svg'; }, { once: true });
    list.appendChild(item);
  }
  body.appendChild(list);
}

function renderHistoryDrawer() {
  document.getElementById('drawerHistoryBody').innerHTML = `
    <p class="drawer-note">${icon('info', 14)} <b>检索记录功能准备中</b>。</p>
    <p class="drawer-note">
      隐私约定（需求十五）：检索过程全程在本机完成，不联网、不上传；默认不记录任何检索历史。
      后续如提供记录功能，将只保存检索条件与结果编号，并支持一键清除。
    </p>
  `;
}

function renderSettingsDrawer() {
  const body = document.getElementById('drawerSettingsBody');
  const srcText = {
    wasm: '浏览器 WASM 识别（本地）',
    backend: '本机检索后端（识别仍在浏览器）',
    demo: '演示数据',
    manual: '手动输入',
  }[appState.recognitionSource] ?? '—（等待识别或手动输入）';
  body.innerHTML = `
    <div class="setting-group">
      <h4>数据来源</h4>
      <div class="setting-row"><span>当前识别来源</span><span>${srcText}</span></div>
      <div class="setting-row"><span>运行模式</span><span>${hasBackend() ? `识别在浏览器 + 本地检索后端（${APP_CONFIG.API_BASE}）` : '仅浏览器（未配置检索后端）'}</span></div>
      <div class="setting-row"><span>素材库</span><span>${appState.assets.source === 'backend' ? `本地素材（${appState.assets.librarySize ?? '?'} 条）` : '演示素材（本地）'}</span></div>
    </div>
    <div class="setting-group">
      <h4>识别引擎</h4>
      <div class="setting-row"><span>MediaPipe 状态</span><span>${{ idle: '未加载', loading: '加载中', running: '运行中', error: '出错', unavailable: '未配置（引擎未就绪）' }[appState.mediapipe] ?? '未加载'}</span></div>
      <div class="setting-row"><span>模型文件</span><span>${faceDetector.modelFileReady ? '已就位' : '未配置'}</span></div>
      <div class="setting-path">${APP_CONFIG.MODEL_URL}</div>
      <div class="setting-desc">模型为 B 组提供的 ${APP_CONFIG.MODEL_NAME}（SHA256 ${APP_CONFIG.MODEL_SHA256.slice(0, 16)}…），WASM 资源位于 ${APP_CONFIG.WASM_DIR}，全部本地加载，不访问外部网络。</div>
    </div>
    <div class="setting-group">
      <h4>数据与隐私</h4>
      <div class="setting-row">
        <span>允许本地保存参数组合与收藏<span class="sub">只保存 52 个数字与素材编号，不含任何画面</span></span>
        <label class="switch"><input type="checkbox" id="privacyToggle" ${appState.privacyAllowLocal ? 'checked' : ''}><span class="track"></span></label>
      </div>
      <div class="setting-desc">摄像头帧、上传图片、快照均不落盘、不上传；检索只向本机后端发送 52 维特征与姿态，不发送原图。关闭本开关会立即清除已保存的本地数据。</div>
      <button class="btn btn-danger-ghost" id="btnClearData" type="button">清除本地数据</button>
    </div>
    <div class="setting-group">
      <h4>关于</h4>
      <div class="setting-row"><span>参数顺序版本</span><span>${SPEC_VERSION}</span></div>
      <div class="setting-desc">52 项顺序与 B 组接口（phase1/B_mediapipe）一致；姿态定义：yaw 正 = 头向画面右转、pitch 正 = 低头、roll 正 = 画面内逆时针（已实测确认）。</div>
    </div>
  `;

  document.getElementById('privacyToggle').addEventListener('change', (e) => {
    const allow = e.target.checked;
    appState.privacyAllowLocal = allow;
    persistPrivacyFlag();
    if (!allow) {
      clearAllLocalData(); // 关闭即清除：已保存的参数组合与收藏立即移除
      showToast('已关闭本地保存：参数组合与收藏已从浏览器清除，之后不再写入。', 'warning', 4500);
    } else {
      showToast('已开启本地保存：仅在你显式操作时保存数字参数与收藏编号。', 'info');
    }
  });

  const btnClear = document.getElementById('btnClearData');
  btnClear.addEventListener('click', () => {
    if (!clearDataArmed) {
      clearDataArmed = true;
      btnClear.textContent = '再次点击确认清除';
      clearDataTimer = setTimeout(() => { clearDataArmed = false; btnClear.textContent = '清除本地数据'; }, 3000);
      return;
    }
    clearTimeout(clearDataTimer);
    clearDataArmed = false;
    btnClear.textContent = '清除本地数据';
    clearAllLocalData();
    showToast('本地数据已清除（收藏、参数组合、检索相关存储）。', 'success');
    renderSettingsDrawer();
  });
}

/* ---------------- 开关 ---------------- */

export function openDrawer(kind) {
  closeDrawer();
  const el = document.getElementById(kind === 'assets' ? 'drawerAssets' : kind === 'history' ? 'drawerHistory' : 'drawerSettings');
  if (kind === 'assets') renderAssetsDrawer();
  if (kind === 'history') renderHistoryDrawer();
  if (kind === 'settings') renderSettingsDrawer();
  el.hidden = false;
  document.getElementById('drawerBackdrop').hidden = false;
}

export function closeDrawer() {
  document.getElementById('drawerBackdrop').hidden = true;
  for (const id of DRAWERS) document.getElementById(`drawer${id[0].toUpperCase()}${id.slice(1)}`).hidden = true;
}

export function initDrawers() {
  document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
  document.querySelectorAll('.drawer-close').forEach((b) => b.addEventListener('click', closeDrawer));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
}
