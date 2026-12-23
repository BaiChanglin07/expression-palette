/**
 * poseConfig —— 头部姿态换算与角度阈值（全站姿态约定集中于此，需求 5.2 / 8.3）
 *
 * 换算公式与 B 组 Python expression_features.py 的 matrix_to_euler_deg 一致：
 *   yaw   = asin(-R[2][0])
 *   pitch = atan2(R[2][1], R[2][2])
 *   roll  = atan2(R[1][0], R[0][0])
 * R 为面部变换矩阵左上 3×3。
 *
 * 方向约定（B 组已用 MAPIR 头部姿态数据集 + 旋转样例验证，2026-12-16）：
 *  - yaw：正值 = 头向画面右侧转（被拍者自身向左转）；负值 = 头向画面左侧转；
 *  - pitch：正值 = 低头（下巴向下）；负值 = 抬头；
 *  - roll：正值 = 画面内逆时针（头向画面左侧倾）；
 *  角度筛选的"偏左/偏右/仰视/俯视"均按上述画面方向解释（见 QUICK_POSE_PRESETS）。
 *  如后续产品统一改用另一套符号，只改 sign 配置与 QUICK_POSE_PRESETS（集中一处）。
 */

export const POSE_CONFIG = {
  unit: '度',
  sign: { yaw: 1, pitch: 1, roll: 1 }, // B 组角度验证后如需翻转，只改这里
};

const DEG = 180 / Math.PI;

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

/**
 * 把 MediaPipe tasks-vision 的 facialTransformationMatrix 换算成 {yaw,pitch,roll}（度）。
 * matrix 形如 { rows: 4, columns: 4, data: number[16] }，data 为列主序：
 * R[r][c] = data[c * 4 + r]（与 Python 侧按行主序读矩阵的公式一一对应）。
 * 矩阵缺失 / 非法时返回 null，界面上应显示「姿态估计未配置」（需求 12.15）。
 */
export function matrixToPoseDeg(matrix) {
  const d = matrix?.data;
  if (!Array.isArray(d) || d.length < 16) return null;
  try {
    const r20 = d[0 * 4 + 2];
    const r21 = d[1 * 4 + 2];
    const r22 = d[2 * 4 + 2];
    const r10 = d[0 * 4 + 1];
    const r00 = d[0 * 4 + 0];
    const yaw = (Math.asin(clamp(-r20, -1, 1)) * DEG) * POSE_CONFIG.sign.yaw;
    const pitch = (Math.atan2(r21, r22) * DEG) * POSE_CONFIG.sign.pitch;
    const roll = (Math.atan2(r10, r00) * DEG) * POSE_CONFIG.sign.roll;
    return { yaw, pitch, roll };
  } catch {
    return null;
  }
}

/**
 * 角度快捷选项阈值（需求 8.3 起始值，待 C 组角度分类对齐后可调整）：
 *  正面       |yaw|≤15、|pitch|≤15、|roll|≤15
 *  偏左（画面左）  -45≤yaw<-15，|pitch|≤15、|roll|≤15
 *  偏右（画面右）  15<yaw≤45，|pitch|≤15、|roll|≤15
 *  仰视（抬头）    -45≤pitch<-15，|yaw|≤15
 *  俯视（低头）    15<pitch≤45，|yaw|≤15
 * 符号依据见文件头说明（yaw 正值=画面右，pitch 正值=低头）。
 */
export const QUICK_POSE_PRESETS = {
  front: { key: 'front', label: '正面', yaw: [-15, 15], pitch: [-15, 15], roll: [-15, 15] },
  left: { key: 'left', label: '偏左', yaw: [-45, -15], pitch: [-15, 15], roll: [-15, 15] },
  right: { key: 'right', label: '偏右', yaw: [15, 45], pitch: [-15, 15], roll: [-15, 15] },
  up: { key: 'up', label: '仰视', yaw: [-15, 15], pitch: [-45, -15], roll: [-180, 180] },
  down: { key: 'down', label: '俯视', yaw: [-15, 15], pitch: [15, 45], roll: [-180, 180] },
};

/** 清除角度筛选时恢复的默认范围（等于不做姿态限制） */
export const DEFAULT_ANGLE_FILTER = {
  yaw: [-90, 90],
  pitch: [-90, 90],
  roll: [-180, 180],
  tolerance: 10,
  unknownPolicy: 'exclude', // 姿态未知素材：exclude=排除 | include=保留
};

/** 姿态数值格式化：null → '—'，其余保留 1 位小数 */
export function formatPose(v) {
  return v == null ? '—' : `${v.toFixed(1)}°`;
}
