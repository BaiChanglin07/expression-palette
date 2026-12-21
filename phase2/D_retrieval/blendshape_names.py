# -*- coding: utf-8 -*-
"""
52 项 Blendshapes 名称与顺序 —— 唯一真值，直接引用 B 组定义。

来源：phase1/B_mediapipe/expression_features.py::BLENDSHAPE_NAMES
      （C 组接口说明 2.2 已核对逐项一致，三方不得改动顺序）

为什么单独放一个文件：
    之前 experiment.py 自己写了一份列表，只有 51 项，漏了第 0 项 _neutral，
    导致后续所有维度错位。现在全组统一引用这一份，杜绝再次写错。
"""

# MediaPipe Face Landmarker 官方 52 项顺序（0~51）
BLENDSHAPE_NAMES: tuple[str, ...] = (
    "_neutral",              # 0  中性，默认不参与相似度
    "browDownLeft",          # 1
    "browDownRight",         # 2
    "browInnerUp",           # 3
    "browOuterUpLeft",       # 4
    "browOuterUpRight",      # 5
    "cheekPuff",             # 6
    "cheekSquintLeft",       # 7
    "cheekSquintRight",      # 8
    "eyeBlinkLeft",          # 9
    "eyeBlinkRight",         # 10
    "eyeLookDownLeft",       # 11 ┐
    "eyeLookDownRight",      # 12 │
    "eyeLookInLeft",         # 13 │ gaze 视线组（11~18），默认不参与相似度
    "eyeLookInRight",        # 14 │
    "eyeLookOutLeft",        # 15 │
    "eyeLookOutRight",       # 16 │
    "eyeLookUpLeft",         # 17 │
    "eyeLookUpRight",        # 18 ┘
    "eyeSquintLeft",         # 19
    "eyeSquintRight",        # 20
    "eyeWideLeft",           # 21
    "eyeWideRight",          # 22
    "jawForward",            # 23
    "jawLeft",               # 24
    "jawOpen",               # 25
    "jawRight",              # 26
    "mouthClose",            # 27
    "mouthDimpleLeft",       # 28
    "mouthDimpleRight",      # 29
    "mouthFrownLeft",        # 30
    "mouthFrownRight",       # 31
    "mouthFunnel",           # 32
    "mouthLeft",             # 33
    "mouthLowerDownLeft",    # 34
    "mouthLowerDownRight",   # 35
    "mouthPressLeft",        # 36
    "mouthPressRight",       # 37
    "mouthPucker",           # 38
    "mouthRight",            # 39
    "mouthRollLower",        # 40
    "mouthRollUpper",        # 41
    "mouthShrugLower",       # 42
    "mouthShrugUpper",       # 43
    "mouthSmileLeft",        # 44
    "mouthSmileRight",       # 45
    "mouthStretchLeft",      # 46
    "mouthStretchRight",     # 47
    "mouthUpperUpLeft",      # 48
    "mouthUpperUpRight",     # 49
    "noseSneerLeft",         # 50
    "noseSneerRight",        # 51
)

NUM_BLENDSHAPES = len(BLENDSHAPE_NAMES)  # 52

# active_dims：相似度计算实际使用的 43 项
# 默认排除 _neutral(0) 与 gaze(11~18)，与 C 接口说明 2.1 一致
ACTIVE_DIMS: tuple[int, ...] = tuple(
    i for i in range(NUM_BLENDSHAPES) if i != 0 and not (11 <= i <= 18)
)

# 区域分组：采用 C 接口说明 2.3 的 8 组口径（eyelid 与 gaze 互斥拆分，neutral 单列）
# 局部检索 / 区域权重按组名取索引子集
REGIONS_C: dict[str, list[int]] = {
    "brow":   [i for i, n in enumerate(BLENDSHAPE_NAMES) if 1 <= i <= 5],       # 5 项
    "cheek":  [i for i, n in enumerate(BLENDSHAPE_NAMES) if 6 <= i <= 8],       # 3 项
    "eyelid": [9, 10, 19, 20, 21, 22],                                          # 6 项
    "gaze":   list(range(11, 19)),                                              # 8 项（默认排除）
    "jaw":    [i for i, n in enumerate(BLENDSHAPE_NAMES) if 23 <= i <= 26],     # 4 项
    "mouth":  [i for i, n in enumerate(BLENDSHAPE_NAMES) if 27 <= i <= 49],     # 23 项
    "nose":   [50, 51],                                                         # 2 项
    "neutral": [0],                                                             # 1 项（默认排除）
}

if __name__ == "__main__":
    print("参数项数:", NUM_BLENDSHAPES)
    print("第0项:", BLENDSHAPE_NAMES[0])
    print("active_dims 项数:", len(ACTIVE_DIMS))
    print("8组分项数:", {k: len(v) for k, v in REGIONS_C.items()})
