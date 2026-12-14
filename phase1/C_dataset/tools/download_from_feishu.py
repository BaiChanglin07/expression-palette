#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从飞书云空间把全量素材下载到本地（B/D 提特征、C 本地质检时用）。

公开仓库只保留样例图与清单；全量原图在飞书云空间。本脚本按清单里的 feishu_url
逐张下载到 images/ 目录，供批量提特征等需要全量图的场景使用。

用法：
    python tools/download_from_feishu.py --manifest 素材清单.csv
    python tools/download_from_feishu.py --manifest 素材清单.csv --image-id IMG000001
    python tools/download_from_feishu.py --manifest 素材清单.csv --limit 30

依赖：本机已安装并登录 lark-cli。下载后可用 sha256 校验内容一致性。
"""
import argparse
import csv
import os
import shutil
import subprocess
import sys


def find_lark_cli():
    """定位 lark-cli：优先 PATH，其次 WorkBuddy 默认安装目录，可用环境变量覆盖。"""
    env = os.environ.get("LARK_CLI", "").strip()
    if env and os.path.isfile(env):
        return env
    found = shutil.which("lark-cli")
    if found:
        return found
    candidates = [
        os.path.expandvars(r"%USERPROFILE%\.workbuddy\binaries\node\cli-connector-packages\lark-cli.cmd"),
        os.path.expandvars(r"%USERPROFILE%\.workbuddy\binaries\node\cli-connector-packages\lark-cli"),
        os.path.expanduser("~/.workbuddy/binaries/node/cli-connector-packages/lark-cli.cmd"),
        os.path.expanduser("~/.workbuddy/binaries/node/cli-connector-packages/lark-cli"),
    ]
    for c in candidates:
        if os.path.isfile(c):
            return c
    return "lark-cli"  # 交给系统 PATH，失败时给出明确提示


def file_token_from_url(url):
    """https://xxx.feishu.cn/file/<TOKEN> -> <TOKEN>"""
    if not url:
        return ""
    return url.rstrip("/").rsplit("/", 1)[-1]


def main():
    ap = argparse.ArgumentParser(description="从飞书下载全量素材到本地")
    ap.add_argument("--manifest", default="素材清单.csv", help="正式清单路径")
    ap.add_argument("--images-dir", default="images", help="输出目录")
    ap.add_argument("--image-id", default="", help="只下载指定 image_id")
    ap.add_argument("--limit", type=int, default=0, help="最多下载多少张，0=不限")
    args = ap.parse_args()

    if not os.path.isfile(args.manifest):
        sys.exit("清单不存在：" + args.manifest)
    base_dir = os.path.dirname(os.path.abspath(args.manifest))
    out_dir = os.path.join(base_dir, args.images_dir)
    os.makedirs(out_dir, exist_ok=True)
    rows = list(csv.DictReader(open(args.manifest, encoding="utf-8-sig")))

    todo = []
    for r in rows:
        if args.image_id and r["image_id"] != args.image_id:
            continue
        # 样例图已在仓库 images/samples/，无需下载；只下载 storage=feishu 的全量图
        if r.get("storage", "") == "local_sample" and not args.image_id:
            continue
        if not r.get("feishu_url", "").strip():
            continue
        todo.append(r)
    if args.limit:
        todo = todo[:args.limit]

    print("待下载 %d 张" % len(todo))
    ok = fail = 0
    for r in todo:
        token = file_token_from_url(r["feishu_url"])
        dst = os.path.join(out_dir, r["image_id"] + ".jpg")
        if os.path.isfile(dst):
            print("  跳过（已存在）：%s" % r["image_id"])
            continue
        cli = find_lark_cli()
        cmd = [cli, "drive", "+download", "--file-token", token,
               "--output", dst, "--as", "user"]
        p = subprocess.run(cmd, capture_output=True, text=True)
        # CLI 的相对路径基于 cwd，若目标不在 cwd 需改用绝对路径；此处 dst 为绝对路径时直接用
        if p.returncode != 0 and not os.path.isfile(dst):
            # 退化为在 out_dir 内用相对文件名下载
            p = subprocess.run([cli, "drive", "+download", "--file-token", token,
                                "--output", r["image_id"] + ".jpg", "--as", "user"],
                               cwd=out_dir, capture_output=True, text=True)
        if os.path.isfile(dst):
            ok += 1
            print("  成功：%s" % r["image_id"])
        else:
            fail += 1
            print("  失败：%s %s" % (r["image_id"], p.stderr[:150]))
    print("完成：成功 %d，失败 %d。" % (ok, fail))


if __name__ == "__main__":
    main()
