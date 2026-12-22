# -*- coding: utf-8 -*-
"""阶段三 C：候选池批量提特征 → 只收 front/mild 可靠档 → 增量并入本地联调库。

用途：负责人要求「验收用本地素材，不依赖登录飞书」。把飞书回拉 / 新找的 CC 图
放到候选池，本脚本实测 pose，只把 front/mild（pose_reliable=true）的图复制进
dev_sample 并追加 features.jsonl；D 继续读同一份文件，编号与 path 规则不变。

设计要点：
- 复用 B 的 52 项顺序与姿态分解（唯一真值），以及 extract_features.py 的纯函数，
  保证与已交付的 14 张逐字段一致、可比。
- 幂等：已在 features.jsonl 里的 image_id 直接跳过，可反复运行做增量扩库。
- 自包含清单：额外产出 dev_sample/本地素材清单.csv（从 phase1 主清单提取元数据），
  保证图片 / 清单 / features.jsonl 三件套齐全，来源与授权有记录。

运行（Python 3.9+，需 mediapipe/cv2/numpy）：
    python phase2/C_dataset/tools/build_local_library.py \
        --pool-dir phase2/C_dataset/images/pool \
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
from mediapipe.tasks import python as mp_tasks  # noqa: F401

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from extract_features import (  # noqa: E402
    ACTIVE_DIMS,
    MODEL_VERSION,
    build_landmarker,
    load_manifest,
    pose_class_of,
    pose_to_discrete,
)


def main() -> None:
    ap = argparse.ArgumentParser(description="候选池 → 本地联调库（front/mild 可靠档）")
    ap.add_argument("--pool-dir", default=None, help="候选图目录（默认 phase2/C_dataset/images/pool）")
    ap.add_argument("--out-dir", default=None, help="输出库目录（默认 phase2/C_dataset/dev_sample）")
    ap.add_argument("--include-all", action="store_true",
                    help="不过滤，收全部可检出图（默认只收 front/mild 可靠档）")
    ap.add_argument("--extra-manifest", default=None,
                    help="补充候选清单 CSV（新采图来源/授权/表情），其条目并入主清单元数据")
    args = ap.parse_args()

    repo = HERE.parent.parent.parent
    pool = Path(args.pool_dir) if args.pool_dir else repo / "phase2" / "C_dataset" / "images" / "pool"
    out = Path(args.out_dir) if args.out_dir else repo / "phase2" / "C_dataset" / "dev_sample"
    img_out = out / "images"
    img_out.mkdir(parents=True, exist_ok=True)
    if not pool.exists():
        sys.exit("候选池不存在：" + str(pool))

    manifest = load_manifest()
    # 先加载库内已有清单作为元数据底，避免增量入库时把前几批新采图的
    # source/license/expression 等冲空（清单由本脚本整体重写）。
    local_csv = out / "本地素材清单.csv"
    if local_csv.exists():
        with local_csv.open(encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                if r.get("image_id"):
                    manifest[r["image_id"]] = r
    # 并入新采候选的元数据（source/license/expression/notes），键为 image_id
    if args.extra_manifest:
        extra = Path(args.extra_manifest)
        if not extra.exists():
            sys.exit("补充清单不存在：" + str(extra))
        with extra.open(encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                manifest[r["image_id"]] = r
    jsonl = out / "features.jsonl"
    existing: dict[str, dict] = {}
    if jsonl.exists():
        for line in jsonl.read_text(encoding="utf-8").splitlines():
            if line.strip():
                r = json.loads(line)
                existing[r["image_id"]] = r

    landmarker = build_landmarker()
    added: list[str] = []
    skipped: list[str] = []

    for src in sorted(pool.glob("IMG*.jpg")):
        image_id = src.stem
        if image_id in existing:
            continue  # 幂等：已入库跳过
        bgr = cv2.imdecode(np.fromfile(str(src), dtype=np.uint8), cv2.IMREAD_COLOR)
        if bgr is None:
            skipped.append(image_id + ":decode_error")
            continue
        rgb = np.ascontiguousarray(bgr[:, :, ::-1])
        mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        result = landmarker.detect(mp_img)
        if not result.face_blendshapes:
            skipped.append(image_id + ":no_face")
            continue
        matrices = getattr(result, "facial_transformation_matrixes", None) or []
        if not matrices:
            skipped.append(image_id + ":no_pose")
            continue

        from expression_features import BLENDSHAPE_NAMES, matrix_to_euler_deg
        cats = result.face_blendshapes[0]
        scores = {c.category_name: float(c.score) for c in cats}
        vector = [round(scores.get(n, 0.0), 4) for n in BLENDSHAPE_NAMES]
        pose = {k: round(float(v), 2) for k, v in matrix_to_euler_deg(matrices[0]).items()}
        cls = pose_class_of(pose["yaw"], pose["pitch"], pose["roll"])
        reliable = cls in ("front", "mild")
        if not args.include_all and not reliable:
            skipped.append(image_id + ":" + cls)
            continue

        meta = manifest.get(image_id, {})
        rec = {
            "image_id": image_id,
            "path": "images/" + image_id + ".jpg",
            "feature_type": "blendshapes_52",
            "vector": vector,
            "pose": {
                "yaw": pose["yaw"], "pitch": pose["pitch"], "roll": pose["roll"],
                "euler": "R=Rz(roll)*Ry(yaw)*Rx(pitch)", "unit": "degree",
            },
            "angle_discrete": pose_to_discrete(pose["yaw"], pose["pitch"]),
            "pose_class": cls,
            "pose_reliable": reliable,
            "active_dims": list(ACTIVE_DIMS),
            "model_version": MODEL_VERSION,
            "expression": meta.get("expression", ""),
            "source": meta.get("source", ""),
            "license": meta.get("license", ""),
        }
        existing[image_id] = rec
        added.append(image_id)
        shutil.copyfile(src, img_out / (image_id + ".jpg"))
        print("%s (%s) %s reliable=%s" % (image_id, rec["expression"], cls, reliable))

    records = list(existing.values())
    jsonl.write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in records),
        encoding="utf-8",
    )

    # 自包含清单：dev_sample 内每张图的元数据（来源与授权有记录）
    fields = ["image_id", "expression", "angle", "width", "height", "blur_score",
              "source", "license", "status", "notes", "sha256", "storage", "feishu_url"]
    with local_csv.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        for r in records:
            row = dict(manifest.get(r["image_id"], {}))
            row["image_id"] = r["image_id"]
            row["storage"] = "local"
            row["angle"] = r["angle_discrete"]["yaw"]
            w.writerow(row)

    print("\n新增 %d 张，库内共 %d 张 -> %s" % (len(added), len(records), jsonl))
    print("新增编号：", added if added else "无")
    from collections import Counter
    print("跳过：", dict(Counter(s.split(":")[-1] for s in skipped)))


if __name__ == "__main__":
    main()
