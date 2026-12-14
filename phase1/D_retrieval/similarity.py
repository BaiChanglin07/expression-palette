# -*- coding: utf-8 -*-
"""
相似度计算方法
第一阶段：调研并实现三种表情特征向量相似度计算方法
"""

import math


def cosine_similarity(a, b):
    """余弦相似度：比较向量方向，返回 -1~1，越大越像（主用方法）"""
    if len(a) != len(b):
        raise ValueError("两个向量维度不一致：%d vs %d" % (len(a), len(b)))
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def euclidean_distance(a, b):
    """欧氏距离：直接算直线距离，返回 >=0，越小越像（对比方法）"""
    if len(a) != len(b):
        raise ValueError("两个向量维度不一致：%d vs %d" % (len(a), len(b)))
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def manhattan_distance(a, b):
    """曼哈顿距离：各维度差值绝对值之和，返回 >=0，越小越像（备选方法）"""
    if len(a) != len(b):
        raise ValueError("两个向量维度不一致：%d vs %d" % (len(a), len(b)))
    return sum(abs(x - y) for x, y in zip(a, b))


if __name__ == "__main__":
    a = [1, 2, 3]
    b = [1, 2, 3]
    c = [1, 2, 4]
    print("自测：")
    print("  cosine(a, b) = %.4f  (应接近 1)" % cosine_similarity(a, b))
    print("  cosine(a, c) = %.4f  (略小于 1)" % cosine_similarity(a, c))
    print("  euclidean(a, b) = %.4f  (应为 0)" % euclidean_distance(a, b))
    print("  manhattan(a, c) = %.4f  (应为 1)" % manhattan_distance(a, c))
