# -*- coding: utf-8 -*-
"""阶段三 C：人工目视复核后，从联调库剔除不合格图（三件套同步）。

用法：python prune.py IMG000125 IMG000128 ... --reason "非真人/标注线/标签不符"
从 features.jsonl、本地素材清单.csv、images/ 三处同步移除，并追加剔除记录
到 dev_sample/剔除记录.csv（可审计）。

注意：剔除后编号不回填（保持与已交付 B/D 的编号稳定），只是从库里移除。
"""
from __future__ import annotations

import argparse
import csv
import json
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "dev_sample"


def main() -> None:
    ap = argparse.ArgumentParser(description="目视复核后剔除不合格图")
    ap.add_argument("ids", nargs="+", help="要剔除的 image_id，如 IMG000145")
    ap.add_argument("--reason", required=True, help="剔除理由（写入记录）")
    args = ap.parse_args()

    jsonl = OUT / "features.jsonl"
    csv_path = OUT / "本地素材清单.csv"
    log_path = OUT / "剔除记录.csv"
    targets = set(args.ids)

    # 1) features.jsonl
    rows = [json.loads(l) for l in jsonl.read_text(encoding="utf-8").splitlines() if l.strip()]
    removed = [r for r in rows if r["image_id"] in targets]
    kept = [r for r in rows if r["image_id"] not in targets]
    jsonl.write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in kept), encoding="utf-8")

    # 2) 清单 CSV
    with csv_path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        fields = reader.fieldnames
        crows = list(reader)
    crows = [r for r in crows if r["image_id"] not in targets]
    with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(crows)

    # 3) 图片
    for iid in targets:
        (OUT / "images" / (iid + ".jpg")).unlink(missing_ok=True)

    # 4) 剔除记录（追加）
    exists = log_path.exists()
    with log_path.open("a", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["image_id", "expression", "reason", "date"])
        if not exists:
            w.writeheader()
        for r in removed:
            w.writerow({"image_id": r["image_id"], "expression": r.get("expression", ""),
                        "reason": args.reason, "date": datetime.now().strftime("%Y-%m-%d")})

    print("剔除 %d 张：" % len(removed), [r["image_id"] for r in removed])
    print("库内剩余 %d 张" % len(kept))


if __name__ == "__main__":
    main()
