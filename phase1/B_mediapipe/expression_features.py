"""MediaPipe Face Landmarker 表情特征提取核心模块（第一阶段 B 组技术验证）。

职责：
1. 封装 FaceLandmarker 的创建（图片 / 视频 / 摄像头实时流三种模式）；
2. 把一次检测结果整理成「固定顺序的 52 维表情向量 + 可读字典」；
3. 提供 JSON 序列化、跨帧平滑、粗粒度表情标签等工具函数，供 C/D 组复用。

为什么强调「固定顺序」：
blendshape 在 MediaPipe 里是 Category 列表，只有 category_name 和 score，
没有可靠的顺序保证。本模块用 BLENDSHAPE_NAMES 作为唯一的真值顺序，
所有向量都按这个顺序拼装，因此 B/C/D 三方的向量可以直接比距离。
修改这个顺序会让已有数据全部失效，务必不要改。

依赖：mediapipe>=0.10.9（含 tasks.vision.FaceLandmarker）、opencv-python、numpy
"""

from __future__ import annotations

import json
import math
import time
from dataclasses import dataclass
from pathlib import Path

import numpy as np

import mediapipe as mp
from mediapipe.tasks import python as mp_tasks
from mediapipe.tasks.python import vision

SCHEMA_VERSION = "1.1"

# MediaPipe Face Landmarker 输出的 52 个 blendshape，顺序与官方模型输出一致。
# 前 48 个是 ARKit 兼容的人脸动作单元，后 4 个是 _neutral 与左右成对的口部动作。
BLENDSHAPE_NAMES: tuple[str, ...] = (
    "_neutral",
    "browDownLeft",
    "browDownRight",
    "browInnerUp",
    "browOuterUpLeft",
    "browOuterUpRight",
    "cheekPuff",
    "cheekSquintLeft",
    "cheekSquintRight",
    "eyeBlinkLeft",
    "eyeBlinkRight",
    "eyeLookDownLeft",
    "eyeLookDownRight",
    "eyeLookInLeft",
    "eyeLookInRight",
    "eyeLookOutLeft",
    "eyeLookOutRight",
    "eyeLookUpLeft",
    "eyeLookUpRight",
    "eyeSquintLeft",
    "eyeSquintRight",
    "eyeWideLeft",
    "eyeWideRight",
    "jawForward",
    "jawLeft",
    "jawOpen",
    "jawRight",
    "mouthClose",
    "mouthDimpleLeft",
    "mouthDimpleRight",
    "mouthFrownLeft",
    "mouthFrownRight",
    "mouthFunnel",
    "mouthLeft",
    "mouthLowerDownLeft",
    "mouthLowerDownRight",
    "mouthPressLeft",
    "mouthPressRight",
    "mouthPucker",
    "mouthRight",
    "mouthRollLower",
    "mouthRollUpper",
    "mouthShrugLower",
    "mouthShrugUpper",
    "mouthSmileLeft",
    "mouthSmileRight",
    "mouthStretchLeft",
    "mouthStretchRight",
    "mouthUpperUpLeft",
    "mouthUpperUpRight",
    "noseSneerLeft",
    "noseSneerRight",
)

NUM_BLENDSHAPES = len(BLENDSHAPE_NAMES)  # 52
NUM_LANDMARKS = 478  # 468 个面部网格点 + 10 个虹膜点

DEFAULT_MODEL_PATH = Path(__file__).resolve().parent / "models" / "face_landmarker.task"
BASE_DIR = Path(__file__).resolve().parent
DEFAULT_SAMPLES_DIR = BASE_DIR / "samples"


# --------------------------------------------------------------------------- #
# 数据结构
# --------------------------------------------------------------------------- #
@dataclass
class FaceExpression:
    """单张人脸的检测结果。

    Attributes:
      face_index: 同一帧内的第几张脸（0 开始）。
      timestamp_ms: 该帧时间戳；图片模式固定为 0。
      scores: 52 个 blendshape 的 {名称: 分数} 字典，分数范围约 0~1。
      vector: 与 BLENDSHAPE_NAMES 同序的 float32 向量，长度为 52。
      landmarks: (478, 3) 的归一化坐标 [x, y, z]，不需要时可置 None。
      image_size: 原图尺寸 (width, height)，用于换算像素坐标。
    """

    face_index: int
    timestamp_ms: int
    scores: dict[str, float]
    vector: np.ndarray
    landmarks: np.ndarray | None = None
    image_size: tuple[int, int] | None = None
    pose_deg: dict[str, float] | None = None  # {"yaw", "pitch", "roll"}，来自面部变换矩阵

    # -- 便捷访问 -----------------------------------------------------------
    def top(self, k: int = 5) -> list[tuple[str, float]]:
        """返回分数最高的 k 个 blendshape（调试、日志、可视化都用它）。"""
        return sorted(self.scores.items(), key=lambda kv: kv[1], reverse=True)[:k]

    def get(self, name: str) -> float:
        return self.scores.get(name, 0.0)

    @property
    def bbox(self) -> tuple[float, float, float, float] | None:
        """关键点外接框，归一化坐标 (x, y, w, h)。"""
        if self.landmarks is None or len(self.landmarks) == 0:
            return None
        xy = self.landmarks[:, :2]
        x0, y0 = xy.min(axis=0)
        x1, y1 = xy.max(axis=0)
        return float(x0), float(y0), float(x1 - x0), float(y1 - y0)

    # -- 序列化 -------------------------------------------------------------
    def to_dict(
        self,
        ndigits: int = 4,
        include_vector: bool = True,
        include_landmarks: bool = False,
    ) -> dict:
        """转成 JSON 可序列化的 dict。

        include_landmarks=True 时文件会大很多（478*3 个 float），
        静态图/标注用途才建议打开；做检索时只需要 52 维向量。
        """
        item: dict = {
            "face_index": self.face_index,
            "blendshapes": {k: round(float(v), ndigits) for k, v in self.scores.items()},
        }
        if include_vector:
            item["blendshape_vector"] = [round(float(v), ndigits) for v in self.vector]
        bbox = self.bbox
        if bbox is not None:
            item["bbox_normalized"] = {
                "x": round(bbox[0], ndigits),
                "y": round(bbox[1], ndigits),
                "w": round(bbox[2], ndigits),
                "h": round(bbox[3], ndigits),
            }
        if include_landmarks and self.landmarks is not None:
            item["landmarks_normalized"] = np.round(self.landmarks, ndigits).tolist()
        if self.pose_deg is not None:
            item["pose_deg"] = {k: round(float(v), 2) for k, v in self.pose_deg.items()}
        return item


# --------------------------------------------------------------------------- #
# Landmarker 创建
# --------------------------------------------------------------------------- #
def resolve_model_path(model_path: str | Path | None = None) -> Path:
    """定位 .task 模型；默认用本目录 models/ 下的官方 float16 模型。"""
    path = Path(model_path) if model_path else DEFAULT_MODEL_PATH
    if not path.exists():
        raise FileNotFoundError(
            f"找不到模型文件：{path}\n"
            "请从 https://storage.googleapis.com/mediapipe-models/face_landmarker/"
            "face_landmarker/float16/1/face_landmarker.task 下载后放到 models/ 目录。"
        )
    return path


def create_landmarker(
    *,
    model_path: str | Path | None = None,
    running_mode: str = "IMAGE",
    num_faces: int = 1,
    min_face_detection_confidence: float = 0.5,
    min_face_presence_confidence: float = 0.5,
    min_tracking_confidence: float = 0.5,
    with_pose: bool = True,
    result_callback=None,
) -> vision.FaceLandmarker:
    """创建 FaceLandmarker。

    关键点：blendshape 默认是关闭的，必须显式打开 output_face_blendshapes，
    否则 result.face_blendshapes 是空列表（这是新手最常踩的坑）。

    with_pose=True 会额外输出面部变换矩阵（用于头部姿态 yaw/pitch/roll），
    供 C 组建库、D 组按角度筛选素材使用；开销可以忽略。
    """
    mode = getattr(vision.RunningMode, running_mode.upper())
    options = vision.FaceLandmarkerOptions(
        base_options=mp_tasks.BaseOptions(model_asset_path=str(resolve_model_path(model_path))),
        running_mode=mode,
        num_faces=num_faces,
        min_face_detection_confidence=min_face_detection_confidence,
        min_face_presence_confidence=min_face_presence_confidence,
        min_tracking_confidence=min_tracking_confidence,
        output_face_blendshapes=True,  # 表情识别必需
        output_facial_transformation_matrixes=with_pose,
        result_callback=result_callback,
    )
    return vision.FaceLandmarker.create_from_options(options)


def matrix_to_euler_deg(matrix) -> dict[str, float]:
    """从 4×4 面部变换矩阵提取头部姿态角（度）。

    约定 R = Rz(roll) · Ry(yaw) · Rx(pitch)（R 为矩阵左上 3×3）。
    - roll：已用旋转图片验证，正值 = 画面内逆时针（头向画面左侧倾）；
    - yaw：左右转头；pitch：抬头/低头。二者的绝对值可直接用于角度筛选，
      正负方向建议用一张明确转头/抬头的人脸实测一次后固定（不要把符号直接当"左/右"用）。
    """
    r = np.asarray(matrix, dtype=np.float64)[:3, :3]
    # SVD 正交化，去掉推理带来的微小形变
    u, _, vt = np.linalg.svd(r)
    r = u @ vt
    if np.linalg.det(r) < 0:
        u[:, -1] *= -1
        r = u @ vt
    yaw = math.degrees(math.asin(float(np.clip(-r[2, 0], -1.0, 1.0))))
    pitch = math.degrees(math.atan2(r[2, 1], r[2, 2]))
    roll = math.degrees(math.atan2(r[1, 0], r[0, 0]))
    return {"yaw": yaw, "pitch": pitch, "roll": roll}


# --------------------------------------------------------------------------- #
# 结果解析
# --------------------------------------------------------------------------- #
def to_mp_image(bgr: np.ndarray) -> mp.Image:
    """OpenCV 的 BGR ndarray -> MediaPipe Image（注意通道顺序与连续性）。"""
    if bgr is None or bgr.size == 0:
        raise ValueError("输入图像为空")
    rgb = np.ascontiguousarray(bgr[:, :, ::-1])
    return mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)


def extract_expressions(
    result: vision.FaceLandmarkerResult,
    *,
    timestamp_ms: int = 0,
    image_size: tuple[int, int] | None = None,
    include_landmarks: bool = True,
) -> list[FaceExpression]:
    """把 FaceLandmarkerResult 转成 FaceExpression 列表。"""
    faces: list[FaceExpression] = []
    matrices = getattr(result, "facial_transformation_matrixes", None) or []
    for i, landmarks in enumerate(result.face_landmarks):
        categories = result.face_blendshapes[i] if i < len(result.face_blendshapes) else []
        scores = {c.category_name: float(c.score) for c in categories}
        vector = np.array(
            [scores.get(name, 0.0) for name in BLENDSHAPE_NAMES], dtype=np.float32
        )
        points = None
        if include_landmarks:
            points = np.array(
                [[lm.x, lm.y, lm.z] for lm in landmarks], dtype=np.float32
            )
        pose = matrix_to_euler_deg(matrices[i]) if i < len(matrices) else None
        faces.append(
            FaceExpression(
                face_index=i,
                timestamp_ms=timestamp_ms,
                scores=scores,
                vector=vector,
                landmarks=points,
                image_size=image_size,
                pose_deg=pose,
            )
        )
    return faces


def build_record(
    *,
    source: str,
    faces: list[FaceExpression],
    image_size: tuple[int, int] | None = None,
    extra: dict | None = None,
    include_landmarks: bool = False,
    ndigits: int = 4,
) -> dict:
    """组装一份完整的 JSON 记录（静态图片输出、采集样本都用它）。

    统一带 schema_version 与 blendshape_order，D 组拿到文件即可知道
    向量每一维的含义，不需要再回头问 B 组。
    """
    record = {
        "schema_version": SCHEMA_VERSION,
        "source": source,
        "mediapipe_version": getattr(mp, "__version__", "unknown"),
        "model": "face_landmarker_float16_v1",
        "blendshape_order": list(BLENDSHAPE_NAMES),
        "pose_deg_convention": {
            "unit": "degree",
            "roll": "正值=画面内逆时针（头向画面左侧倾）",
            "yaw_pitch": "绝对值为偏离正脸的角度；正负方向请用一张明确转头/抬头的人脸实测确认后再用于左右区分",
        },
        "num_faces": len(faces),
        "faces": [
            f.to_dict(
                ndigits=ndigits,
                include_vector=True,
                include_landmarks=include_landmarks,
            )
            for f in faces
        ],
    }
    if image_size is not None:
        record["image_size"] = {"width": int(image_size[0]), "height": int(image_size[1])}
    if extra:
        record.update(extra)
    return record


def save_record(record: dict, path: str | Path) -> Path:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")
    return path


# --------------------------------------------------------------------------- #
# 摄像头实时流：平滑与标签
# --------------------------------------------------------------------------- #
class BlendshapeSmoother:
    """逐帧指数滑动平均（EMA），压掉摄像头场景下分数的抖动。

    new = alpha * current + (1 - alpha) * previous
    alpha 越大越跟手、越小越平滑；0.4~0.6 在 30fps 下比较自然。
    注意：平滑只在实时流里有意义，静态图片不要用，否则特征不可复现。
    """

    def __init__(self, alpha: float = 0.5, num_faces: int = 1):
        if not 0.0 < alpha <= 1.0:
            raise ValueError("alpha 需要落在 (0, 1] 区间")
        self.alpha = alpha
        self._state: list[np.ndarray | None] = [None] * max(num_faces, 1)

    def reset(self) -> None:
        self._state = [None] * len(self._state)

    def update(self, vectors: list[np.ndarray]) -> list[np.ndarray]:
        for i in range(len(self._state), len(vectors)):
            self._state.append(None)
        smoothed = []
        for i, vec in enumerate(vectors):
            prev = self._state[i]
            cur = vec if prev is None else self.alpha * vec + (1 - self.alpha) * prev
            self._state[i] = cur
            smoothed.append(cur.astype(np.float32))
        return smoothed


# 粗粒度表情打分规则：每个标签由若干 blendshape 加权求和得到 0~1 的分数。
# 只是一个可解释的启发式，用于演示与人工核对，不作为最终分类模型。
EMOTION_RULES: dict[str, tuple[tuple[str, float], ...]] = {
    "smile": (
        ("mouthSmileLeft", 0.35), ("mouthSmileRight", 0.35),
        ("cheekSquintLeft", 0.10), ("cheekSquintRight", 0.10),
        ("eyeSquintLeft", 0.05), ("eyeSquintRight", 0.05),
    ),
    "surprise": (
        ("jawOpen", 0.35), ("browInnerUp", 0.25),
        ("browOuterUpLeft", 0.15), ("browOuterUpRight", 0.15),
        ("eyeWideLeft", 0.05), ("eyeWideRight", 0.05),
    ),
    "anger": (
        ("browDownLeft", 0.30), ("browDownRight", 0.30),
        ("noseSneerLeft", 0.10), ("noseSneerRight", 0.10),
        ("mouthPressLeft", 0.10), ("mouthPressRight", 0.10),
    ),
    "sadness": (
        ("mouthFrownLeft", 0.25), ("mouthFrownRight", 0.25),
        ("browInnerUp", 0.25), ("mouthShrugUpper", 0.15),
        ("eyeSquintLeft", 0.05), ("eyeSquintRight", 0.05),
    ),
    "disgust": (
        ("noseSneerLeft", 0.35), ("noseSneerRight", 0.35),
        ("mouthUpperUpLeft", 0.15), ("mouthUpperUpRight", 0.15),
    ),
    "fear": (
        ("browInnerUp", 0.30), ("jawOpen", 0.25),
        ("eyeWideLeft", 0.15), ("eyeWideRight", 0.15),
        ("mouthStretchLeft", 0.075), ("mouthStretchRight", 0.075),
    ),
}


def score_emotions(vector: np.ndarray) -> dict[str, float]:
    """按规则给 6 类粗粒度表情打分。"""
    scores = {name: float(v) for name, v in zip(BLENDSHAPE_NAMES, vector)}
    return {
        label: float(sum(scores.get(part, 0.0) * w for part, w in rule))
        for label, rule in EMOTION_RULES.items()
    }


def guess_emotion(
    vector: np.ndarray, threshold: float = 0.15
) -> tuple[str, float, dict[str, float]]:
    """返回 (标签, 得分, 全部得分)；最高分低于阈值时判定为 neutral。"""
    all_scores = score_emotions(vector)
    label, score = max(all_scores.items(), key=lambda kv: kv[1])
    if score < threshold:
        return "neutral", score, all_scores
    return label, score, all_scores


def now_ms() -> int:
    """单调递增的毫秒时间戳，实时流必须严格递增。"""
    return int(time.monotonic() * 1000)
