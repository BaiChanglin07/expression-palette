# -*- coding: utf-8 -*-
"""
检索实验 v2：用 C 的真实图片 + B 提取的真实表情参数，完成 5 组检索实验。

数据：real_data/real_features.jsonl（由 extract_real_features.py 生成，mediapipe 1.1.0）
维度：按 C 接口 active_dims，排除 _neutral(0) 与 gaze(11-18)，用 43 项
输出：实验结果.md（文字表格）+ 实验结果.html（带真实图片的直观结果页）

运行：
    python extract_real_features.py   # 首次，或数据更新时
    python experiment.py
"""

import json
from pathlib import Path

from similarity import cosine_similarity, euclidean_distance
from search import search
from blendshape_names import BLENDSHAPE_NAMES, ACTIVE_DIMS, REGIONS_C

BASE = Path(__file__).resolve().parent
FEATURES = BASE / "real_features.jsonl"

EXP_CN = {
    "happy": "开心", "smile": "微笑", "sad": "悲伤", "angry": "生气",
    "surprise": "惊讶", "surprised": "惊讶", "fear": "恐惧",
    "neutral": "平静", "thinking": "思考", "contempt": "轻蔑", "disgust": "厌恶",
}


def load_library():
    recs = [json.loads(line) for line in FEATURES.read_text(encoding="utf-8").splitlines()]
    return [{
        "image_id": r["image_id"],
        "path": r["path"],
        "label": r["expression"],
        "expression": r["expression"],
        "vector": r["vector"],
    } for r in recs]


def cn(expr):
    return EXP_CN.get(expr, expr)


def md_table(results):
    lines = ["| 排名 | 图片 | 标注表情 | 相似度 |", "|---|---|---|---|"]
    for rank, r in enumerate(results, 1):
        lines.append("| %d | %s | %s | %.4f |" % (
            rank, r["image_id"] + ".jpg", cn(r["label"]), r["score"]))
    return "\n".join(lines)


def html_cards(groups):
    parts = []
    for sub, results in groups:
        parts.append('<div class="group"><h3>%s</h3><div class="row">' % sub)
        for r in results:
            parts.append(
                '<div class="card"><img src="%s" alt="%s">'
                '<div class="cap">%s<br><span>%s · %.4f</span></div></div>'
                % ("../C_dataset/images/samples/" + r["image_id"] + ".jpg",
                   r["image_id"], r["image_id"], cn(r["label"]), r["score"]))
        parts.append("</div></div>")
    return "\n".join(parts)


def main():
    lib = load_library()
    by_id = {r["image_id"]: r for r in lib}
    experiments = []   # (标题, 说明, [(子标题, results)])

    # 实验 1：基础检索
    q = by_id["IMG000013"]
    experiments.append((
        "实验 1：基础检索（开心图）",
        "查询 IMG000013（标注 happy），排除自身，用 43 维 active_dims 检索，验证能否召回同类表情。",
        [("Top 5 相似图片", search(q["vector"], lib, top_k=5, method="cosine",
                                exclude=q["path"], dims=ACTIVE_DIMS))]))

    # 实验 2：跨人物同表情 —— 老师第 4 条
    q = by_id["IMG000006"]
    experiments.append((
        "实验 2：跨人物同表情匹配（开心）",
        "查询 IMG000006（标注 happy），看能否召回另一张开心图 IMG000013——不靠检索原图证明有效。",
        [("Top 5 相似图片", search(q["vector"], lib, top_k=5, method="cosine",
                                exclude=q["path"], dims=ACTIVE_DIMS))]))

    # 实验 3：跨人物负面表情
    q = by_id["IMG000017"]
    experiments.append((
        "实验 3：跨人物负面表情匹配（生气）",
        "查询 IMG000017（标注 angry），看能否召回另一张生气图 IMG000015。",
        [("Top 5 相似图片", search(q["vector"], lib, top_k=5, method="cosine",
                                exclude=q["path"], dims=ACTIVE_DIMS))]))

    # 实验 4：平静表情的干扰分析
    q = by_id["IMG000005"]
    experiments.append((
        "实验 4：平静表情的检索表现",
        "查询 IMG000005（标注 neutral），观察平静表情容易被哪些表情干扰。",
        [("Top 5 相似图片", search(q["vector"], lib, top_k=5, method="cosine",
                                exclude=q["path"], dims=ACTIVE_DIMS))]))

    # 实验 5：余弦 vs 欧氏
    q = by_id["IMG000006"]
    others = [r for r in lib if r["image_id"] != "IMG000006"]
    experiments.append((
        "实验 5：余弦相似度 vs 欧氏距离",
        "同一张查询图 IMG000006，两种方法各取 Top 5，对比排序差异。",
        [("余弦相似度（越大越像）", search(q["vector"], others, top_k=5,
                                       method="cosine", dims=ACTIVE_DIMS)),
         ("欧氏距离（越小越像）", search(q["vector"], others, top_k=5,
                                     method="euclidean", dims=ACTIVE_DIMS))]))

    # 写 Markdown
    md = ["# 第一阶段检索实验结果（真实数据版）\n",
          "> 数据：C 提供 19 张真实表情图，其中 15 张成功检测人脸并提取特征；"
          "mediapipe 1.1.0 + 模型 face_landmarker_float16_v1（与 B 一致）。\n",
          "> 维度：C 接口 active_dims，排除 `_neutral`(0) 与视线 gaze(11–18)，用 43 项。\n",
          "> 生成：`python experiment.py`（先跑 extract_real_features.py）。\n"]
    for title, desc, groups in experiments:
        md.append("\n## %s\n" % title)
        md.append(desc + "\n")
        for sub, res in groups:
            md.append("**%s**\n" % sub)
            md.append(md_table(res) + "\n")
    (BASE / "实验结果.md").write_text("\n".join(md), encoding="utf-8")

    # 写 HTML（带真实图片）
    body = []
    for title, desc, groups in experiments:
        body.append('<section><h2>%s</h2><p class="desc">%s</p>%s</section>'
                    % (title, desc, html_cards(groups)))
    html = """<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<title>第一阶段检索实验结果（真实数据）</title>
<style>
body{font-family:"Microsoft YaHei",sans-serif;margin:0;padding:24px;background:#f7f8fa;color:#222}
h1{font-size:22px}h2{font-size:17px;margin:28px 0 6px}
.desc{color:#555;font-size:13px;margin:0 0 12px}
section{background:#fff;border-radius:10px;padding:16px 20px;margin-bottom:18px;box-shadow:0 1px 4px rgba(0,0,0,.06)}
.group h3{font-size:13px;color:#666;font-weight:500;margin:14px 0 8px}
.row{display:flex;gap:12px;flex-wrap:wrap}
.card{width:140px;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;background:#fff}
.card img{width:100%;height:150px;object-fit:cover;display:block}
.cap{padding:6px 8px;font-size:12px;line-height:1.5}
.cap span{color:#888;font-size:11px}
.note{background:#fff8e6;border-left:4px solid #f0a500;padding:10px 14px;border-radius:4px;font-size:13px;color:#664}
</style></head><body>
<h1>第一阶段检索实验结果（真实数据版）</h1>
<div class="note">数据：C 的真实表情图 15 张（19 张中 4 张 MediaPipe 未检测到人脸）；
mediapipe 1.1.0，模型 face_landmarker_float16_v1，与 B 一致；
检索用 43 维 active_dims（排除 _neutral 与 gaze）。</div>
__BODY__
</body></html>""".replace("__BODY__", "\n".join(body))
    (BASE / "实验结果.html").write_text(html, encoding="utf-8")

    print("实验完成，已生成 实验结果.md 和 实验结果.html\n")
    for title, desc, groups in experiments:
        print("=" * 60)
        print(title)
        for sub, res in groups:
            print("  " + sub)
            for r in res:
                print("    %-12s %-6s %.4f" % (r["image_id"], cn(r["label"]), r["score"]))


if __name__ == "__main__":
    main()
