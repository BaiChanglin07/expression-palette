#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""素材质量检查工具（只读，不生成/覆盖正式清单）。

设计原则（按 C 组阶段一评审意见修正）：
  1. 正式清单 素材清单.csv 由人工/抓取流程维护，含真实 source/license/author，
     本脚本绝不覆盖它，只输出独立的质检报告文件，避免把 CC 授权图误标为 self_shot。
  2. 图片采用独立唯一编号 IMG000001.jpg，表情/角度等标签只存在 CSV 中，
     文件名不含标签，因此本脚本不再解析文件名推断元数据。
  3.  detections: 重复（dHash）、低分辨率、模糊（拉普拉斯方差）。
  4.  存储架构：公开仓库只留样例图（storage=local_sample），全量图在飞书（storage=feishu）。
      本地未下载的全量图标记为 not_local，不算异常。

用法：
    python tools/build_manifest.py --manifest 素材清单.csv --output _quality.csv
    python tools/build_manifest.py --manifest 素材清单.csv --output _quality.csv --strict

依赖见 requirements.txt。本工具只做初筛，最终结果仍需人工复核。
"""
import argparse
import csv
import os
import sys

try:
    from PIL import Image
    import numpy as np
except ImportError as exc:  # pragma: no cover
    sys.exit("缺少依赖，请先运行 pip install -r tools/requirements.txt : " + str(exc))


META_FIELDS = ["image_id", "file_path", "expression", "angle", "width", "height",
               "blur_score", "duplicate_of", "sha256", "storage", "feishu_url",
               "source", "license", "status", "notes"]
QC_FIELDS = ["image_id", "file_path", "storage", "qc_status", "width", "height",
             "blur_score", "duplicate_of", "note"]


def dhash(img, hash_size=8):
    gray = img.convert("L").resize((hash_size + 1, hash_size))
    a = np.asarray(gray, dtype=np.int16)
    return a[:, 1:] > a[:, :-1]


def hamming(a, b):
    return int(np.count_nonzero(a != b))


def blur_score(img):
    g = np.asarray(img.convert("L"), dtype=np.float32)
    if g.shape[0] < 3 or g.shape[1] < 3:
        return 0.0
    lap = (-4 * g[1:-1, 1:-1] + g[:-2, 1:-1] + g[2:, 1:-1]
           + g[1:-1, :-2] + g[1:-1, 2:])
    return float(lap.var()) if lap.size else 0.0


def resolve_path(value, manifest_path):
    """清单里统一使用相对路径（相对 C_dataset 目录）；兼容旧绝对路径。"""
    if os.path.isabs(value):
        return value if os.path.exists(value) else None
    base = os.path.dirname(os.path.abspath(manifest_path))  # C_dataset 目录
    cand = os.path.join(base, value.replace("/", os.sep))
    return cand if os.path.exists(cand) else None


def check(manifest_path, min_size, blur_threshold, hash_threshold, dedup):
    rows = list(csv.DictReader(open(manifest_path, encoding="utf-8-sig")))
    qc = []
    seen = []  # [(hash, image_id)]
    for r in rows:
        storage = r.get("storage", "local")
        item = {"image_id": r.get("image_id", ""), "file_path": r.get("file_path", ""),
                "storage": storage, "qc_status": "ok", "width": "", "height": "",
                "blur_score": "", "duplicate_of": "", "note": ""}
        full = resolve_path(r.get("file_path", ""), manifest_path)
        if not full:
            # 全量图已迁到飞书、本地未下载属正常情况；只有本地样例图缺失才算异常
            if storage == "feishu":
                item["qc_status"] = "not_local"
                item["note"] = "全量图在飞书，本地未下载（用 download_from_feishu.py 拉取后可质检）"
            else:
                item["qc_status"] = "missing_file"
                item["note"] = "清单路径指向的本地文件不存在"
            qc.append(item)
            continue
        try:
            with Image.open(full) as img:
                w, h = img.size
                hsh = dhash(img)
                score = blur_score(img)
        except Exception as exc:
            item["qc_status"] = "unreadable"
            item["note"] = str(exc)
            qc.append(item)
            continue
        item["width"], item["height"] = w, h
        item["blur_score"] = round(score, 1)
        if min(w, h) < min_size:
            item["qc_status"] = "lowres"
        elif score < blur_threshold:
            item["qc_status"] = "blurry"
        elif dedup:
            dup = next((fid for h0, fid in seen
                        if hamming(hsh, h0) <= hash_threshold), None)
            if dup is not None:
                item["qc_status"] = "duplicate"
                item["duplicate_of"] = dup
            else:
                seen.append((hsh, item["image_id"]))
        qc.append(item)
    return qc


def write_csv(rows, output):
    os.makedirs(os.path.dirname(os.path.abspath(output)), exist_ok=True)
    with open(output, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=QC_FIELDS)
        w.writeheader()
        w.writerows(rows)


def main():
    ap = argparse.ArgumentParser(description="C 组素材质检（只读，不覆盖正式清单）")
    ap.add_argument("--manifest", default="素材清单.csv", help="正式清单路径")
    ap.add_argument("--output", default="_quality.csv", help="质检报告输出路径（勿指向正式清单）")
    ap.add_argument("--min-size", type=int, default=300, help="短边最小像素，默认 300")
    ap.add_argument("--blur-threshold", type=float, default=50.0,
                    help="拉普拉斯方差下限，低于此判为模糊，默认 50")
    ap.add_argument("--hash-threshold", type=int, default=5,
                    help="dHash 汉明距离阈值，默认 5")
    ap.add_argument("--no-dedup", action="store_true", help="关闭重复检测")
    ap.add_argument("--strict", action="store_true",
                    help="存在异常时以非零码退出（便于 CI 检查）")
    args = ap.parse_args()

    if not os.path.isfile(args.manifest):
        sys.exit("正式清单不存在：" + args.manifest)
    if os.path.abspath(args.output) == os.path.abspath(args.manifest):
        sys.exit("拒绝覆盖正式清单：--output 不能等于 --manifest")

    qc = check(args.manifest, args.min_size, args.blur_threshold,
               args.hash_threshold, not args.no_dedup)
    write_csv(qc, args.output)

    from collections import Counter
    stat = Counter(r["qc_status"] for r in qc)
    print("质检完成：共 %d 张 | %s" % (len(qc), dict(stat)))
    print("报告已写入：" + args.output + "（正式清单未被修改）")
    # not_local（全量图在飞书、本地未下载）属正常，不计入异常
    bad = sum(v for k, v in stat.items() if k not in ("ok", "not_local"))
    if bad:
        print("提示：qc_status != ok 的 %d 张请人工复核或替换。" % bad)
    if stat.get("not_local"):
        print("提示：%d 张全量图在飞书、本地未下载；如需本地质检先运行 download_from_feishu.py。"
              % stat["not_local"])
    if args.strict and bad:
        sys.exit(1)


if __name__ == "__main__":
    main()
