#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""批量导入素材到本地工作区（新增图片时运行，全量图最终同步到飞书云空间）。

设计原则（配合「公开仓库只留样例图 + 清单，全量图在飞书」架构）：
  1. 只追加新图到清单，绝不覆盖已有行；image_id 接续现有最大编号 IMGxxxxxx。
  2. 每张新图先做质检（分辨率/模糊/dHash 近似重复），不合格的不入库。
  3. 计算 sha256 写入清单，作为内容校验与跨存储一致性依据。
  4. 图片落地到本地 images/ 目录；之后用 sync_to_feishu.py 上传到飞书云空间。
  5. 文件名用独立编号，不含表情/角度标签；标签只存 CSV。

用法：
    # 从本地目录批量导入（目录内每张图一个文件）
    python tools/import_assets.py --input-dir ./new_images --manifest 素材清单.csv \
        --expression happy --angle front \
        --source "https://commons.wikimedia.org/..." --license "cc by 4.0" --notes "批量导入批次A"

    # 从一个「文件名,表情,角度,来源,许可,备注」的 CSV 导入（多标签场景）
    python tools/import_assets.py --input-csv ./batch.csv --manifest 素材清单.csv

    # 先看会导入什么，不真正写入
    python tools/import_assets.py --input-dir ./new_images --manifest 素材清单.csv --dry-run

依赖见 requirements.txt。本工具只做初筛，最终仍需人工复核表情标签与肖像权。
"""
import argparse
import csv
import hashlib
import os
import shutil
import sys

try:
    from PIL import Image
    import numpy as np
except ImportError as exc:  # pragma: no cover
    sys.exit("缺少依赖，请先运行 pip install -r tools/requirements.txt : " + str(exc))


FIELDS = ["image_id", "file_path", "expression", "angle", "width", "height",
          "blur_score", "duplicate_of", "sha256", "storage", "feishu_url",
          "source", "license", "status", "notes"]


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


def sha256_of(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def next_id(rows):
    mx = 0
    for r in rows:
        v = r.get("image_id", "")
        if v.startswith("IMG") and v[3:].isdigit():
            mx = max(mx, int(v[3:]))
    return mx + 1


def load_manifest(path):
    if not os.path.isfile(path):
        return []
    with open(path, encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def existing_hashes(rows, base_dir, hash_threshold):
    """返回 [(dhash, image_id)]，用于近似重复检测。缺失文件跳过。"""
    out = []
    for r in rows:
        p = r.get("file_path", "")
        full = p if os.path.isabs(p) else os.path.join(base_dir, p.replace("/", os.sep))
        if not os.path.exists(full):
            continue  # 全量图已迁到飞书，本地无文件则不参与 dHash 比对
        try:
            with Image.open(full) as img:
                out.append((dhash(img), r["image_id"], sha256_of(full)))
        except Exception:
            continue
    return out


def collect_tasks(args):
    """返回 [(图路径, expression, angle, source, license, notes)]。"""
    tasks = []
    if args.input_csv:
        with open(args.input_csv, encoding="utf-8-sig") as f:
            for r in csv.DictReader(f):
                tasks.append((r["file"], r.get("expression", ""), r.get("angle", "front"),
                              r.get("source", ""), r.get("license", ""), r.get("notes", "")))
    elif args.input_dir:
        for name in sorted(os.listdir(args.input_dir)):
            if name.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                tasks.append((os.path.join(args.input_dir, name), args.expression,
                              args.angle, args.source, args.license, args.notes))
    return tasks


def main():
    ap = argparse.ArgumentParser(description="批量导入新素材（只追加，不覆盖正式清单）")
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--input-dir", help="包含新图片的目录")
    src.add_argument("--input-csv", help="清单 CSV：file,expression,angle,source,license,notes")
    ap.add_argument("--manifest", default="素材清单.csv", help="正式清单路径")
    ap.add_argument("--expression", default="", help="--input-dir 模式下统一的表情标签")
    ap.add_argument("--angle", default="front", help="--input-dir 模式下统一的角度标签")
    ap.add_argument("--source", default="", help="--input-dir 模式下统一的来源 URL")
    ap.add_argument("--license", default="", help="--input-dir 模式下统一的许可")
    ap.add_argument("--notes", default="", help="--input-dir 模式下统一备注")
    ap.add_argument("--min-size", type=int, default=300, help="短边最小像素，默认 300")
    ap.add_argument("--blur-threshold", type=float, default=50.0, help="拉普拉斯方差下限，默认 50")
    ap.add_argument("--hash-threshold", type=int, default=5, help="dHash 汉明距离阈值，默认 5")
    ap.add_argument("--images-dir", default="images", help="图片落地目录")
    ap.add_argument("--dry-run", action="store_true", help="只打印计划，不写入")
    args = ap.parse_args()

    base_dir = os.path.dirname(os.path.abspath(args.manifest))
    rows = load_manifest(args.manifest)
    known_hash = existing_hashes(rows, base_dir, args.hash_threshold)
    known_sha = {h for _, _, h in known_hash}
    tasks = collect_tasks(args)
    if not tasks:
        sys.exit("没有找到待导入的图片")

    next_num = next_id(rows)
    accepted, rejected = [], []
    planned = []

    for src_path, expr, angle, source, license_, notes in tasks:
        if not os.path.isfile(src_path):
            rejected.append((src_path, "文件不存在"))
            continue
        try:
            with Image.open(src_path) as img:
                w, h = img.size
                hsh = dhash(img)
                score = blur_score(img)
        except Exception as exc:
            rejected.append((src_path, "无法读取: %s" % exc))
            continue
        if min(w, h) < args.min_size:
            rejected.append((src_path, "低分辨率 %dx%d" % (w, h)))
            continue
        if score < args.blur_threshold:
            rejected.append((src_path, "模糊 score=%.1f" % score))
            continue
        dup = next((fid for dh, fid, _ in known_hash
                    if hamming(hsh, dh) <= args.hash_threshold), None)
        if dup is not None:
            rejected.append((src_path, "近似重复于 %s" % dup))
            continue
        sha = sha256_of(src_path)
        if sha in known_sha:
            rejected.append((src_path, "内容完全重复 sha256"))
            continue

        fid = "IMG%06d" % next_num
        next_num += 1
        rel = "%s/%s.jpg" % (args.images_dir.replace("\\", "/"), fid)
        newrow = {
            "image_id": fid, "file_path": rel, "expression": expr, "angle": angle,
            "width": str(w), "height": str(h), "blur_score": "%.1f" % score,
            "duplicate_of": "", "sha256": sha, "storage": "local",
            "feishu_url": "", "source": source, "license": license_,
            "status": "ok", "notes": notes,
        }
        planned.append((src_path, newrow))
        known_hash.append((hsh, fid, sha))
        known_sha.add(sha)

    print("待导入 %d 张 | 计划接收 %d 张 | 拒绝 %d 张" %
          (len(tasks), len(planned), len(rejected)))
    for p, reason in rejected:
        print("  拒绝：%s（%s）" % (os.path.basename(p), reason))
    for src_path, row in planned:
        print("  接收：%s -> %s [%s/%s] sha256=%s..." %
              (os.path.basename(src_path), row["image_id"], row["expression"],
               row["angle"], row["sha256"][:12]))

    if args.dry_run:
        print("（dry-run：未写入任何文件）")
        return

    # 真正写入：落地图片 + 追加清单
    img_root = os.path.join(base_dir, args.images_dir)
    os.makedirs(img_root, exist_ok=True)
    for src_path, row in planned:
        dst = os.path.join(img_root, row["image_id"] + ".jpg")
        try:
            with Image.open(src_path) as img:
                img.convert("RGB").save(dst, "JPEG", quality=90)
        except Exception as exc:
            print("  写入失败 %s: %s" % (row["image_id"], exc))
            continue
        rows.append(row)

    with open(args.manifest, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    print("清单已更新：%s（共 %d 行）" % (args.manifest, len(rows)))
    print("提示：新图已落地本地 images/，运行 sync_to_feishu.py 上传到飞书并回填 feishu_url。")


if __name__ == "__main__":
    main()
