# -*- coding: utf-8 -*-
"""阶段三 C：把 Openverse 取到的候选图下载到候选池，并生成候选清单。

背景：本机直连 Openverse API 被代理拦截（502），候选元数据由 WebFetch 取回后
按表情定向整理成 candidates/batch1.json（含 source/license/creator 全字段），
本脚本只读该 JSON 下载，不重复请求 API。Flickr CDN 需带 Referer 才能下载。

下载后的人脸检测 + front/mild 姿态筛选由 build_local_library.py 完成；本脚本
只做「下载 + 基础质量预检（可解码/短边≥300px）+ 分配编号 + 记录来源授权」。

运行（Python 3.9+，标准库即可，cv2/numpy 可选用于预检）：
    python phase2/C_dataset/tools/fetch_candidates.py \
        --candidates phase2/C_dataset/candidates/batch1.json \
        --out-dir phase2/C_dataset/images/pool
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent.parent
MASTER_MANIFEST = REPO / "phase1" / "C_dataset" / "素材清单.csv"

# Flickr CDN 需要 Referer 才返回图片
HEADERS = {
    "Referer": "https://www.flickr.com/",
    "User-Agent": "Mozilla/5.0 (compatible; expression-palette/1.0; asset collection)",
}


def license_str(code: str, version: str) -> str:
    """把 Openverse 的 license code 转成人类可读的授权串。"""
    mapping = {
        "by": "cc by", "by-sa": "cc by-sa", "cc0": "cc0", "pdm": "public domain mark",
        "by-nc": "cc by-nc", "by-nd": "cc by-nd", "by-nc-sa": "cc by-nc-sa",
    }
    c = mapping.get(code, code)
    return (c + " " + version).strip()


def max_existing_id() -> int:
    """从阶段一主清单取当前最大编号，新编号从其后递增。"""
    mx = 0
    if MASTER_MANIFEST.exists():
        with MASTER_MANIFEST.open(encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                v = r.get("image_id", "")
                if v.startswith("IMG") and v[3:].isdigit():
                    mx = max(mx, int(v[3:]))
    return mx


def download(url: str, dest: Path) -> bool:
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=40) as resp:
            data = resp.read()
        if len(data) < 8000:  # 太小通常是错误页/占位图
            return False
        dest.write_bytes(data)
        return True
    except Exception as e:  # noqa: BLE001 - 单张失败不影响批次
        print("  下载失败 %s: %s" % (url, e))
        return False


def blur_score(bgr) -> float:
    """灰度 Laplacian 方差，与阶段一/第四阶段口径一致。"""
    import cv2
    import numpy as np
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
    lap = -4 * g[1:-1, 1:-1] + g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]
    return round(float(lap.var()), 1) if lap.size else 0.0


def quality_ok(path: Path) -> tuple[bool, str, str]:
    """基础预检：可解码 + 短边≥300px。返回 (是否合格, 尺寸描述, blur_score)。"""
    try:
        import cv2
        import numpy as np
        bgr = cv2.imdecode(np.fromfile(str(path), dtype=np.uint8), cv2.IMREAD_COLOR)
        if bgr is None:
            return False, "decode_error", ""
        h, w = bgr.shape[:2]
        if min(h, w) < 300:
            return False, "too_small_%dx%d" % (w, h), ""
        return True, "%dx%d" % (w, h), str(blur_score(bgr))
    except ImportError:
        return True, "unknown(cv2 missing)", ""


def main() -> None:
    ap = argparse.ArgumentParser(description="Openverse/Flickr 候选下载 → 候选池")
    ap.add_argument("--candidates", default=str(HERE.parent / "candidates" / "batch1.json"))
    ap.add_argument("--out-dir", default=str(HERE.parent / "images" / "pool"))
    ap.add_argument("--min-id", type=int, default=0, help="其实编号；默认从主清单最大编号+1")
    args = ap.parse_args()

    cand_path = Path(args.candidates)
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    items = json.loads(cand_path.read_text(encoding="utf-8"))

    start = args.min_id if args.min_id > 0 else max_existing_id() + 1
    name_to_id: dict[str, str] = {}  # url -> image_id，便于回填
    fields = ["image_id", "expression", "angle", "width", "height", "blur_score",
              "source", "license", "status", "notes", "sha256", "storage", "feishu_url",
              "url", "creator", "license_code", "license_version"]
    rows: list[dict] = []
    nid = start
    ok = 0
    for it in items:
        url = it["url"]
        image_id = "IMG%06d" % nid
        dest = out / (image_id + ".jpg")
        print("[%s] %s -> %s" % (it["expression"], url[-24:], image_id))
        if not download(url, dest):
            nid += 1
            continue
        good, dims, bs = quality_ok(dest)
        if not good:
            dest.unlink(missing_ok=True)
            print("  质量不合格 %s，跳过" % dims)
            nid += 1
            continue
        w, h = (dims.split("x") if "x" in dims else ("", ""))
        sha = hashlib.sha256(dest.read_bytes()).hexdigest()
        rows.append({
            "image_id": image_id,
            "expression": it["expression"],
            "angle": "",
            "width": w, "height": h, "blur_score": bs,
            "source": it["landing_url"],
            "license": license_str(it["license_code"], it["license_version"]),
            "status": "candidate",
            "notes": "Openverse/Flickr %s | %s | %s" % (cand_path.stem, it.get("title", ""), it["creator"]),
            "sha256": sha, "storage": "local", "feishu_url": "",
            "url": url, "creator": it["creator"],
            "license_code": it["license_code"], "license_version": it["license_version"],
        })
        name_to_id[url] = image_id
        ok += 1
        nid += 1

    csv_path = out / "候选清单.csv"
    with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    print("\n下载合格 %d/%d 张 -> %s" % (ok, len(items), out))
    print("候选清单 -> %s" % csv_path)


if __name__ == "__main__":
    main()
