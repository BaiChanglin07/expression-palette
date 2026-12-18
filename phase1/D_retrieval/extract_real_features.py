# -*- coding: utf-8 -*-
"""
用 B 的 MediaPipe 模型，对 C 的真实表情图片提取 52 维 Blendshapes 特征。

产出 real_features.jsonl，格式对齐 C 接口说明 2.1：
    {"image_id", "path", "expression", "vector"(52项), "active_dims", ...}

依赖：mediapipe, opencv-python, numpy（B 的 C_D使用说明.md 里 D 组只需装这些）
运行：python extract_real_features.py
"""

import json
from pathlib import Path

import cv2
import mediapipe as mp
from mediapipe.tasks import python as mp_tasks
from mediapipe.tasks.python import vision

from blendshape_names import BLENDSHAPE_NAMES, ACTIVE_DIMS, NUM_BLENDSHAPES

BASE = Path(__file__).resolve().parent / "real_data"
IMG_DIR = BASE / "images"
MODEL = BASE / "models_face_landmarker.task"
OUT = BASE / "real_features.jsonl"
TOKENS = BASE / "tokens.txt"


def load_labels():
    """从 tokens.txt 读 image_id -> 表情标签。"""
    labels = {}
    for line in TOKENS.read_text(encoding="utf-8").splitlines():
        parts = line.strip().split()
        if len(parts) >= 2:
            labels[parts[0]] = parts[1]
    return labels


def main():
    labels = load_labels()
    options = vision.FaceLandmarkerOptions(
        base_options=mp_tasks.BaseOptions(model_asset_path=str(MODEL)),
        running_mode=vision.RunningMode.IMAGE,
        num_faces=1,
        min_face_detection_confidence=0.1,  # 放宽检测阈值，尽量救回侧脸/小脸样本
        min_face_presence_confidence=0.1,
        output_face_blendshapes=True,       # 关键：不开就是空列表
        output_facial_transformation_matrixes=True,
    )
    landmarker = vision.FaceLandmarker.create_from_options(options)

    records = []
    for img_id, expr in labels.items():
        img_path = IMG_DIR / (img_id + ".jpg")
        if not img_path.exists():
            print("跳过（图不存在）:", img_id)
            continue
        # B 的代码用 np.fromfile+imdecode 兼容中文路径，这里路径纯英文直接 imread
        bgr = cv2.imread(str(img_path))
        if bgr is None:
            print("跳过（解码失败）:", img_id)
            continue
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        result = landmarker.detect(mp_img)

        if not result.face_blendshapes:
            print("跳过（未检测到脸）:", img_id, expr)
            continue

        cats = result.face_blendshapes[0]
        scores = {c.category_name: float(c.score) for c in cats}
        # 严格按 B 的 52 项顺序拼向量，缺失补 0
        vector = [round(scores.get(n, 0.0), 4) for n in BLENDSHAPE_NAMES]

        rec = {
            "image_id": img_id,
            "path": "images/" + img_id + ".jpg",
            "expression": expr,
            "feature_type": "blendshapes_52",
            "vector": vector,
            "active_dims": list(ACTIVE_DIMS),
            "model": "face_landmarker_float16_v1",
            "mediapipe_version": getattr(mp, "__version__", "unknown"),
        }
        records.append(rec)
        # 打印几个关键维度，肉眼校验是否合理
        print("%s (%s): smile=%.3f frown=%.3f jawOpen=%.3f browDown=%.3f" % (
            img_id, expr,
            scores.get("mouthSmileLeft", 0) + scores.get("mouthSmileRight", 0),
            scores.get("mouthFrownLeft", 0) + scores.get("mouthFrownRight", 0),
            scores.get("jawOpen", 0),
            scores.get("browDownLeft", 0) + scores.get("browDownRight", 0),
        ))

    OUT.write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in records),
        encoding="utf-8",
    )
    print("\n提取完成：%d 张图 -> %s" % (len(records), OUT.name))
    print("向量维度:", len(records[0]["vector"]) if records else 0, "(应为 52)")


if __name__ == "__main__":
    main()
