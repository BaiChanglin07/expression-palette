/**
 * blendshapeSpec —— 52 项 blendshape 常量模块（全站唯一真值来源）
 *
 * 顺序来源：B 组接口文件 phase1/B_mediapipe/expression_features.py 的 BLENDSHAPE_NAMES
 * （与官方 MediaPipe Face Landmarker 输出一致，schema_version 1.1）。
 * 硬性约定（需求 5.2 / 6.1）：
 *  - MediaPipe 返回的 categories 必须按 categoryName 映射到这份顺序，禁止按下标取值；
 *  - 某维度缺失时记 null，不补 0 冒充检测值；
 *  - 取值范围 0~1 为模型原始输出，不做任何二次归一化；内部保留 float，界面显示两位小数。
 * 修改本顺序会导致已有数据全部失效，务必不要改。
 */

export const SPEC_VERSION = 'blendshape-order-v1';

/** 52 项固定顺序（B 组 blendshape_order，勿改） */
export const BLENDSHAPE_ORDER = [
  '_neutral',
  'browDownLeft',
  'browDownRight',
  'browInnerUp',
  'browOuterUpLeft',
  'browOuterUpRight',
  'cheekPuff',
  'cheekSquintLeft',
  'cheekSquintRight',
  'eyeBlinkLeft',
  'eyeBlinkRight',
  'eyeLookDownLeft',
  'eyeLookDownRight',
  'eyeLookInLeft',
  'eyeLookInRight',
  'eyeLookOutLeft',
  'eyeLookOutRight',
  'eyeLookUpLeft',
  'eyeLookUpRight',
  'eyeSquintLeft',
  'eyeSquintRight',
  'eyeWideLeft',
  'eyeWideRight',
  'jawForward',
  'jawLeft',
  'jawOpen',
  'jawRight',
  'mouthClose',
  'mouthDimpleLeft',
  'mouthDimpleRight',
  'mouthFrownLeft',
  'mouthFrownRight',
  'mouthFunnel',
  'mouthLeft',
  'mouthLowerDownLeft',
  'mouthLowerDownRight',
  'mouthPressLeft',
  'mouthPressRight',
  'mouthPucker',
  'mouthRight',
  'mouthRollLower',
  'mouthRollUpper',
  'mouthShrugLower',
  'mouthShrugUpper',
  'mouthSmileLeft',
  'mouthSmileRight',
  'mouthStretchLeft',
  'mouthStretchRight',
  'mouthUpperUpLeft',
  'mouthUpperUpRight',
  'noseSneerLeft',
  'noseSneerRight',
];

/** 中文释义（Left/Right 指被拍者本人左右，不是画面左右） */
const CN_LABELS = {
  _neutral: '中性基准',
  browDownLeft: '左眉下压',
  browDownRight: '右眉下压',
  browInnerUp: '眉间上抬',
  browOuterUpLeft: '左眉上抬',
  browOuterUpRight: '右眉上抬',
  cheekPuff: '鼓腮',
  cheekSquintLeft: '左面颊收紧',
  cheekSquintRight: '右面颊收紧',
  eyeBlinkLeft: '左眼闭合',
  eyeBlinkRight: '右眼闭合',
  eyeLookDownLeft: '左眼向下看',
  eyeLookDownRight: '右眼向下看',
  eyeLookInLeft: '左眼向内看',
  eyeLookInRight: '右眼向内看',
  eyeLookOutLeft: '左眼向外看',
  eyeLookOutRight: '右眼向外看',
  eyeLookUpLeft: '左眼向上看',
  eyeLookUpRight: '右眼向上看',
  eyeSquintLeft: '左眼眯起',
  eyeSquintRight: '右眼眯起',
  eyeWideLeft: '左眼睁大',
  eyeWideRight: '右眼睁大',
  jawForward: '下颌前伸',
  jawLeft: '下颌左移',
  jawOpen: '张口',
  jawRight: '下颌右移',
  mouthClose: '闭唇',
  mouthDimpleLeft: '左嘴角内收',
  mouthDimpleRight: '右嘴角内收',
  mouthFrownLeft: '左嘴角下压',
  mouthFrownRight: '右嘴角下压',
  mouthFunnel: '撮唇',
  mouthLeft: '嘴角左移',
  mouthLowerDownLeft: '左下唇下沉',
  mouthLowerDownRight: '右下唇下沉',
  mouthPressLeft: '左唇收紧',
  mouthPressRight: '右唇收紧',
  mouthPucker: '嘟嘴',
  mouthRight: '嘴角右移',
  mouthRollLower: '下唇内卷',
  mouthRollUpper: '上唇内卷',
  mouthShrugLower: '下唇上耸',
  mouthShrugUpper: '上唇上耸',
  mouthSmileLeft: '左嘴角上扬',
  mouthSmileRight: '右嘴角上扬',
  mouthStretchLeft: '左嘴角拉伸',
  mouthStretchRight: '右嘴角拉伸',
  mouthUpperUpLeft: '左上唇上抬',
  mouthUpperUpRight: '右上唇上抬',
  noseSneerLeft: '左皱鼻',
  noseSneerRight: '右皱鼻',
};

/**
 * 区域归属：由固定前缀表生成（需求 8.2），禁止在界面手写名称列表。
 * _neutral 不属于任何区域（基础权重为 0）。
 */
const REGION_PREFIX_TABLE = [
  { region: 'brow', prefixes: ['brow'] },             // 5 项
  { region: 'eye', prefixes: ['eye'] },              // 14 项（含 eyeLook* 8 项）
  { region: 'nose', prefixes: ['nose'] },            // 2 项
  { region: 'mouth', prefixes: ['mouth', 'jaw'] },   // mouth* 23 项 + jaw* 4 项
  { region: 'cheek', prefixes: ['cheek'] },          // 3 项
];

export const REGIONS = [
  { key: 'brow', label: '眉部' },
  { key: 'eye', label: '眼部' },
  { key: 'nose', label: '鼻部' },
  { key: 'mouth', label: '嘴部' },
  { key: 'cheek', label: '面颊' },
];

/** 单个维度所属区域；_neutral 与未知名称返回 null */
export function regionOf(name) {
  if (name === '_neutral') return null;
  for (const rule of REGION_PREFIX_TABLE) {
    if (rule.prefixes.some((p) => name.startsWith(p))) return rule.region;
  }
  return null;
}

/** 每个区域包含的维度集合（由顺序表 + 前缀表自动生成） */
export const REGION_DIMS = {};
for (const r of REGIONS) {
  REGION_DIMS[r.key] = BLENDSHAPE_ORDER.filter((n) => regionOf(n) === r.key);
}

/** 参数基础权重：视线 eyeLook* 8 项不参与检索（权重 0）、_neutral = 0，其余 = 1.0（与 C/D 的 43 项口径一致） */
export function baseWeightOf(name) {
  if (name === '_neutral') return 0;
  if (name.startsWith('eyeLook')) return 0;
  return 1.0;
}

/** 全部 52 项规格（含索引、中文、区域、基础权重） */
export const BLENDSHAPE_SPECS = BLENDSHAPE_ORDER.map((name, index) => ({
  index,
  name,
  cn: CN_LABELS[name] ?? name,
  region: regionOf(name),
  baseWeight: baseWeightOf(name),
}));

/**
 * 界面常用条目分组 A~E（需求 6.1，默认展开）。
 * 条目只是编辑入口；searchParameters 始终是完整 52 维。
 */
export const UI_GROUPS = [
  { key: 'A', label: '眉部动作', dims: ['browOuterUpLeft', 'browOuterUpRight', 'browInnerUp', 'browDownLeft', 'browDownRight'] },
  { key: 'B', label: '眼部动作', dims: ['eyeWideLeft', 'eyeWideRight', 'eyeBlinkLeft', 'eyeBlinkRight', 'eyeSquintLeft', 'eyeSquintRight'] },
  { key: 'C', label: '鼻部动作', dims: ['noseSneerLeft', 'noseSneerRight'] },
  { key: 'D', label: '嘴部动作', dims: ['jawOpen', 'mouthSmileLeft', 'mouthSmileRight', 'mouthFrownLeft', 'mouthFrownRight', 'mouthPressLeft', 'mouthPressRight', 'mouthPucker'] },
  { key: 'E', label: '面颊动作', dims: ['cheekPuff', 'cheekSquintLeft', 'cheekSquintRight'] },
];

/** 常用条目合集（24 项），用于对比弹窗默认展示 */
export const COMMON_DIMS = UI_GROUPS.flatMap((g) => g.dims);

export const NEUTRAL_DIM_NOTE = '模型基准分量，不是情绪或概率';

/** 生成一个 52 维向量；fill 传 0（手动默认）或 null（未检测） */
export function makeVector(fill = 0) {
  return BLENDSHAPE_ORDER.map(() => fill);
}

/** 52 维数组 → {名称: 值} 对象 */
export function vectorToObject(vec) {
  const obj = {};
  BLENDSHAPE_ORDER.forEach((name, i) => { obj[name] = vec?.[i] ?? null; });
  return obj;
}

/** {名称: 值} 对象 → 按固定顺序的 52 维数组；缺失维度记 null，不补 0 */
export function objectToVector(obj) {
  return BLENDSHAPE_ORDER.map((name) => {
    const v = obj?.[name];
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  });
}

/** 界面显示：保留两位小数；null 显示 — */
export function formatValue(v) {
  return v == null ? '—' : v.toFixed(2);
}
