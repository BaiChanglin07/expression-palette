# -*- coding: utf-8 -*-
"""C 侧联调素材特征提取（阶段三补齐）。

职责：调用 B 组已交付的 MediaPipe 模型与工具，把 C 的真实样例图转成
符合《C_素材库接口说明.md》2.1 完整格式的 features.jsonl（含姿态信息）。

设计要点：
- 不重复实现模型调用：FaceLandmarker 直接用 B 的 face_landmarker.task；
  52 项顺序、姿态分解都复用 B 的 expression_features.py（唯一真值），
  避免三方各写一份导致维度错位。
- 补齐 D 实验产物缺失的姿态字段：pose / angle_discrete / pose_class /
  pose_reliable，符号语义按 B 角度验证报告（yaw 正=画面右转，pitch 正=低头，
  roll 正=逆时针；欧拉 R=Rz(roll)·Ry(yaw)·Rx(pitch)）。
- path 指向本地可打开的相对路径（默认 phase2/C_dataset/dev_sample/，与输出 jsonl 同目录），
  满足负责人「路径能打开」的要求。

运行（需 mediapipe 1.1.x + opencv + numpy，Python 3.9+）：
    python phase2/C_dataset/tools/extract_features.py \
        --ids IMG000001 IMG000002 ... \
        --out-dir phase2/C_dataset/dev_sample
"""

from __future__ import annotations

import argparse
import csv
import json
import shutil
import sys
from pathlib import Path

import cv2
import numpy as np

import mediapipe as mp
from mediapipe.tasks import python as mp_tasks
from mediapipe.tasks.python import vision

# ---- 复用 B 的唯一真值：52 项顺序 + 姿态分解 ----
# 本脚本位于 phase2/C_dataset/tools/；B 与素材清单都在 phase1/。
# 仓库根 = tools → C_dataset → phase2 → 仓库根（上三级）
HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parent.parent.parent
PHASE1 = REPO_ROOT / "phase1"
PHASE2_C = REPO_ROOT / "phase2" / "C_dataset"
B_DIR = PHASE1 / "B_mediapipe"
sys.path.insert(0, str(B_DIR))
from expression_features import BLENDSHAPE_NAMES, matrix_to_euler_deg  # noqa: E402

C_ROOT = PHASE1 / "C_dataset"  # 素材清单在 phase1（阶段一沿用，权威源）
MANIFEST = C_ROOT / "素材清单.csv"
MODEL = B_DIR / "models" / "face_landmarker.task"

# active_dims：排除 _neutral(0) 与 gaze(11-18)，剩 43 项（接口 2.1 / 2.3）
ACTIVE_DIMS = [i for i in range(52) if i != 0 and not (11 <= i <= 18)]
MODEL_VERSION = "face_landmarker_float16_v1@schema1.1"


def load_manifest() -> dict[str, dict]:
    with MANIFEST.open(encoding="utf-8-sig", newline="") as f:
        return {r["image_id"]: r for r in csv.DictReader(f)}


def pose_to_discrete(yaw: float, pitch: float) -> dict[str, str]:
    """按接口 3.2 离散化：yaw 5 档、pitch 3 档。"""
    if yaw <= -30:
        y = "yaw_left_30"
    elif yaw <= -15:
        y = "yaw_left_15"
    elif yaw < 15:
        y = "front"
    elif yaw < 30:
        y = "yaw_right_15"
    else:
        y = "yaw_right_30"
    if pitch <= -15:
        p = "pitch_up"
    elif pitch < 15:
        p = "level"
    else:
        p = "pitch_down"
    return {"yaw": y, "pitch": p}


def pose_class_of(yaw: float, pitch: float, roll: float) -> str:
    """按接口 3.4 分级（front/mild/moderate/large）。"""
    ay, ap, ar = abs(yaw), abs(pitch), abs(roll)
    if ay > 45 or ap > 30:
        return "large"
    if ay > 30 or ap > 20:
        return "moderate"
    if ay > 15 or ap > 15 or ar > 15:
        return "mild"
    return "front"


def build_landmarker() -> vision.FaceLandmarker:
    options = vision.FaceLandmarkerOptions(
        base_options=mp_tasks.BaseOptions(model_asset_path=str(MODEL)),
        running_mode=vision.RunningMode.IMAGE,
        num_faces=1,
        min_face_detection_confidence=0.1,
        min_face_presence_confidence=0.1,
        output_face_blendshapes=True,
        output_facial_transformation_matrixes=True,
    )
    return vision.FaceLandmarker.create_from_options(options)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--ids", nargs="+", required=True, help="要提取的 image_id 列表"
    )
    ap.add_argument(
        "--src-dir",
        default=str(C_ROOT / "images" / "samples"),
        help="源图片目录（默认 phase1/C_dataset/images/samples）",
    )
    ap.add_argument(
        "--out-dir",
        default=str(PHASE2_C / "dev_sample"),
        help="联调输出目录（默认 phase2/C_dataset/dev_sample）：图片副本 + features.jsonl 都放这里",
    )
    args = ap.parse_args()

    src_dir = Path(args.src_dir)
    out_dir = Path(args.out_dir)
    img_out = out_dir / "images"
    img_out.mkdir(parents=True, exist_ok=True)

    manifest = load_manifest()
    landmarker = build_landmarker()
    records: list[dict] = []
    skipped: list[str] = []

    for image_id in args.ids:
        src = src_dir / (image_id + ".jpg")
        if not src.exists():
            print("跳过（图不存在）:", image_id)
            skipped.append(image_id + ":missing")
            continue
        bgr = cv2.imdecode(np.fromfile(str(src), dtype=np.uint8), cv2.IMREAD_COLOR)
        if bgr is None:
            print("跳过（解码失败）:", image_id)
            skipped.append(image_id + ":decode_error")
            continue
        rgb = np.ascontiguousarray(bgr[:, :, ::-1])
        mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        result = landmarker.detect(mp_img)
        if not result.face_blendshapes:
            print("跳过（未检测到脸）:", image_id)
            skipped.append(image_id + ":no_face")
            continue

        cats = result.face_blendshapes[0]
        scores = {c.category_name: float(c.score) for c in cats}
        vector = [round(scores.get(n, 0.0), 4) for n in BLENDSHAPE_NAMES]

        matrices = getattr(result, "facial_transformation_matrixes", None) or []
        pose = matrix_to_euler_deg(matrices[0]) if matrices else None
        if pose is None:
            print("跳过（无姿态矩阵）:", image_id)
            skipped.append(image_id + ":no_pose")
            continue
        pose = {k: round(float(v), 2) for k, v in pose.items()}

        meta = manifest.get(image_id, {})
        cls = pose_class_of(pose["yaw"], pose["pitch"], pose["roll"])
        rec = {
            "image_id": image_id,
            "path": "images/" + image_id + ".jpg",  # 相对 out_dir，同目录可直接打开
            "feature_type": "blendshapes_52",
            "vector": vector,
            "pose": {
                "yaw": pose["yaw"],
                "pitch": pose["pitch"],
                "roll": pose["roll"],
                "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)",
                "unit": "degree",
            },
            "angle_discrete": pose_to_discrete(pose["yaw"], pose["pitch"]),
            "pose_class": cls,
            "pose_reliable": cls in ("front", "mild"),
            "active_dims": list(ACTIVE_DIMS),
            "model_version": MODEL_VERSION,
            "expression": meta.get("expression", ""),
            "source": meta.get("source", ""),
            "license": meta.get("license", ""),
        }
        records.append(rec)
        # 图片复制到输出目录，保证 path 可打开
        shutil.copyfile(src, img_out / (image_id + ".jpg"))
        print(
            "%s (%s) pose yaw=%.1f pitch=%.1f roll=%.1f class=%s reliable=%s"
            % (
                image_id,
                rec["expression"],
                pose["yaw"],
                pose["pitch"],
                pose["roll"],
                cls,
                rec["pose_reliable"],
            )
        )

    out_jsonl = out_dir / "features.jsonl"
    out_jsonl.write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in records),
        encoding="utf-8",
    )
    print("\n完成：%d 张 -> %s" % (len(records), out_jsonl))
    print("跳过：", skipped if skipped else "无")
    if records:
        print("vector 维度：", len(records[0]["vector"]), "(应为 52)")
        print("active_dims 项数：", len(records[0]["active_dims"]), "(应为 43)")


if __name__ == "__main__":
    main()
