# -*- coding: utf-8 -*-
"""C 第四阶段：素材库全量质量自检与分布统计（只读，不改动素材）。

用法：python phase2/C_dataset/tools/audit_library.py [--blur-threshold 50]
输出：终端报告 + 可选 --json 输出结构化统计。
检查项对应第四阶段要求：编号、路径、52 项特征、43 项掩码、真实姿态、
pose_reliable 标记、来源授权、重复 SHA、清晰度与表情/角度分布。
"""
from __future__ import annotations

import argparse
import csv
import json
import os
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "dev_sample"


def main() -> None:
    ap = argparse.ArgumentParser(description="C 素材库全量质检")
    ap.add_argument("--blur-threshold", type=float, default=50.0)
    ap.add_argument("--json", default="", help="可选：写出统计 JSON 的路径")
    args = ap.parse_args()

    features = [json.loads(l) for l in (BASE / "features.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
    with (BASE / "本地素材清单.csv").open(encoding="utf-8-sig", newline="") as f:
        manifest = list(csv.DictReader(f))
    prune = []
    log = BASE / "剔除记录.csv"
    if log.exists():
        with log.open(encoding="utf-8-sig", newline="") as f:
            prune = list(csv.DictReader(f))
    images = [x for x in os.listdir(BASE / "images") if x.endswith(".jpg")]

    ids = [r["image_id"] for r in features]
    fset = set(ids)
    mset = {r["image_id"] for r in manifest}
    shas = Counter(r["sha256"] for r in manifest)
    dup_sha = {k: v for k, v in shas.items() if v > 1}
    required = ["expression", "width", "height", "blur_score", "source", "license", "sha256", "status"]
    missing = {k: [r["image_id"] for r in manifest if not (r.get(k) or "").strip()] for k in required}
    missing = {k: v for k, v in missing.items() if v}
    low_blur = [r["image_id"] for r in manifest if r.get("blur_score") and float(r["blur_score"]) < args.blur_threshold]

    checks = {
        "三件套一致": len(features) == len(manifest) == len(images),
        "ID唯一": len(fset) == len(features),
        "清单与jsonl一致": fset == mset,
        "vector全52维": all(len(r["vector"]) == 52 for r in features),
        "active_dims全43项": all(len(r["active_dims"]) == 43 for r in features),
        "姿态真实值": all(all(isinstance(r["pose"].get(k), (int, float)) for k in ("yaw", "pitch", "roll")) for r in features),
        "姿态全部可靠": all(r.get("pose_reliable") is True for r in features),
        "清单关键字段零空": not missing,
        "features来源授权零空": all(r.get("source") and r.get("license") for r in features),
        "路径全可打开": all(os.path.exists(BASE / r["path"]) for r in features),
        "无重复SHA": not dup_sha,
    }

    stats = {
        "total": len(features),
        "pruned_total": len(prune),
        "expression": dict(Counter(r.get("expression", "") for r in features)),
        "pose_class": dict(Counter(r.get("pose_class", "") for r in features)),
        # 与 B angleFilterForBackend() 快捷角度口径完全一致（独立条件命中数）
        "quick_angle_b_hits": {
            "front": sum(all(abs(r["pose"][k]) <= 15 for k in ("yaw", "pitch", "roll")) for r in features),
            "left": sum(r["pose"]["yaw"] < -15 for r in features),
            "right": sum(r["pose"]["yaw"] > 15 for r in features),
            "up": sum(r["pose"]["pitch"] < -15 for r in features),
            "down": sum(r["pose"]["pitch"] > 15 for r in features),
        },
        "angle_yaw": dict(Counter((r.get("angle_discrete") or {}).get("yaw", "") for r in features)),
        "angle_pitch": dict(Counter((r.get("angle_discrete") or {}).get("pitch", "") for r in features)),
        "license": dict(Counter(r.get("license", "") for r in features)),
        "pose_reliable": dict(Counter(str(r.get("pose_reliable")) for r in features)),
        "low_blur_below_%s" % args.blur_threshold: low_blur,
        "duplicate_sha": {k[:12]: v for k, v in dup_sha.items()},
        "missing_manifest_fields": missing,
    }

    print("=== C 素材库质量自检 ===")
    for k, v in checks.items():
        print(" %s: %s" % (k, "PASS" if v else "FAIL"))
    print("=== 分布统计 ===")
    print(" 有效素材: %d 张（累计剔除 %d 条）" % (stats["total"], stats["pruned_total"]))
    for key in ("expression", "pose_class", "quick_angle_b_hits", "angle_yaw", "angle_pitch", "license"):
        print(" %s: %s" % (key, stats[key]))
    if low_blur:
        print(" 低清晰(<%.0f) %d 张: %s" % (args.blur_threshold, len(low_blur), low_blur))
    if dup_sha:
        print(" 重复 SHA: %s" % stats["duplicate_sha"])
    if missing:
        print(" 清单空字段: %s" % missing)
    if args.json:
        Path(args.json).write_text(json.dumps({"checks": checks, "stats": stats}, ensure_ascii=False, indent=2), encoding="utf-8")
        print(" 统计已写出: %s" % args.json)
    if not all(checks.values()):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
