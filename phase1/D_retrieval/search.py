# -*- coding: utf-8 -*-
"""
检索主程序：输入一个表情向量，从素材库找出最像的图片并按相似度排序
第一阶段只做算法验证，不做界面
"""

from similarity import cosine_similarity, euclidean_distance, manhattan_distance

# 方法名 -> (打分函数, 是否分数越大越像)
METHODS = {
    "cosine": (cosine_similarity, True),
    "euclidean": (euclidean_distance, False),
    "manhattan": (manhattan_distance, False),
}


def search(query_vector, image_library, top_k=5, method="cosine", exclude=None):
    """
    在素材库里检索最相似的表情图片。

    参数：
        query_vector: 查询表情向量，52 个 0~1 的小数
        image_library: 素材库，格式 [{"path": 图片路径, "vector": [52个数], "label": 表情标签}, ...]
        top_k: 返回前几张，默认 5
        method: cosine / euclidean / manhattan
        exclude: 要排除的图片路径（例如查询图本身，避免"检索到自己"）

    返回：
        [{"path", "label", "score"}, ...]，按相似度从高到低排序
    """
    if method not in METHODS:
        raise ValueError("不支持的方法：%s" % method)
    score_fn, higher_is_better = METHODS[method]

    results = []
    for item in image_library:
        if exclude and item["path"] == exclude:
            continue
        score = score_fn(query_vector, item["vector"])
        results.append({
            "path": item["path"],
            "label": item["label"],
            "score": round(score, 4),
        })

    results.sort(key=lambda x: x["score"], reverse=higher_is_better)
    return results[:top_k]
