# -*- coding: utf-8 -*-
"""C 第四阶段：由 C 的 features.jsonl 导出给 B 前端的素材元数据快照。

B 的 js/data/assetMeta.js 需要每个 image_id 的 source/license/expression/pose/path。
本脚本把导出能力沉淀在 C 侧，C 有增删后可直接运行、把产物交给 B 同步，
避免 C 与 B 的素材元数据漂移。

用法：python phase2/C_dataset/tools/export_asset_meta.py
输出：phase2/C_dataset/sync/assetMeta.js（仅在 C 目录内生成，不改 B 文件）
"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "dev_sample"
OUT = HERE.parent / "sync" / "assetMeta.js"


def main() -> None:
    rows = [json.loads(l) for l in (BASE / "features.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
    meta = {
        r["image_id"]: {
            "source": r["source"],
            "license": r["license"],
            "expression": r["expression"],
            "pose": r["pose"],
            "path": r["path"],
        }
        for r in rows
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    header = "// Generated from phase2/C_dataset/dev_sample/features.jsonl (%d assets). Do not edit by hand.\n" % len(rows)
    OUT.write_text(header + "export const ASSET_META = " + json.dumps(meta, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("已导出 %d 条素材元数据 -> %s" % (len(rows), OUT))


if __name__ == "__main__":
    main()
