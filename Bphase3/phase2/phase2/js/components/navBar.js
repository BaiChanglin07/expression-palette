/**
 * navBar —— 顶部导航栏：Logo、导航入口、真实状态指示（摄像头 / MediaPipe / 素材库）
 * 状态全部来自 appState 动态更新，不写死（需求四）。
 */
import { appState, subscribe } from '../state.js';
import { logoMark } from '../icons.js';
import { openDrawer } from './drawers.js';
import { APP_CONFIG, hasBackend } from '../constants/appConfig.js';

const MP_LABEL = {
  idle: { text: 'MediaPipe 未加载', cls: '' },
  loading: { text: 'MediaPipe 加载中…', cls: 'is-warn' },
  running: { text: 'MediaPipe 运行中', cls: 'is-run' },
  error: { text: 'MediaPipe 出错', cls: 'is-error' },
  unavailable: { text: 'MediaPipe 未配置', cls: 'is-warn' },
};

function setChip(el, text, cls) {
  el.querySelector('.chip-text').textContent = text;
  el.className = `chip ${cls ?? ''}`.trim();
}

function onCamera(cam) {
  const el = document.getElementById('chipCamera');
  if (cam.error) setChip(el, '摄像头不可用', 'is-error');
  else if (cam.active) setChip(el, '摄像头已连接', 'is-on');
  else setChip(el, '摄像头未连接', '');
}

function onMediapipe(status) {
  const el = document.getElementById('chipMediapipe');
  const def = MP_LABEL[status] ?? MP_LABEL.idle;
  setChip(el, def.text, def.cls);
}

function onAssets(assets) {
  const el = document.getElementById('chipAssets');
  if (!assets.loaded) { setChip(el, '素材库加载中…', 'is-warn'); return; }
  const n = assets.librarySize ?? assets.list.length;
  if (assets.source === 'backend') setChip(el, `本地素材已加载（${n}）`, 'is-on');
  else setChip(el, `演示素材（${assets.list.length}）`, 'is-warn');
}

export function initNavBar() {
  document.getElementById('logoMark').innerHTML = logoMark(30);

  document.getElementById('navTabLive').addEventListener('click', () => {
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
    document.querySelector('.workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById('navTabAssets').addEventListener('click', () => openDrawer('assets'));
  document.getElementById('navTabHistory').addEventListener('click', () => openDrawer('history'));
  document.getElementById('btnSettings').addEventListener('click', () => openDrawer('settings'));

  // 顶栏 hover 提示当前运行模式（后端 / 浏览器原型）
  const chipMp = document.getElementById('chipMediapipe');
  chipMp.title = hasBackend()
    ? `识别在浏览器本地完成（tasks-vision WASM）；检索由本机 Python 后端处理（${APP_CONFIG.API_BASE}），只传特征不传原图`
    : '未配置检索后端：识别在浏览器本地完成（tasks-vision WASM，模型 face_landmarker_float16_v1）';

  subscribe('camera', onCamera);
  subscribe('mediapipe', onMediapipe);
  subscribe('assets', onAssets);
  onCamera(appState.camera);
  onMediapipe(appState.mediapipe);
  onAssets(appState.assets);
}
