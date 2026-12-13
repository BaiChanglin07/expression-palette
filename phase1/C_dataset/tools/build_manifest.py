#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""扫描图片目录，解析命名、检测重复/低分辨率/模糊，生成素材清单.csv。

用法：
    python tools/build_manifest.py --input images --output 素材清单.csv

命名规范：p{人物编号}_{表情}_{角度}_{序号}.jpg
    例：p001_happy_front_01.jpg

依赖见 requirements.txt。只做"初筛"，最终结果仍需人工复核。
"""
import argparse
import csv
import os
import re
import sys

try:
    from PIL import Image
    import numpy as np
except ImportError as exc:  # pragma: no cover
    sys.exit("缺少依赖，请先运行 pip install -r tools/requirements.txt : " + str(exc))


NAME_RE = re.compile(r"^p(\d+)_([a-zA-Z_]+)_(front|left30|right30|up|down)_(\d+)\.(jpg|jpeg|png)$", re.I)
FIELDS = ["image_id", "file_path", "person_id", "expression", "angle",
          "width", "height", "blur_score", "duplicate_of", "source",
          "license", "status", "notes"]


def dhash(img, hash_size=8):
    """感知哈希：缩放为 (hash_size+1) x hash_size 灰度图，比较相邻像素。"""
    gray = img.convert("L").resize((hash_size + 1, hash_size))
    a = np.asarray(gray, dtype=np.int16)
    return a[:, 1:] > a[:, :-1]


def hamming(a, b):
    return int(np.count_nonzero(a != b))


def blur_score(img):
    """拉普拉斯方差，越小越模糊。用 numpy 实现，避免强制依赖 opencv。"""
    g = np.asarray(img.convert("L"), dtype=np.float32)
    lap = (-4 * g[1:-1, 1:-1] + g[:-2, 1:-1] + g[2:, 1:-1]
           + g[1:-1, :-2] + g[1:-1, 2:])
    return float(lap.var()) if lap.size else 0.0


def parse_name(filename):
    m = NAME_RE.match(filename)
    if not m:
        return None
    person, expression, angle, seq, _ext = m.groups()
    return {
        "person_id": "p" + person.zfill(3),
        "expression": expression.lower(),
        "angle": angle,
        "seq": seq,
    }


def scan(input_dir, min_size, blur_threshold, hash_threshold, dedup):
    rows = []
    seen = []  # [(hash_array, image_id)]，首张代表
    for root, _dirs, files in os.walk(input_dir):
        for fn in sorted(files):
            if not fn.lower().endswith((".jpg", ".jpeg", ".png")):
                continue
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, os.path.dirname(input_dir.rstrip("/\\"))).replace("\\", "/")
            meta = parse_name(fn)
            base = {
                "image_id": os.path.splitext(fn)[0],
                "file_path": rel,
                "person_id": meta["person_id"] if meta else "",
                "expression": meta["expression"] if meta else "",
                "angle": meta["angle"] if meta else "",
                "width": "", "height": "", "blur_score": "",
                "duplicate_of": "", "source": "self_shot",
                "license": "self/consent", "status": "ok", "notes": "",
            }
            try:
                with Image.open(full) as img:
                    w, h = img.size
                    hsh = dhash(img)
                    score = blur_score(img)
            except Exception as exc:
                base["status"] = "invalid_unreadable"
                base["notes"] = str(exc)
                rows.append(base)
                continue

            base["width"], base["height"] = w, h
            base["blur_score"] = round(score, 1)

            if w < min_size or h < min_size:
                base["status"] = "invalid_lowres"
                rows.append(base)
                continue
            if score < blur_threshold:
                base["status"] = "invalid_blurry"
                rows.append(base)
                continue

            if dedup:
                dup = next((fid for h0, fid in seen
                            if hamming(hsh, h0) <= hash_threshold), None)
                if dup is not None:
                    base["status"] = "duplicate"
                    base["duplicate_of"] = dup
                    rows.append(base)
                    continue
                seen.append((hsh, base["image_id"]))

            if not meta:
                base["notes"] = "命名不符合规范，请手动补 person_id/expression/angle"
            rows.append(base)
    return rows


def write_csv(rows, output):
    os.makedirs(os.path.dirname(os.path.abspath(output)), exist_ok=True)
    with open(output, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)


def main():
    ap = argparse.ArgumentParser(description="生成 C 组素材清单 CSV")
    ap.add_argument("--input", default="images", help="图片目录（默认 images）")
    ap.add_argument("--output", default="素材清单.csv", help="输出 CSV 路径")
    ap.add_argument("--min-size", type=int, default=300, help="短边最小像素，默认 300")
    ap.add_argument("--blur-threshold", type=float, default=50.0,
                    help="拉普拉斯方差下限，低于此判为模糊，默认 50")
    ap.add_argument("--hash-threshold", type=int, default=5,
                    help="dHash 汉明距离阈值，小于等于判为近似重复，默认 5")
    ap.add_argument("--no-dedup", action="store_true", help="关闭重复检测")
    args = ap.parse_args()

    if not os.path.isdir(args.input):
        sys.exit("输入目录不存在：" + args.input)

    rows = scan(args.input, args.min_size, args.blur_threshold,
                args.hash_threshold, not args.no_dedup)
    write_csv(rows, args.output)

    ok = sum(1 for r in rows if r["status"] == "ok")
    people = len({r["person_id"] for r in rows if r["person_id"]})
    print("扫描完成：共 %d 张，有效 %d 张，人物 %d 人" % (len(rows), ok, people))
    print("结果已写入：" + args.output)
    print("提示：status != ok 的图片请删除或重拍；source/license 请按实际来源复核。")


if __name__ == "__main__":
    main()
