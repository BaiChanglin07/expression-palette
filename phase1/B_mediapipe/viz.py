"""可视化工具：在 OpenCV 图像上画关键点、外接框和 blendshape 条形图。

只用 cv2 自带的 Hershey 字体，避免中文字体依赖；中文说明见 README。
"""

from __future__ import annotations

import cv2
import numpy as np

from expression_features import FaceExpression, BLENDSHAPE_NAMES, guess_emotion
from mediapipe.tasks.python import vision

# 不同部位用不同颜色（BGR）
COLOR_LIPS = (0, 220, 255)
COLOR_EYE = (0, 255, 0)
COLOR_BROW = (255, 200, 0)
COLOR_OVAL = (200, 200, 200)
COLOR_IRIS = (0, 128, 255)
COLOR_TEXT = (255, 255, 255)
COLOR_WARN = (0, 0, 255)


def _connections() -> dict[str, list]:
    c = vision.FaceLandmarksConnections
    return {
        "lips": list(c.FACE_LANDMARKS_LIPS),
        "left_eye": list(c.FACE_LANDMARKS_LEFT_EYE),
        "right_eye": list(c.FACE_LANDMARKS_RIGHT_EYE),
        "left_brow": list(c.FACE_LANDMARKS_LEFT_EYEBROW),
        "right_brow": list(c.FACE_LANDMARKS_RIGHT_EYEBROW),
        "oval": list(c.FACE_LANDMARKS_FACE_OVAL),
        "iris": list(c.FACE_LANDMARKS_LEFT_IRIS) + list(c.FACE_LANDMARKS_RIGHT_IRIS),
    }


_CONNECTIONS = _connections()
_STYLE = {
    "lips": (COLOR_LIPS, 2),
    "left_eye": (COLOR_EYE, 1),
    "right_eye": (COLOR_EYE, 1),
    "left_brow": (COLOR_BROW, 1),
    "right_brow": (COLOR_BROW, 1),
    "oval": (COLOR_OVAL, 1),
    "iris": (COLOR_IRIS, 1),
}


def draw_face(
    frame: np.ndarray,
    expr: FaceExpression,
    *,
    draw_oval: bool = True,
    draw_iris: bool = True,
    draw_bbox: bool = True,
) -> np.ndarray:
    """把一张脸的关键点画到 frame 上（原地修改并返回）。"""
    if expr.landmarks is None or len(expr.landmarks) == 0:
        return frame
    h, w = frame.shape[:2]
    pts = expr.landmarks[:, :2] * np.array([w, h], dtype=np.float32)

    def line(p: int, q: int, color, thick: int) -> None:
        if p < len(pts) and q < len(pts):
            cv2.line(
                frame,
                (int(pts[p][0]), int(pts[p][1])),
                (int(pts[q][0]), int(pts[q][1])),
                color,
                thick,
                cv2.LINE_AA,
            )

    for name, conns in _CONNECTIONS.items():
        if name == "oval" and not draw_oval:
            continue
        if name == "iris" and not draw_iris:
            continue
        color, thick = _STYLE[name]
        for c in conns:
            line(c.start, c.end, color, thick)

    if draw_bbox and expr.bbox is not None:
        x, y, bw, bh = expr.bbox
        p0 = (int(x * w), int(y * h))
        p1 = (int((x + bw) * w), int((y + bh) * h))
        cv2.rectangle(frame, p0, p1, (120, 120, 120), 1, cv2.LINE_AA)
    return frame


def draw_panel(
    frame: np.ndarray,
    expr: FaceExpression,
    *,
    top_k: int = 8,
    panel_width: int = 300,
    show_emotion: bool = True,
) -> np.ndarray:
    """半透明面板：得分最高的 top_k 个参数 + 粗粒度表情标签，自动避让人脸。"""
    h, w = frame.shape[:2]
    width = min(panel_width, max(200, w // 3))
    row_h = 20
    head_h = 46 if show_emotion else 26
    panel_h = min(h - 20, head_h + top_k * row_h + 10)

    # 面板放在人脸的另一侧，避免挡住嘴和眼睛
    x0 = 10
    if expr.bbox is not None and (expr.bbox[0] + expr.bbox[2] / 2) > 0.5:
        x0 = max(10, w - width - 10)

    overlay = frame.copy()
    cv2.rectangle(overlay, (x0, 10), (x0 + width, 10 + panel_h), (0, 0, 0), -1)
    cv2.addWeighted(overlay, 0.55, frame, 0.45, 0, frame)

    items = [(n, s) for n, s in expr.top(top_k + 4) if n != "_neutral"][:top_k]
    y = 34
    if show_emotion:
        label, score, _ = guess_emotion(expr.vector)
        text = f"{label}  {score:.2f}" if label != "neutral" else "neutral"
        cv2.putText(frame, text, (x0 + 10, y), cv2.FONT_HERSHEY_SIMPLEX, 0.6,
                    (80, 255, 255), 2, cv2.LINE_AA)
        y += 22

    bar_x = x0 + 10 + int(width * 0.52)
    bar_max = width - (bar_x - x0) - 10
    for name, score in items:
        cv2.putText(frame, name, (x0 + 10, y), cv2.FONT_HERSHEY_SIMPLEX, 0.4,
                    COLOR_TEXT, 1, cv2.LINE_AA)
        length = int(max(0.0, min(1.0, score)) * bar_max)
        cv2.rectangle(frame, (bar_x, y - 9), (bar_x + length, y - 1), (0, 200, 255), -1)
        cv2.putText(frame, f"{score:.2f}", (bar_x + length + 4, y), cv2.FONT_HERSHEY_SIMPLEX,
                    0.35, (200, 220, 220), 1, cv2.LINE_AA)
        y += row_h
    return frame


def draw_status(frame: np.ndarray, text: str, color=COLOR_TEXT) -> np.ndarray:
    """左下角状态行（FPS、按键提示等）。"""
    h = frame.shape[0]
    cv2.putText(frame, text, (12, h - 14), cv2.FONT_HERSHEY_SIMPLEX, 0.5,
                color, 1, cv2.LINE_AA)
    return frame


def annotate(
    frame: np.ndarray,
    expr: FaceExpression,
    *,
    top_k: int = 8,
    show_panel: bool = True,
    show_emotion: bool = True,
) -> np.ndarray:
    """一步完成整帧标注，静态图片和摄像头共用。"""
    draw_face(frame, expr)
    if show_panel:
        draw_panel(frame, expr, top_k=top_k, show_emotion=show_emotion)
    return frame


def print_table(expr: FaceExpression, top_k: int = 12) -> None:
    """终端里打印前 top_k 个参数，方便快速核对不同表情的变化。"""
    print(f"  face #{expr.face_index}  （52 维向量，仅显示前 {top_k} 项）")
    for name, score in expr.top(top_k):
        bar = "#" * int(round(score * 30))
        print(f"    {name:<22}{score:>7.4f}  {bar}")


def to_pixel_points(expr: FaceExpression, size: tuple[int, int]) -> np.ndarray:
    """归一化关键点 -> 像素坐标，供自定义绘制使用。"""
    return expr.landmarks[:, :2] * np.array(size, dtype=np.float32)


__all__ = [
    "draw_face",
    "draw_panel",
    "draw_status",
    "annotate",
    "print_table",
    "to_pixel_points",
    "BLENDSHAPE_NAMES",
]
