#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从正式清单生成素材统计，避免在多份文档中手工维护数量导致不一致。

用法：
    python tools/generate_stats.py --manifest 素材清单.csv
    python tools/generate_stats.py --manifest 素材清单.csv --output 素材统计.md

输出：终端打印统计摘要；可选写入 Markdown 文件供 README/阶段总结引用。
"""
import argparse
import csv
import os
from collections import Counter


def main():
    ap = argparse.ArgumentParser(description="从素材清单生成统计")
    ap.add_argument("--manifest", default="素材清单.csv", help="正式清单路径")
    ap.add_argument("--output", default="", help="可选：把统计写入 Markdown 文件")
    args = ap.parse_args()

    if not os.path.isfile(args.manifest):
        raise SystemExit("清单不存在：" + args.manifest)
    rows = list(csv.DictReader(open(args.manifest, encoding="utf-8-sig")))

    total = len(rows)
    valid = sum(1 for r in rows if r.get("status", "ok") == "ok")
    expr = Counter(r.get("expression", "") for r in rows)
    angle = Counter(r.get("angle", "") for r in rows)
    lic = Counter(r.get("license", "") for r in rows)

    lines = [
        "# 素材统计（自动生成）",
        "",
        "> 由 `tools/generate_stats.py` 从 `素材清单.csv` 生成，请勿手工维护本文件。",
        "",
        "- 清单记录数：**%d**" % total,
        "- 有效图片（status=ok）：**%d**" % valid,
        "",
        "## 表情分布",
        "",
        "| 表情 | 数量 |",
        "|---|---:|",
    ]
    for k, v in sorted(expr.items(), key=lambda x: (-x[1], x[0])):
        lines.append("| %s | %d |" % (k, v))
    lines += ["", "## 角度分布", "", "| 角度 | 数量 |", "|---|---:|"]
    for k, v in sorted(angle.items(), key=lambda x: (-x[1], x[0])):
        lines.append("| %s | %d |" % (k, v))
    lines += ["", "## 授权分布", "", "| 许可 | 数量 |", "|---|---:|"]
    for k, v in sorted(lic.items(), key=lambda x: (-x[1], x[0])):
        lines.append("| %s | %d |" % (k, v))

    text = "\n".join(lines) + "\n"
    print("清单记录数: %d | 有效: %d" % (total, valid))
    print("表情分布:", dict(expr))
    print("角度分布:", dict(angle))
    print("授权分布:", dict(lic))
    if args.output:
        os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
        with open(args.output, "w", encoding="utf-8") as f:
            f.write(text)
        print("统计已写入:", args.output)


if __name__ == "__main__":
    main()
