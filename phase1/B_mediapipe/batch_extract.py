"""批量表情特征提取（给 C 组建库 / D 组算法实验用）。

对一个目录里的真人表情图片逐张提取 52 项 blendshape + 头部姿态，输出一份可直接入库存表的特征表。

用法：
    python batch_extract.py D:\\dataset\\images --out extract_out
    python batch_extract.py D:\\dataset\\images --out extract_out --recursive
    python batch_extract.py D:\\dataset\\images --out extract_out --take-largest   # 多人图取最大的脸

输出（默认写到脚本目录下的 extract_out/）：
    features.csv   一行一张图：file,width,height,yaw,pitch,roll,bbox_x/y/w/h,52 项参数
    features.jsonl 一图一条完整 JSON（格式同 samples/portrait_demo_blendshapes.json）
    rejected.csv   未入库的图片及原因（no_face / multiple_faces / small_face / decode_error）
    manifest.json  本次运行信息：模型 SHA256、mediapipe 版本、参数顺序、统计

约定：
    - 入库要求每张图恰好 1 张脸；多人图默认拒绝（用 --take-largest 可改为取最大的脸）；
    - CSV 的 52 列顺序 = results.BLENDSHAPE_NAMES，与 blendshape_order 完全一致；
    - 每行还带 yaw/pitch/roll（度）与归一化人脸框，供 D 组做角度筛选；
    - 必须用本目录 models/face_landmarker.task，不要换模型/换版本，否则特征不可比。
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import time
from pathlib import Path

import numpy as np

import mediapipe as mp

from expression_features import (
    BASE_DIR,
    BLENDSHAPE_NAMES,
    SCHEMA_VERSION,
    create_landmarker,
    extract_expressions,
    resolve_model_path,
    to_mp_image,
)
from run_image import read_image

IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".bmp", ".webp", ".tif", ".tiff"}


def model_sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest().upper()


def collect_images(root: Path, recursive: bool) -> list[Path]:
    iterator = root.rglob("*") if recursive else root.glob("*")
    return sorted(p for p in iterator if p.is_file() and p.suffix.lower() in IMAGE_SUFFIXES)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="批量提取真人表情图片的 52 项特征与头部姿态")
    parser.add_argument("input_dir", help="图片目录")
    parser.add_argument("--out", default=None,
                        help="输出目录，默认脚本所在目录的 extract_out/")
    parser.add_argument("--recursive", action="store_true", help="递归子目录")
    parser.add_argument("--num-faces", type=int, default=2,
                        help="检测的人脸数上限，默认 2（用于识别多人图）；设为 1 则不会识别多人图")
    parser.add_argument("--take-largest", action="store_true",
                        help="多人图中取面积最大的一张脸入库（默认拒绝多人图）")
    parser.add_argument("--min-face-ratio", type=float, default=0.0,
                        help="人脸框高度 / 图高 低于该值视为 small_face 拒绝，默认 0 不启用")
    parser.add_argument("--annotated", action="store_true",
                        help="额外把带关键点的标注图存到 out/annotated/（较慢、占空间）")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    root = Path(args.input_dir)
    if not root.is_dir():
        print(f"[!] 输入目录不存在：{root}")
        return 2

    out_dir = Path(args.out) if args.out else BASE_DIR / "extract_out"
    out_dir.mkdir(parents=True, exist_ok=True)
    if args.annotated:
        (out_dir / "annotated").mkdir(exist_ok=True)

    model_path = resolve_model_path()
    model_hash = model_sha256(model_path)
    images = collect_images(root, args.recursive)
    if not images:
        print(f"[!] {root} 下没有图片（支持 {' '.join(sorted(IMAGE_SUFFIXES))}）")
        return 2

    landmarker = create_landmarker(
        running_mode="IMAGE", num_faces=args.num_faces, with_pose=True
    )
    print(f"[i] 模型 {model_path.name}  sha256 {model_hash[:16]}…  mediapipe {getattr(mp, '__version__', '?')}")
    print(f"[i] 待处理 {len(images)} 张，输出到 {out_dir.resolve()}")

    csv_path = out_dir / "features.csv"
    jsonl_path = out_dir / "features.jsonl"
    rejected_path = out_dir / "rejected.csv"
    accepted = 0
    rejects: list[tuple[str, str]] = []
    started = time.perf_counter()

    # utf-8-sig 让 Excel 直接打开中文路径不乱码
    with csv_path.open("w", newline="", encoding="utf-8-sig") as fh_csv, \
            jsonl_path.open("w", encoding="utf-8") as fh_json:
        writer = csv.writer(fh_csv)
        writer.writerow(["file", "width", "height", "yaw", "pitch", "roll",
                         "bbox_x", "bbox_y", "bbox_w", "bbox_h", *BLENDSHAPE_NAMES])

        for index, path in enumerate(images, 1):
            rel = path.relative_to(root).as_posix() if args.recursive else path.name
            try:
                image = read_image(path)
            except Exception as exc:
                rejects.append((rel, f"decode_error: {exc}"))
                continue
            height, width = image.shape[:2]

            result = landmarker.detect(to_mp_image(image))
            faces = extract_expressions(result, image_size=(width, height))
            if not faces:
                rejects.append((rel, "no_face"))
                continue

            chosen = faces[0]
            if len(faces) > 1:
                if not args.take_largest:
                    rejects.append((rel, f"multiple_faces({len(faces)})"))
                    continue
                chosen = max(faces, key=lambda f: (f.bbox[2] * f.bbox[3]) if f.bbox else 0.0)

            bbox = chosen.bbox
            if args.min_face_ratio > 0 and (bbox is None or bbox[3] < args.min_face_ratio):
                rejects.append((rel, "small_face"))
                continue

            pose = chosen.pose_deg or {"yaw": 0.0, "pitch": 0.0, "roll": 0.0}
            writer.writerow([
                rel, width, height,
                round(pose["yaw"], 2), round(pose["pitch"], 2), round(pose["roll"], 2),
                round(bbox[0], 4), round(bbox[1], 4), round(bbox[2], 4), round(bbox[3], 4),
                *[round(float(v), 4) for v in chosen.vector],
            ])

            record = {
                "schema_version": SCHEMA_VERSION,
                "file": rel,
                "image_size": {"width": width, "height": height},
                "detected_faces": len(faces),
                "model": "face_landmarker_float16_v1",
                "mediapipe_version": getattr(mp, "__version__", "unknown"),
                "blendshape_order": list(BLENDSHAPE_NAMES),
                "pose_deg_convention": {
                    "unit": "degree",
                    "roll": "正值=画面内逆时针（头向画面左侧倾）",
                    "yaw_pitch": "绝对值为偏离正脸的角度；正负方向需实测确认后再用于左右区分",
                },
                "faces": [chosen.to_dict(ndigits=4, include_vector=True, include_landmarks=False)],
            }
            fh_json.write(json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n")

            if args.annotated:
                import cv2
                from viz import annotate

                canvas = image.copy()
                annotate(canvas, chosen, top_k=8)
                out_png = out_dir / "annotated" / (Path(rel).with_suffix(".png").name)
                ok, buf = cv2.imencode(".png", canvas)
                if ok:
                    buf.tofile(str(out_png))

            accepted += 1
            if index % 50 == 0:
                print(f"[i] {index}/{len(images)}  已入库 {accepted}  拒绝 {len(rejects)}")

    elapsed = time.perf_counter() - started
    landmarker.close()  # 注意：本机 mediapipe 1.1.0 的 close() 约需 40 秒，不计入上面的处理用时

    with rejected_path.open("w", newline="", encoding="utf-8-sig") as fh:
        writer = csv.writer(fh)
        writer.writerow(["file", "reason"])
        writer.writerows(rejects)

    manifest = {
        "schema_version": SCHEMA_VERSION,
        "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "input_dir": str(root.resolve()),
        "model": model_path.name,
        "model_sha256": model_hash,
        "mediapipe_version": getattr(mp, "__version__", "unknown"),
        "blendshape_order": list(BLENDSHAPE_NAMES),
        "args": vars(args),
        "total_images": len(images),
        "accepted": accepted,
        "rejected": len(rejects),
        "reject_reasons": {},
        "elapsed_seconds": round(elapsed, 2),
        "note": "elapsed_seconds 只统计图片处理；本机 mediapipe 1.1.0 的 close() 另需约 40 秒（与图片数无关）",
    }
    for _rel, reason in rejects:
        key = reason.split(":")[0].split("(")[0]
        manifest["reject_reasons"][key] = manifest["reject_reasons"].get(key, 0) + 1
    (out_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(f"[+] 完成：入库 {accepted} / {len(images)}，拒绝 {len(rejects)}，用时 {elapsed:.1f}s")
    if rejects:
        print("    拒绝原因：" + "、".join(f"{k} {v}" for k, v in manifest["reject_reasons"].items()))
    print(f"[+] 特征表 -> {csv_path}")
    print(f"[+] 完整记录 -> {jsonl_path}")
    if rejects:
        print(f"[+] 拒绝清单 -> {rejected_path}")
    return 0 if accepted else 2


if __name__ == "__main__":
    raise SystemExit(main())
