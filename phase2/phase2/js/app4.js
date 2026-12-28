/**
 * 第四阶段前端主逻辑（表情调色板 v3 界面）
 *
 * 设计目标：
 *  - 左栏按「当前表情 → 头部角度 → 检索条件 → 查找参考图」组织；
 *  - 浏览器内 MediaPipe 识别，仅把 52 维参数与姿态发送给 D 的本机检索后端；
 *  - 图片、摄像头、手动三种输入都能产生真实查询参数；
 *  - 摄像头支持实时识别、截取锁定、重新截取与关闭；图片/手动输入同样支持锁定、调整、复位；
 *  - 整体/局部（区域+权重）、最低相似度、快捷角度与精确角度（±15°）全部接入 D 后端；
 *  - 搜索必须由用户点击「查找参考图」触发，筛选变化不自动检索。
 */

import { APP_CONFIG } from './constants/appConfig.js';
import {
  BLENDSHAPE_SPECS,
  REGION_DIMS,
  makeVector,
} from './constants/blendshapeSpec.js';
import { faceDetector } from './services/faceDetector.js';
import { faceSearchService } from './services/faceSearchService.js';
import { ASSET_META } from './data/assetMeta.js';

const $ = (id) => document.getElementById(id);

const SEARCH_REGION_ORDER = ['brow', 'eye', 'nose', 'cheek', 'mouth'];
const SEARCH_REGION_LABELS = { brow: '眉部', eye: '眼部', nose: '鼻部', cheek: '面颊', mouth: '嘴部' };
const ANGLE_OPTIONS = [
  ['any', '不限'],
  ['front', '正面'],
  ['left', '画面左转'],
  ['right', '画面右转'],
  ['up', '抬头'],
  ['down', '低头'],
];
const POSE_AXES = {
  yaw: { title: '左右转头', left: '向左转', center: '正面', right: '向右转', sign: 1 },
  pitch: { title: '抬头低头', left: '低头', center: '平视', right: '抬头', sign: -1 },
  roll: { title: '左右歪头', left: '向左歪', center: '正立', right: '向右歪', sign: -1 },
};
const ANGLE_TOLERANCE = 15;
const SPEC_BY_NAME = Object.fromEntries(BLENDSHAPE_SPECS.map((spec) => [spec.name, spec]));
const FALLBACK_IMAGE = new URL('assets/faces/placeholder.svg', document.baseURI).href;

const state = {
  inputMode: 'upload',
  inputState: 'empty',
  queryImg: null,
  queryId: null,
  imageObjectUrl: null,
  vector: makeVector(0),
  baseVector: makeVector(0),
  pose: null,
  initialPose: null,
  locked: false,
  multipleFaces: false,
  errorMessage: null,

  cameraStream: null,
  cameraActive: false,
  cameraStartingPromise: null,
  cameraHasFace: false,
  cameraRaf: null,
  cameraDetectBusy: false,
  cameraLastDetectAt: 0,

  mode: 'all',
  selected: new Set(['mouth']),
  weights: Object.fromEntries(SEARCH_REGION_ORDER.map((key) => [key, 1])),
  angle: 'any',
  threshold: 0,

  results: [],
  resultIndex: 0,
  dense: false,
  busy: false,
  searchSeq: 0,
  lastSearch: null,
  paramRows: [],
};

let toastTimer = null;
let imageLoadSeq = 0;
let cameraSession = 0;
let initialized = false;

/* -------------------------------------------------------------------------- */
/* 基础 UI                                                                     */
/* -------------------------------------------------------------------------- */

function toast(message, ms = 3200) {
  const el = $('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

function setStatus(text, warn = false) {
  const el = $('inputStatus');
  const key = `${warn ? 'warn' : 'ok'}|${text}`;
  if (el.dataset.statusKey === key) return;
  el.dataset.statusKey = key;
  el.className = `status${warn ? ' warn' : ''}`;
  el.innerHTML = '<i></i><span></span>';
  el.querySelector('span').textContent = text;
}

function activate(parent, selector, match) {
  parent.querySelectorAll(selector).forEach((button) => {
    button.classList.toggle('active', Boolean(match(button)));
  });
}

function setSearchBusy(isBusy) {
  const button = $('search');
  button.disabled = isBusy;
  button.textContent = isBusy ? '检索中…' : '查找参考图';
  button.setAttribute('aria-busy', String(isBusy));
}

function copyVector(vector) {
  return Array.from({ length: 52 }, (_, i) => {
    const v = vector?.[i];
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  });
}

function normalizePose(pose) {
  if (!pose) return null;
  const values = {};
  for (const key of ['yaw', 'pitch', 'roll']) {
    const value = Number(pose[key]);
    if (!Number.isFinite(value)) return null;
    values[key] = value;
  }
  return values;
}

function revokeObjectUrl() {
  if (state.imageObjectUrl) {
    URL.revokeObjectURL(state.imageObjectUrl);
    state.imageObjectUrl = null;
  }
}

function clearPreviewImage() {
  revokeObjectUrl();
  state.queryImg = null;
  state.queryId = null;
  state.multipleFaces = false;
}

function clearAppliedTags() {
  $('applied').replaceChildren();
}

/* -------------------------------------------------------------------------- */
/* 输入区 UI                                                                   */
/* -------------------------------------------------------------------------- */

function updateSourceTabs() {
  activate($('sourceTabs'), 'button', (button) => button.dataset.mode === state.inputMode);
}

function updatePreview() {
  const video = $('cameraVideo');
  const image = $('inputImage');
  const placeholder = $('inputPlaceholder');
  const badge = $('inputBadge');

  const showVideo = state.inputMode === 'camera'
    && state.cameraActive
    && (state.inputState === 'camera-starting' || state.inputState === 'camera-live');
  const showImage = !showVideo && Boolean(state.queryImg);

  video.hidden = !showVideo;
  image.hidden = !showImage;
  placeholder.hidden = showVideo || showImage;

  if (showImage) {
    if (image.getAttribute('src') !== state.queryImg) image.src = state.queryImg;
    image.alt = state.inputMode === 'camera' ? '摄像头截取画面' : '当前表情';
  }

  let badgeText = '';
  if (showVideo) badgeText = state.inputState === 'camera-starting' ? '摄像头启动中' : '摄像头实时';
  else if (showImage) badgeText = state.inputMode === 'camera' ? (state.cameraActive ? '已截取' : '已截取快照') : '图片输入';
  badge.hidden = !badgeText;
  badge.textContent = badgeText;

  if (showVideo) {
    placeholder.textContent = '正在开启摄像头…';
  } else if (state.inputMode === 'manual') {
    placeholder.textContent = '展开下方参数，手动构建表情';
  } else if (state.inputMode === 'camera') {
    placeholder.textContent = state.cameraActive ? '正在识别摄像头画面…' : '点击下方开启摄像头';
  } else {
    placeholder.textContent = state.inputState === 'loading-image'
      ? '正在识别图片…'
      : '拖入图片，或点击下方上传';
  }
}

function updateLockButton() {
  const button = $('lockToggle');
  let canToggle = false;

  if (state.inputMode === 'upload') {
    canToggle = state.inputState === 'ready-image';
  } else if (state.inputMode === 'manual') {
    canToggle = state.inputState === 'manual';
  } else if (state.inputMode === 'camera') {
    if (state.inputState === 'camera-live') {
      canToggle = state.locked || state.cameraHasFace;
    } else if (state.inputState === 'camera-frozen') {
      canToggle = false;
    }
  }

  button.disabled = !canToggle;
  button.classList.toggle('active', state.locked);
  button.setAttribute('aria-pressed', String(state.locked));
  if (state.inputState === 'camera-frozen') {
    button.textContent = '已锁定';
    button.title = '当前是已截取快照；点击「重新截取」可恢复实时识别';
  } else {
    button.textContent = state.locked ? '已锁定 · 解锁' : '锁定参数';
    button.title = state.locked
      ? '参数已锁定，点击解锁实时覆盖'
      : '锁定当前参数，避免实时识别覆盖';
  }
}

function addAction(actions, label, onClick, options = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.disabled = Boolean(options.disabled);
  if (options.title) button.title = options.title;
  button.addEventListener('click', onClick);
  actions.push(button);
}

function renderActions() {
  const actions = [];

  if (state.inputMode === 'upload') {
    addAction(actions, state.inputState === 'empty' ? '上传图片' : '更换图片', () => $('file').click());
  } else if (state.inputMode === 'camera') {
    if (state.inputState === 'camera-starting') {
      if (state.cameraActive) addAction(actions, '关闭摄像头', closeCamera);
      else addAction(actions, '正在开启…', () => {}, { disabled: true });
    } else if (state.inputState === 'camera-live') {
      addAction(actions, '截取当前表情', captureCamera);
      if (state.cameraActive) addAction(actions, '关闭摄像头', closeCamera);
    } else if (state.inputState === 'camera-frozen') {
      addAction(actions, '重新截取', recaptureCamera);
      if (state.cameraActive) addAction(actions, '关闭摄像头', closeCamera);
    } else {
      addAction(actions, '开启摄像头', openCamera);
      if (state.cameraActive) addAction(actions, '关闭摄像头', closeCamera);
    }
  } else {
    addAction(actions, '展开手动参数', () => {
      $('parameters').open = true;
      $('parameters').scrollIntoView({ block: 'nearest' });
    });
  }

  $('sourceActions').replaceChildren(...actions);
}

function hintForState() {
  if (state.inputMode === 'upload') {
    if (state.inputState === 'loading-image') return '图片只在本机浏览器内解析识别，不会上传。';
    if (state.inputState === 'ready-image') return '点击「查找参考图」开始检索；需要时展开下方参数调整。';
    if (state.inputState === 'noface') return '未检测到人脸，不会沿用上一张照片的参数；请更换照片。';
    if (state.inputState === 'error') return state.errorMessage || '图片识别失败，请更换图片。';
    return '上传或拖入一张真人表情照片（JPG / PNG / WebP，≤ 10MB）。';
  }
  if (state.inputMode === 'camera') {
    if (state.inputState === 'camera-starting') return '请允许浏览器访问摄像头；画面只在本机处理。';
    if (state.inputState === 'camera-live') return '点击「截取当前表情」固定画面和参数；也可先锁定参数再检索。';
    if (state.inputState === 'camera-frozen') return '当前使用已截取快照；点击「重新截取」可恢复实时预览。';
    if (state.inputState === 'error') return state.errorMessage || '无法开启摄像头。';
    return '点击「开启摄像头」后正对镜头；画面仅在本机浏览器内处理。';
  }
  return '展开参数调整，按眉部、眼部、鼻部、面颊、嘴部修改；手动输入初始为全 0。';
}

function updateStatusForCurrentState() {
  let text = '';
  let warn = false;

  if (state.inputMode === 'upload') {
    if (state.inputState === 'empty') { text = '等待输入'; warn = true; }
    else if (state.inputState === 'loading-image') { text = '正在识别图片…'; warn = true; }
    else if (state.inputState === 'ready-image') {
      text = state.multipleFaces ? '识别成功（多张人脸，已选最大）' : '识别成功 · 52 项特征';
    } else if (state.inputState === 'noface') { text = '未识别到人脸，请更换照片'; warn = true; }
    else if (state.inputState === 'error') { text = '图片识别失败'; warn = true; }
    else { text = '等待输入'; warn = true; }
  } else if (state.inputMode === 'camera') {
    if (state.inputState === 'camera-starting') { text = '正在开启摄像头并加载识别引擎…'; warn = true; }
    else if (state.inputState === 'camera-live') {
      if (state.locked) {
        text = state.cameraHasFace ? '已锁定当前参数，画面仍可预览' : '参数已锁定；画面中未检测到人脸';
        warn = !state.cameraHasFace;
      } else {
        text = state.cameraHasFace ? '已检测到人脸 · 实时参数同步中' : '未检测到人脸，请正对摄像头';
        warn = !state.cameraHasFace;
      }
    } else if (state.inputState === 'camera-frozen') {
      text = state.cameraActive ? '已截取当前表情 · 参数已锁定' : '已截取快照 · 摄像头已关闭';
    } else if (state.inputState === 'error') { text = '无法开启摄像头'; warn = true; }
    else { text = '摄像头未开启'; warn = true; }
  } else if (state.inputState === 'manual') {
    text = '手动参数已就绪';
  } else {
    text = '手动参数未就绪'; warn = true;
  }

  setStatus(text, warn);
}

function renderSourcePanel() {
  updateSourceTabs();
  updatePreview();
  updateLockButton();
  renderActions();
  updateStatusForCurrentState();
  $('resetVector').textContent = state.inputMode === 'manual' ? '恢复初始值' : '恢复识别值';
  $('inputHint').textContent = hintForState();
}

/* -------------------------------------------------------------------------- */
/* 主区域提示 / 结果                                                            */
/* -------------------------------------------------------------------------- */

/**
 * 在主区域显示一条状态提示，不触发搜索。
 * 说明：这是界面提示，不是自动放宽条件；真正重新检索仍由用户点击「查找参考图」。
 */
function showNotice(title, description, options = {}) {
  state.results = [];
  state.resultIndex = 0;
  const grid = $('grid');
  grid.replaceChildren();

  const box = document.createElement('div');
  box.className = 'empty';
  box.style.gridColumn = '1/-1';
  const heading = document.createElement('h3');
  heading.textContent = title;
  const text = document.createElement('p');
  text.textContent = description;
  box.append(heading, text);

  if (options.actionLabel && typeof options.action === 'function') {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = options.actionLabel;
    button.addEventListener('click', options.action);
    box.append(button);
  }
  grid.append(box);
  $('resultCount').textContent = options.countText || '0 张结果';
}

/**
 * 输入变化时调用：取消尚未返回的检索结果，并清空当前结果区。
 */
function clearResultsForNewInput(title, description, options = {}) {
  state.searchSeq += 1;
  state.busy = false;
  setSearchBusy(false);
  clearAppliedTags();
  showNotice(title, description, options);
}

function renderResults() {
  const grid = $('grid');
  grid.classList.toggle('dense', state.dense);
  grid.replaceChildren();

  state.results.forEach((result, i) => {
    const meta = result.meta || ASSET_META[result.assetId] || {};
    const card = document.createElement('article');
    card.className = 'card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `查看参考图 ${result.assetId}`);

    const photo = document.createElement('div');
    photo.className = 'photo';
    const img = document.createElement('img');
    img.alt = `真人表情参考图 ${result.assetId}`;
    img.decoding = 'async';
    img.loading = 'eager';
    img.src = result.imageUrl;
    img.addEventListener('error', () => {
      if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
    }, { once: true });
    photo.append(img);

    const expand = document.createElement('span');
    expand.className = 'expand';
    expand.textContent = '查看大图';

    const foot = document.createElement('div');
    foot.className = 'card-foot';
    const label = document.createElement('span');
    label.textContent = '相似度';
    const score = document.createElement('span');
    score.className = 'score';
    score.textContent = `${Math.round(Number(result.score) * 100)}%`;
    foot.append(label, score);
    if (meta.license) foot.title = `授权记录：${meta.license}`;

    card.append(photo, expand, foot);
    card.addEventListener('click', () => openPhoto(i));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openPhoto(i);
      }
    });
    grid.append(card);
  });
}

function openPhoto(index) {
  if (index < 0 || index >= state.results.length) return;
  state.resultIndex = index;
  const result = state.results[index];
  const meta = result.meta || ASSET_META[result.assetId] || {};

  $('detailImg').src = result.imageUrl;
  $('detailImg').alt = `参考图 ${result.assetId} 大图`;
  $('detailImg').onerror = () => { $('detailImg').src = FALLBACK_IMAGE; };

  const metaBox = $('detailMeta');
  metaBox.replaceChildren();
  const items = [
    `相似度 ${Math.round(Number(result.score) * 100)}%`,
    result.assetId,
    `授权记录：${meta.license || '见 C 素材清单'}`,
  ];
  for (const item of items) {
    const span = document.createElement('span');
    span.textContent = item;
    metaBox.append(span);
  }
  if (meta.source) {
    const link = document.createElement('a');
    link.href = meta.source;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = '查看素材来源';
    metaBox.append(link);
  } else {
    const span = document.createElement('span');
    span.textContent = '素材来源：见 C 素材清单';
    metaBox.append(span);
  }

  $('position').textContent = `${index + 1} / ${state.results.length}`;
  $('prev').disabled = index === 0;
  $('next').disabled = index === state.results.length - 1;
  $('modalImage').classList.remove('zoom');
  $('zoom').textContent = '放大图片';
  if (!$('photoDialog').open) $('photoDialog').showModal();
}

/* -------------------------------------------------------------------------- */
/* 参数编辑（按五个部位分组，默认收起）                                         */
/* -------------------------------------------------------------------------- */

function renderParams() {
  const root = $('paramGroups');
  const openGroups = new Set(
    Array.from(root.querySelectorAll('details[data-key]'))
      .filter((details) => details.open)
      .map((details) => details.dataset.key),
  );
  root.replaceChildren();
  state.paramRows = [];

  for (const key of ['brow', 'eye', 'nose', 'cheek', 'mouth']) {
    const details = document.createElement('details');
    details.className = 'subgroup';
    details.dataset.key = key;
    details.open = openGroups.has(key);
    const summary = document.createElement('summary');
    summary.textContent = SEARCH_REGION_LABELS[key];
    const inner = document.createElement('div');
    inner.className = 'inner';

    for (const name of REGION_DIMS[key] || []) {
      const spec = SPEC_BY_NAME[name];
      const index = spec?.index ?? -1;
      if (!spec || index < 0) continue;
      const value = state.vector[index];
      const row = document.createElement('div');
      row.className = 'param-row';

      const label = document.createElement('label');
      label.className = 'edit-label';
      label.textContent = `${spec.cn}${spec.baseWeight === 0 ? '（不参与检索）' : ''}`;
      const output = document.createElement('span');
      output.textContent = Number.isFinite(value) ? Number(value).toFixed(2) : '—';
      label.append(output);

      const input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '1';
      input.step = '0.01';
      input.value = Number.isFinite(value) ? String(value) : '0';
      input.setAttribute('aria-label', spec.cn);
      input.addEventListener('input', () => {
        if (state.inputMode === 'camera' && state.inputState === 'camera-live' && !state.locked) {
          setLocked(true, { toastText: '已锁定当前参数，实时识别不会覆盖手动调整' });
        }
        state.vector[index] = Number(input.value);
        output.textContent = Number(input.value).toFixed(2);
      });

      row.append(label, input);
      inner.append(row);
      state.paramRows.push({ index, input, output });
    }

    details.append(summary, inner);
    root.append(details);
  }
}

function syncParamRows() {
  for (const row of state.paramRows) {
    const value = state.vector[row.index];
    row.input.value = Number.isFinite(value) ? String(value) : '0';
    row.output.textContent = Number.isFinite(value) ? Number(value).toFixed(2) : '—';
  }
}

/* -------------------------------------------------------------------------- */
/* 局部检索区域与权重                                                           */
/* -------------------------------------------------------------------------- */

function renderRegionControls() {
  const chips = $('regionChips');
  chips.replaceChildren();
  for (const key of SEARCH_REGION_ORDER) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.region = key;
    button.textContent = SEARCH_REGION_LABELS[key];
    button.className = state.selected.has(key) ? 'active' : '';
    button.addEventListener('click', () => {
      if (state.selected.has(key)) {
        if (state.selected.size === 1) {
          toast('局部检索至少保留一个有效区域');
          return;
        }
        state.selected.delete(key);
      } else {
        state.selected.add(key);
      }
      renderRegionControls();
    });
    chips.append(button);
  }

  const weights = $('weights');
  weights.replaceChildren();
  for (const key of SEARCH_REGION_ORDER) {
    if (!state.selected.has(key)) continue;
    const row = document.createElement('div');
    row.className = 'range-row';
    const label = document.createElement('span');
    label.textContent = SEARCH_REGION_LABELS[key];
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '2';
    input.step = '0.1';
    input.value = String(state.weights[key]);
    input.setAttribute('aria-label', `${SEARCH_REGION_LABELS[key]}权重`);
    const output = document.createElement('output');
    output.textContent = Number(state.weights[key]).toFixed(1);
    input.addEventListener('input', () => {
      state.weights[key] = Number(input.value);
      output.textContent = Number(input.value).toFixed(1);
    });
    row.append(label, input, output);
    weights.append(row);
  }
}

/* -------------------------------------------------------------------------- */
/* 头部角度                                                                     */
/* -------------------------------------------------------------------------- */

function describeAngle(axisKey, value) {
  const axis = POSE_AXES[axisKey];
  if (Math.abs(value) < 0.5) return `${axis.center} 0°`;
  return `${value < 0 ? axis.left : axis.right} ${Math.abs(value)}°`;
}

function resetAngleSliders() {
  for (const [key, axis] of Object.entries(POSE_AXES)) {
    const target = Math.max(-90, Math.min(90, Math.round((state.initialPose?.[key] || 0) * axis.sign)));
    const input = $(`${key}Target`);
    const output = $(`${key}TargetVal`);
    if (input) input.value = String(target);
    if (output) output.textContent = describeAngle(key, target);
  }
}

function syncAngleUI() {
  $('preciseEnabled').checked = state.angle === 'custom';
  activate($('angles'), 'button', (button) => button.dataset.angle === state.angle);
}

function buildAngleControls() {
  const quick = $('angles');
  quick.replaceChildren();
  for (const [key, label] of ANGLE_OPTIONS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.angle = key;
    button.textContent = label;
    if (key === 'front') button.title = '正面：左右转头、抬头低头、左右歪头三轴均在 ±15° 内';
    button.addEventListener('click', () => {
      state.angle = key;
      resetAngleSliders();
      syncAngleUI();
    });
    quick.append(button);
  }

  const precise = $('precise');
  precise.replaceChildren();
  for (const [key, axis] of Object.entries(POSE_AXES)) {
    const row = document.createElement('div');
    row.className = 'angle-range';
    const head = document.createElement('div');
    head.className = 'angle-head';
    const title = document.createElement('span');
    title.className = 'angle-title';
    title.textContent = axis.title;
    const output = document.createElement('output');
    output.id = `${key}TargetVal`;
    head.append(title, output);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = '-90';
    input.max = '90';
    input.step = '1';
    input.value = '0';
    input.id = `${key}Target`;
    input.setAttribute('aria-label', `${axis.title}目标角度`);
    input.addEventListener('input', () => {
      output.textContent = describeAngle(key, Number(input.value));
      state.angle = 'custom';
      syncAngleUI();
    });

    const ticks = document.createElement('div');
    ticks.className = 'angle-ticks';
    for (const text of [axis.left, axis.center, axis.right]) {
      const span = document.createElement('span');
      span.textContent = text;
      ticks.append(span);
    }
    row.append(head, input, ticks);
    precise.append(row);
  }
  resetAngleSliders();
  syncAngleUI();
}

function applyInputPose(pose) {
  state.pose = normalizePose(pose);
  state.initialPose = state.pose;
  state.angle = 'any';
  resetAngleSliders();
  syncAngleUI();
}

function setLocked(next, options = {}) {
  const value = Boolean(next);
  if (value === state.locked) {
    updateLockButton();
    return;
  }
  if (value && state.inputMode === 'camera' && state.inputState === 'camera-frozen') {
    toast('当前已是锁定快照；点击「重新截取」可恢复实时识别');
    return;
  }
  if (value && state.inputMode === 'camera' && state.inputState === 'camera-live' && !state.cameraHasFace) {
    toast('尚未识别到人脸，无法锁定');
    return;
  }

  state.locked = value;
  if (state.inputMode === 'camera' && state.inputState === 'camera-live') {
    if (value) {
      stopCameraLoop();
      if (state.pose) {
        state.initialPose = state.pose;
        if (state.angle !== 'custom') resetAngleSliders();
      }
      updateStatusForCurrentState();
    } else {
      startCameraLoop();
      updateStatusForCurrentState();
    }
  }
  updateLockButton();

  if (!options.toastText) {
    toast(value ? '已锁定当前参数' : '已解锁，实时检测已恢复');
  } else if (!options.silent) {
    toast(options.toastText);
  }
}

function angleFilterForBackend() {
  if (state.angle === 'any') return null;
  // “正面”与 C 的 pose_class=front 一致：yaw / pitch / roll 三轴都必须在 ±15° 内
  if (state.angle === 'front') return {
    yaw: [-15, 15],
    pitch: [-15, 15],
    roll: [-15, 15],
    tolerance: 0,
    unknownPolicy: 'exclude',
  };
  if (state.angle === 'left') return { yaw: [-180, -15], tolerance: 0, unknownPolicy: 'exclude' };
  if (state.angle === 'right') return { yaw: [15, 180], tolerance: 0, unknownPolicy: 'exclude' };
  if (state.angle === 'up') return { pitch: [-180, -15], tolerance: 0, unknownPolicy: 'exclude' };
  if (state.angle === 'down') return { pitch: [15, 180], tolerance: 0, unknownPolicy: 'exclude' };

  const yaw = Number($('yawTarget').value);
  const pitch = Number($('pitchTarget').value) * POSE_AXES.pitch.sign;
  const roll = Number($('rollTarget').value) * POSE_AXES.roll.sign;
  return {
    yaw: [yaw - ANGLE_TOLERANCE, yaw + ANGLE_TOLERANCE],
    pitch: [pitch - ANGLE_TOLERANCE, pitch + ANGLE_TOLERANCE],
    roll: [roll - ANGLE_TOLERANCE, roll + ANGLE_TOLERANCE],
    tolerance: 0,
    unknownPolicy: 'exclude',
  };
}

function appliedAngleLabel() {
  if (state.angle === 'any') return '';
  if (state.angle === 'custom') return `精确角度 ±${ANGLE_TOLERANCE}°`;
  return ANGLE_OPTIONS.find(([key]) => key === state.angle)?.[1] || '';
}

/* -------------------------------------------------------------------------- */
/* 图片输入                                                                     */
/* -------------------------------------------------------------------------- */

function parseQueryId(filename) {
  const match = /(IMG\d+)/i.exec(String(filename || ''));
  return match ? match[1].toUpperCase() : null;
}

function imageFileIsValid(file) {
  if (!file) return false;
  const typeOk = APP_CONFIG.IMAGE_ACCEPT.includes(file.type)
    || /\.(jpe?g|png|webp)$/i.test(file.name || '');
  if (!typeOk) {
    toast('请选择 JPG / PNG / WebP 图片');
    return false;
  }
  if (file.size > APP_CONFIG.IMAGE_MAX_BYTES) {
    toast('图片不能超过 10 MB');
    return false;
  }
  return true;
}

async function ensureDetector() {
  if (faceDetector.status === 'running') return true;
  setStatus('正在加载人脸识别引擎…', true);
  const result = await faceDetector.init();
  if (faceDetector.status !== 'running') {
    state.errorMessage = result?.message || faceDetector.lastError || '人脸识别引擎不可用';
    return false;
  }
  return true;
}

function showImageNoface() {
  state.inputState = 'noface';
  state.queryId = null;
  state.vector = makeVector(0);
  state.baseVector = makeVector(0);
  applyInputPose(null);
  state.locked = false;
  renderParams();
  renderSourcePanel();
  showNotice('未识别到人脸', '请更换一张清晰、正面的真人表情照片；不会沿用上一张照片的参数。', {
    actionLabel: '更换图片',
    action: () => $('file').click(),
  });
  toast('未识别到人脸，请更换照片');
}

function showImageError(message) {
  state.inputState = 'error';
  state.errorMessage = message || '图片识别失败';
  state.queryId = null;
  state.vector = makeVector(0);
  state.baseVector = makeVector(0);
  applyInputPose(null);
  state.locked = false;
  renderParams();
  renderSourcePanel();
  showNotice('图片识别失败', state.errorMessage, {
    actionLabel: '更换图片',
    action: () => $('file').click(),
    countText: '识别失败',
  });
  toast('图片识别失败');
}

function receiveFile(file) {
  if (!imageFileIsValid(file)) return;
  if (state.inputMode !== 'upload') switchInputMode('upload');
  if (state.inputMode !== 'upload') return;

  const selection = ++imageLoadSeq;
  revokeObjectUrl();
  const objectUrl = URL.createObjectURL(file);
  state.imageObjectUrl = objectUrl;
  state.queryImg = objectUrl;
  state.queryId = parseQueryId(file.name);
  state.inputMode = 'upload';
  state.inputState = 'loading-image';
  state.vector = makeVector(0);
  state.baseVector = makeVector(0);
  state.multipleFaces = false;
  state.locked = false;
  state.errorMessage = null;
  applyInputPose(null);
  renderParams();
  renderSourcePanel();
  clearResultsForNewInput('正在识别照片…', '图片只在浏览器本地处理，请稍候。', { countText: '识别中…' });

  const img = new Image();
  img.decoding = 'async';
  img.onload = async () => {
    if (selection !== imageLoadSeq || state.inputMode !== 'upload') return;
    const ready = await ensureDetector();
    if (selection !== imageLoadSeq || state.inputMode !== 'upload') return;
    if (!ready) {
      showImageError(state.errorMessage || '人脸识别引擎不可用');
      return;
    }
    setStatus('正在识别图片…', true);
    const result = await faceDetector.detectImage(img);
    if (selection !== imageLoadSeq || state.inputMode !== 'upload') return;
    if (!result) {
      showImageError(faceDetector.lastError || '图片识别失败');
      return;
    }
    if (!result.faceCount) {
      showImageNoface();
      return;
    }

    state.queryId = parseQueryId(file.name);
    state.vector = copyVector(result.blendshapeVector);
    state.baseVector = state.vector.slice();
    state.multipleFaces = Boolean(result.multipleFaces);
    state.inputState = 'ready-image';
    state.locked = false;
    state.errorMessage = null;
    applyInputPose(result.pose);
    renderParams();
    renderSourcePanel();
    clearResultsForNewInput('已识别当前表情', '点击「查找参考图」开始检索，或展开下方参数继续调整。', {
      countText: '按相似度排序',
    });
    if (state.multipleFaces) toast('检测到多张人脸，已选取面积最大的一张');
  };
  img.onerror = () => {
    if (selection !== imageLoadSeq || state.inputMode !== 'upload') return;
    showImageError('图片读取失败，请更换图片');
  };
  img.src = objectUrl;
}

/* -------------------------------------------------------------------------- */
/* 摄像头输入                                                                   */
/* -------------------------------------------------------------------------- */

function stopCameraLoop() {
  if (state.cameraRaf !== null) {
    cancelAnimationFrame(state.cameraRaf);
    state.cameraRaf = null;
  }
}

function stopCameraStream() {
  const stream = state.cameraStream;
  state.cameraStream = null;
  if (stream) {
    try { stream.getTracks().forEach((track) => track.stop()); } catch { /* 忽略停止失败 */ }
  }
  const video = $('cameraVideo');
  try { video.pause(); } catch { /* 忽略暂停失败 */ }
  video.srcObject = null;
  state.cameraDetectBusy = false;
  state.cameraLastDetectAt = 0;
}

function cameraErrorMessage(error) {
  if (!error) return '摄像头不可用。';
  if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
    return '摄像头权限被拒绝。请允许浏览器访问摄像头后重试。';
  }
  if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') return '未找到可用摄像头。';
  if (error.name === 'NotReadableError') return '摄像头被其他程序占用，或无法启动。';
  return `无法开启摄像头：${error.message || error.name || error}`;
}

function showCameraError(message) {
  cameraSession += 1;
  stopCameraLoop();
  stopCameraStream();
  state.cameraActive = false;
  state.inputState = 'error';
  state.errorMessage = message;
  state.cameraHasFace = false;
  state.locked = false;
  state.vector = makeVector(0);
  state.baseVector = makeVector(0);
  state.queryImg = null;
  clearPreviewImage();
  applyInputPose(null);
  renderParams();
  renderSourcePanel();
  showNotice('无法开启摄像头', message, {
    actionLabel: '重试',
    action: openCamera,
    countText: '摄像头不可用',
  });
  toast('无法开启摄像头');
}

async function openCamera() {
  if (state.cameraActive || state.cameraStartingPromise) return;
  cameraSession += 1;
  const session = cameraSession;
  state.inputMode = 'camera';
  state.inputState = 'camera-starting';
  state.errorMessage = null;
  state.locked = false;
  state.cameraHasFace = false;
  state.vector = makeVector(0);
  state.baseVector = makeVector(0);
  clearPreviewImage();
  applyInputPose(null);
  renderParams();
  renderSourcePanel();
  clearResultsForNewInput('正在开启摄像头…', '请允许浏览器访问摄像头，画面只在本机处理。', {
    countText: '摄像头开启中',
  });

  if (!navigator.mediaDevices?.getUserMedia) {
    showCameraError('当前浏览器不支持摄像头访问。');
    return;
  }

  const request = (async () => {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
    } catch (error) {
      if (session !== cameraSession || state.inputMode !== 'camera') return;
      showCameraError(cameraErrorMessage(error));
      return;
    }
    if (session !== cameraSession || state.inputMode !== 'camera') {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    state.cameraStream = stream;
    state.cameraActive = true;
    const video = $('cameraVideo');
    video.srcObject = stream;
    video.muted = true;
    try { await video.play(); } catch { /* 部分浏览器需要用户再次点击播放 */ }

    if (session !== cameraSession || state.inputMode !== 'camera') {
      stopCameraStream();
      state.cameraActive = false;
      return;
    }
    renderSourcePanel();

    const ready = await ensureDetector();
    if (session !== cameraSession || state.inputMode !== 'camera') return;
    if (!ready) {
      showCameraError(state.errorMessage || '人脸识别引擎不可用');
      return;
    }

    state.inputState = 'camera-live';
    state.cameraHasFace = false;
    state.cameraLastDetectAt = 0;
    state.locked = false;
    renderSourcePanel();
    showNotice('等待截取当前表情', '先正对摄像头，点击「截取当前表情」固定画面和参数，或先锁定参数再检索。', {
      countText: '实时识别中',
    });
    startCameraLoop();
  })();

  state.cameraStartingPromise = request;
  try {
    await request;
  } finally {
    if (state.cameraStartingPromise === request) state.cameraStartingPromise = null;
  }
}

function stopCameraForInputChange() {
  cameraSession += 1;
  stopCameraLoop();
  stopCameraStream();
  state.cameraActive = false;
  state.cameraHasFace = false;
  state.cameraStartingPromise = null;
}

function closeCamera() {
  const preserveSnapshot = state.inputState === 'camera-frozen';
  stopCameraLoop();
  stopCameraStream();
  state.cameraActive = false;
  state.cameraHasFace = false;
  state.cameraStartingPromise = null;

  if (preserveSnapshot) {
    state.inputState = 'camera-frozen';
    state.locked = true;
    renderSourcePanel();
    return;
  }

  clearPreviewImage();
  state.inputState = 'empty';
  state.locked = false;
  state.vector = makeVector(0);
  state.baseVector = makeVector(0);
  applyInputPose(null);
  renderParams();
  renderSourcePanel();
  clearResultsForNewInput('摄像头已关闭', '当前没有可用表情；点击「开启摄像头」重新开始。', {
    countText: '按相似度排序',
  });
}

function handleCameraDetection(result) {
  if (!result) {
    setStatus('实时识别暂时失败，请重试', true);
    return;
  }
  state.cameraHasFace = result.faceCount > 0;

  if (result.faceCount > 0) {
    if (!state.locked) {
      state.vector = copyVector(result.blendshapeVector);
      state.baseVector = state.vector.slice();
      state.pose = normalizePose(result.pose);
      state.initialPose = state.pose;
      if (state.angle !== 'custom') resetAngleSliders();
      if ($('parameters').open) syncParamRows();
    }
  } else if (!state.locked) {
    state.vector = makeVector(0);
    state.baseVector = makeVector(0);
    state.pose = null;
    state.initialPose = null;
    if (state.angle !== 'custom') resetAngleSliders();
    if ($('parameters').open) syncParamRows();
  }

  updateStatusForCurrentState();
  updateLockButton();
}

function startCameraLoop() {
  stopCameraLoop();
  if (!state.cameraActive || state.inputMode !== 'camera' || state.inputState !== 'camera-live' || state.locked) return;

  const tick = async () => {
    if (!state.cameraActive || state.inputMode !== 'camera' || state.inputState !== 'camera-live' || state.locked) {
      state.cameraRaf = null;
      return;
    }
    const now = Date.now();
    if (now - state.cameraLastDetectAt >= APP_CONFIG.DETECT_INTERVAL_MS && !state.cameraDetectBusy) {
      state.cameraLastDetectAt = now;
      state.cameraDetectBusy = true;
      let result = null;
      try {
        result = await faceDetector.detectVideoFrame($('cameraVideo'), performance.now());
      } finally {
        state.cameraDetectBusy = false;
      }
      if (!state.cameraActive || state.inputMode !== 'camera' || state.inputState !== 'camera-live' || state.locked) {
        state.cameraRaf = null;
        return;
      }
      handleCameraDetection(result);
    }
    state.cameraRaf = requestAnimationFrame(tick);
  };
  state.cameraRaf = requestAnimationFrame(tick);
}

function captureCamera() {
  if (!state.cameraActive) {
    toast('请先开启摄像头');
    return;
  }
  if (state.inputState !== 'camera-live') return;
  if (!state.cameraHasFace) {
    toast('未检测到人脸，请正对摄像头后重试');
    return;
  }
  const video = $('cameraVideo');
  if (video.readyState < 2 || !video.videoWidth) {
    toast('摄像头画面尚未就绪');
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    toast('当前浏览器无法截取摄像头画面');
    return;
  }
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const snapshot = canvas.toDataURL('image/jpeg', 0.92);

  const wasLocked = state.locked;
  stopCameraLoop();
  revokeObjectUrl();
  state.queryImg = snapshot;
  state.queryId = null;
  state.cameraHasFace = true;
  if (!wasLocked) {
    state.baseVector = state.vector.slice();
  }
  state.inputState = 'camera-frozen';
  state.locked = true;
  state.multipleFaces = false;
  state.initialPose = state.pose;
  state.angle = 'any';
  resetAngleSliders();
  syncAngleUI();
  renderParams();
  renderSourcePanel();
  clearResultsForNewInput('已截取当前表情', '当前使用已截取画面与锁定参数；点击「查找参考图」检索，点击「重新截取」可继续实时识别。', {
    countText: '按相似度排序',
  });
  toast('已截取当前表情，参数已锁定');
}

function recaptureCamera() {
  if (state.inputState !== 'camera-frozen') return;
  stopCameraLoop();
  state.queryImg = null;
  revokeObjectUrl();
  state.queryId = null;
  state.inputState = 'camera-live';
  state.locked = false;
  state.cameraHasFace = false;
  state.vector = makeVector(0);
  state.baseVector = makeVector(0);
  state.pose = null;
  state.initialPose = null;
  state.angle = 'any';
  resetAngleSliders();
  syncAngleUI();
  renderParams();
  renderSourcePanel();
  clearResultsForNewInput('实时预览中', '请正对摄像头，调整好姿势后点击「截取当前表情」。', {
    countText: '实时识别中',
  });

  if (state.cameraActive) {
    startCameraLoop();
  } else {
    openCamera();
  }
}

/* -------------------------------------------------------------------------- */
/* 清除、切换输入、检索过滤                                                     */
/* -------------------------------------------------------------------------- */

function resetInputState({ keepManual = false } = {}) {
  stopCameraForInputChange();
  clearPreviewImage();
  state.locked = false;
  state.errorMessage = null;
  state.vector = makeVector(0);
  state.baseVector = makeVector(0);
  state.inputState = keepManual ? 'manual' : 'empty';
  applyInputPose(null);
}

function switchInputMode(nextMode) {
  if (!['upload', 'camera', 'manual'].includes(nextMode) || nextMode === state.inputMode) return;
  if (state.cameraActive || state.inputState === 'camera-frozen') stopCameraForInputChange();
  state.inputMode = nextMode;
  resetInputState({ keepManual: nextMode === 'manual' });
  $('parameters').open = false;
  $('preciseAngles').open = false;
  renderParams();
  renderSourcePanel();

  if (nextMode === 'manual') {
    clearResultsForNewInput('手动输入', '展开参数调整，按眉部、眼部、鼻部、面颊、嘴部构建表情；初始参数为全 0。', {
      countText: '按相似度排序',
    });
  } else if (nextMode === 'camera') {
    clearResultsForNewInput('摄像头未开启', '点击「开启摄像头」，由你主动开启摄像头后截取当前表情。', {
      countText: '按相似度排序',
    });
  } else {
    clearResultsForNewInput('等待输入', '上传或拖入一张真人表情照片，识别后由你点击「查找参考图」。', {
      countText: '按相似度排序',
    });
  }
}

function clearCurrentInput() {
  const wasManual = state.inputMode === 'manual';
  resetInputState({ keepManual: wasManual });
  renderParams();
  renderSourcePanel();
  if (wasManual) {
    clearResultsForNewInput('手动参数已清零', '展开参数调整重新构建表情，或上传图片 / 开启摄像头。', {
      countText: '按相似度排序',
    });
  } else {
    clearResultsForNewInput('还没有当前表情', '请先选择图片、摄像头或手动输入，再点击「查找参考图」。', {
      countText: '按相似度排序',
    });
  }
}

function resetFilters(options = {}) {
  state.mode = 'all';
  state.selected = new Set(['mouth']);
  state.weights = Object.fromEntries(SEARCH_REGION_ORDER.map((key) => [key, 1]));
  state.angle = 'any';
  state.threshold = 0;
  $('threshold').value = '0';
  $('thresholdVal').textContent = '0%';
  $('regional').hidden = true;
  activate($('searchMode'), 'button', (button) => button.dataset.search === 'all');
  resetAngleSliders();
  syncAngleUI();
  renderRegionControls();
  if (options.toast !== false) toast('已重置全部筛选条件');
}

function resetVectorToBase() {
  if (state.inputMode === 'camera' && state.inputState === 'camera-live' && !state.locked) {
    setLocked(true, { silent: true });
  }
  state.vector = state.baseVector.slice();
  syncParamRows();
  toast(state.inputMode === 'manual' ? '已恢复初始参数（全 0）' : '已恢复识别值');
}

function hasSearchableInput() {
  if (state.inputMode === 'upload') return state.inputState === 'ready-image';
  if (state.inputMode === 'manual') return state.inputState === 'manual';
  if (state.inputMode === 'camera') {
    if (state.inputState === 'camera-frozen') return true;
    if (state.inputState === 'camera-live' && state.locked) return true;
  }
  return false;
}

function explainMissingInput() {
  const title = '还没有可用表情';
  if (state.inputMode === 'upload') {
    if (state.inputState === 'loading-image') {
      toast('图片正在识别，请稍候');
      return;
    }
    if (state.inputState === 'noface' || state.inputState === 'error') {
      showNotice('当前没有可用表情', '请更换一张清晰、正面的真人表情照片后再检索。', {
        actionLabel: '更换图片',
        action: () => $('file').click(),
      });
      return;
    }
    showNotice(title, '请先上传或拖入一张真人表情照片。', {
      actionLabel: '上传图片',
      action: () => $('file').click(),
    });
    return;
  }
  if (state.inputMode === 'camera') {
    if (state.inputState === 'camera-starting') {
      toast('摄像头正在开启，请稍候');
      return;
    }
    if (state.inputState === 'camera-live') {
      if (!state.cameraHasFace) {
        toast('尚未检测到人脸，请正对摄像头');
      } else {
        toast('请先点击「截取当前表情」或「锁定参数」，固定本次表情后再检索');
      }
      return;
    }
    if (state.inputState === 'camera-frozen') return;
    if (state.inputState === 'error') {
      showNotice('摄像头不可用', state.errorMessage || '请检查摄像头权限后重试。', {
        actionLabel: '重试',
        action: openCamera,
      });
      return;
    }
    showNotice(title, '请先开启摄像头并截取当前表情，或改用图片 / 手动输入。', {
      actionLabel: '开启摄像头',
      action: openCamera,
    });
    return;
  }
  showNotice(title, '请使用手动参数构建表情，或切换到图片 / 摄像头输入。');
}

function validateLocalSearch() {
  if (state.mode !== 'local') return true;
  if (!state.selected.size || [...state.selected].every((key) => Number(state.weights[key]) === 0)) {
    toast('请至少选择一个权重大于 0 的部位');
    return false;
  }
  return true;
}

function buildSearchPayload() {
  const mode = state.mode === 'local' ? 'partial' : 'overall';
  const angle = angleFilterForBackend();
  const options = {
    mode,
    minSimilarity: Number($('threshold').value) / 100,
    limit: Number($('countLimit').value),
    sort: 'similarity-desc',
  };
  if (mode === 'partial') {
    options.regions = [...state.selected];
    options.regionWeights = Object.fromEntries([...state.selected].map((key) => [key, Number(state.weights[key])]));
  }
  if (angle) options.angle = angle;

  const query = {
    parameters: state.vector.map((value) => (typeof value === 'number' && Number.isFinite(value) ? value : null)),
    pose: state.pose ? { yaw: state.pose.yaw, pitch: state.pose.pitch, roll: state.pose.roll } : null,
  };
  return { query, options };
}

function renderAppliedTags() {
  const tags = $('applied');
  tags.replaceChildren();
  const labels = [];
  if (state.mode === 'all') labels.push('整体相似');
  else {
    labels.push(`局部：${[...state.selected].map((key) => `${SEARCH_REGION_LABELS[key]} ${Number(state.weights[key]).toFixed(1)}`).join('、')}`);
  }
  const angleLabel = appliedAngleLabel();
  if (angleLabel) labels.push(angleLabel);
  if (Number($('threshold').value) > 0) labels.push(`最低 ${$('threshold').value}%`);
  for (const label of labels) {
    const tag = document.createElement('b');
    tag.textContent = label;
    tags.append(tag);
  }
}

async function runSearch() {
  if (state.busy) return;

  if (!hasSearchableInput()) {
    explainMissingInput();
    return;
  }
  if (!validateLocalSearch()) return;

  const seq = ++state.searchSeq;
  const payload = buildSearchPayload();
  state.lastSearch = payload;
  renderAppliedTags();
  state.busy = true;
  setSearchBusy(true);
  state.results = [];
  state.resultIndex = 0;
  showNotice('正在检索…', '正在向本机检索服务请求参考图，请稍候。', { countText: '检索中…' });

  const response = await faceSearchService.search(payload.query, payload.options);
  if (seq !== state.searchSeq) return;
  state.busy = false;
  setSearchBusy(false);

  if (!response || response.status !== 'ok') {
    const message = response?.meta?.message || '检索服务返回异常。';
    const connectionIssue = /无法连接|超时|Failed to fetch|NetworkError/i.test(message);
    if (connectionIssue) $('libraryInfo').textContent = '本地检索服务未连接';
    showNotice(connectionIssue ? '无法连接本地检索服务' : '检索失败', message, {
      actionLabel: '重试检索',
      action: runSearch,
      countText: '检索失败',
    });
    return;
  }

  let results = Array.isArray(response.results) ? response.results.slice() : [];
  results = results.filter((item) => {
    if (state.queryId && item.assetId === state.queryId) return false;
    if (!state.queryId && Number(item.score) >= 0.9999) return false;
    return true;
  });
  results.sort((a, b) => Number(b.score) - Number(a.score));
  results = results.map((item) => ({
    ...item,
    meta: ASSET_META[item.assetId] || null,
  }));

  if (!results.length) {
    showNotice('未找到符合条件的参考图', '尝试调整所选部位、角度或最低相似度后，再点击「查找参考图」。筛选条件不会被自动放宽。', {
      actionLabel: '重置筛选条件',
      action: () => {
        resetFilters({ toast: false });
        showNotice('筛选条件已重置', '当前表情仍在。点击「查找参考图」按新条件重新检索。', {
          countText: '按相似度排序',
        });
      },
      countText: '0 张结果',
    });
    return;
  }

  state.results = results;
  state.resultIndex = 0;
  renderResults();
  $('resultCount').textContent = `${results.length} 张结果 · 相似度降序`;
  if ($('libraryInfo').textContent === '本地检索服务未连接') refreshHealth();
}

/* -------------------------------------------------------------------------- */
/* 健康检查、事件绑定、初始化                                                     */
/* -------------------------------------------------------------------------- */

async function refreshHealth() {
  const base = String(APP_CONFIG.API_BASE || '').replace(/\/+$/, '');
  if (!base) {
    $('libraryInfo').textContent = '未配置检索后端';
    return;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const response = await fetch(`${base}/api/health`, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data?.status === 'ok') {
      $('libraryInfo').textContent = `素材库 ${data.librarySize ?? 0} 张`;
    } else {
      $('libraryInfo').textContent = '本地检索服务未连接';
    }
  } catch {
    $('libraryInfo').textContent = '本地检索服务未连接';
  }
}

function bindEvents() {
  $('sourceTabs').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-mode]');
    if (!button) return;
    switchInputMode(button.dataset.mode);
  });

  $('file').addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) receiveFile(file);
  });

  const preview = $('preview');
  preview.addEventListener('dragover', (event) => event.preventDefault());
  preview.addEventListener('drop', (event) => {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (file) receiveFile(file);
  });

  $('clear').addEventListener('click', clearCurrentInput);
  $('search').addEventListener('click', () => {
    runSearch();
    if (window.innerWidth < 701) document.querySelector('main').scrollIntoView({ behavior: 'smooth' });
  });

  $('lockToggle').addEventListener('click', () => setLocked(!state.locked));
  $('resetVector').addEventListener('click', resetVectorToBase);
  $('parameters').addEventListener('toggle', () => {
    if ($('parameters').open) syncParamRows();
  });

  $('preciseEnabled').addEventListener('change', (event) => {
    state.angle = event.target.checked ? 'custom' : 'any';
    syncAngleUI();
  });
  $('restorePose').addEventListener('click', () => {
    resetAngleSliders();
    toast('已恢复输入表情的角度');
  });

  $('searchMode').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-search]');
    if (!button) return;
    state.mode = button.dataset.search === 'local' ? 'local' : 'all';
    $('regional').hidden = state.mode !== 'local';
    activate($('searchMode'), 'button', (item) => item.dataset.search === state.mode);
  });

  $('threshold').addEventListener('input', (event) => {
    state.threshold = Number(event.target.value);
    $('thresholdVal').textContent = `${event.target.value}%`;
  });

  $('resetFilters').addEventListener('click', () => resetFilters());

  $('countLimit').addEventListener('change', (event) => {
    state.threshold = Number($('threshold').value);
    toast(`结果数量将在下次检索时使用（${event.target.value} 张）`, 2200);
  });

  for (const id of ['large', 'dense']) {
    $(id).addEventListener('click', () => {
      state.dense = id === 'dense';
      $('grid').classList.toggle('dense', state.dense);
      activate($('large').parentElement, 'button', (button) => button.id === id);
    });
  }

  $('photoDialog').addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' && state.resultIndex > 0) openPhoto(state.resultIndex - 1);
    if (event.key === 'ArrowRight' && state.resultIndex < state.results.length - 1) openPhoto(state.resultIndex + 1);
  });
  $('prev').addEventListener('click', () => openPhoto(state.resultIndex - 1));
  $('next').addEventListener('click', () => openPhoto(state.resultIndex + 1));
  $('zoom').addEventListener('click', () => {
    $('modalImage').classList.toggle('zoom');
    $('zoom').textContent = $('modalImage').classList.contains('zoom') ? '适应窗口' : '放大图片';
  });
  $('closeModal').addEventListener('click', () => $('photoDialog').close());
  $('aboutBtn').addEventListener('click', () => $('aboutDialog').showModal());

  window.addEventListener('beforeunload', () => {
    stopCameraForInputChange();
    revokeObjectUrl();
  });
}

export function initApp() {
  if (initialized) return;
  initialized = true;
  buildAngleControls();
  renderRegionControls();
  renderParams();
  renderSourcePanel();
  bindEvents();
  refreshHealth();
  clearResultsForNewInput('还没有检索结果', '选择图片、开启摄像头或手动调整表情参数后，点击「查找参考图」。', {
    countText: '按相似度排序',
  });

  if (typeof window !== 'undefined') {
    window.__AFRS_APP4__ = { state, runSearch, switchInputMode, clearCurrentInput };
    window.__AFRS_APP4_READY__ = true;
  }
}
