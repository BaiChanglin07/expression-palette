/**
 * demoFaceAssets —— 本地演示素材元数据（isDemo: true，界面持续显示「演示素材」徽标）
 *
 * 说明（需求 7.4 / 十四）：
 *  - 图片为本地占位 SVG（assets/faces/demo-0x.svg，非真人照片），不得宣称为正式素材库；
 *  - 52 维参数参考 B 组样例 JSON（phase1/B_mediapipe/samples）的真实数值量级改造，
 *    用于演示数据结构与缺失维度处理（null），不代表真实检索性能；
 *  - 键名使用 B 组 blendshape 名称，顺序见 blendshapeSpec.BLENDSHAPE_ORDER；
 *  - 替换真实素材：将授权图片放入 assets/faces/ 并按同样结构新增记录（见 README），
 *    或由 C/D 组通过后端素材接口提供（faceAssetRepository.init 切换数据源）。
 */

import { BLENDSHAPE_ORDER } from '../constants/blendshapeSpec.js';

/** 全 0 基线 + 覆盖指定维度（未写到的维度为 0，写 null 表示该维数据缺失） */
function V(overrides = {}) {
  const p = {};
  for (const n of BLENDSHAPE_ORDER) p[n] = 0;
  return Object.assign(p, overrides);
}

const DEMO_SOURCE = '演示素材（本地占位图，参数量级参考 B 组样例 JSON）';

export const DEMO_FACE_ASSETS = [
  {
    id: 'demo-01',
    imageUrl: 'assets/faces/demo-01.svg',
    source: DEMO_SOURCE,
    license: '演示',
    parameters: V({ _neutral: 0.02, jawOpen: 0.04, mouthClose: 0.06, eyeBlinkLeft: 0.1, eyeBlinkRight: 0.12 }),
    pose: { yaw: 0, pitch: 0, roll: 0 },
    tags: ['中性', '正视'],
    isDemo: true,
  },
  {
    id: 'demo-02',
    imageUrl: 'assets/faces/demo-02.svg',
    source: DEMO_SOURCE,
    license: '演示',
    parameters: V({
      mouthSmileLeft: 0.55, mouthSmileRight: 0.52, cheekSquintLeft: 0.24, cheekSquintRight: 0.21,
      eyeSquintLeft: 0.18, eyeSquintRight: 0.16, browOuterUpLeft: 0.08, browOuterUpRight: 0.07,
      jawOpen: 0.06, mouthDimpleLeft: 0.15, mouthDimpleRight: 0.13,
    }),
    pose: { yaw: 2, pitch: -3, roll: 0 },
    tags: ['微笑'],
    isDemo: true,
  },
  {
    id: 'demo-03',
    imageUrl: 'assets/faces/demo-03.svg',
    source: DEMO_SOURCE,
    license: '演示',
    parameters: V({
      jawOpen: 0.52, mouthSmileLeft: 0.86, mouthSmileRight: 0.9, cheekSquintLeft: 0.5, cheekSquintRight: 0.52,
      eyeSquintLeft: 0.55, eyeSquintRight: 0.5, browOuterUpLeft: 0.24, browOuterUpRight: 0.26,
      mouthStretchLeft: 0.38, mouthStretchRight: 0.4, mouthLowerDownLeft: 0.34, mouthLowerDownRight: 0.36,
      jawForward: 0.1, mouthFunnel: 0.08,
    }),
    pose: { yaw: 0, pitch: -6, roll: 2 },
    tags: ['大笑'],
    isDemo: true,
  },
  {
    id: 'demo-04',
    imageUrl: 'assets/faces/demo-04.svg',
    source: DEMO_SOURCE,
    license: '演示',
    parameters: V({
      browOuterUpLeft: 0.72, browOuterUpRight: 0.75, browInnerUp: 0.35,
      eyeWideLeft: 0.8, eyeWideRight: 0.82, jawOpen: 0.58,
      mouthLowerDownLeft: 0.5, mouthLowerDownRight: 0.52, eyeLookDownLeft: 0.2, eyeLookDownRight: 0.22,
    }),
    pose: { yaw: 0, pitch: -4, roll: 0 },
    tags: ['惊讶'],
    isDemo: true,
  },
  {
    id: 'demo-05',
    imageUrl: 'assets/faces/demo-05.svg',
    source: DEMO_SOURCE,
    license: '演示',
    parameters: V({
      browDownLeft: 0.68, browDownRight: 0.72, eyeSquintLeft: 0.4, eyeSquintRight: 0.38,
      mouthPressLeft: 0.42, mouthPressRight: 0.4, noseSneerLeft: 0.2, noseSneerRight: 0.18,
      jawForward: 0.12, mouthFrownLeft: 0.12, mouthFrownRight: 0.14,
    }),
    pose: { yaw: -5, pitch: 4, roll: 0 },
    tags: ['皱眉'],
    isDemo: true,
  },
  {
    id: 'demo-06',
    imageUrl: 'assets/faces/demo-06.svg',
    source: DEMO_SOURCE,
    license: '演示',
    parameters: V({
      browInnerUp: 0.48, browOuterUpLeft: 0.14, browOuterUpRight: 0.12,
      mouthFrownLeft: 0.45, mouthFrownRight: 0.42, mouthShrugUpper: 0.2,
      eyeSquintLeft: 0.12, eyeSquintRight: 0.1, jawOpen: 0.04,
    }),
    pose: { yaw: 6, pitch: 5, roll: -4 },
    tags: ['忧伤'],
    isDemo: true,
  },
  {
    id: 'demo-07',
    imageUrl: 'assets/faces/demo-07.svg',
    source: DEMO_SOURCE,
    license: '演示',
    parameters: V({
      noseSneerLeft: 0.62, noseSneerRight: 0.58, mouthFrownLeft: 0.35, mouthPressRight: 0.2,
      eyeSquintLeft: 0.3, eyeSquintRight: 0.25, browDownLeft: 0.26, browDownRight: 0.22,
      mouthUpperUpLeft: 0.3, mouthUpperUpRight: 0.28,
    }),
    pose: null, // 姿态未知素材：角度筛选默认排除（可在筛选面板改为保留）
    tags: ['皱鼻', '撇嘴'],
    isDemo: true,
  },
  {
    id: 'demo-08',
    imageUrl: 'assets/faces/demo-08.svg',
    source: DEMO_SOURCE,
    license: '演示',
    parameters: V({
      eyeBlinkLeft: 0.92, eyeBlinkRight: 0.94, mouthSmileLeft: 0.7, mouthSmileRight: 0.72,
      cheekSquintLeft: 0.42, cheekSquintRight: 0.4, mouthDimpleLeft: 0.2, mouthDimpleRight: 0.18,
      // 数据缺失演示：以下维度记 null，检索/对比时不得当作 0（需求 8.1）
      noseSneerLeft: null, noseSneerRight: null, browOuterUpLeft: null, browOuterUpRight: null,
    }),
    pose: { yaw: 0, pitch: 0, roll: 0 },
    tags: ['闭眼', '微笑'],
    isDemo: true,
  },
];
