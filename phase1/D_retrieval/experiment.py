# -*- coding: utf-8 -*-
"""
第一阶段检索实验：生成模拟表情数据，跑 5 组检索实验，输出实验结果文档。

说明：
    真实图片和 B 的 MediaPipe 提取代码尚未到位，本脚本先用模拟的 52 维
    Blendshapes 向量验证算法可行性（老师安排里允许的过渡方案）。
    B、C 数据到位后，把 build_mock_library() 换成读取真实数据即可，
    检索算法 search.py / similarity.py 不用改。

运行：python experiment.py
"""

import random
from similarity import cosine_similarity, euclidean_distance
from search import search

# MediaPipe Face Landmarker 输出的 52 项 Blendshapes 标准名称（顺序需与 B 统一）
BLENDSHAPE_NAMES = [
    "browDownLeft", "browDownRight", "browInnerUp", "browOuterUpLeft", "browOuterUpRight",
    "cheekPuff", "cheekSquintLeft", "cheekSquintRight",
    "eyeBlinkLeft", "eyeBlinkRight", "eyeLookDownLeft", "eyeLookDownRight",
    "eyeLookInLeft", "eyeLookInRight", "eyeLookOutLeft", "eyeLookOutRight",
    "eyeLookUpLeft", "eyeLookUpRight", "eyeSquintLeft", "eyeSquintRight",
    "eyeWideLeft", "eyeWideRight", "jawForward", "jawLeft", "jawOpen", "jawRight",
    "mouthClose", "mouthDimpleLeft", "mouthDimpleRight", "mouthFrownLeft", "mouthFrownRight",
    "mouthFunnel", "mouthLeft", "mouthLowerDownLeft", "mouthLowerDownRight",
    "mouthPressLeft", "mouthPressRight", "mouthPucker", "mouthRight",
    "mouthRollLower", "mouthRollUpper", "mouthShrugLower", "mouthShrugUpper",
    "mouthSmileLeft", "mouthSmileRight", "mouthStretchLeft", "mouthStretchRight",
    "mouthUpperUpLeft", "mouthUpperUpRight", "noseSneerLeft", "noseSneerRight",
]
IDX = {name: i for i, name in enumerate(BLENDSHAPE_NAMES)}

# 每种表情的"典型激活模式"：哪些维度高、高多少
EXPRESSION_PATTERN = {
    "happy": {
        "mouthSmileLeft": 0.9, "mouthSmileRight": 0.9,
        "cheekSquintLeft": 0.6, "cheekSquintRight": 0.6,
        "eyeSquintLeft": 0.3, "eyeSquintRight": 0.3,
    },
    "sad": {
        "mouthFrownLeft": 0.8, "mouthFrownRight": 0.8,
        "browInnerUp": 0.7, "eyeBlinkLeft": 0.3, "eyeBlinkRight": 0.3,
    },
    "angry": {
        "browDownLeft": 0.9, "browDownRight": 0.9,
        "noseSneerLeft": 0.6, "noseSneerRight": 0.6,
        "mouthFrownLeft": 0.5, "mouthFrownRight": 0.5,
    },
    "surprise": {
        "jawOpen": 0.9, "eyeWideLeft": 0.8, "eyeWideRight": 0.8,
        "browInnerUp": 0.6,
    },
    "neutral": {},  # 所有维度都接近 0
}

EXP_CN = {"happy": "开心", "sad": "悲伤", "angry": "生气", "surprise": "惊讶", "neutral": "平静"}


def build_mock_library():
    """生成 6 个人 × 5 种表情 = 30 张模拟图片的表情向量。"""
    rng = random.Random(20261214)  # 固定种子，保证结果可复现
    # 每个人的"个人偏置"：表情习惯不同，模拟个体差异
    person_bias = {
        p: [rng.uniform(-0.04, 0.04) for _ in range(52)]
        for p in range(1, 7)
    }

    library = []
    for person in range(1, 7):
        for exp in ["happy", "sad", "angry", "surprise", "neutral"]:
            vec = [0.0] * 52
            for name, strength in EXPRESSION_PATTERN[exp].items():
                vec[IDX[name]] = strength
            # 叠加个人偏置 + 轻微随机噪声，再裁剪到 0~1
            for i in range(52):
                vec[i] = max(0.0, min(1.0, vec[i] + person_bias[person][i]
                                      + rng.uniform(-0.03, 0.03)))
            library.append({
                "path": "mock/person%d_%s.jpg" % (person, exp),
                "vector": [round(x, 3) for x in vec],
                "label": exp,
                "person": person,
            })
    return library


def find(library, path):
    return next(item for item in library if item["path"] == path)


def fmt_rows(results):
    """把检索结果格式化成 Markdown 表格行。"""
    lines = ["| 排名 | 图片 | 真实表情 | 相似度 |", "|---|---|---|---|"]
    for rank, r in enumerate(results, 1):
        lines.append("| %d | %s | %s | %.4f |" % (
            rank, r["path"].split("/")[-1], EXP_CN.get(r["label"], r["label"]), r["score"]))
    return "\n".join(lines)


def main():
    lib = build_mock_library()
    out = []
    out.append("# 第一阶段检索实验结果\n")
    out.append("> 数据来源：6 人 × 5 种表情 = 30 张模拟表情向量（52 维 Blendshapes）。\n")
    out.append("> 说明：B 的 MediaPipe 提取代码和 C 的真实图片尚未到位，按老师安排先用模拟数据验证算法。\n")
    out.append("> 结果由 `python experiment.py` 自动生成，固定随机种子，可复现。\n")

    # 实验 1：基础检索 —— 库内一张笑脸，验证能不能返回笑脸
    q = find(lib, "mock/person1_happy.jpg")
    res = search(q["vector"], lib, top_k=5, method="cosine")
    out.append("\n## 实验 1：基础检索（笑脸）\n")
    out.append("查询：`person1_happy.jpg`（开心）。**排除查询图本身**，看返回的是不是同类表情。\n")
    out.append(fmt_rows(search(q["vector"], lib, top_k=5, method="cosine",
                               exclude=q["path"])) + "\n")

    # 实验 2：跨人物开心匹配 —— 老师第 4 条要求
    q = find(lib, "mock/person2_happy.jpg")
    out.append("\n## 实验 2：跨人物匹配 —— 开心\n")
    out.append("查询：**人物 2** 的笑脸，排除本人所有图片，看能否召回**其他人**的笑脸。\n")
    others = [x for x in lib if x["person"] != 2]
    out.append(fmt_rows(search(q["vector"], others, top_k=5, method="cosine")) + "\n")

    # 实验 3：跨人物生气匹配
    q = find(lib, "mock/person4_angry.jpg")
    out.append("\n## 实验 3：跨人物匹配 —— 生气\n")
    out.append("查询：**人物 4** 的生气表情，排除本人，验证负面表情也能跨人物匹配。\n")
    others = [x for x in lib if x["person"] != 4]
    out.append(fmt_rows(search(q["vector"], others, top_k=5, method="cosine")) + "\n")

    # 实验 4：相近表情区分 —— 惊讶 vs 其他
    q = find(lib, "mock/person3_surprise.jpg")
    out.append("\n## 实验 4：相近/易混表情区分 —— 惊讶\n")
    out.append("查询：惊讶表情。看嘴部张开的「惊讶」能否与「开心」「平静」区分开。\n")
    out.append(fmt_rows(search(q["vector"], lib, top_k=5, method="cosine",
                               exclude=q["path"])) + "\n")

    # 实验 5：余弦 vs 欧氏 对比
    q = find(lib, "mock/person5_happy.jpg")
    out.append("\n## 实验 5：余弦相似度 vs 欧氏距离 对比\n")
    out.append("查询：`person5_happy.jpg`（开心），排除本人。\n")
    others = [x for x in lib if x["person"] != 5]
    out.append("**余弦相似度（越大越像）**\n")
    out.append(fmt_rows(search(q["vector"], others, top_k=5, method="cosine")) + "\n")
    out.append("**欧氏距离（越小越像）**\n")
    out.append(fmt_rows(search(q["vector"], others, top_k=5, method="euclidean")) + "\n")

    out.append("\n---\n")
    out.append("## 两种算法对比小结\n")
    out.append("- 余弦相似度聚焦「表情类型是否一致」，忽略强度差异，适合「找同类灵感」。\n")
    out.append("- 欧氏距离看重绝对数值，强度不同会拉大距离，可辅助判断「表情强弱」。\n")

    text = "\n".join(out)
    with open("实验结果.md", "w", encoding="utf-8") as f:
        f.write(text)
    print("实验完成，结果已写入 实验结果.md\n")
    print("=" * 50)
    print(text)


if __name__ == "__main__":
    main()
