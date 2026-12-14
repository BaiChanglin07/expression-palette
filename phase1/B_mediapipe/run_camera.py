"""摄像头实时表情识别：LIVE_STREAM 模式 + 平滑 + 按键保存样本。

用法：
    python run_camera.py
    python run_camera.py --camera 1 --width 1280 --height 720 --smoothing 0.6

按键：
    q / Esc  退出
    s        把当前 52 维参数存成 JSON（采集验证样本用）
    p        暂停/恢复画面
    m        切换镜像
    h        显示/隐藏参数面板
"""

from __future__ import annotations

import argparse
import threading
import time
from datetime import datetime
from pathlib import Path

import cv2
import numpy as np

from expression_features import (
    BASE_DIR,
    BLENDSHAPE_NAMES,
    DEFAULT_SAMPLES_DIR,
    BlendshapeSmoother,
    build_record,
    create_landmarker,
    extract_expressions,
    guess_emotion,
    now_ms,
    save_record,
    to_mp_image,
)
from viz import annotate, draw_status


class LiveState:
    """回调线程与主线程之间共享的“最新一帧”。"""

    def __init__(self, num_faces: int, alpha: float):
        self.lock = threading.Lock()
        self.smoother = BlendshapeSmoother(alpha=alpha, num_faces=num_faces)
        self.frame: np.ndarray | None = None
        self.faces: list = []  # 平滑后的 FaceExpression
        self.fps: float = 0.0
        self._last_cb_time: float | None = None

    def update(self, frame: np.ndarray, faces: list) -> None:
        now = time.perf_counter()
        if self._last_cb_time is not None:
            dt = now - self._last_cb_time
            if dt > 0:
                fps = 1.0 / dt
                self.fps = fps if self.fps == 0 else 0.9 * self.fps + 0.1 * fps
        self._last_cb_time = now
        with self.lock:
            self.frame = frame
            self.faces = faces

    def snapshot(self) -> tuple[np.ndarray | None, list, float]:
        with self.lock:
            return self.frame, list(self.faces), self.fps


def open_camera(index: int, width: int, height: int) -> cv2.VideoCapture:
    """Windows 下优先 DSHOW（启动快），失败再退回默认后端。"""
    for backend, name in (
        (getattr(cv2, "CAP_DSHOW", 0), "DSHOW"),
        (getattr(cv2, "CAP_MSMF", 0), "MSMF"),
        (0, "default"),
    ):
        cap = cv2.VideoCapture(index, backend) if backend else cv2.VideoCapture(index)
        if cap.isOpened():
            cap.set(cv2.CAP_PROP_FRAME_WIDTH, width)
            cap.set(cv2.CAP_PROP_FRAME_HEIGHT, height)
            print(f"[i] 摄像头 {index} 已打开（{name} 后端）")
            return cap
        cap.release()
    raise RuntimeError(
        f"无法打开摄像头 {index}。请检查：摄像头是否被其他程序占用、"
        "Windows 隐私设置是否允许桌面应用访问摄像头、--camera 序号是否正确。"
    )


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="MediaPipe Face Landmarker 摄像头实时表情识别")
    parser.add_argument("--camera", type=int, default=0, help="摄像头序号，默认 0")
    parser.add_argument("--video", default=None, help="用视频文件代替摄像头，验证实时链路（无摄像头时可用）")
    parser.add_argument("--width", type=int, default=960)
    parser.add_argument("--height", type=int, default=540)
    parser.add_argument("--model", default=None)
    parser.add_argument("--num-faces", type=int, default=1)
    parser.add_argument("--smoothing", type=float, default=0.5, help="EMA 系数，越大越跟手")
    parser.add_argument("--no-mirror", action="store_true")
    parser.add_argument("--snapshot-dir", default=None,
                        help="样本目录，默认脚本所在目录的 samples/（与当前终端目录无关）")
    parser.add_argument(
        "--label",
        default=None,
        help="采集验证样本时给表情打标签（如 smile / anger），文件自动命名到 samples/verify/",
    )
    parser.add_argument("--record", default=None,
                        help="把带标注的画面录成视频，如 demo.mp4（相对路径落在脚本目录）")
    parser.add_argument("--max-frames", type=int, default=0, help="最多处理多少帧，0 表示不限制（试跑用）")
    parser.add_argument("--headless", action="store_true", help="不弹窗，仅打印统计（无显示器/自动化测试用）")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    state = LiveState(args.num_faces, args.smoothing)
    mirror = not args.no_mirror and not args.video
    show_panel = True
    paused = False
    last_ts = 0
    base_dir = Path(args.snapshot_dir) if args.snapshot_dir else DEFAULT_SAMPLES_DIR
    snapshot_dir = base_dir / "verify" if args.label else base_dir
    record_path = Path(args.record) if args.record else None
    if record_path is not None and not record_path.is_absolute():
        record_path = BASE_DIR / record_path
    video_fps = 0.0
    writer: cv2.VideoWriter | None = None
    label = "".join(ch for ch in (args.label or "") if ch not in '\\/:*?"<>|').strip()

    def on_result(result, image, timestamp_ms: int) -> None:
        # image 是回调里传入的 mp.Image，转回 BGR 用于绘制
        rgb = np.array(image.numpy_view(), dtype=np.uint8)
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
        faces = extract_expressions(
            result,
            timestamp_ms=timestamp_ms,
            image_size=(bgr.shape[1], bgr.shape[0]),
        )
        if faces:
            smoothed = state.smoother.update([f.vector for f in faces])
            for face, vec in zip(faces, smoothed):
                face.vector = vec
                face.scores = {n: float(v) for n, v in zip(BLENDSHAPE_NAMES, vec)}
        canvas = bgr.copy()
        for face in faces:
            annotate(canvas, face, top_k=8, show_panel=show_panel)
        state.update(canvas, faces)

    landmarker = create_landmarker(
        model_path=args.model,
        running_mode="LIVE_STREAM",
        num_faces=args.num_faces,
        result_callback=on_result,
    )
    cap = None
    try:
        if args.video:
            cap = cv2.VideoCapture(args.video)
            if not cap.isOpened():
                raise RuntimeError(f"无法打开视频文件：{args.video}")
            video_fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
            print(f"[i] 使用视频文件 {args.video}（{video_fps:.1f} fps），按键说明同上")
        else:
            cap = open_camera(args.camera, args.width, args.height)
        print("[i] 按 q 退出，s 保存当前参数，m 镜像，p 暂停，h 面板")
        frames = 0
        while True:
            loop_start = time.perf_counter()
            ok, frame = cap.read()
            if not ok or frame is None:
                if args.video:
                    print("[i] 视频播放结束")
                else:
                    print("[!] 读取摄像头帧失败，退出")
                break
            frames += 1
            if args.max_frames and frames > args.max_frames:
                break
            if mirror:
                frame = cv2.flip(frame, 1)

            if not paused:
                ts = max(now_ms(), last_ts + 1)  # 时间戳必须严格递增
                last_ts = ts
                landmarker.detect_async(to_mp_image(frame), ts)

            display, _, fps = state.snapshot()
            if display is None:
                display = frame.copy()
                cv2.putText(display, "detecting...", (20, 40), cv2.FONT_HERSHEY_SIMPLEX,
                            1.0, (255, 255, 255), 2)
            draw_status(
                display,
                f"FPS {fps:4.1f}  faces {len(state.faces)}  "
                f"[q]uit [s]ave [m]irror {'ON' if mirror else 'OFF'} "
                f"[p]ause {'ON' if paused else 'OFF'} [h]ud {'ON' if show_panel else 'OFF'}",
            )

            if record_path is not None:
                if writer is None:
                    record_path.parent.mkdir(parents=True, exist_ok=True)
                    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
                    writer = cv2.VideoWriter(
                        str(record_path), fourcc, max(video_fps, 25.0),
                        (display.shape[1], display.shape[0]),
                    )
                    if not writer.isOpened():
                        print(f"[!] 无法创建视频文件 {record_path}，改用 .avi 后缀试试")
                        writer = None
                    else:
                        print(f"[i] 录制到 {record_path.resolve()}")
                if writer is not None:
                    writer.write(display)

            if args.headless:
                if frames % 20 == 0:
                    print(f"[i] frame {frames:4d}  FPS {fps:5.1f}  faces {len(state.faces)}")
                continue

            cv2.imshow("MediaPipe Face Landmarker - expression", display)
            key = cv2.waitKey(1) & 0xFF
            if key in (ord("q"), 27):
                break
            if key == ord("m"):
                mirror = not mirror
            elif key == ord("p"):
                paused = not paused
            elif key == ord("h"):
                show_panel = not show_panel
            elif key == ord("s"):
                _, faces, _ = state.snapshot()
                if not faces:
                    print("[!] 当前没有检测到人脸，未保存")
                else:
                    if label:
                        snapshot_dir.mkdir(parents=True, exist_ok=True)
                        existing = {p.name for p in snapshot_dir.glob(f"{label}_*.json")}
                        idx = 1
                        while f"{label}_{idx:02d}.json" in existing:
                            idx += 1
                        target = snapshot_dir / f"{label}_{idx:02d}.json"
                    else:
                        stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                        target = snapshot_dir / f"camera_{stamp}.json"
                    record = build_record(
                        source=args.video or f"camera:{args.camera}",
                        faces=faces,
                        image_size=(display.shape[1], display.shape[0]),
                        extra={
                            "captured_at": datetime.now().isoformat(timespec="seconds"),
                            "label": label or None,
                        },
                    )
                    path = save_record(record, target)
                    score_label, score, _ = guess_emotion(faces[0].vector)
                    print(f"[+] 已保存 {path.resolve()}  (规则标签 {score_label} {score:.2f})")

            if args.video:
                remain = 1.0 / video_fps - (time.perf_counter() - loop_start)
                if remain > 0:
                    time.sleep(remain)
    except KeyboardInterrupt:
        pass
    finally:
        if writer is not None:
            writer.release()
        if cap is not None:
            cap.release()
        cv2.destroyAllWindows()
        landmarker.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
