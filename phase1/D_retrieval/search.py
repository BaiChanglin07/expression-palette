# -*- coding: utf-8 -*-
"""
检索主程序：输入一个表情向量，从素材库找出最像的图片并按相似度排序
第一阶段只做算法验证，不做界面

v2 更新（2026-12-17）：
    - 支持 dims 参数（传入 active_dims，默认排除 _neutral 与 gaze，用 43 维）
    - 支持 region_dims 参数（局部检索：只比某个区域的维度）
"""

from similarity import cosine_similarity, euclidean_distance, manhattan_distance

# 方法名 -> (打分函数, 是否分数越大越像)
METHODS = {
    "cosine": (cosine_similarity, True),
    "euclidean": (euclidean_distance, False),
    "manhattan": (manhattan_distance, False),
}


def _take(vec, dims):
    """按维度掩码取子集；dims 为 None 时取全部。"""
    return [vec[i] for i in dims] if dims is not None else vec


def search(query_vector, image_library, top_k=5, method="cosine", exclude=None,
           dims=None, region_dims=None):
    """
    在素材库里检索最相似的表情图片。

    参数：
        query_vector: 查询表情向量，52 个数
        image_library: 素材库，[{"path","vector","label",...}, ...]
        top_k: 返回前几张
        method: cosine / euclidean / manhattan
        exclude: 要排除的图片路径（例如查询图本身）
        dims: 维度掩码，如 C 接口的 active_dims（43 项索引）。None 表示用全部 52 维。
        region_dims: 局部检索时指定区域维度索引（如眉毛 [1,2,3,4,5]）。优先于 dims。

    返回：
        [{"path","label","score"}, ...]，按相似度从高到低排序
    """
    if method not in METHODS:
        raise ValueError("不支持的方法：%s" % method)
    score_fn, higher_is_better = METHODS[method]
    use_dims = region_dims if region_dims is not None else dims

    q = _take(query_vector, use_dims)
    results = []
    for item in image_library:
        if exclude and item["path"] == exclude:
            continue
        v = _take(item["vector"], use_dims)
        score = score_fn(q, v)
        out = {"path": item["path"], "label": item["label"], "score": round(score, 4)}
        for k in ("image_id", "expression"):
            if k in item:
                out[k] = item[k]
        results.append(out)

    results.sort(key=lambda x: x["score"], reverse=higher_is_better)
    return results[:top_k]
