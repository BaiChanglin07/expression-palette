#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把本地 images/ 中尚未上传的素材上传到飞书云空间，并回填清单 feishu_url。

配合「公开仓库只留样例图 + 清单，全量图在飞书」架构：
  - 只处理清单里 feishu_url 为空、且本地存在 file_path 图片的行；
  - 调用本机 lark-cli（需已登录飞书、具备云空间上传权限）；
  - 上传成功后把 feishu_url 写回清单，并把 storage 标记为 feishu；
  - 已有 feishu_url 的行跳过（幂等，可重复运行）；失败的行不改动清单。

用法：
    python tools/sync_to_feishu.py --manifest 素材清单.csv \
        --folder-token <飞书文件夹token> --identity user

    # 先预览会上传哪些
    python tools/sync_to_feishu.py --manifest 素材清单.csv \
        --folder-token <token> --dry-run

依赖：本机已安装并登录 lark-cli（无需 Python 第三方包）。
"""
import argparse
import csv
import json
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
    return "lark-cli"


FIELDS = ["image_id", "file_path", "expression", "angle", "width", "height",
          "blur_score", "duplicate_of", "sha256", "storage", "feishu_url",
          "source", "license", "status", "notes"]


def run_upload(img_path, folder_token, identity):
    cmd = [find_lark_cli(), "drive", "+upload",
           "--as", identity,
           "--file", img_path,
           "--folder-token", folder_token,
           "--format", "json"]
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    except Exception as exc:
        return None, "调用 lark-cli 失败: %s" % exc
    if out.returncode != 0:
        return None, "lark-cli 退出码 %d: %s" % (out.returncode, out.stderr[:200])
    # 输出可能混有升级提示，抓取第一个完整 JSON 对象
    txt = out.stdout
    start = txt.find("{")
    if start < 0:
        return None, "无法解析输出: %s" % txt[:200]
    try:
        data, _ = json.JSONDecoder().raw_decode(txt[start:])
    except Exception as exc:
        return None, "JSON 解析失败: %s" % exc
    if not data.get("ok"):
        return None, "上传失败: %s" % str(data.get("error", {}))[:200]
    token = data.get("data", {}).get("file_token", "")
    url = data.get("data", {}).get("url", "")
    if not token:
        return None, "返回缺少 file_token"
    return (token, url), ""


def main():
    ap = argparse.ArgumentParser(description="上传本地素材到飞书并回填清单 URL")
    ap.add_argument("--manifest", default="素材清单.csv", help="正式清单路径")
    ap.add_argument("--folder-token", required=True, help="飞书目标文件夹 token")
    ap.add_argument("--identity", default="user", choices=["user", "bot"],
                    help="上传身份，默认 user（老师可通过链接查看）")
    ap.add_argument("--images-dir", default="images", help="本地图片目录")
    ap.add_argument("--limit", type=int, default=0, help="本次最多处理多少张，0=不限")
    ap.add_argument("--dry-run", action="store_true", help="只预览，不上传")
    args = ap.parse_args()

    if not os.path.isfile(args.manifest):
        sys.exit("清单不存在：" + args.manifest)
    base_dir = os.path.dirname(os.path.abspath(args.manifest))
    rows = list(csv.DictReader(open(args.manifest, encoding="utf-8-sig")))

    pending = []
    for r in rows:
        if r.get("feishu_url", "").strip():
            continue
        p = r.get("file_path", "")
        full = p if os.path.isabs(p) else os.path.join(base_dir, p.replace("/", os.sep))
        if os.path.isfile(full):
            pending.append((r, full))
        else:
            print("跳过（本地无文件）：%s" % r["image_id"])
    if args.limit:
        pending = pending[:args.limit]

    print("待上传 %d 张" % len(pending))
    if args.dry_run:
        for r, full in pending:
            print("  计划：%s -> %s" % (r["image_id"], full))
        print("（dry-run：未上传、未改动清单）")
        return

    ok = fail = 0
    for r, full in pending:
        res, err = run_upload(full, args.folder_token, args.identity)
        if res is None:
            fail += 1
            print("  失败 %s: %s" % (r["image_id"], err))
            continue
        token, url = res
        r["feishu_url"] = url
        r["storage"] = "feishu"
        ok += 1
        print("  成功 %s -> %s" % (r["image_id"], token))

    with open(args.manifest, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    print("完成：成功 %d，失败 %d。清单已更新。" % (ok, fail))


if __name__ == "__main__":
    main()
