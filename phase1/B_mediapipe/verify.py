"""把采集到的表情 JSON 汇总成可写进报告的证据。

用法：
    # 1) 采集：每种表情跑一次，按 s 保存若干次（文件名自动按标签编号）
    python run_camera.py --label smile
    python run_camera.py --label surprise
    # 2) 汇总：全 52 项明细 + 区分能力分析 + 图表
    python verify.py

输出（都在 verify_out/ 下）：
    summary.md       完整报告：样本表、52 维可区分性检验、全 52 项均值矩阵、
                     参数区分能力排名、逐表情明细、易混表情对
    means.csv        每个标签的 52 项均值（宽表，给 D 组直接用）
    summary.csv      长表 label,param,mean,std,n
    param_stats.csv  每个参数的 F 值、极差、最高/最低的表情
    heatmap.png      表情 × 关键参数热力图
    confusion.png    留一法分类的混淆矩阵（看哪两个表情被认错）
    pca.png          52 维降到 2 维的散点图（看表情是否分得开）

标签命名建议：neutral, smile, laugh, surprise, anger, sadness, disgust, fear, blink
（与 expression_features.EMOTION_RULES 的键一致时，会自动校验“该高的参数是否真的高了”）
"""

from __future__ import annotations

import argparse
import csv
import json
import re
from collections import defaultdict
from pathlib import Path

import numpy as np

from expression_features import BASE_DIR, BLENDSHAPE_NAMES, DEFAULT_SAMPLES_DIR, EMOTION_RULES

# 图表里标签的推荐顺序，不在表里的标签按字母序排在后面
LABEL_ORDER = [
    "neutral", "smile", "laugh", "surprise",
    "anger", "sadness", "disgust", "fear", "blink",
]
# 与表情无关、主要反映视线方向的 8 项，默认参与统计但可从图里排除
EYE_LOOK = tuple(n for n in BLENDSHAPE_NAMES if n.startswith("eyeLook"))

EXPECT_THRESHOLD = 0.5  # 预期参数“应显著升高”的判定线
PLT = None  # matplotlib.pyplot 的缓存，避免每张图重复配置字体


# --------------------------------------------------------------------------- #
# 读取与校验
# --------------------------------------------------------------------------- #
def load_samples(directory: Path) -> tuple[dict[str, list[np.ndarray]], list[str]]:
    """返回 {标签: [52 维向量...]} 以及警告列表。"""
    groups: dict[str, list[np.ndarray]] = defaultdict(list)
    warnings: list[str] = []
    files = sorted(directory.glob("*.json"))
    if not files:
        raise SystemExit(f"{directory} 下没有 JSON，请先用 run_camera.py --label 采集")

    for path in files:
        try:
            record = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            warnings.append(f"{path.name}: JSON 解析失败（{exc}）")
            continue
        order = record.get("blendshape_order")
        if order is not None and tuple(order) != BLENDSHAPE_NAMES:
            warnings.append(f"{path.name}: blendshape_order 与当前代码不一致，已跳过")
            continue
        faces = record.get("faces") or []
        if not faces:
            warnings.append(f"{path.name}: 没有人脸数据，已跳过")
            continue
        vec = faces[0].get("blendshape_vector")
        if not vec or len(vec) != len(BLENDSHAPE_NAMES):
            warnings.append(f"{path.name}: 向量长度不是 {len(BLENDSHAPE_NAMES)}，已跳过")
            continue

        label = (record.get("label") or "").strip()
        if not label:
            # 从 smile_01.json 里取标签；没打标签的 camera_*.json 归到 unlabeled
            stem = path.stem
            if stem.startswith("camera_"):
                label = "unlabeled"
            else:
                label = re.sub(r"_\d+$", "", stem) or "unknown"
        groups[label].append(np.asarray(vec, dtype=np.float32))
    return dict(groups), warnings


# --------------------------------------------------------------------------- #
# 基础统计
# --------------------------------------------------------------------------- #
def sort_labels(labels: list[str]) -> list[str]:
    known = [x for x in LABEL_ORDER if x in labels]
    return known + sorted(x for x in labels if x not in known)


def summarize(groups: dict[str, list[np.ndarray]]) -> tuple[list[str], np.ndarray, np.ndarray, np.ndarray]:
    labels = sort_labels(list(groups))
    means = np.stack([np.mean(groups[k], axis=0) for k in labels])
    stds = np.stack([np.std(groups[k], axis=0) for k in labels])
    counts = np.array([len(groups[k]) for k in labels])
    return labels, means, stds, counts


def flatten(groups: dict[str, list[np.ndarray]], labels: list[str]) -> tuple[np.ndarray, np.ndarray]:
    """把 {标签: [向量]} 摊平成 X(N×52) 与 y(N) 两个数组。"""
    rows, ys = [], []
    for i, label in enumerate(labels):
        for vec in groups[label]:
            rows.append(vec)
            ys.append(i)
    return np.asarray(rows, dtype=np.float32), np.asarray(ys, dtype=int)


def anova_f(X: np.ndarray, y: np.ndarray, k: int) -> np.ndarray:
    """单因素方差分析的 F 值：衡量每个参数“组间差异 / 组内波动”。

    F 越大，说明这个参数在不同表情间的差异越显著、越值得用来区分表情。
    只用 numpy 实现，不依赖 scipy。
    """
    overall = X.mean(axis=0)
    ss_between = np.zeros(X.shape[1], dtype=np.float64)
    ss_within = np.zeros(X.shape[1], dtype=np.float64)
    for c in range(k):
        part = X[y == c]
        if len(part) == 0:
            continue
        center = part.mean(axis=0)
        ss_between += len(part) * (center - overall) ** 2
        ss_within += ((part - center) ** 2).sum(axis=0)
    df_between, df_within = k - 1, len(X) - k
    if df_between <= 0 or df_within <= 0:
        return np.zeros(X.shape[1], dtype=np.float64)
    with np.errstate(divide="ignore", invalid="ignore"):
        f = (ss_between / df_between) / (ss_within / df_within)
    return np.nan_to_num(f, nan=0.0, posinf=0.0)


def rank_params(f_scores: np.ndarray, drop_eye_look: bool = False) -> list[int]:
    idx = [i for i, name in enumerate(BLENDSHAPE_NAMES)
           if name != "_neutral" and not (drop_eye_look and name in EYE_LOOK)]
    return sorted(idx, key=lambda i: f_scores[i], reverse=True)


def loo_nearest_centroid(
    X: np.ndarray, y: np.ndarray, k: int, top_k: int | None = None
) -> tuple[float, np.ndarray]:
    """留一法 + 最近质心分类，只用 52 维向量，不需要训练。

    每次留出一个样本，用其余样本算每个表情的质心，把留出的样本判给最近的质心。
    top_k 不为空时，只在“当前训练集”上按 F 值选前 top_k 个参数（避免特征选择泄漏）。
    返回 (准确率, 混淆矩阵)。
    """
    n = len(y)
    confusion = np.zeros((k, k), dtype=int)
    for i in range(n):
        train = np.ones(n, dtype=bool)
        train[i] = False
        X_train, y_train = X[train], y[train]

        cols = np.arange(X.shape[1])
        if top_k:
            cols = np.argsort(anova_f(X_train, y_train, k))[::-1][:top_k]

        centroids = np.full((k, len(cols)), np.nan, dtype=np.float32)
        for c in range(k):
            part = X_train[y_train == c]
            if len(part):
                centroids[c] = part[:, cols].mean(axis=0)
        valid = ~np.isnan(centroids).any(axis=1)
        if not valid.any():
            continue
        dist = ((X[i][cols][None, :] - centroids[valid]) ** 2).sum(axis=1)
        predicted = int(np.flatnonzero(valid)[int(np.argmin(dist))])
        confusion[y[i], predicted] += 1
    accuracy = float(np.trace(confusion)) / max(n, 1)
    return accuracy, confusion


def centroid_pairs(means: np.ndarray, labels: list[str]) -> list[tuple[float, str, str]]:
    """两两表情的质心距离（52 维欧氏距离），按从小到大排。"""
    pairs = []
    for i in range(len(labels)):
        for j in range(i + 1, len(labels)):
            distance = float(np.linalg.norm(means[i] - means[j]))
            pairs.append((distance, labels[i], labels[j]))
    return sorted(pairs)


def pca_projection(X: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """把 52 维中心化后做 SVD，投影到前两个主成分，返回 (坐标, 解释方差比例)。"""
    centered = X - X.mean(axis=0)
    _, singular, vt = np.linalg.svd(centered, full_matrices=False)
    coords = centered @ vt[:2].T
    variance = (singular ** 2) / np.sum(singular ** 2)
    return coords, variance[:2]


# --------------------------------------------------------------------------- #
# CSV 输出
# --------------------------------------------------------------------------- #
def write_csvs(labels, means, stds, counts, out_dir: Path) -> None:
    wide = out_dir / "means.csv"
    with wide.open("w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.writer(fh)
        writer.writerow(["label", "n", *BLENDSHAPE_NAMES])
        for i, label in enumerate(labels):
            writer.writerow([label, int(counts[i]), *[round(float(v), 4) for v in means[i]]])

    long = out_dir / "summary.csv"
    with long.open("w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.writer(fh)
        writer.writerow(["label", "param", "mean", "std", "n"])
        for i, label in enumerate(labels):
            for j, name in enumerate(BLENDSHAPE_NAMES):
                writer.writerow([label, name, round(float(means[i, j]), 4),
                                 round(float(stds[i, j]), 4), int(counts[i])])


def write_param_stats(labels, means, f_scores, out_dir: Path) -> Path:
    """每个参数一行：F 值、跨表情极差、哪个表情最高/最低。"""
    path = out_dir / "param_stats.csv"
    with path.open("w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.writer(fh)
        writer.writerow(["param", "f_score", "range", "max_label", "max_mean",
                         "min_label", "min_mean", "mean_all"])
        for j, name in enumerate(BLENDSHAPE_NAMES):
            column = means[:, j]
            hi, lo = int(np.argmax(column)), int(np.argmin(column))
            writer.writerow([
                name, round(float(f_scores[j]), 2),
                round(float(column.max() - column.min()), 4),
                labels[hi], round(float(column[hi]), 4),
                labels[lo], round(float(column[lo]), 4),
                round(float(column.mean()), 4),
            ])
    return path


# --------------------------------------------------------------------------- #
# Markdown 报告
# --------------------------------------------------------------------------- #
def _fmt(value: float, digits: int = 3) -> str:
    return f"{value:.{digits}f}"


def _section_overview(labels, counts, X, y, k, f_scores, top_k: int) -> list[str]:
    """52 维能不能区分表情：留一法分类准确率 + 混淆矩阵。"""
    lines = ["## 一、52 维向量能不能区分这些表情", ""]
    usable = k >= 2 and counts.min() >= 2
    if not usable:
        lines += [
            "样本不足，暂时无法做可区分性检验：至少需要 2 类标签、每类 ≥ 2 个样本。",
            "当前每类样本数：" + "、".join(f"{labels[i]} {int(counts[i])}" for i in range(k)) + "。",
            "",
        ]
        return lines

    acc_all, conf = loo_nearest_centroid(X, y, k)
    rows = [("全部 52 项", acc_all)]
    for n_feat in (20, 10):
        if n_feat < len(BLENDSHAPE_NAMES):
            acc_sub, _ = loo_nearest_centroid(X, y, k, top_k=n_feat)
            rows.append((f"F 值前 {n_feat} 项", acc_sub))

    lines += [
        "方法：把每个样本看作 52 维空间里的一个点，用**留一法 + 最近质心**分类——"
        "每次留出一个样本，用其余样本算每种表情的中心，看留出的样本离哪个中心最近。"
        "整个过程不使用任何训练模型，纯粹检验这 52 个数字本身的可区分程度。",
        "",
        f"样本：{len(y)} 个，{k} 类表情，"
        + (f"每类 {int(counts[0])} 个。" if counts.min() == counts.max()
           else f"每类 {int(counts.min())}~{int(counts.max())} 个。"),
        "",
        "| 使用的特征 | 留一法准确率 |",
        "| --- | --- |",
    ]
    for name, acc in rows:
        lines.append(f"| {name} | {acc:.1%} |")
    lines.append("")

    lines += [
        "> 说明：这是**同一人、同一光照**下采集的样本，准确率高只说明“同一个人做不同表情时，"
        "这 52 个数能把它们分开”，**不代表换个人也成立**。跨人物泛化需要多人样本再测。",
        "",
        "### 混淆矩阵（行=真实，列=预测）",
        "",
    ]
    header = "| 真实 \\ 预测 | " + " | ".join(labels) + " |"
    lines.append(header)
    lines.append("| --- " * (k + 1) + "|")
    for i, label in enumerate(labels):
        cells = [str(int(v)) if v else "·" for v in conf[i]]
        lines.append(f"| **{label}** | " + " | ".join(cells) + " |")
    lines.append("")
    wrong = int(conf.sum() - np.trace(conf))
    if wrong == 0:
        lines.append("所有样本都被判回自己的表情，没有混淆对。")
    else:
        lines.append(f"有 {wrong} 个样本被判错，重点看非对角线上的数字——那两类就是最容易混的表情。")
    lines.append("")

    top = rank_params(f_scores)[: min(top_k, len(BLENDSHAPE_NAMES))]
    class_means = np.stack([X[y == c].mean(axis=0) for c in range(k)])
    lines += [
        "### 区分能力最强的参数（单因素方差分析 F 值）",
        "",
        "F = 组间差异 / 组内波动。F 越大，这个参数在不同表情间越稳定地不同，越值得作为特征。",
        "",
        "| 排名 | 参数 | F 值 | 均值范围 | 最高的表情 |",
        "| --- | --- | --- | --- | --- |",
    ]
    for rank, j in enumerate(top, 1):
        column = X[:, j]
        hi = labels[int(np.argmax(class_means[:, j]))]
        lines.append(
            f"| {rank} | `{BLENDSHAPE_NAMES[j]}` | {f_scores[j]:.1f} | "
            f"{column.min():.2f}~{column.max():.2f} | {hi} |"
        )
    lines.append("")
    return lines


def _section_full_matrix(labels, means, counts) -> list[str]:
    """全部 52 项 × 每个表情的均值矩阵，一行一个参数。"""
    lines = ["## 二、全部 52 项参数明细（均值）", ""]
    header = "| 参数 | " + " | ".join(f"{lb}(n={int(counts[i])})" for i, lb in enumerate(labels)) + " | 极差 |"
    lines.append(header)
    lines.append("| --- " * (len(labels) + 2) + "|")
    for j, name in enumerate(BLENDSHAPE_NAMES):
        row = means[:, j]
        cells = " | ".join(f"{v:.3f}" for v in row)
        lines.append(f"| `{name}` | {cells} | {row.max() - row.min():.3f} |")
    lines.append("")
    lines.append("> 极差 = 该参数在所有表情里的最大值 − 最小值；表格按代码里的固定顺序排列，"
                 "与 JSON 的 `blendshape_order` 一致。完整数据见 `means.csv`。")
    lines.append("")
    return lines


def _section_per_label(labels, means, stds, counts, neutral, top: int) -> list[str]:
    lines = ["## 三、逐表情明细（前 %d 项）" % top, ""]
    for i, label in enumerate(labels):
        row = means[i]
        order = [j for j in np.argsort(row)[::-1]
                 if BLENDSHAPE_NAMES[j] != "_neutral" and row[j] >= 0.02][:top]
        lines.append(f"### {label}（n={int(counts[i])}）")
        lines.append("")
        if label == "neutral":
            peak = float(np.max(np.abs(row)))
            peak_name = BLENDSHAPE_NAMES[int(np.argmax(np.abs(row)))]
            lines.append(f"基准组：全部 52 项均值都很低，最大为 `{peak_name}` {peak:.3f}，"
                         "后续各表情的差值都以这一行为参照。")
            lines.append("")
            continue
        if not order:
            lines.append("所有参数均值都低于 0.02，这组样本可能没有做出表情（或保存时表情已放松），"
                         "建议重新采集。")
            lines.append("")
            continue
        lines.append("| 参数 | 均值 | 标准差 |" + (" 与 neutral 差值 |" if neutral is not None else ""))
        lines.append("| --- | --- | --- |" + (" --- |" if neutral is not None else ""))
        for j in order:
            cells = [BLENDSHAPE_NAMES[j], f"{row[j]:.3f}", f"{stds[i, j]:.3f}"]
            if neutral is not None:
                cells.append(f"{row[j] - neutral[j]:+.3f}")
            lines.append("| " + " | ".join(cells) + " |")
        lines.append("")

        if label in EMOTION_RULES:
            parts = []
            for part, _weight in EMOTION_RULES[label]:
                value = float(row[BLENDSHAPE_NAMES.index(part)])
                ok = "✅" if value >= EXPECT_THRESHOLD else "❌"
                parts.append(f"{ok} `{part}` {value:.3f}")
            lines.append("预期参数校验（≥0.5 记通过）：" + "、".join(parts))
            lines.append("")
    return lines


def _section_pairs(means, labels, top: int = 5) -> list[str]:
    lines = ["## 四、最容易混淆的表情对（52 维质心距离）", ""]
    if len(labels) < 2:
        lines += ["只有一类标签，还比较不了表情之间的距离。", ""]
        return lines
    pairs = centroid_pairs(means, labels)
    lines.append("| 距离 | 表情 A | 表情 B | 解读 |")
    lines.append("| --- | --- | --- | --- |")
    for distance, a, b in pairs[:top]:
        hint = "几乎无法区分" if distance < 0.15 else ("较接近，需更多参数" if distance < 0.35 else "区分明显")
        lines.append(f"| {distance:.3f} | {a} | {b} | {hint} |")
    lines.append("")
    lines.append("> 距离为 52 维欧氏距离，取值大约 0~1.4。小于 0.15 说明这两个表情在这些样本里几乎一样，"
                 "检索时会被判为相似；这通常出现在 surprise / fear 这类相近表情上，属于模型本身的局限。")
    lines.append("")
    return lines


def write_markdown(labels, means, stds, counts, out_dir: Path, top: int, X, y, f_scores) -> str:
    k = len(labels)
    neutral = means[labels.index("neutral")] if "neutral" in labels else None

    lines = ["# 表情参数验证汇总", ""]
    lines.append("| 标签 | 样本数 | 说明 |")
    lines.append("| --- | --- | --- |")
    for i, label in enumerate(labels):
        lines.append(f"| {label} | {int(counts[i])} | {'基准' if label == 'neutral' else ''} |")
    lines.append("")

    lines += _section_overview(labels, counts, X, y, k, f_scores, top)
    lines += _section_full_matrix(labels, means, counts)
    lines += _section_per_label(labels, means, stds, counts, neutral, top=min(top, 10))
    lines += _section_pairs(means, labels)

    text = "\n".join(lines)
    (out_dir / "summary.md").write_text(text, encoding="utf-8")
    return text


# --------------------------------------------------------------------------- #
# 图
# --------------------------------------------------------------------------- #
def _get_plt():
    """按需加载 matplotlib 并配置中文字体；不可用时返回 None。"""
    global PLT
    if PLT is not None:
        return PLT
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except ImportError as exc:
        print(f"[i] 未安装 matplotlib（{exc}），跳过图表")
        return None

    from matplotlib import font_manager

    available = {f.name for f in font_manager.fontManager.ttflist}
    for candidate in ("Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "PingFang SC"):
        if candidate in available:
            matplotlib.rcParams["font.sans-serif"] = [candidate]
            break
    matplotlib.rcParams["axes.unicode_minus"] = False
    PLT = plt
    return plt


def write_heatmap(labels, means, cols: list[int], out_dir: Path, drop_eye_look: bool) -> Path:
    plt = _get_plt()
    if plt is None:
        return Path()

    fig_w = max(8.0, 0.55 * len(cols) + 3.5)
    fig_h = max(2.6, 0.55 * len(labels) + 1.4)
    fig, ax = plt.subplots(figsize=(fig_w, fig_h), dpi=160)
    data = means[:, cols]
    im = ax.imshow(data, cmap="magma", vmin=0.0, vmax=1.0, aspect="auto")

    ax.set_xticks(range(len(cols)))
    ax.set_xticklabels([BLENDSHAPE_NAMES[j] for j in cols], rotation=45, ha="right", fontsize=8)
    ax.set_yticks(range(len(labels)))
    ax.set_yticklabels(labels, fontsize=9)
    ax.set_title("Mean blendshape activation per expression"
                 + (" (eyeLook* excluded)" if drop_eye_look else ""), fontsize=11)

    for i in range(data.shape[0]):
        for k in range(data.shape[1]):
            value = data[i, k]
            ax.text(k, i, f"{value:.2f}", ha="center", va="center", fontsize=7,
                    color="white" if value < 0.6 else "black")
    fig.colorbar(im, ax=ax, fraction=0.025, pad=0.02)
    fig.tight_layout()
    path = out_dir / "heatmap.png"
    fig.savefig(path)
    plt.close(fig)
    print(f"[+] 热力图 -> {path}")
    return path


def write_confusion(labels, conf: np.ndarray, acc: float, out_dir: Path) -> Path:
    plt = _get_plt()
    if plt is None:
        return Path()
    k = len(labels)
    fig, ax = plt.subplots(figsize=(max(4.2, 0.5 * k + 2.2), max(3.6, 0.45 * k + 1.8)), dpi=160)
    ax.imshow(conf, cmap="Blues")
    ax.set_xticks(range(k))
    ax.set_xticklabels(labels, rotation=45, ha="right", fontsize=9)
    ax.set_yticks(range(k))
    ax.set_yticklabels(labels, fontsize=9)
    ax.set_xlabel("predicted", fontsize=10)
    ax.set_ylabel("true", fontsize=10)
    ax.set_title(f"Leave-one-out nearest centroid, accuracy {acc:.0%}", fontsize=11)
    for i in range(k):
        for j in range(k):
            count = int(conf[i, j])
            if count:
                ax.text(j, i, str(count), ha="center", va="center", fontsize=8,
                        color="white" if count > conf.max() / 2 else "black")
    fig.tight_layout()
    path = out_dir / "confusion.png"
    fig.savefig(path)
    plt.close(fig)
    print(f"[+] 混淆矩阵 -> {path}")
    return path


def write_pca(labels, X: np.ndarray, y: np.ndarray, out_dir: Path) -> Path:
    plt = _get_plt()
    if plt is None or len(labels) < 2:
        return Path()
    coords, variance = pca_projection(X)
    fig, ax = plt.subplots(figsize=(6.4, 5.0), dpi=160)
    cmap = plt.get_cmap("tab10")
    for c, label in enumerate(labels):
        pts = coords[y == c]
        ax.scatter(pts[:, 0], pts[:, 1], s=46, color=cmap(c % 10), label=label,
                   edgecolor="white", linewidth=0.6)
    ax.axhline(0, color="gray", linewidth=0.5)
    ax.axvline(0, color="gray", linewidth=0.5)
    ax.set_xlabel(f"PC1 ({variance[0]:.0%} variance)", fontsize=9)
    ax.set_ylabel(f"PC2 ({variance[1]:.0%} variance)", fontsize=9)
    ax.set_title("PCA of 52-d blendshape vectors", fontsize=11)
    ax.legend(fontsize=8, framealpha=0.85)
    fig.tight_layout()
    path = out_dir / "pca.png"
    fig.savefig(path)
    plt.close(fig)
    print(f"[+] PCA 图 -> {path}")
    return path


# --------------------------------------------------------------------------- #
def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="汇总表情参数采样结果，生成报告用表格和图")
    parser.add_argument("samples", nargs="?", default=None,
                        help="采样目录，默认脚本所在目录的 samples/verify/")
    parser.add_argument("--out", default=None,
                        help="输出目录，默认脚本所在目录的 verify_out/")
    parser.add_argument("--top", type=int, default=14, help="热力图/排名展示的参数个数")
    parser.add_argument("--drop-eye-look", action="store_true",
                        help="分析与图表排除 eyeLook* 的 8 项（它们反映视线而非表情）")
    args = parser.parse_args(argv)

    source = Path(args.samples) if args.samples else DEFAULT_SAMPLES_DIR / "verify"
    if not source.is_dir():
        print(f"[!] 目录不存在：{source}")
        print("    先采集：python run_camera.py --label smile   然后按 s 保存若干次")
        parent = source.parent
        if parent.is_dir() and any(parent.glob("*.json")):
            print(f"    {parent} 下有 JSON，但不在 samples/verify/ 里；")
            print("    若是没打标签的 camera_*.json，无法区分表情，请用 --label 重新采集。")
        return 2

    if not any(source.glob("*.json")):
        print(f"[!] {source} 下没有 JSON")
        sub = source / "verify"
        if sub.is_dir() and any(sub.glob("*.json")):
            print(f"    发现样本在 {sub}，改成：python verify.py {sub.as_posix()}")
        else:
            print("    先采集：python run_camera.py --label smile   （按 3 次 s 存 3 个样本）")
        return 2

    groups, warnings = load_samples(source)
    if not groups:
        print("[!] 没有可用的样本")
        return 2
    for msg in warnings:
        print(f"[!] {msg}")

    out_dir = Path(args.out) if args.out else BASE_DIR / "verify_out"
    out_dir.mkdir(parents=True, exist_ok=True)
    labels, means, stds, counts = summarize(groups)
    X, y = flatten(groups, labels)
    k = len(labels)

    print(f"[i] 共 {k} 类标签 / {int(counts.sum())} 个样本：")
    for i, label in enumerate(labels):
        print(f"      {label:<12} n={int(counts[i]):<3}  最高参数 "
              f"{BLENDSHAPE_NAMES[int(np.argmax(means[i]))]}")
    if np.any(counts < 2):
        print("[!] 有标签样本数 < 2，标准差没有参考价值，建议每类至少 3 次")
    if "unlabeled" in labels:
        print('[!] 存在未打标签的样本（camera_*.json），会全部归为 "unlabeled" 一组，')
        print("    无法比较不同表情。请用 --label 重新采集，例如：")
        print("    python run_camera.py --label smile    （按 3 次 s 存 3 个样本）")

    f_scores = anova_f(X, y, k)
    write_csvs(labels, means, stds, counts, out_dir)
    write_param_stats(labels, means, f_scores, out_dir)

    cols = rank_params(f_scores, args.drop_eye_look)[: args.top]
    text = write_markdown(labels, means, stds, counts, out_dir, top=args.top,
                          X=X, y=y, f_scores=f_scores)
    write_heatmap(labels, means, cols, out_dir, args.drop_eye_look)

    if k >= 2 and counts.min() >= 2:
        acc, conf = loo_nearest_centroid(X, y, k)
        write_confusion(labels, conf, acc, out_dir)
        write_pca(labels, X, y, out_dir)
        print(f"[i] 留一法最近质心准确率：{acc:.1%}（全部 52 项）")
    else:
        if k < 2:
            print("[i] 只有一类标签，跳过分类检验；采完其他表情再跑就能看到准确率")
        else:
            print("[i] 每类样本不足 2 个，跳过分类检验与混淆矩阵/PCA 图")

    print(f"[+] 表格 -> {out_dir / 'means.csv'}、{out_dir / 'summary.csv'}、"
          f"{out_dir / 'param_stats.csv'}")
    print(f"[+] 结论 -> {out_dir / 'summary.md'}")
    print("\n" + text[:1500] + ("\n...(完整内容见 summary.md)" if len(text) > 1500 else ""))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
