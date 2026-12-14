"""静态图片表情识别：输出 52 维 blendshape JSON + 标注图。

用法：
    python run_image.py portrait.jpg
    python run_image.py a.jpg b.jpg --out-dir samples
    python run_image.py photo.jpg --no-annotate --no-vector

输出：
    <out-dir>/<图片名>_blendshapes.json   52 维表情参数
    <out-dir>/<图片名>_annotated.png      关键点 + 参数条形图
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import cv2
import numpy as np

from expression_features import (
    DEFAULT_SAMPLES_DIR,
    build_record,
    create_landmarker,
    extract_expressions,
    guess_emotion,
    save_record,
    to_mp_image,
)
from viz import annotate, print_table


def read_image(path: Path) -> np.ndarray:
    """读取图片为 BGR。

    1) 用 np.fromfile + imdecode，避免 Windows 下中文路径 cv2.imread 返回 None；
    2) 用 Pillow 按 EXIF 方向旋转，手机竖拍的照片关键点才和图像对得上。
    """
    data = np.fromfile(str(path), dtype=np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError(f"无法解码图片：{path}")
    try:
        from PIL import Image, ImageOps

        with Image.open(path) as pil:
            fixed = ImageOps.exif_transpose(pil).convert("RGB")
            image = cv2.cvtColor(np.array(fixed), cv2.COLOR_RGB2BGR)
    except Exception:  # Pillow 未安装或 EXIF 异常时，直接用 OpenCV 的结果
        pass
    return image


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="MediaPipe Face Landmarker 静态图片表情识别")
    parser.add_argument("images", nargs="+", help="图片路径，可一次传多张")
    parser.add_argument("--out-dir", default=None,
                        help="JSON/标注图输出目录，默认脚本所在目录的 samples/（与当前终端目录无关）")
    parser.add_argument("--model", default=None, help="自定义 .task 模型路径")
    parser.add_argument("--num-faces", type=int, default=1, help="最多检测几张脸")
    parser.add_argument("--top-k", type=int, default=12, help="终端打印的参数数量")
    parser.add_argument("--no-annotate", action="store_true", help="不保存标注图")
    parser.add_argument("--no-vector", action="store_true", help="JSON 里不写 52 维向量")
    parser.add_argument("--with-landmarks", action="store_true", help="JSON 里附带 478 个关键点")
    parser.add_argument("--quiet", action="store_true", help="不打印参数表")
    return parser.parse_args(argv)


def process(landmarker, path: Path, args: argparse.Namespace) -> bool:
    image = read_image(path)
    height, width = image.shape[:2]
    result = landmarker.detect(to_mp_image(image))
    faces = extract_expressions(result, image_size=(width, height))
    if not faces:
        print(f"[!] {path.name}: 未检测到人脸（可能是侧脸、遮挡或分辨率过低）")
        return False

    stem = path.stem
    if not args.quiet:
        print(f"\n[+] {path.name}  {width}x{height}  检测到 {len(faces)} 张脸")
        for face in faces:
            print_table(face, top_k=args.top_k)
            label, score, _ = guess_emotion(face.vector)
            print(f"    粗粒度标签: {label} ({score:.3f})")

    record = build_record(
        source=str(path),
        faces=faces,
        image_size=(width, height),
        include_landmarks=args.with_landmarks,
    )
    if args.no_vector:
        for item in record["faces"]:
            item.pop("blendshape_vector", None)

    out_dir = Path(args.out_dir) if args.out_dir else DEFAULT_SAMPLES_DIR
    json_path = save_record(record, out_dir / f"{stem}_blendshapes.json")
    print(f"    JSON -> {json_path.resolve()}")

    if not args.no_annotate:
        canvas = image.copy()
        for face in faces:
            annotate(canvas, face, top_k=8)
        png_path = out_dir / f"{stem}_annotated.png"
        png_path.parent.mkdir(parents=True, exist_ok=True)
        # imencode 同样是为了兼容中文路径
        ok, buf = cv2.imencode(".png", canvas)
        if ok:
            buf.tofile(str(png_path))
            print(f"    标注图 -> {png_path}")
    return True


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    landmarker = create_landmarker(
        model_path=args.model, running_mode="IMAGE", num_faces=args.num_faces
    )
    ok_count = 0
    try:
        for name in args.images:
            path = Path(name)
            if not path.is_file():
                print(f"[!] 文件不存在：{path}", file=sys.stderr)
                continue
            try:
                ok_count += int(process(landmarker, path, args))
            except Exception as exc:  # 单张失败不影响后续图片
                print(f"[!] {path.name} 处理失败：{exc}", file=sys.stderr)
    finally:
        landmarker.close()  # 显式关闭，避免解释器退出时 TFLite 崩溃

    print(f"\n完成：{ok_count}/{len(args.images)} 张图片有检测结果")
    return 0 if ok_count else 2


if __name__ == "__main__":
    raise SystemExit(main())
