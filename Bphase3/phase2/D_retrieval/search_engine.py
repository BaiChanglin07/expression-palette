# -*- coding: utf-8 -*-
"""
检索引擎（D 模块核心算法）—— 第二阶段 Python 后端

一句话：拿到一个人的 52 维表情参数，从素材库里找出最像的参考图，按相似度排序返回。

对应文档：phase2/D_retrieval/检索模块设计与接口说明.md 第三章、第四章
遵循口径：数据保留 52 项，默认只用 43 项算相似度，视线 gaze 与中性 neutral 权重恒为 0。

这个文件是纯算法，不依赖 Flask，可以单独测试；server.py 负责把它包成网页接口。
"""

import math
from blendshape_names import BLENDSHAPE_NAMES, ACTIVE_DIMS, REGIONS_C

NUM = len(BLENDSHAPE_NAMES)  # 52

# 反查表：每个维度索引属于哪个区域（用于区域权重）
INDEX_TO_REGION = {}
for region, idxs in REGIONS_C.items():
    for i in idxs:
        INDEX_TO_REGION[i] = region


def base_weight(i):
    """基础权重：中性(0)和视线(11~18)恒为 0，其余 1.0。"""
    if i == 0 or 11 <= i <= 18:
        return 0.0
    return 1.0


def dims_for(mode, regions):
    """
    决定这次检索用哪些维度。
    整体检索：用默认 43 项 active_dims。
    局部检索：只用选中区域包含的维度（且仍排除 gaze/neutral）。
    """
    if mode == "partial" and regions:
        picked = set()
        for r in regions:
            picked.update(REGIONS_C.get(r, []))
        # 局部也要排除 gaze 和 neutral（它们权重恒 0，算了也没用）
        dims = [i for i in sorted(picked) if base_weight(i) > 0]
        return dims if dims else list(ACTIVE_DIMS)
    return list(ACTIVE_DIMS)


def weighted_cosine(q, x, dims, region_weights):
    """
    加权余弦相似度：score = dot(N(q⊙w), N(x⊙w))
    只有两边都有效（非 None）且权重>0 的维度才参与。
    返回 (score, 有效维度数)；若有效维度为 0 返回 (None, 0)。
    """
    num = 0.0
    norm_q = 0.0
    norm_x = 0.0
    valid = 0
    for i in dims:
        if i >= len(q) or i >= len(x):
            continue
        a, b = q[i], x[i]
        if a is None or b is None:
            continue
        w = base_weight(i) * region_weights.get(INDEX_TO_REGION.get(i, ""), 1.0)
        if w == 0:
            continue
        wa, wb = a * w, b * w
        num += wa * wb
        norm_q += wa * wa
        norm_x += wb * wb
        valid += 1
    if valid == 0 or norm_q == 0 or norm_x == 0:
        return None, 0
    return num / (math.sqrt(norm_q) * math.sqrt(norm_x)), valid


def pass_pose_filter(pose, angle):
    """
    角度硬过滤：素材姿态三轴都落在区间内才保留（含容差）。
    pose 为 None 时按 unknownPolicy 处理。
    """
    if not angle:
        return True
    if pose is None:
        return angle.get("unknownPolicy", "exclude") == "include"
    tol = angle.get("tolerance", 0) or 0
    for axis in ("yaw", "pitch", "roll"):
        rng = angle.get(axis)
        if rng and len(rng) == 2:
            lo, hi = rng[0] - tol, rng[1] + tol
            val = pose.get(axis)
            if val is None or not (lo <= val <= hi):
                return False
    return True


def pose_diff(q_pose, x_pose):
    """姿态差异（辅助排序/展示），姿态未知则返回 None。"""
    if not q_pose or not x_pose:
        return None
    return round(
        abs(q_pose.get("yaw", 0) - x_pose.get("yaw", 0))
        + abs(q_pose.get("pitch", 0) - x_pose.get("pitch", 0))
        + abs(q_pose.get("roll", 0) - x_pose.get("roll", 0)),
        2,
    )


def search(query, options, library):
    """
    主检索入口，对应文档 4.2/4.3 的契约。

    query:    {"parameters": [52个数或null], "pose": {...}或null}
    options:  {"mode","regions","regionWeights","angle","minSimilarity","limit","sort"}
    library:  [{"assetId","vector":[52],"pose":{...}或null,"path":...}, ...]

    返回: {"source":"backend","status":"ok","results":[...],"meta":{...}}
    """
    params = query.get("parameters") or []
    if len(params) != NUM:
        raise ValueError("查询参数必须是 52 项，当前 %d 项" % len(params))

    mode = options.get("mode", "overall")
    regions = options.get("regions") or []
    if mode == "partial" and not regions:
        raise ValueError("局部检索至少需要选择一个面部区域")

    region_weights = options.get("regionWeights") or {}
    angle = options.get("angle")
    min_sim = options.get("minSimilarity", 0.0)
    limit = options.get("limit", 20)
    sort = options.get("sort", "similarity-desc")

    dims = dims_for(mode, regions)
    q_pose = query.get("pose")

    filtered_by_angle = 0
    excluded_incomplete = 0
    results = []

    for item in library:
        # [1] 角度硬过滤（先过滤，与相似度无关）
        if not pass_pose_filter(item.get("pose"), angle):
            filtered_by_angle += 1
            continue
        # [2] 加权余弦打分
        score, valid = weighted_cosine(params, item.get("vector") or [], dims, region_weights)
        if valid == 0:  # 素材全部缺失/不可检索
            excluded_incomplete += 1
            continue
        if score < min_sim:  # [3] 阈值过滤
            continue
        results.append({
            "assetId": item.get("assetId") or item.get("image_id"),
            "score": round(score, 4),
            "poseDiff": pose_diff(q_pose, item.get("pose")),
            "path": item.get("path"),  # 附带给前端取图用，不影响契约
        })

    # [4] 排序：默认相似度降序；pose-diff-first 时姿态差异小的优先
    if sort == "pose-diff-first":
        results.sort(key=lambda r: (r["poseDiff"] is None, r["poseDiff"] or 0, -r["score"]))
    else:
        results.sort(key=lambda r: -r["score"])

    results = results[:limit]
    return {
        "source": "backend",
        "status": "ok",
        "results": results,
        "meta": {
            "filteredByAngle": filtered_by_angle,
            "excludedIncomplete": excluded_incomplete,
            "dimsUsed": len(dims),
        },
    }
